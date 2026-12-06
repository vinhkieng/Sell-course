// Gọi máy chủ cho khu quản trị người dùng (Phần 21 mục 21.6), cùng tên thư mục backend/chuc_nang/quan_tri_nguoi_dung.
import client from './client.js'

// { tong, trang, nguoi_dung }; vaiTro: tat-ca, hoc-vien, nguoi-cung-cap, admin; tuKhoa rỗng thì không gửi
export const layDanhSachNguoiDung = (tuKhoa, vaiTro, trang) =>
  client.get('/quan-tri/nguoi-dung', { params: { tu_khoa: tuKhoa || undefined, vai_tro: vaiTro, trang } })

// Trả { khoa, ly_do_khoa }
export const khoaTaiKhoan = (id, lyDo) => client.post(`/quan-tri/nguoi-dung/${id}/khoa`, { ly_do: lyDo })
export const moKhoaTaiKhoan = (id) => client.post(`/quan-tri/nguoi-dung/${id}/mo-khoa`)
