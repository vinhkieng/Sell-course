// Gọi máy chủ cho trang chi tiết khóa học (Phần 11 mục 11.6), cùng tên thư mục backend/chuc_nang/chi_tiet_khoa_hoc.
import client from './client.js'

// Trả dữ liệu trang theo người đang xem, hoặc { khong_kha_dung: true }; không được xem thì lỗi 404
export const layChiTietKhoaHoc = (id) => client.get(`/khoa-hoc/${id}`)

// Câu hỏi kèm đáp án đúng của một bài trắc nghiệm, chỉ chủ khóa và admin (hộp xem bài trắc nghiệm, mục 11.3)
export const layTracNghiemXem = (idKhoa, idBai) => client.get(`/khoa-hoc/${idKhoa}/bai/${idBai}/trac-nghiem-xem`)
