// Luật nhận kết quả thanh toán (Phần 13 mục 13.6, 13.7): ghi sổ kết quả, kiểm tra theo bốn bước, xử lý đơn.
// Ba nguồn dùng chung phần này: trình duyệt quay về, IPN của VNPay, "Kiểm tra lại thanh toán" (don_hang).
import { withTransaction } from '../../database/db.js';
import { loi401, loi403, loi404 } from '../../lib/httpError.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { dungMaDon, maGuiVnpay, tachMaGuiVnpay } from '../../lib/maDon.js';
import * as vnpay from '../../lib/vnpay.js';
import { TRANG_THAI_DON_HANG } from '../../constants/trangThai.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';
import * as giaoDichRepo from '../../repositories/giaoDichThanhToanRepository.js';
import * as gioHangRepo from '../../repositories/gioHangRepository.js';

// ==========================================
// DÙNG CHUNG: GHI SỔ KẾT QUẢ THANH TOÁN (mục 13.6)
// Mọi kết quả, đúng hay sai, đều ghi một dòng, ngoài giao dịch xử lý đơn (kế hoạch câu K5). Làm sạch để MySQL không
// từ chối: thiếu vnp_TxnRef thì chuỗi rỗng; vnp_Amount không phải số nguyên (hoặc chia 100 không ra số đồng nguyên)
// thì so_tien NULL; giá trị dài quá cột thì cắt, bản đầy đủ nằm trong du_lieu_goc. Trả id dòng sổ.
// ==========================================
const catChu = (giaTri, doDai) => (giaTri === undefined ? null : String(giaTri).slice(0, doDai));

// Chia 100 bằng cách bỏ hai chữ số 0 cuối (giữ dạng chuỗi để số lớn không bị làm tròn); tối đa 15 chữ số như cột
function soTienTuCong(vnpAmount) {
  const chuoi = vnpAmount === undefined ? '' : String(vnpAmount);
  return /^\d{0,15}00$/.test(chuoi) ? chuoi.slice(0, -2) || '0' : null;
}

export async function ghiSo(thamSo, nguonDen, idDonHang, chuKyHopLe) {
  return giaoDichRepo.them({
    id_don_hang: idDonHang,
    ma_don_cong_gui_ve: catChu(thamSo.vnp_TxnRef ?? '', 100),
    nguon_den: nguonDen,
    ma_ket_qua: catChu(thamSo.vnp_ResponseCode, 20),
    so_tien: soTienTuCong(thamSo.vnp_Amount),
    ma_giao_dich_cong: catChu(thamSo.vnp_TransactionNo, 50),
    chu_ky_hop_le: chuKyHopLe ? 1 : 0,
    du_lieu_goc: JSON.stringify(thamSo),
  });
}

// ==========================================
// DÙNG CHUNG: TÌM ĐƠN THEO MÃ GỬI VNPAY (mục 13.6 bước 2)
// Mã bỏ gạch nối AVAyymmddnnnn: tách id, tìm đơn, dựng lại mã từ đơn rồi so nguyên chuỗi (so cả phần ngày).
// ==========================================
export async function timDonTheoMa(ma) {
  const id = tachMaGuiVnpay(ma);
  if (!id) return null;
  const don = await donHangRepo.docCoBan(id);
  return don && maGuiVnpay(dungMaDon(don.id, don.ngay_ma_don)) === ma ? don : null;
}

// vnp_Amount = tổng tiền nhân 100; câu trả lời querydr là JSON nên có thể là số, so dạng chuỗi
export const dungSoTien = (thamSo, don) => String(thamSo.vnp_Amount) === String(don.tong_tien * 100);

// ==========================================
// DÙNG CHUNG: XỬ LÝ ĐƠN (mục 13.6)
// Trong một giao dịch, khóa dòng đơn. Đơn 'Chờ thanh toán' quá 30 phút thì chuyển 'Hết hạn' trước khi xét.
// Thành công: đơn chưa 'Đã thanh toán' thì hoàn tất, trỏ tới dòng sổ idGiaoDich, xóa các khóa của đơn khỏi giỏ.
// Không thành công: chỉ đơn 'Chờ thanh toán' chuyển 'Thất bại'. Trả { truoc, sau }: trạng thái trước khi xét
// (sau bước hết hạn) và sau khi xét.
// ==========================================
export async function xuLyDon(idDonHang, idGiaoDich, thanhCong) {
  return withTransaction(async (conn) => {
    const don = await donHangRepo.khoaDongDon(idDonHang, conn);
    let truoc = don.trang_thai;
    if (truoc === TRANG_THAI_DON_HANG.CHO_THANH_TOAN && don.qua_han) {
      truoc = TRANG_THAI_DON_HANG.HET_HAN;
      await donHangRepo.doiTrangThai(idDonHang, truoc, conn);
    }
    let sau = truoc;
    if (thanhCong && truoc !== TRANG_THAI_DON_HANG.DA_THANH_TOAN) {
      sau = TRANG_THAI_DON_HANG.DA_THANH_TOAN;
      await donHangRepo.hoanTat(idDonHang, idGiaoDich, conn);
      await gioHangRepo.xoaKhoaCuaDon(don.id_hoc_vien, idDonHang, conn);
    } else if (!thanhCong && truoc === TRANG_THAI_DON_HANG.CHO_THANH_TOAN) {
      sau = TRANG_THAI_DON_HANG.THAT_BAI;
      await donHangRepo.doiTrangThai(idDonHang, sau, conn);
    }
    return { truoc, sau };
  });
}

