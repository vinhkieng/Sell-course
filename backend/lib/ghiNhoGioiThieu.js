// Cookie ava_gioi_thieu ghi nhớ link giới thiệu (Phần 11 mục 11.5); Phần 13 đọc lại để chốt nguồn bán.
// Có chữ ký bằng COOKIE_SECRET, httpOnly, hạn 24 giờ tính từ lần ghi gần nhất. Nội dung là JSON theo id khóa:
// { "12": { "ma": "MAINCC01", "luc": "2026-12-01 10:15:00" } }, "luc" là giờ MySQL lúc ghi.
import { tuyChonCookie } from './token.js';
import { HIEU_LUC_LINK_GIOI_THIEU_GIO } from '../constants/nghiepVu.js';

export const TEN_COOKIE_GIOI_THIEU = 'ava_gioi_thieu';
// Mỗi mục khoảng 70 byte sau khi mã hóa; 40 mục khoảng 2,8KB, dưới giới hạn 4096 byte một cookie của trình duyệt
export const SO_MUC_GHI_NHO_TOI_DA = 40;

const MAU_MA = /^[A-Z0-9]{8}$/;
const MAU_LUC = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

// { id khóa: { ma, luc } }; cookie không có, hết hạn, bị sửa chữ ký hoặc sai dạng thì trả {} (bỏ mục sai dạng)
export function docGhiNho(req) {
  const giaTri = req.signedCookies?.[TEN_COOKIE_GIOI_THIEU];
  const ghiNho = {};
  if (!giaTri || typeof giaTri !== 'object' || Array.isArray(giaTri)) return ghiNho;
  for (const [idKhoa, muc] of Object.entries(giaTri)) {
    if (/^[1-9]\d*$/.test(idKhoa) && MAU_MA.test(muc?.ma) && MAU_LUC.test(muc?.luc)) {
      ghiNho[idKhoa] = { ma: muc.ma, luc: muc.luc };
    }
  }
  return ghiNho;
}

export function ghiGhiNho(res, ghiNho) {
  res.cookie(TEN_COOKIE_GIOI_THIEU, ghiNho, {
    ...tuyChonCookie,
    signed: true,
    maxAge: HIEU_LUC_LINK_GIOI_THIEU_GIO * 60 * 60 * 1000,
  });
}
