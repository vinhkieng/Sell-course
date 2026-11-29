// Nhận yêu cầu đăng xuất (Phần 3 mục 3.5). Đăng xuất không có luật và không đụng database nên không có file xuLy.
import { xoaPhien } from '../../lib/token.js';

// ==========================================
// CHỨC NĂNG: ĐĂNG XUẤT (Phần 3)
// Luôn xóa cookie phiên và trả 200, kể cả khi chưa đăng nhập hoặc phiên đã hết hạn.
// ==========================================
export async function dangXuat(req, res) {
  xoaPhien(res);
  res.status(200).end();
}
