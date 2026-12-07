// Luật đơn hàng của học viên (Phần 13 mục 13.8 đến 13.10): chuyển đơn hết hạn, lịch sử, chi tiết, kiểm tra lại
// thanh toán bằng tra cứu giao dịch (querydr) của VNPay.
import { loi404, loi409 } from '../../lib/httpError.js';
import { dungMaDon, maGuiVnpay } from '../../lib/maDon.js';
import * as vnpay from '../../lib/vnpay.js';
import { NGUON_DEN } from '../../constants/trangThai.js';
import { SO_DONG_LICH_SU_DON_HANG } from '../../constants/nghiepVu.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';
import * as congThanhToanRepo from '../../repositories/congThanhToanRepository.js';
import * as heThongRepo from '../../repositories/heThongRepository.js';
import * as thanhToanXuLy from '../thanh_toan/thanhToan.xuLy.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO
// Chữ "VNPay" lấy từ cong_thanh_toan.ten (mục 13.8). Câu "không còn kiểm tra lại được" trang không hiện (câu U5).
// ==========================================
const chuaGhiNhan = (tenCong) => ({
  ket_qua: 'chua_ghi_nhan',
  thong_bao: `${tenCong} chưa ghi nhận thanh toán cho đơn này. Nếu bạn đã bị trừ tiền, vui lòng liên hệ hỗ trợ ở cuối trang.`,
});
const loiKetNoi = (tenCong) => ({
  ket_qua: 'loi_ket_noi',
  thong_bao: `Không kết nối được với ${tenCong}. Vui lòng thử lại sau ít phút.`,
});
const KHONG_KIEM_TRA_LAI = 'Đơn hàng này không còn kiểm tra lại được.';

// ==========================================
// CHỨC NĂNG: CHUYỂN ĐƠN HẾT HẠN (Phần 13 mục 13.9)
// Việc chạy mỗi phút ở server.js gọi hàm này: mọi đơn 'Chờ thanh toán' quá 30 phút chuyển 'Hết hạn'.
// Trả số đơn đã chuyển.
// ==========================================
export async function chuyenDonQuaHan() {
  return donHangRepo.chuyenDonQuaHan();
}

