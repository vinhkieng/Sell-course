// Nhận yêu cầu ghi nhớ link giới thiệu (Phần 11 mục 11.6) và ghi cookie ava_gioi_thieu.
import { docGhiNho, ghiGhiNho } from '../../lib/ghiNhoGioiThieu.js';
import * as xuLy from './gioiThieu.xuLy.js';

// ==========================================
// CHỨC NĂNG: GHI NHỚ LINK GIỚI THIỆU (Phần 11)
// Luôn trả 200 với nội dung rỗng; chỉ ghi lại cookie khi có thay đổi (bị bỏ qua thì ghi nhớ cũ giữ nguyên).
// ==========================================
export async function ghiNho(req, res) {
  const ghiNhoMoi = await xuLy.ghiNho(docGhiNho(req), req.validated.body);
  if (ghiNhoMoi) ghiGhiNho(res, ghiNhoMoi);
  res.json({});
}
