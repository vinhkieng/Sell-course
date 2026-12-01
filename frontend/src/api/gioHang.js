// Gọi máy chủ cho giỏ hàng (Phần 12 mục 12.5), cùng tên thư mục backend/chuc_nang/gio_hang.
import client from './client.js'

// Học viên: { khoa_hoc, so_khoa_trong_gio }
export const layGioHang = () => client.get('/gio-hang')
// Học viên: các đường ghi trả { so_khoa_trong_gio }
export const themVaoGio = (idKhoaHoc) => client.post('/gio-hang', { id_khoa_hoc: idKhoaHoc })
export const xoaKhoiGio = (idKhoaHoc) => client.delete(`/gio-hang/${idKhoaHoc}`)
export const xoaTatCaGio = () => client.delete('/gio-hang')
export const gopGioTam = (ids) => client.post('/gio-hang/gop', { ids_khoa_hoc: ids })
// Khách: { khoa_hoc } thông tin hiện tại của các khóa trong giỏ tạm
export const xemGioTam = (ids) => client.post('/gio-hang/xem-tam', { ids_khoa_hoc: ids })
