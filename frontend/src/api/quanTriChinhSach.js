// Gọi máy chủ cho trang Chính sách của khu quản trị (Phần 24 mục 24.5), cùng tên thư mục backend/chuc_nang/quan_tri_chinh_sach.
// Các đường thay đổi gửi kèm phien_ban trang đang có và trả lại toàn bộ chính sách mới { cac_dieu, phien_ban, cap_nhat_luc }.
import client from './client.js'

export const layChinhSachQuanTri = () => client.get('/quan-tri/chinh-sach')
export const layLichSuChinhSach = (trang) => client.get('/quan-tri/chinh-sach/lich-su', { params: { trang } })
export const themDieu = (ten, noiDung, phienBan) =>
  client.post('/quan-tri/chinh-sach/dieu', { ten, noi_dung: noiDung, phien_ban: phienBan })
export const suaDieu = (so, ten, noiDung, phienBan) =>
  client.put(`/quan-tri/chinh-sach/dieu/${so}`, { ten, noi_dung: noiDung, phien_ban: phienBan })
export const xoaDieu = (so, phienBan) => client.delete(`/quan-tri/chinh-sach/dieu/${so}`, { data: { phien_ban: phienBan } })
export const doiThuTuDieu = (so, huong, phienBan) =>
  client.post(`/quan-tri/chinh-sach/dieu/${so}/doi-thu-tu`, { huong, phien_ban: phienBan })
