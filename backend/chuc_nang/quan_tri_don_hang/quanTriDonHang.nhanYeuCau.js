// Nhận yêu cầu của khu quản trị đơn hàng (Phần 22 mục 22.6), gọi xử lý và trả kết quả.
import * as xuLy from './quanTriDonHang.xuLy.js';

// ==========================================
// CHỨC NĂNG: DANH SÁCH ĐƠN HÀNG (mục 22.3)
// Trả { so_dem, tong, trang, don_hang }.
// ==========================================
export async function danhSach(req, res) {
  res.json(await xuLy.danhSach(req.validated.query));
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT ĐƠN HÀNG (mục 22.4)
// Trả dữ liệu hộp "Chi tiết đơn hàng".
// ==========================================
export async function chiTiet(req, res) {
  res.json(await xuLy.chiTiet(req.validated.params.id));
}

// ==========================================
// CHỨC NĂNG: HOÀN TIỀN MỘT KHÓA (mục 22.5)
// Trả dữ liệu hộp chi tiết của đơn sau khi đã ghi hoàn tiền, để trang vẽ lại ngay.
// ==========================================
export async function hoanTien(req, res) {
  res.json(await xuLy.hoanTien(req.nguoiDung, req.validated.params.id));
}
