// Gọi máy chủ cho khu quản trị yêu cầu rút tiền (Phần 23 mục 23.5), cùng tên thư mục backend/chuc_nang/quan_tri_rut_tien.
import client from './client.js'

// { so_dem, tong, trang, yeu_cau }; loc: tat-ca, cho-duyet, da-chuyen, tu-choi
export const layDanhSachRutTien = (loc, trang) => client.get('/quan-tri/rut-tien', { params: { trang_thai: loc, trang } })

// "Đã chuyển"; maGiaoDich rỗng thì máy chủ lưu NULL. Trả { id, trang_thai }
export const xacNhanDaChuyen = (id, maGiaoDich) =>
  client.post(`/quan-tri/rut-tien/${id}/da-chuyen`, { ma_giao_dich: maGiaoDich })

// "Từ chối" kèm lý do. Trả { id, trang_thai }
export const tuChoiYeuCauRut = (id, lyDo) => client.post(`/quan-tri/rut-tien/${id}/tu-choi`, { ly_do: lyDo })
