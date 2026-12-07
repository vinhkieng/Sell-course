// Gọi máy chủ cho khu quản trị đơn hàng (Phần 22 mục 22.6), cùng tên thư mục backend/chuc_nang/quan_tri_don_hang.
import client from './client.js'

// { so_dem, tong, trang, don_hang }; loc: tat-ca, da-thanh-toan, cho-thanh-toan, that-bai, het-han; tuKhoa rỗng thì không gửi
export const layDanhSachDonHang = (tuKhoa, loc, trang) =>
  client.get('/quan-tri/don-hang', { params: { tu_khoa: tuKhoa || undefined, trang_thai: loc, trang } })

// Dữ liệu hộp "Chi tiết đơn hàng"
export const layChiTietDonHang = (id) => client.get(`/quan-tri/don-hang/${id}`)

// Ghi hoàn tiền một khóa (id dòng chi tiết đơn); trả lại dữ liệu hộp chi tiết của đơn
export const hoanTienKhoaHoc = (idChiTiet) => client.post(`/quan-tri/chi-tiet-don-hang/${idChiTiet}/hoan-tien`)
