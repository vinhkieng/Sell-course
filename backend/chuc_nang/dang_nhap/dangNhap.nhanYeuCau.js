// Nhận yêu cầu đăng nhập, xác nhận đăng nhập bằng mã, gửi lại mã (Phần 3 mục 3.5) và trả kết quả.
import * as xuLy from './dangNhap.xuLy.js';
import { layIp } from '../../lib/diaChiIp.js';
import {
  datPhien,
  datCookieChoXacNhan,
  docCookieChoXacNhan,
  xoaCookieChoXacNhan,
} from '../../lib/token.js';

// ==========================================
// CHỨC NĂNG: ĐĂNG NHẬP (Phần 3)
// Đăng nhập xong thì cấp cookie phiên ava_phien và trả thông tin người dùng.
// Học viên dùng địa chỉ mạng mới thì cất lượt chờ vào cookie tạm và trả { can_xac_nhan: true, gmail_che, giay_cho_gui_lai }.
// ==========================================
export async function dangNhap(req, res) {
  const kq = await xuLy.dangNhap(req.validated.body, layIp(req));
  if (kq.canXacNhan) {
    datCookieChoXacNhan(res, kq.choXacNhan.id_hoc_vien, kq.choXacNhan.ip);
    return res.json({ can_xac_nhan: true, ...kq.canXacNhan });
  }
  datPhien(res, kq.phien.nguoiDung, kq.phien.ip);
  res.json(kq.thongTin);
}

// ==========================================
// CHỨC NĂNG: XÁC NHẬN ĐĂNG NHẬP BẰNG MÃ (Phần 3)
// Mã đúng thì xóa cookie tạm, cấp cookie phiên và trả thông tin người dùng.
// ==========================================
export async function xacNhanDangNhap(req, res) {
  const kq = await xuLy.xacNhanDangNhap(docCookieChoXacNhan(req), req.validated.body.ma);
  xoaCookieChoXacNhan(res);
  datPhien(res, kq.phien.nguoiDung, kq.phien.ip);
  res.json(kq.thongTin);
}

// ==========================================
// CHỨC NĂNG: GỬI LẠI MÃ XÁC NHẬN ĐĂNG NHẬP (Phần 3)
// Gửi mã mới và trả { gmail_che, giay_cho_gui_lai }. Mã mới có hiệu lực 10 phút nên đặt lại hạn của cookie tạm.
// ==========================================
export async function guiLaiMaDangNhap(req, res) {
  const cho = docCookieChoXacNhan(req);
  const kq = await xuLy.guiLaiMaDangNhap(cho);
  datCookieChoXacNhan(res, cho.id_hoc_vien, cho.ip);
  res.json(kq);
}
