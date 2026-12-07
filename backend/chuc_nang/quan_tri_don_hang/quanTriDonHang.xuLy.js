// Luật của khu quản trị đơn hàng (Phần 22): danh sách đơn, hộp chi tiết đơn (chia tiền, tiến độ học, sổ kết quả thanh
// toán) và hoàn tiền từng khóa. Chuyển đơn hết hạn dùng lại câu của Phần 13; tiền người cung cấp nhận dùng lại câu ví
// Phần 17 (chiTietDonHangRepository); tiến độ tính như Phần 14 mục 14.5, thêm lượt trắc nghiệm hết giờ (mục 22.5).
import { withTransaction } from '../../database/db.js';
import { loi404, loi409 } from '../../lib/httpError.js';
import { dungMaDon, tachMaDon } from '../../lib/maDon.js';
import { TRANG_THAI_DON_HANG, NGUON_DEN } from '../../constants/trangThai.js';
import { SO_DONG_QUAN_TRI_MOI_TRANG as SO_DONG, TIEN_DO_HOAN_TIEN_TOI_DA } from '../../constants/nghiepVu.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';
import * as chiTietDonHangRepo from '../../repositories/chiTietDonHangRepository.js';
import * as giaoDichThanhToanRepo from '../../repositories/giaoDichThanhToanRepository.js';
import * as tienDoHocRepo from '../../repositories/tienDoHocRepository.js';
import * as nguoiCungCapRepo from '../../repositories/nguoiCungCapRepository.js';

const { DA_THANH_TOAN, CHO_THANH_TOAN, THAT_BAI, HET_HAN } = TRANG_THAI_DON_HANG;

// ==========================================
// DÙNG CHUNG: CÂU BÁO (mục 22.5, 22.8; kế hoạch câu K1)
// ==========================================
const loiDaHoan = () => loi409('Khóa học này đã được hoàn tiền.', { ma: 'DA_HOAN_TIEN' });
const loiQua7Ngay = () => loi409('Đã quá 7 ngày, không hoàn tiền được.', { ma: 'QUA_HAN_HOAN_TIEN' });
const loiChuaThanhToan = () =>
  loi409('Đơn hàng chưa thanh toán, không hoàn tiền được.', { ma: 'DON_CHUA_THANH_TOAN' });

// ==========================================
// DÙNG CHUNG: CHỮ CỘT "KẾT QUẢ" CỦA SỔ GIAO DỊCH (mục 22.4, kế hoạch câu U1)
// Ba bảng chữ đối chiếu tài liệu VNPay sandbox: mã kết quả thanh toán (trình duyệt quay về, IPN); trạng thái giao dịch
// và mã trả lời của lệnh tra cứu (dòng "Kiểm tra lại"). Mã không có trong bảng thì chỉ hiện số mã.
// Dòng "Kiểm tra lại": mã trả lời 00 thì hiện trạng thái giao dịch, mã khác thì hiện mã trả lời.
// ==========================================
const CHU_MA_THANH_TOAN = {
  '00': 'Thành công',
  '07': 'Trừ tiền thành công, giao dịch bị nghi ngờ',
  '09': 'Thẻ chưa đăng ký Internet Banking',
  '10': 'Xác thực thông tin sai quá 3 lần',
  '11': 'Hết hạn chờ thanh toán',
  '12': 'Thẻ bị khóa',
  '13': 'Sai mã xác thực',
  '24': 'Học viên hủy',
  '51': 'Không đủ số dư',
  '65': 'Vượt hạn mức trong ngày',
  '75': 'Ngân hàng đang bảo trì',
  '79': 'Sai mật khẩu thanh toán quá số lần',
  '99': 'Lỗi khác',
};
const CHU_TRANG_THAI_GIAO_DICH = {
  '00': 'Thành công',
  '01': 'Chưa hoàn tất',
  '02': 'Giao dịch bị lỗi',
  '04': 'Giao dịch đảo',
  '07': 'Giao dịch bị nghi ngờ gian lận',
};
const CHU_MA_TRA_CUU = {
  '91': 'Không tìm thấy giao dịch',
  '94': 'Yêu cầu trùng lặp',
  '97': 'Chữ ký không hợp lệ',
  '99': 'Lỗi khác',
};

const maKemChu = (ma, bangChu) => (ma !== null && Object.hasOwn(bangChu, ma) ? `${ma} - ${bangChu[ma]}` : ma);

