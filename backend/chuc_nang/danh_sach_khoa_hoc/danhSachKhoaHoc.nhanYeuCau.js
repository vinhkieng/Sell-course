// Nhận yêu cầu của trang danh sách khóa học (Phần 10 mục 10.5) và trả kết quả.
import * as xuLy from './danhSachKhoaHoc.xuLy.js';

// ==========================================
// CHỨC NĂNG: DANH SÁCH KHÓA HỌC (Phần 10)
// Trả { khoa_hoc, tong }: 9 khóa của trang đang xem và tổng số khóa thỏa từ khóa, danh mục, khoảng giá.
// ==========================================
export async function danhSach(req, res) {
  res.json(await xuLy.layDanhSach(req.validated.query, req.nguoiDung?.id_hoc_vien ?? null));
}
