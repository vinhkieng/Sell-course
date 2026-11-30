// Nhận yêu cầu của mục "Quản lý khóa học" ở hồ sơ và trang quản lý khóa (Phần 8 mục 8.5), gọi phần luật, trả kết quả.
import * as xuLy from './quanLyKhoaHoc.xuLy.js';

// ==========================================
// CHỨC NĂNG: DANH SÁCH KHÓA CỦA TÔI (Phần 8)
// Trả { co_du_ho_so, khoa_hoc: [...] }.
// ==========================================
export async function danhSachKhoaCuaToi(req, res) {
  res.json(await xuLy.danhSachKhoaCuaToi(req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT KHÓA ĐỂ SỬA (Phần 8)
// Khóa của người khác hoặc đã xóa trả 404.
// ==========================================
export async function chiTietKhoa(req, res) {
  res.json(await xuLy.chiTietKhoa(req.nguoiDung, req.validated.params.id));
}

// ==========================================
// CHỨC NĂNG: ĐĂNG THAY ĐỔI (Phần 8)
// Đăng xong trả 200 kèm { id }.
// ==========================================
export async function dangThayDoi(req, res) {
  res.json(await xuLy.dangThayDoi(req.nguoiDung, req.validated.params.id, req.validated.body));
}

// ==========================================
// CHỨC NĂNG: TỰ ẨN, ĐĂNG LẠI, XÓA KHÓA (Phần 8)
// Xong trả 200 không có nội dung.
// ==========================================
export async function tuAnKhoa(req, res) {
  await xuLy.tuAnKhoa(req.nguoiDung, req.validated.params.id);
  res.status(200).end();
}

export async function dangLaiKhoa(req, res) {
  await xuLy.dangLaiKhoa(req.nguoiDung, req.validated.params.id);
  res.status(200).end();
}

export async function xoaKhoa(req, res) {
  await xuLy.xoaKhoa(req.nguoiDung, req.validated.params.id);
  res.status(200).end();
}
