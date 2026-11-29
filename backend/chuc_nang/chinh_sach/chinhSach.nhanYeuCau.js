// Nhận yêu cầu xem trang Chính sách và điều khoản (Phần 1 mục 1.4) và trả kết quả.
import * as xuLy from './chinhSach.xuLy.js';

// ==========================================
// CHỨC NĂNG: XEM CHÍNH SÁCH (Phần 1)
// Trả danh sách các điều (số, tên, nội dung) và ngày cập nhật lần cuối.
// ==========================================
export async function xem(req, res) {
  res.json(await xuLy.docChinhSach());
}