function chuKetQua(dong) {
  let chu;
  if (dong.nguon_den !== NGUON_DEN.KIEM_TRA_LAI) chu = maKemChu(dong.ma_ket_qua, CHU_MA_THANH_TOAN);
  else if (dong.ma_ket_qua === '00' && dong.trang_thai_giao_dich) {
    chu = maKemChu(dong.trang_thai_giao_dich, CHU_TRANG_THAI_GIAO_DICH);
  } else chu = maKemChu(dong.ma_ket_qua, CHU_MA_TRA_CUU);
  chu = chu ?? '-';
  return dong.chu_ky_hop_le === 1 ? chu : `${chu} (chữ ký không hợp lệ)`;
}

// ==========================================
// CHỨC NĂNG: DANH SÁCH ĐƠN HÀNG (mục 22.3)
// Chạy câu chuyển hết hạn trước. Từ khóa đúng dạng mã đơn thì tìm đúng đơn đó; còn lại tìm chứa chữ trong tên đăng
// nhập hoặc Gmail. Số trên năm lựa chọn tính theo từ khóa đang tìm (kế hoạch câu U2). Mới nhất ở trên, 20 dòng mỗi
// trang; trang vượt quá thì danh sách rỗng, trang tự về trang cuối theo tong (như Phần 19, 21).
// ==========================================
const LOC = {
  'tat-ca': null,
  'da-thanh-toan': DA_THANH_TOAN,
  'cho-thanh-toan': CHO_THANH_TOAN,
  'that-bai': THAT_BAI,
  'het-han': HET_HAN,
};

