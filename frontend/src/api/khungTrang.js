// Gọi máy chủ cho khung trang dùng chung (Phần 1 mục 1.4), cùng tên thư mục backend/chuc_nang/khung_trang.
import client from './client.js'

// { dang_nhap: false } hoặc thông tin người đang đăng nhập
export const layNguoiXem = () => client.get('/tai-khoan/toi')
export const layMenuDanhMuc = () => client.get('/danh-muc/menu')
export const layCongThanhToan = () => client.get('/cong-thanh-toan/mac-dinh')
export const laySoChoXuLy = () => client.get('/quan-tri/so-cho-xu-ly')
