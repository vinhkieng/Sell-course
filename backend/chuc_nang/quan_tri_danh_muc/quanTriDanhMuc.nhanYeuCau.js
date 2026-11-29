// Nhận yêu cầu của trang Danh mục ở khu quản trị (Phần 6 mục 6.6) và trả kết quả.
import * as xuLy from './quanTriDanhMuc.xuLy.js';

// ==========================================
// CHỨC NĂNG: XEM BẢNG DANH MỤC (Phần 6)
// Trả một trang 20 dòng: { danh_sach, tong, trang }.
// ==========================================
export async function danhSach(req, res) {
  res.json(await xuLy.layTrang(req.validated.query.trang));
}

// ==========================================
// CHỨC NĂNG: THÊM DANH MỤC (Phần 6)
// Thêm xong trả 201 kèm danh mục mới { id, ten }.
// ==========================================
export async function them(req, res) {
  res.status(201).json(await xuLy.them(req.validated.body.ten));
}

// ==========================================
// CHỨC NĂNG: SỬA TÊN DANH MỤC (Phần 6)
// Trả danh mục sau khi đổi tên { id, ten }.
// ==========================================
export async function doiTen(req, res) {
  res.json(await xuLy.doiTen(req.validated.params.id, req.validated.body.ten));
}

// ==========================================
// CHỨC NĂNG: XÓA DANH MỤC (Phần 6)
// Xóa xong trả 200 không kèm nội dung.
// ==========================================
export async function xoa(req, res) {
  await xuLy.xoa(req.validated.params.id);
  res.status(200).end();
}

// ==========================================
// CHỨC NĂNG: GỘP DANH MỤC (Phần 6)
// Giao các danh mục đã tích, tên mới và admin đang làm cho phần luật; trả danh mục sau khi gộp { id, ten }.
// ==========================================
export async function gop(req, res) {
  const { ids, ten_moi: tenMoi } = req.validated.body;
  res.json(await xuLy.gop(ids, tenMoi, req.nguoiDung.id));
}
