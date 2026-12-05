// Luật ví và rút tiền của người cung cấp (Phần 17): tính ví, lưu thông tin nhận tiền, gửi yêu cầu rút, lịch sử.
// Ví không có bảng riêng, mỗi lần xem đều tính lại từ đơn hàng và yêu cầu rút (mục 17.3).
import { withTransaction } from '../../database/db.js';
import { loi400, loi409 } from '../../lib/httpError.js';
import { loiTaiKhoanBiKhoa } from '../../middleware/auth.js';
import { dinhDangTien } from '../quan_ly_khoa_hoc/quanLyKhoaHoc.xuLy.js';
import { TRANG_THAI_RUT_TIEN } from '../../constants/trangThai.js';
import {
  SO_TIEN_RUT_TOI_THIEU,
  SO_DONG_DOANH_THU_GAN_DAY,
  SO_DONG_LICH_SU_RUT_TIEN,
} from '../../constants/nghiepVu.js';
import * as chiTietDonHangRepo from '../../repositories/chiTietDonHangRepository.js';
import * as yeuCauRutTienRepo from '../../repositories/yeuCauRutTienRepository.js';
import * as nguoiCungCapRepo from '../../repositories/nguoiCungCapRepository.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO (mục 17.9)
// ==========================================
const THIEU_O_NHAN_TIEN = 'Vui lòng nhập đủ ngân hàng, số tài khoản và tên chủ tài khoản';
const CHUA_CO_THONG_TIN = 'Vui lòng nhập thông tin nhận tiền trước khi rút';
const DANG_CO_YEU_CAU_CHO =
  'Bạn đang có một yêu cầu chờ duyệt. Hãy đợi quản trị viên xử lý trước khi gửi yêu cầu mới.';
const CHUA_DU_TIEN_RUT = 'Cần có ít nhất 100.000đ có thể rút để gửi yêu cầu.';
const CHUA_NHAP_SO_TIEN = 'Vui lòng nhập số tiền muốn rút';
const DUOI_TOI_THIEU = 'Số tiền rút tối thiểu là 100.000đ';
const quaSoCoTheRut = (so) => `Số tiền rút không được lớn hơn số tiền có thể rút (${dinhDangTien(so)})`;

const loiDangCoYeuCauCho = () => loi409(DANG_CO_YEU_CAU_CHO, { ma: 'DANG_CO_YEU_CAU_CHO' });
const loiSoTien = (cau) => loi400(cau, { cacO: { so_tien: cau } });

// ==========================================
// DÙNG CHUNG: TÍNH BỐN CON SỐ CỦA VÍ (mục 17.3)
// Tiền nhận mỗi lượt đã làm tròn xuống trong SQL rồi mới cộng. "Có thể rút" = tiền đã qua 7 ngày tạm giữ trừ
// "Đang chờ duyệt rút" trừ "Đã rút". conn: kết nối của giao dịch gửi yêu cầu rút, đọc sau khi đã khóa dòng.
// ==========================================
async function tinhVi(idNguoiCungCap, conn) {
  const tien = await chiTietDonHangRepo.tongTienNhan(idNguoiCungCap, conn);
  const yeuCau = await yeuCauRutTienRepo.tongTheoTrangThai(idNguoiCungCap, conn);
  return {
    co_the_rut: tien.qua_tam_giu - yeuCau.cho_duyet - yeuCau.da_chuyen,
    dang_tam_giu: tien.tam_giu,
    dang_cho_duyet_rut: yeuCau.cho_duyet,
    da_rut: yeuCau.da_chuyen,
    co_yeu_cau_cho: yeuCau.so_cho_duyet > 0,
  };
}

// Thông tin nhận tiền trả cho trang: ba cột hoặc null khi chưa có
const thongTinHoacNull = (dong) =>
  dong.ten_ngan_hang === null
    ? null
    : { ten_ngan_hang: dong.ten_ngan_hang, so_tai_khoan: dong.so_tai_khoan, chu_tai_khoan: dong.chu_tai_khoan };

// ==========================================
// CHỨC NĂNG: VÍ (Phần 17 mục 17.3)
// Bốn con số và một trang "Doanh thu gần đây" (5 lượt mỗi trang, không có tên học viên).
// ==========================================
export async function xemVi(idNguoiCungCap, trang) {
  const [vi, { tong, cacLuot }] = await Promise.all([
    tinhVi(idNguoiCungCap),
    chiTietDonHangRepo.layDoanhThu(idNguoiCungCap, trang, SO_DONG_DOANH_THU_GAN_DAY),
  ]);
  return {
    co_the_rut: vi.co_the_rut,
    dang_tam_giu: vi.dang_tam_giu,
    dang_cho_duyet_rut: vi.dang_cho_duyet_rut,
    da_rut: vi.da_rut,
    doanh_thu: cacLuot.map((l) => ({ ...l, da_hoan_tien: l.da_hoan_tien === 1 })),
    tong,
    trang,
  };
}

