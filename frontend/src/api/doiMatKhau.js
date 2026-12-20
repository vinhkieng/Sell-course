// Gọi máy chủ cho trang đổi mật khẩu (Phần 5 mục 5.5), cùng tên thư mục backend/chuc_nang/doi_mat_khau.
import client from './client.js'

export const kiemTraMatKhauHienTai = (matKhau) =>
  client.post('/ho-so/doi-mat-khau/kiem-tra', { mat_khau_hien_tai: matKhau })

// duLieu: { mat_khau_moi, xac_nhan }
export const doiMatKhau = (duLieu) => client.post('/ho-so/doi-mat-khau', duLieu)
