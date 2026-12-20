// Nhận yêu cầu đổi mật khẩu hai bước (Phần 5 mục 5.5) và trả kết quả.
import { dauPhien } from '../../lib/luotDoiTaiKhoan.js';
import * as xuLy from './doiMatKhau.xuLy.js';

// ==========================================
// CHỨC NĂNG: ĐỔI MẬT KHẨU, BƯỚC 1 (Phần 5)
// Giao mật khẩu hiện tại cho phần luật so; đúng thì trả 200 để trang sang bước 2.
// ==========================================
export async function kiemTraMatKhauHienTai(req, res) {
  await xuLy.kiemTraMatKhauHienTai(req.nguoiDung.id, dauPhien(req), req.validated.body.mat_khau_hien_tai);
  res.status(200).end();
}

// ==========================================
// CHỨC NĂNG: ĐỔI MẬT KHẨU, BƯỚC 2 (Phần 5)
// Giao mật khẩu mới cho phần luật; đổi xong trả 200.
// ==========================================
export async function doiMatKhau(req, res) {
  await xuLy.doiMatKhau(req.nguoiDung.id, dauPhien(req), req.validated.body.mat_khau_moi);
  res.status(200).end();
}