// ==========================================
// CHỨC NĂNG: LƯU THÔNG TIN NHẬN TIỀN (Phần 17 mục 17.4)
// Ba ô cùng có hoặc cùng trống (cả ba trống thì xóa thông tin). Thiếu một hai ô báo "Vui lòng nhập đủ ngân hàng, số
// tài khoản và tên chủ tài khoản" kèm lỗi ở từng ô còn trống. Tên đã được đổi in hoa không dấu ở viRutTien.kiemTra.js.
// ==========================================
export async function luuThongTinNhanTien(idNguoiCungCap, thongTin) {
  const oTrong = Object.keys(thongTin).filter((o) => thongTin[o] === null);
  if (oTrong.length > 0 && oTrong.length < 3) {
    throw loi400(THIEU_O_NHAN_TIEN, {
      ma: 'THIEU_O_NHAN_TIEN',
      cacO: Object.fromEntries(oTrong.map((o) => [o, THIEU_O_NHAN_TIEN])),
    });
  }
  await nguoiCungCapRepo.luuThongTinNhanTien(idNguoiCungCap, thongTin);
  return { thong_tin_nhan_tien: thongTinHoacNull(thongTin) };
}

// ==========================================
// CHỨC NĂNG: GỬI YÊU CẦU RÚT TIỀN (Phần 17 mục 17.5)
// Trong một giao dịch, kiểm lần lượt, gặp lỗi đầu tiên thì dừng; hợp lệ thì thêm yêu cầu 'Chờ duyệt' kèm bản chép
// thông tin nhận tiền lúc đó. Trả id yêu cầu.
// ==========================================
export async function guiYeuCauRut(idNguoiCungCap, soTien) {
  return withTransaction(async (conn) => {
    // BƯỚC 1: KHÓA DÒNG NGƯỜI CUNG CẤP VÀ TÀI KHOẢN
    // Hai lần gửi cùng lúc (bấm hai lần, mở hai thẻ) chạy lần lượt; lần sau thấy yêu cầu chờ của lần trước.
    // Tài khoản vừa bị khóa (ví đóng băng) thì từ chối như mọi đường khác (Phần chung C4).
    const nhanTien = await nguoiCungCapRepo.khoaDongNhanTien(idNguoiCungCap, conn);
    if (nhanTien.khoa === 1) throw loiTaiKhoanBiKhoa(nhanTien.ly_do_khoa);

    // BƯỚC 2: CHƯA CÓ THÔNG TIN NHẬN TIỀN
    if (nhanTien.ten_ngan_hang === null) {
      throw loi400(CHUA_CO_THONG_TIN, { ma: 'THIEU_THONG_TIN_NHAN_TIEN', cacO: { so_tien: CHUA_CO_THONG_TIN } });
    }

    // BƯỚC 3: ĐANG CÓ YÊU CẦU CHỜ, CHƯA ĐỦ 100.000đ CÓ THỂ RÚT (tính lại sau khi khóa dòng)
    const vi = await tinhVi(idNguoiCungCap, conn);
    if (vi.co_yeu_cau_cho) throw loiDangCoYeuCauCho();
    if (vi.co_the_rut < SO_TIEN_RUT_TOI_THIEU) throw loi400(CHUA_DU_TIEN_RUT, { ma: 'CHUA_DU_TIEN_RUT' });

    // BƯỚC 4: SỐ TIỀN
    if (soTien === null) throw loiSoTien(CHUA_NHAP_SO_TIEN);
    if (soTien < SO_TIEN_RUT_TOI_THIEU) throw loiSoTien(DUOI_TOI_THIEU);
    if (soTien > vi.co_the_rut) throw loiSoTien(quaSoCoTheRut(vi.co_the_rut));

    // BƯỚC 5: THÊM YÊU CẦU
    // Ràng buộc không trùng của cột nguoi_cung_cap_dang_cho_duyet là lớp chặn cuối cho yêu cầu chờ thứ hai.
    try {
      const id = await yeuCauRutTienRepo.them(
        {
          id_nguoi_cung_cap: idNguoiCungCap,
          so_tien: soTien,
          ten_ngan_hang: nhanTien.ten_ngan_hang,
          so_tai_khoan: nhanTien.so_tai_khoan,
          chu_tai_khoan: nhanTien.chu_tai_khoan,
        },
        conn,
      );
      return { id, trang_thai: TRANG_THAI_RUT_TIEN.CHO_DUYET };
    } catch (loi) {
      if (loi.code === 'ER_DUP_ENTRY') throw loiDangCoYeuCauCho();
      throw loi;
    }
  });
}

// ==========================================
// CHỨC NĂNG: MỤC RÚT TIỀN (Phần 17 mục 17.4 đến 17.7)
// Thông tin nhận tiền, số có thể rút, có yêu cầu chờ không, một trang "Lịch sử yêu cầu" (10 yêu cầu mỗi trang).
// ==========================================
export async function xemRutTien(idNguoiCungCap, trang) {
  const [nhanTien, vi, { tong, cacYeuCau }] = await Promise.all([
    nguoiCungCapRepo.layThongTinNhanTien(idNguoiCungCap),
    tinhVi(idNguoiCungCap),
    yeuCauRutTienRepo.layLichSu(idNguoiCungCap, trang, SO_DONG_LICH_SU_RUT_TIEN),
  ]);
  return {
    thong_tin_nhan_tien: thongTinHoacNull(nhanTien),
    co_the_rut: vi.co_the_rut,
    co_yeu_cau_cho: vi.co_yeu_cau_cho,
    lich_su: cacYeuCau,
    tong,
    trang,
  };
}
