// Gọi máy chủ cho trang học và hồ sơ học viên (Phần 14 mục 14.8), cùng tên thư mục backend/chuc_nang/trang_hoc.
import client from './client.js'

// Học viên: { id_bai_hoc } bài cần mở, hoặc { khong_kha_dung: true }
export const vaoHoc = (idKhoa) => client.get(`/khoa-hoc/${idKhoa}/vao-hoc`)

// Dữ liệu trang học theo chế độ, hoặc { khong_kha_dung: true }; không được mở bài thì lỗi 404 mã CAN_MUA_KHOA_HOC
export const layBaiHoc = (idKhoa, idBai) => client.get(`/khoa-hoc/${idKhoa}/hoc/${idBai}`)

// Học viên có quyền học: vị trí đang xem của bài video (giây, số nguyên)
export const guiViTri = (idBai, giay) => client.post(`/bai-hoc/${idBai}/vi-tri`, { giay })

// Học viên: { khoa_hoc_cua_toi, tien_do_hoc } của hồ sơ (mục 14.7)
export const layKhoaHocCuaToi = () => client.get('/hoc-vien/khoa-hoc-cua-toi')

// Đường dẫn file: thẻ video và pdfjs-dist tự tải theo đường dẫn, không qua Axios (Phần chung C2)
export const duongVideo = (idBai) => `/api/bai-hoc/${idBai}/video`
export const duongTaiLieu = (idBai, taiVe = false) => `/api/bai-hoc/${idBai}/tai-lieu${taiVe ? '?tai_ve=1' : ''}`
