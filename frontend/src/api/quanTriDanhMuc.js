// Gọi máy chủ cho trang Danh mục ở khu quản trị (Phần 6 mục 6.6), cùng tên thư mục backend/chuc_nang/quan_tri_danh_muc.
import client from './client.js'

export const layTrangDanhMuc = (trang) => client.get('/quan-tri/danh-muc', { params: { trang } })
export const themDanhMuc = (ten) => client.post('/quan-tri/danh-muc', { ten })
export const doiTenDanhMuc = (id, ten) => client.put(`/quan-tri/danh-muc/${id}`, { ten })
export const xoaDanhMuc = (id) => client.delete(`/quan-tri/danh-muc/${id}`)
export const gopDanhMuc = (ids, tenMoi) => client.post('/quan-tri/danh-muc/gop', { ids, ten_moi: tenMoi })
