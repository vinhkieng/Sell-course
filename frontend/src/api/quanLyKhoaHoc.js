// Gọi máy chủ cho quản lý khóa học (Phần 8 mục 8.5), cùng tên thư mục backend/chuc_nang/quan_ly_khoa_hoc.
// File tạm khi thay file hoặc thêm bài dùng lại api/taoKhoaHoc.js.
import client from './client.js'

// { co_du_ho_so, khoa_hoc: [{ id, ten_khoa_hoc, anh_bia, trang_thai, bi_an_boi, ly_do_an, so_bai, gia_ban, link_gioi_thieu }] }
export const layKhoaCuaToi = () => client.get('/nguoi-cung-cap/khoa-hoc')

// Thông tin khóa, các bài chưa xóa, các cờ co_nguoi_mua, co_don_chua_thanh_toan_24h, co_bao_cao_chua_xu_ly, co_the_doi_gia
export const layChiTietKhoa = (id) => client.get(`/nguoi-cung-cap/khoa-hoc/${id}`)

// Đăng thay đổi; duLieu theo mục 8.5 của đặc tả. Trả { id }
export const dangThayDoi = (id, duLieu) => client.put(`/nguoi-cung-cap/khoa-hoc/${id}`, duLieu)

export const tuAnKhoa = (id) => client.post(`/nguoi-cung-cap/khoa-hoc/${id}/an`)
export const dangLaiKhoa = (id) => client.post(`/nguoi-cung-cap/khoa-hoc/${id}/dang-lai`, { cam_ket: true })
export const xoaKhoa = (id) => client.delete(`/nguoi-cung-cap/khoa-hoc/${id}`)
