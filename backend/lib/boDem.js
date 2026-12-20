// Các bộ đếm trong bộ nhớ máy chủ (Phần chung C13). Khởi động lại máy chủ thì về 0 (hạn chế đã biết, C17).
// Tính giờ bằng đồng hồ của Node vì bộ đếm không nằm trong MySQL.
// tạm: các Map không tự dọn tên và địa chỉ cũ; đủ cho đồ án, đưa lên máy chủ thật đông người thì cần dọn định kỳ.
import {
  SAI_THEO_TEN_TOI_DA,
  CHAN_THEO_TEN_PHUT,
  SAI_THEO_IP_TOI_DA,
  KHUNG_DEM_SAI_THEO_IP_PHUT,
  CHAN_THEO_IP_PHUT,
  GUI_MA_XAC_NHAN_TOI_DA,
  KHUNG_GUI_MA_XAC_NHAN_GIO,
} from '../constants/nghiepVu.js';

const PHUT = 60 * 1000;
const saiTheoTen = new Map(); // tên viết thường -> { so: số lần sai liên tiếp, chanDen }
const saiTheoIp = new Map(); // địa chỉ IP -> { lan: [thời điểm sai], chanDen }
const saiMatKhauHienTai = new Map(); // id người dùng -> { so, chanDen }, bước 1 trang đổi mật khẩu (Phần 5)
const guiMa = new Map(); // id học viên (mã đăng nhập) hoặc 'doi-gmail-<id người dùng>' -> [thời điểm gửi mã]

// Thêm một lần sai liên tiếp; đủ 5 lần thì chặn 5 phút
function ghiSaiLienTiep(bang, khoa) {
  const dong = bang.get(khoa) ?? { so: 0, chanDen: 0 };
  dong.so += 1;
  if (dong.so >= SAI_THEO_TEN_TOI_DA) {
    dong.chanDen = Date.now() + CHAN_THEO_TEN_PHUT * PHUT;
    dong.so = 0; // hết thời gian chặn thì đếm lại từ đầu
  }
  bang.set(khoa, dong);
}

// 'ten' hoặc 'ip' nếu đang bị tạm chặn, null nếu không (Phần 3 mục 3.4 bước 2)
export function dangBiChan(tenThuong, ip) {
  const bayGio = Date.now();
  if ((saiTheoTen.get(tenThuong)?.chanDen ?? 0) > bayGio) return 'ten';
  if ((saiTheoIp.get(ip)?.chanDen ?? 0) > bayGio) return 'ip';
  return null;
}

// Một lần sai tên hoặc mật khẩu: tính cho cả tên đăng nhập và địa chỉ IP
export function ghiSaiDangNhap(tenThuong, ip) {
  ghiSaiLienTiep(saiTheoTen, tenThuong);

  const bayGio = Date.now();
  const theoIp = saiTheoIp.get(ip) ?? { lan: [], chanDen: 0 };
  theoIp.lan = theoIp.lan.filter((t) => t > bayGio - KHUNG_DEM_SAI_THEO_IP_PHUT * PHUT);
  theoIp.lan.push(bayGio);
  if (theoIp.lan.length >= SAI_THEO_IP_TOI_DA) {
    theoIp.chanDen = bayGio + CHAN_THEO_IP_PHUT * PHUT;
    theoIp.lan = [];
  }
  saiTheoIp.set(ip, theoIp);
}

// Đăng nhập thành công (Phần 3) hoặc đặt lại mật khẩu xong (Phần 4): xóa số lần sai và gỡ chặn của tên
export function xoaSaiTheoTen(tenThuong) {
  saiTheoTen.delete(tenThuong);
}

// Bước 1 của trang đổi mật khẩu (Phần 5): sai mật khẩu hiện tại 5 lần liên tiếp thì chặn trang này 5 phút,
// không ảnh hưởng đăng nhập
export const dangBiChanMatKhauHienTai = (idNguoiDung) =>
  (saiMatKhauHienTai.get(idNguoiDung)?.chanDen ?? 0) > Date.now();
export const ghiSaiMatKhauHienTai = (idNguoiDung) => ghiSaiLienTiep(saiMatKhauHienTai, idNguoiDung);
export const xoaSaiMatKhauHienTai = (idNguoiDung) => saiMatKhauHienTai.delete(idNguoiDung);

// Còn được gửi mã không: tối đa 5 lần trong 1 giờ, tính cả lần gửi đầu. khoa: xem chú thích của guiMa ở trên.
export function conGuiDuocMa(khoa) {
  const tu = Date.now() - KHUNG_GUI_MA_XAC_NHAN_GIO * 60 * PHUT;
  const lan = (guiMa.get(khoa) ?? []).filter((t) => t > tu);
  guiMa.set(khoa, lan);
  return lan.length < GUI_MA_XAC_NHAN_TOI_DA;
}

export function ghiDaGuiMa(khoa) {
  guiMa.set(khoa, [...(guiMa.get(khoa) ?? []), Date.now()]);
}
