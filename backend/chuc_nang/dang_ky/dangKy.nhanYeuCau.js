// Nhận yêu cầu đăng ký tài khoản (Phần 2 mục 2.5) và trả kết quả.
import * as xuLy from './dangKy.xuLy.js';

// ==========================================
// CHỨC NĂNG: ĐĂNG KÝ (Phần 2)
// Giao các ô đã kiểm cho phần luật; tạo xong trả 201 không kèm nội dung.
// ==========================================
export async function dangKy(req, res) {
  await xuLy.dangKy(req.validated.body);
  res.status(201).end();
}
