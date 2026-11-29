// Gọi máy chủ cho trang đăng nhập và trang xác nhận đăng nhập (Phần 3 mục 3.5), cùng tên thư mục backend/chuc_nang/dang_nhap.
import client from './client.js'

// Đăng nhập tự xử lý lỗi bị khóa ngay trên trang, không chuyển trang như Phần 1.
export const dangNhap = (duLieu) =>
  client.post('/tai-khoan/dang-nhap', duLieu, { boQuaBiDayRa: true })
export const xacNhanDangNhap = (ma) => client.post('/tai-khoan/xac-nhan-dang-nhap', { ma })
export const guiLaiMaDangNhap = () => client.post('/tai-khoan/gui-lai-ma-dang-nhap')
