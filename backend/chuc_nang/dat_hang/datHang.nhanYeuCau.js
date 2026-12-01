// Nhận yêu cầu đặt hàng (Phần 13 mục 13.11), gọi phần luật, trả kết quả.
import { docGhiNho } from '../../lib/ghiNhoGioiThieu.js';
import { layIp } from '../../lib/diaChiIp.js';
import * as xuLy from './datHang.xuLy.js';

// ==========================================
// CHỨC NĂNG: XEM TRƯỚC ĐƠN (Phần 13)
// Trang Thông tin đơn hàng gọi lúc mở; không ghi gì vào database.
// ==========================================
export async function xemTruoc(req, res) {
  res.json(await xuLy.xemTruoc(req.nguoiDung, req.validated.query));
}

// ==========================================
// CHỨC NĂNG: TẠO ĐƠN (Phần 13)
// Đọc ghi nhớ link giới thiệu trong cookie và IP học viên, trả { duong_dan_thanh_toan }.
// ==========================================
export async function taoDon(req, res) {
  res.status(201).json(await xuLy.taoDon(req.nguoiDung, req.validated.body, docGhiNho(req), layIp(req)));
}
