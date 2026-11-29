// Gọi máy chủ cho trang Chính sách và điều khoản (Phần 1 mục 1.4), cùng tên thư mục backend/chuc_nang/chinh_sach.
import client from './client.js'

export const layChinhSach = () => client.get('/chinh-sach')
