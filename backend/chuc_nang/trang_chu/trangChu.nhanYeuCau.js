// Nhận yêu cầu của trang chủ (Phần 9 mục 9.5) và trả kết quả.
import * as xuLy from './trangChu.xuLy.js';

// ==========================================
// CHỨC NĂNG: DỮ LIỆU TRANG CHỦ (Phần 9)
// Trả ba con số, danh mục, 4 khóa nổi bật, 4 khóa mới nhất và 6 chuyên gia; học viên đang xem thì thẻ khóa có cờ
// "Đã sở hữu".
// ==========================================
export async function duLieuTrangChu(req, res) {
  res.json(await xuLy.layDuLieuTrangChu(req.nguoiDung?.id_hoc_vien ?? null));
}

// ==========================================
// CHỨC NĂNG: DANH SÁCH BANNER (Phần 9)
// Trả các banner của khối mở đầu, sắp theo thứ tự. File banner.json hỏng thì báo lỗi 500, trang ẩn khối banner.
// ==========================================
export async function danhSachBanner(req, res) {
  res.json(await xuLy.layBanner());
}
