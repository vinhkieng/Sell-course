// Nhận yêu cầu của trang chủ (Phần 9 mục 9.5) và trả kết quả.
import * as xuLy from './trangChu.xuLy.js';

// ==========================================
// CHỨC NĂNG: DỮ LIỆU TRANG CHỦ (Phần 9)
// Trả ba con số, danh mục, 4 khóa nổi bật, 4 khóa mới nhất và mọi chuyên gia đủ điều kiện; học viên đang xem thì thẻ khóa có cờ
// "Đã sở hữu", người cung cấp đang xem thì khóa của mình có cờ "Khóa học của tôi".
// ==========================================
export async function duLieuTrangChu(req, res) {
  res.json(await xuLy.layDuLieuTrangChu(nguoiXemThe(req.nguoiDung)));
}

// ==========================================
// DÙNG CHUNG: NGƯỜI XEM THẺ KHÓA (trang danh sách khóa học Phần 10 dùng lại)
// Trả { idHocVien, idNguoiCungCap } của người đang đăng nhập, null với vai trò không có.
// ==========================================
export function nguoiXemThe(nguoiDung) {
  return { idHocVien: nguoiDung?.id_hoc_vien ?? null, idNguoiCungCap: nguoiDung?.id_nguoi_cung_cap ?? null };
}

// ==========================================
// CHỨC NĂNG: DANH SÁCH BANNER (Phần 9)
// Trả các banner của khối mở đầu, sắp theo thứ tự. File banner.json hỏng thì báo lỗi 500, trang ẩn khối banner.
// ==========================================
export async function danhSachBanner(req, res) {
  res.json(await xuLy.layBanner());
}