// ==========================================
// CHỨC NĂNG: LỊCH SỬ ĐƠN HÀNG (Phần 13 mục 13.10)
// Chạy câu chuyển hết hạn cho đơn của học viên trước. 10 đơn mỗi trang, đơn mới nhất ở trên. Kèm tên cổng cho dải
// "Đang kiểm tra với VNPay" (chữ "VNPay" lấy từ cong_thanh_toan.ten, mục 13.8).
// ==========================================
export async function lichSu(idHocVien, trang) {
  await donHangRepo.chuyenDonQuaHan({ idHocVien });
  const [{ tong, cacDon }, cong] = await Promise.all([
    donHangRepo.layLichSu(idHocVien, trang, SO_DONG_LICH_SU_DON_HANG),
    congThanhToanRepo.layMacDinh(),
  ]);
  return {
    ten_cong: cong.ten,
    don_hang: cacDon.map((d) => ({
      id: d.id,
      ma_don: dungMaDon(d.id, d.ngay_ma_don),
      ngay_tao: d.ngay_tao,
      khoa_hoc: d.khoa_hoc,
      tong_tien: d.tong_tien,
      trang_thai: d.trang_thai,
      co_kiem_tra_lai: d.co_kiem_tra_lai === 1,
    })),
    tong,
    trang,
  };
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT ĐƠN (Phần 13 mục 13.10)
// Đơn của người khác hoặc không có: 404.
// ==========================================
export async function chiTiet(idDonHang, idHocVien) {
  const don = await thanhToanXuLy.chiTietDon(idDonHang, idHocVien);
  if (!don) throw loi404();
  return don;
}

// ==========================================
// CHỨC NĂNG: KIỂM TRA LẠI THANH TOÁN (Phần 13 mục 13.8)
// Trả { ket_qua: 'thanh_cong', id_don_hang } hoặc { ket_qua: 'chua_ghi_nhan' | 'loi_ket_noi', thong_bao }.
// ==========================================
export async function kiemTraLai(idHocVien, idDonHang, ip) {
  // ==========================================
  // BƯỚC 1: ĐƠN CỦA CHÍNH HỌC VIÊN VÀ ĐIỀU KIỆN NÚT
  // Đơn 'Chờ thanh toán' còn hạn hoặc 'Hết hạn' tạo chưa quá 24 giờ; không đủ thì 409, không gọi VNPay.
  // ==========================================
  await donHangRepo.chuyenDonQuaHan({ idDonHang });
  const don = await donHangRepo.docCoBan(idDonHang);
  if (!don || don.id_hoc_vien !== idHocVien) throw loi404();
  if (don.co_kiem_tra_lai !== 1) throw loi409(KHONG_KIEM_TRA_LAI, { ma: 'KHONG_KIEM_TRA_LAI' });
  vnpay.kiemCauHinh();
  const { ten: tenCong } = await congThanhToanRepo.layMacDinh();

  // ==========================================
  // BƯỚC 2: GỬI YÊU CẦU TRA CỨU
  // Quá 10 giây hoặc lỗi kết nối: không ghi sổ, không đổi đơn.
  // ==========================================
  const maGui = maGuiVnpay(dungMaDon(don.id, don.ngay_ma_don));
  let traLoi;
  try {
    traLoi = await vnpay.traCuuGiaoDich({
      maGui,
      ngayGui: don.ngay_gui,
      bayGio: await heThongRepo.layGioDangVnpay(),
      ip,
    });
  } catch (loi) {
    if (loi instanceof vnpay.LoiKetNoiVnpay) return loiKetNoi(tenCong);
    throw loi;
  }

  // ==========================================
  // BƯỚC 3: KIỂM CHỮ KÝ VÀ GHI SỔ
  // Dòng sổ luôn gắn đơn đang kiểm tra, kể cả khi chữ ký sai. Chữ ký sai hoặc không có chữ ký (ví dụ VNPay trả 99
  // "Unexpected error") thì không đổi đơn và báo "Không kết nối được": không tin được câu trả lời nên không nói "chưa ghi nhận".
  // ==========================================
  const chuKyHopLe = vnpay.kiemChuKyTraCuu(traLoi);
  const idGiaoDich = await thanhToanXuLy.ghiSo(traLoi, NGUON_DEN.KIEM_TRA_LAI, don.id, chuKyHopLe);
  if (!chuKyHopLe) return loiKetNoi(tenCong);

  // ==========================================
  // BƯỚC 4: XÉT CÂU TRẢ LỜI (bảng mục 13.8, kế hoạch câu N2)
  // 91: chưa ghi nhận. Mã khác 00 (94, 99, 02, 03, 97): không đổi đơn, câu lỗi kết nối.
  // 00 với trạng thái 00 đúng mã, đúng tiền: hoàn tất đơn; lệch tiền: chưa ghi nhận.
  // 00 với trạng thái 01: chưa ghi nhận. 00 với trạng thái khác: như không thành công, câu chưa ghi nhận.
  // ==========================================
  const maTraLoi = String(traLoi.vnp_ResponseCode);
  const trangThaiGiaoDich = String(traLoi.vnp_TransactionStatus);
  if (maTraLoi === '91') return chuaGhiNhan(tenCong);
  if (maTraLoi !== '00') return loiKetNoi(tenCong);
  if (trangThaiGiaoDich === '00') {
    if (traLoi.vnp_TxnRef !== maGui || !thanhToanXuLy.dungSoTien(traLoi, don)) return chuaGhiNhan(tenCong);
    await thanhToanXuLy.xuLyDon(don.id, idGiaoDich, true);
    return { ket_qua: 'thanh_cong', id_don_hang: don.id };
  }
  if (trangThaiGiaoDich !== '01') await thanhToanXuLy.xuLyDon(don.id, idGiaoDich, false);
  return chuaGhiNhan(tenCong);
}
