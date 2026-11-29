// Gọi máy chủ cho trang đăng ký (Phần 2 mục 2.5), cùng tên thư mục backend/chuc_nang/dang_ky.
import client from './client.js'

// Thành công trả 201 không kèm nội dung
export const dangKy = (duLieu) => client.post('/tai-khoan/dang-ky', duLieu)
