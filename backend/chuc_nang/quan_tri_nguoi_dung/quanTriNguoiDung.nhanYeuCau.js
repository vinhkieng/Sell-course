// Nhận yêu cầu của khu quản trị người dùng (Phần 21 mục 21.6), gọi xử lý và trả kết quả.
import * as xuLy from './quanTriNguoiDung.xuLy.js';

// ==========================================
// CHỨC NĂNG: DANH SÁCH NGƯỜI DÙNG (mục 21.3)
// Trả { tong, trang, nguoi_dung }.
// ==========================================
export async function danhSach(req, res) {
  res.json(await xuLy.danhSach(req.validated.query));
}

// ==========================================
// CHỨC NĂNG: KHÓA VÀ MỞ KHÓA TÀI KHOẢN (mục 21.4, 21.5)
// Trả trạng thái mới { khoa, ly_do_khoa }.
// ==========================================
export async function khoa(req, res) {
  res.json(await xuLy.khoaTaiKhoan(req.nguoiDung, req.validated.params.id, req.validated.body.ly_do));
}

export async function moKhoa(req, res) {
  res.json(await xuLy.moKhoaTaiKhoan(req.nguoiDung, req.validated.params.id));
}
