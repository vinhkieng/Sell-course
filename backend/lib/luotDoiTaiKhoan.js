// Lượt đổi mật khẩu và lượt đổi Gmail đang làm dở, lưu trong bộ nhớ máy chủ (Phần 5 mục 5.4; Phần chung C13).
// Khởi động lại máy chủ thì mất, người dùng làm lại bước 1. Tính giờ bằng đồng hồ của Node vì không nằm trong MySQL.
// Mỗi tài khoản giữ tối đa một lượt mỗi loại, gắn với đúng phiên đăng nhập đã làm bước 1: máy khác phải tự làm bước 1.
// tạm: các Map không tự dọn lượt cũ; đủ cho đồ án, đưa lên máy chủ thật đông người thì cần dọn định kỳ.
import { createHash } from 'node:crypto';
import { HAN_LAM_BUOC_2_PHUT, HIEU_LUC_MA_XAC_NHAN_PHUT, GIAY_CHO_GUI_LAI_MA } from '../constants/nghiepVu.js';
import { TEN_COOKIE_PHIEN } from './token.js';

const PHUT = 60 * 1000;
const luotMatKhau = new Map(); // id người dùng -> { phien, matKhauDaBam, hetHan }
const luotGmail = new Map(); // id người dùng -> { phien, guiLuc, maDaBam, soLanSai, hetHanBuoc2 }

// Bản băm của cookie phiên, đủ để nhận ra đúng phiên mà không giữ mã phiên trong bộ nhớ
export const dauPhien = (req) => createHash('sha256').update(req.cookies[TEN_COOKIE_PHIEN]).digest('hex');

// ===== Đổi mật khẩu =====

// matKhauDaBam: bản băm lúc qua bước 1, để lượt hết hiệu lực khi mật khẩu đã bị đổi ở nơi khác
export function ghiQuaBuoc1MatKhau(id, phien, matKhauDaBam) {
  luotMatKhau.set(id, { phien, matKhauDaBam, hetHan: Date.now() + HAN_LAM_BUOC_2_PHUT * PHUT });
}

export function daQuaBuoc1MatKhau(id, phien, matKhauDaBam) {
  const luot = luotMatKhau.get(id);
  return luot?.phien === phien && luot.matKhauDaBam === matKhauDaBam && luot.hetHan > Date.now();
}

export function xoaLuotMatKhau(id) {
  luotMatKhau.delete(id);
}

// ===== Đổi Gmail =====

// Còn mấy giây mới được gửi mã tiếp, tính theo tài khoản (0 là gửi được)
export function giayChoGuiMaGmail(id) {
  const guiLuc = luotGmail.get(id)?.guiLuc ?? 0;
  return Math.max(0, Math.ceil((guiLuc + GIAY_CHO_GUI_LAI_MA * 1000 - Date.now()) / 1000));
}

// Mở lượt mới thay lượt cũ (mã cũ hết hiệu lực). Gọi trước khi gửi thư để hai lần bấm cùng lúc không gửi hai thư;
// gửi xong mới gọi luuMa(maDaBam), gửi lỗi thì gọi hoanLai() để trả về như trước.
export function moLuotGmail(id, phien) {
  const luotCu = luotGmail.get(id);
  const luot = { phien, guiLuc: Date.now(), maDaBam: null, soLanSai: 0, hetHanBuoc2: 0 };
  luotGmail.set(id, luot);
  return {
    luuMa: (maDaBam) => {
      luot.maDaBam = maDaBam;
    },
    hoanLai: () => {
      if (luotGmail.get(id) !== luot) return;
      if (luotCu) luotGmail.set(id, luotCu);
      else luotGmail.delete(id);
    },
  };
}

// Lượt có mã còn trong 10 phút của đúng phiên này, không có thì null
export function luotGmailConMa(id, phien) {
  const luot = luotGmail.get(id);
  const conHan = luot?.phien === phien && luot.maDaBam && luot.guiLuc + HIEU_LUC_MA_XAC_NHAN_PHUT * PHUT > Date.now();
  return conHan ? luot : null;
}

// Nhập đúng mã: mã dùng một lần nên bỏ luôn
export function ghiQuaBuoc1Gmail(luot) {
  luot.maDaBam = null;
  luot.hetHanBuoc2 = Date.now() + HAN_LAM_BUOC_2_PHUT * PHUT;
}

export function daQuaBuoc1Gmail(id, phien) {
  const luot = luotGmail.get(id);
  return luot?.phien === phien && luot.hetHanBuoc2 > Date.now();
}

// Hủy giữa chừng hoặc đổi xong: chỉ giữ thời điểm gửi mã để vẫn phải chờ đủ 60 giây
export function dongLuotGmail(id) {
  const luot = luotGmail.get(id);
  if (luot) luotGmail.set(id, { guiLuc: luot.guiLuc });
}