export async function danhSach({ tu_khoa: tuKhoa, trang_thai: trangThai, trang }) {
  await donHangRepo.chuyenDonQuaHan();
  const maDon = tuKhoa ? tachMaDon(tuKhoa) : null;
  const tim = maDon ? { maDon } : { chu: tuKhoa };
  const [soDem, cacDon] = await Promise.all([
    donHangRepo.demQuanTri(tim),
    donHangRepo.layTrangQuanTri(tim, LOC[trangThai], SO_DONG, (trang - 1) * SO_DONG),
  ]);
  return {
    so_dem: soDem,
    tong: soDem[trangThai.replaceAll('-', '_')],
    trang,
    don_hang: cacDon.map(({ ngay_ma_don: ngayMaDon, ...don }) => ({ ...don, ma_don: dungMaDon(don.id, ngayMaDon) })),
  };
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT ĐƠN HÀNG (mục 22.4)
// Chạy câu chuyển hết hạn cho đơn này trước (kế hoạch câu K5). Không có đơn: 404.
// Đơn chưa thanh toán: nguồn, mức chia, hai ô tiền, tiến độ đều null (trang hiện "-"), không hoàn được.
// Khóa đã hoàn: hai ô tiền 0, không có tiến độ, kèm người hoàn tiền. Khóa chưa hoàn: tiến độ và cờ quá 7 ngày.
// ==========================================
export async function chiTiet(idDonHang) {
  await donHangRepo.chuyenDonQuaHan({ idDonHang });
  const don = await donHangRepo.docQuanTri(idDonHang);
  if (!don) throw loi404();
  const [cacKhoa, cacGiaoDich] = await Promise.all([
    chiTietDonHangRepo.layTheoDonQuanTri(idDonHang),
    giaoDichThanhToanRepo.layTheoDon(idDonHang),
  ]);

  // BƯỚC 1: TIẾN ĐỘ HỌC CỦA HỌC VIÊN Ở CÁC KHÓA CHƯA HOÀN CỦA ĐƠN ĐÃ THANH TOÁN
  const daThanhToan = don.trang_thai === DA_THANH_TOAN;
  const idKhoaCanTienDo = daThanhToan ? cacKhoa.filter((k) => k.da_hoan_tien === 0).map((k) => k.id_khoa_hoc) : [];
  const tienDo = idKhoaCanTienDo.length ? await tienDoHocRepo.layTienDoNhieuKhoa(don.id_hoc_vien, idKhoaCanTienDo) : [];

  // BƯỚC 2: DỰNG TỪNG KHÓA
  const khoaHoc = cacKhoa.map((k) => {
    const daHoan = k.da_hoan_tien === 1;
    const conCho = daThanhToan && !daHoan;
    return {
      id: k.id,
      ten_khoa_hoc: k.ten_khoa_hoc,
      gia: k.gia,
      nguon_ban: daThanhToan ? k.nguon_ban : null,
      ti_le_chia: daThanhToan ? k.ti_le_chia : null,
      nguoi_cung_cap_nhan: daThanhToan ? k.nguoi_cung_cap_nhan : null,
      ava_nhan: daThanhToan ? (daHoan ? 0 : k.gia - k.nguoi_cung_cap_nhan) : null,
      da_hoan_tien: daHoan,
      nguoi_hoan_tien: daHoan ? k.nguoi_hoan_tien : null,
      tien_do: conCho ? dungTienDo(tienDo.find((t) => t.id_khoa_hoc === k.id_khoa_hoc)) : null,
      hoan_duoc: conCho && k.qua_7_ngay === 0,
      qua_7_ngay: conCho && k.qua_7_ngay === 1,
    };
  });

  return {
    id: don.id,
    ma_don: dungMaDon(don.id, don.ngay_ma_don),
    trang_thai: don.trang_thai,
    ho_ten: don.ho_ten,
    gmail: don.gmail,
    so_dien_thoai: don.so_dien_thoai,
    ghi_chu: don.ghi_chu,
    tong_tien: don.tong_tien,
    ngay_tao: don.ngay_tao,
    ngay_thanh_toan: don.ngay_thanh_toan,
    ma_giao_dich_cong: don.ma_giao_dich_cong,
    ten_cong: don.ten_cong,
    khoa_hoc: khoaHoc,
    giao_dich: cacGiaoDich.map((g) => ({
      thoi_diem: g.thoi_diem,
      nguon_den: g.nguon_den,
      ket_qua: chuKetQua(g),
      so_tien: g.so_tien,
      ngan_hang: g.ngan_hang,
    })),
  };
}

// Phần trăm làm tròn xuống; khóa không còn bài chưa xóa là 0/0 bài (0%), không có cờ (kế hoạch câu U11).
// Cờ "Đã học quá 30%" so bằng số nguyên: số bài xong x 100 > tổng số bài x 30 (cùng kết quả với x 10 > y x 3).
function dungTienDo(dong) {
  const tong = dong?.tong_so_bai ?? 0;
  const xong = dong?.so_bai_xong ?? 0;
  return {
    so_bai_xong: xong,
    tong_so_bai: tong,
    phan_tram: tong === 0 ? 0 : Math.floor((xong * 100) / tong),
    qua_30: xong * 100 > tong * TIEN_DO_HOAN_TIEN_TOI_DA,
  };
}

// ==========================================
// CHỨC NĂNG: HOÀN TIỀN MỘT KHÓA (mục 22.5)
// Một giao dịch: khóa dòng người cung cấp chủ khóa (cùng thứ tự với gửi yêu cầu rút Phần 17, khóa tài khoản Phần 21;
// kế hoạch câu K3), rồi dòng chi tiết; kiểm theo thứ tự đặc tả. Hai admin bấm cùng lúc: yêu cầu sau chờ khóa dòng rồi
// thấy đã hoàn, nhận 409. Không tạo thông báo; quyền học, đánh giá, ví tự đổi nhờ câu truy vấn xét da_hoan_tien.
// ==========================================
export async function hoanTien(quanTri, idChiTiet) {
  // BƯỚC 1: TÌM DÒNG VÀ CHỦ KHÓA (không có dòng: 404)
  const chuKhoa = await chiTietDonHangRepo.docChuKhoa(idChiTiet);
  if (!chuKhoa) throw loi404();

  const idDonHang = await withTransaction(async (conn) => {
    // BƯỚC 2: KHÓA DÒNG NGƯỜI CUNG CẤP RỒI DÒNG CHI TIẾT
    await nguoiCungCapRepo.khoaDong(chuKhoa.id_nguoi_cung_cap, conn);
    const dong = await chiTietDonHangRepo.khoaDongHoanTien(idChiTiet, conn);

    // BƯỚC 3: KIỂM ĐIỀU KIỆN (đơn đã thanh toán, chưa hoàn, còn trong 7 ngày)
    if (dong.trang_thai !== DA_THANH_TOAN) throw loiChuaThanhToan();
    if (dong.da_hoan_tien === 1) throw loiDaHoan();
    if (dong.con_han !== 1) throw loiQua7Ngay();

    // BƯỚC 4: GHI HOÀN TIỀN (bấm rồi không bỏ được)
    await chiTietDonHangRepo.datHoanTien(idChiTiet, quanTri.id_quan_tri_vien, conn);
    return dong.id_don_hang;
  });
  return chiTiet(idDonHang);
}
