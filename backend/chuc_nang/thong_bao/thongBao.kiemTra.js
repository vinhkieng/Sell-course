// Luật kiểm dữ liệu gửi lên các đường thông báo (Phần 18 mục 18.5).
// GET /api/thong-bao/tat-ca?trang=2: không ghi thì trang 1 (giống lịch sử đơn hàng)
export { schemaLichSu as schemaTrang } from '../don_hang/donHang.kiemTra.js';
// POST /api/thong-bao/12/da-doc: id sai dạng thì 400 như các phần trước (kế hoạch câu K3)
export { schemaIdKhoaHoc as schemaId } from '../quan_ly_khoa_hoc/quanLyKhoaHoc.kiemTra.js';
