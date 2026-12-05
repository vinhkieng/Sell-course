// Gọi máy chủ cho khu quản trị khóa học (Phần 19 mục 19.8), cùng tên thư mục backend/chuc_nang/quan_tri_khoa_hoc.
import client from './client.js'

// { so_dem: { tat_ca, dang_ban, bi_an, bi_go }, tong, trang, khoa_hoc }; trangThai: tat-ca, dang-ban, bi-an, bi-go
export const layDanhSachKhoa = (trangThai, trang) =>
  client.get('/quan-tri/khoa-hoc', { params: { trang_thai: trangThai, trang } })

// Chi tiết khóa cho admin: thông tin, bài chưa xóa, lý do, so_dong_lich_su (mục 19.4)
export const layChiTietKhoa = (id) => client.get(`/quan-tri/khoa-hoc/${id}`)

// { tong, trang, lich_su } 20 dòng mỗi trang, mới nhất ở trên (mục 19.7)
export const layLichSuKhoa = (id, trang) => client.get(`/quan-tri/khoa-hoc/${id}/lich-su`, { params: { trang } })

// duLieu: { ly_do, muc, trang_thai_luc_mo: { trang_thai, bi_an_boi } }; trả trạng thái mới { trang_thai, bi_an_boi }
export const anKhoa = (id, duLieu) => client.post(`/quan-tri/khoa-hoc/${id}/an`, duLieu)
export const goKhoa = (id, duLieu) => client.post(`/quan-tri/khoa-hoc/${id}/go-vinh-vien`, duLieu)

// Câu hỏi kèm đáp án đúng của một bài trắc nghiệm: { cau_hoi }
export const layTracNghiemQuanTri = (idBai) => client.get(`/quan-tri/bai-hoc/${idBai}/trac-nghiem`)

// Đường dẫn file: thẻ video, thẻ img và pdfjs-dist tự tải theo đường dẫn, không qua Axios (Phần chung C2)
export const duongVideoQuanTri = (idBai) => `/api/quan-tri/bai-hoc/${idBai}/video`
export const duongTaiLieuQuanTri = (idBai) => `/api/quan-tri/bai-hoc/${idBai}/tai-lieu`
export const duongFileCu = (idDong) => `/api/quan-tri/lich-su/${idDong}/file-cu`
