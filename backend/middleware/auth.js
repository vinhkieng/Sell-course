// Kiểm tra phiên đăng nhập và vai trò (Phần chung C4, C5).
// Mọi đường xử lý ở máy chủ đều kiểm tra đăng nhập và vai trò, không chỉ dựa vào việc ẩn nút.
import { TEN_COOKIE_PHIEN, docMaPhien, xoaPhien } from '../lib/token.js';
import { loi401, loi403 } from '../lib/httpError.js';
import { chuanHoaIp } from '../lib/diaChiIp.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import * as nguoiDungRepo from '../repositories/nguoiDungRepository.js';

// Đường trình duyệt quay về từ VNPay (Phần 13 mục 13.7): phiên bị khóa hoặc đã xác nhận đăng nhập nơi khác thì vẫn
// xóa cookie nhưng coi là khách để đơn vẫn được xử lý trước (không để học viên đã trả tiền mà đơn còn chờ chỉ vì cookie)
const DUONG_PHIEN_HONG_LA_KHACH = new Set(['/api/thanh-toan/vnpay-tra-ve']);

// Lỗi 401 tài khoản bị khóa (C4). Phần 17 dùng lại khi tài khoản bị khóa ngay lúc đang gửi yêu cầu rút.
export const loiTaiKhoanBiKhoa = (lyDo) =>
  loi401(`Tài khoản đã bị khóa. Lý do: ${lyDo}. Liên hệ hỗ trợ nếu bạn cho rằng có nhầm lẫn.`, {
    ma: 'TAI_KHOAN_BI_KHOA',
    them: { ly_do_khoa: lyDo },
  });

// Gắn toàn cục trong app.js, chạy ở MỌI đường có gửi kèm cookie ava_phien, kể cả đường công khai.
// Kết quả: req.nguoiDung = người đang đăng nhập (kèm id_hoc_vien, id_nguoi_cung_cap, id_quan_tri_vien)
// hoặc null nếu là khách.
export async function docPhien(req, res, next) {
  req.nguoiDung = null;
  const ma = req.cookies?.[TEN_COOKIE_PHIEN];
  if (!ma) return next();

  const phien = docMaPhien(ma);
  if (!phien) {
    // Mã sai hoặc hết hạn: coi như khách
    xoaPhien(res);
    return next();
  }

  const nguoiDung = await nguoiDungRepo.timTheoId(phien.id);
  if (!nguoiDung) {
    xoaPhien(res);
    return next();
  }
  // tài khoản bị khóa thì bị đẩy ra ở bước tiếp theo ở đây
  if (nguoiDung.khoa === 1) {
    xoaPhien(res);
    if (DUONG_PHIEN_HONG_LA_KHACH.has(req.path)) return next();
    throw loiTaiKhoanBiKhoa(nguoiDung.ly_do_khoa);
  }

  // Học viên đã xác nhận đăng nhập ở nơi khác (địa chỉ trong phiên khác địa chỉ đang lưu)
  if (
    nguoiDung.vai_tro === VAI_TRO.HOC_VIEN &&
    chuanHoaIp(phien.ip) !== chuanHoaIp(nguoiDung.dia_chi_ip)
  ) {
    xoaPhien(res);
    if (DUONG_PHIEN_HONG_LA_KHACH.has(req.path)) return next();
    throw loi401('Tài khoản của bạn vừa đăng nhập ở một địa chỉ mạng khác.', {
      ma: 'DANG_NHAP_NOI_KHAC',
    });
  }

  req.nguoiDung = nguoiDung;
  next();
}

// Bắt buộc đăng nhập. Dùng sau docPhien.
export function canDangNhap(req, res, next) {
      //trống là khách
  if (!req.nguoiDung) throw loi401();// bắt ai chưa đăng nhập khi bấm vào phần cần đăng nhập
  next();
}

// Chỉ cho khách (chưa đăng nhập): đăng ký, đăng nhập, quên mật khẩu (Phần chung C5)
export function canChuaDangNhap(req, res, next) {
    //đã đăng nhập
  if (req.nguoiDung) throw loi403();//bắt ai đã đăng nhập rồi mà bấm vào phần như đăng ký/đăng nhập
  next();
}

// Chỉ cho các vai trò được liệt kê (sai vai trò trả 403). Ví dụ: canVaiTro(VAI_TRO.ADMIN)
//Khác nhau giữa 401 và 403: 401 là "bạn chưa đăng nhập". 403 là "bạn đã đăng nhập nhưng không có quyền".
export function canVaiTro(...danhSachVaiTro) {
  return (req, res, next) => {
    if (!req.nguoiDung) throw loi401();// chưa đăng nhập 
    if (!danhSachVaiTro.includes(req.nguoiDung.vai_tro)) throw loi403();//đăng nhập rồi nhưng không đủ quyền
    next();
  };
}
