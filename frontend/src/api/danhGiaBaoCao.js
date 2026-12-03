// Gọi máy chủ cho đánh giá và báo cáo phía học viên (Phần 16 mục 16.8), cùng tên thư mục backend/chuc_nang/danh_gia_bao_cao.
import client from './client.js'

// Tải thêm đánh giá hợp lệ: trả { danh_sach, so_danh_gia } (nút "Xem thêm đánh giá")
export const taiThemDanhGia = (idKhoa, tu, so) => client.get(`/khoa-hoc/${idKhoa}/danh-gia`, { params: { tu, so } })

// Viết hoặc sửa đánh giá của tôi: { so_sao, nhan_xet }; trả { moi, danh_gia } (moi đúng khi vừa viết lần đầu)
export const luuDanhGiaCuaToi = (idKhoa, duLieu) => client.put(`/khoa-hoc/${idKhoa}/danh-gia-cua-toi`, duLieu)

// Báo cáo một đánh giá: { ly_do, ghi_chu }
export const baoCaoDanhGia = (idDanhGia, duLieu) => client.post(`/danh-gia/${idDanhGia}/bao-cao`, duLieu)

// Báo cáo khóa học: { gioi_thieu, bai: [id], ly_do, ghi_chu }; trả { bao_cao_cho: { gioi_thieu, bai } }
export const baoCaoKhoaHoc = (idKhoa, duLieu) => client.post(`/khoa-hoc/${idKhoa}/bao-cao`, duLieu)