// ==========================================
// CHỨC NĂNG: NHẬN KẾT QUẢ TỪ TRÌNH DUYỆT HOẶC IPN (mục 13.6, 13.7)
// Kiểm theo thứ tự, sai ở bước nào thì dừng: chữ ký, tìm đơn, số tiền, thành công hay không.
// Trả { buoc: 'chu_ky_sai' | 'khong_thay_don' | 'lech_tien' | 'da_xu_ly', don, truoc, sau }.
// ==========================================
export async function nhanKetQua(thamSo, nguonDen) {
  // ==========================================
  // BƯỚC 1: CHỮ KÝ
  // Sai thì không tin gì, dòng sổ không gắn đơn.
  // ==========================================
  if (!vnpay.kiemChuKyKetQua(thamSo)) {
    await ghiSo(thamSo, nguonDen, null, false);
    return { buoc: 'chu_ky_sai' };
  }

  // ==========================================
  // BƯỚC 2: TÌM ĐƠN THEO MÃ
  // ==========================================
  const don = await timDonTheoMa(thamSo.vnp_TxnRef);
  const idGiaoDich = await ghiSo(thamSo, nguonDen, don?.id ?? null, true);
  if (!don) return { buoc: 'khong_thay_don' };

  // ==========================================
  // BƯỚC 3: SỐ TIỀN
  // Lệch thì đơn giữ nguyên.
  // ==========================================
  if (!dungSoTien(thamSo, don)) return { buoc: 'lech_tien', don };

  // ==========================================
  // BƯỚC 4: THÀNH CÔNG KHI vnp_ResponseCode = '00' VÀ vnp_TransactionStatus = '00'
  // ==========================================
  const thanhCong = thamSo.vnp_ResponseCode === '00' && thamSo.vnp_TransactionStatus === '00';
  return { buoc: 'da_xu_ly', don, ...(await xuLyDon(don.id, idGiaoDich, thanhCong)) };
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT ĐƠN CỦA HỌC VIÊN (mục 13.7, 13.10)
// Trang kết quả, trang chi tiết đơn và đường kiểm tra lại dùng chung. Chạy câu chuyển hết hạn cho đơn này trước.
// Đơn không có hoặc của người khác thì trả null.
// ==========================================
export async function chiTietDon(idDonHang, idHocVien) {
  await donHangRepo.chuyenDonQuaHan({ idDonHang });
  const don = await donHangRepo.docChiTiet(idDonHang, idHocVien);
  if (!don) return null;
  const { ngay_ma_don: ngayMaDon, ho_ten, gmail, so_dien_thoai, co_kiem_tra_lai, khoa_hoc, ...conLai } = don;
  return {
    ...conLai,
    ma_don: dungMaDon(don.id, ngayMaDon),
    co_kiem_tra_lai: co_kiem_tra_lai === 1,
    nguoi_dat: { ho_ten, gmail, so_dien_thoai },
    khoa_hoc: khoa_hoc.map((k) => ({ ...k, da_hoan_tien: k.da_hoan_tien === 1 })),
  };
}

// ==========================================
// CHỨC NĂNG: KẾT QUẢ CHO NGƯỜI XEM TRANG (mục 13.7, kế hoạch câu N1)
// Đơn đã được xử lý trước, rồi mới xét người xem: khách (kể cả phiên hỏng đã bị coi là khách) 401 để trang chuyển
// sang đăng nhập rồi quay lại; người cung cấp, admin 403; học viên không phải chủ đơn 404.
// Chữ ký sai hoặc không tìm thấy đơn: 'khong_xac_nhan' không kèm đơn. Lệch tiền: 'khong_xac_nhan' kèm đơn.
// ==========================================
const KET_QUA_THEO_TRANG_THAI = {
  [TRANG_THAI_DON_HANG.DA_THANH_TOAN]: 'thanh_cong',
  [TRANG_THAI_DON_HANG.THAT_BAI]: 'that_bai',
  [TRANG_THAI_DON_HANG.HET_HAN]: 'het_han',
};

export async function ketQuaChoNguoiXem(ketQua, nguoiDung) {
  if (!nguoiDung) throw loi401();
  if (nguoiDung.vai_tro !== VAI_TRO.HOC_VIEN) throw loi403();
  if (!ketQua.don) return { ket_qua: 'khong_xac_nhan', don_hang: null };
  const donHang = await chiTietDon(ketQua.don.id, nguoiDung.id_hoc_vien);
  if (!donHang) throw loi404();
  return {
    ket_qua: ketQua.buoc === 'lech_tien' ? 'khong_xac_nhan' : KET_QUA_THEO_TRANG_THAI[ketQua.sau],
    don_hang: donHang,
  };
}

// ==========================================
// CHỨC NĂNG: CÂU TRẢ LỜI CHO IPN (mục 13.7)
// ==========================================
export function traLoiIpn(ketQua) {
  if (ketQua.buoc === 'chu_ky_sai') return { RspCode: '97', Message: 'Invalid signature' };
  if (ketQua.buoc === 'khong_thay_don') return { RspCode: '01', Message: 'Order not found' };
  if (ketQua.buoc === 'lech_tien') return { RspCode: '04', Message: 'Invalid amount' };
  if (ketQua.truoc === TRANG_THAI_DON_HANG.DA_THANH_TOAN) return { RspCode: '02', Message: 'Order already confirmed' };
  return { RspCode: '00', Message: 'Confirm Success' };
}
