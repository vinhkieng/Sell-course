// Gọi máy chủ cho nút Đăng xuất (Phần 3 mục 3.5), cùng tên thư mục backend/chuc_nang/dang_xuat.
import client from './client.js'

// Đăng xuất tự xử lý lỗi bị khóa, không chuyển trang như Phần 1.
export const dangXuat = () => client.post('/tai-khoan/dang-xuat', null, { boQuaBiDayRa: true })
