// Câu SQL của bảng bao_cao_danh_gia. Phần 16 thêm phiếu; Phần 20 thêm phần admin xử lý vào đây.
import pool from '../database/db.js';

// Thêm phiếu báo cáo đánh giá (Phần 16 mục 16.6), chụp số sao và nhận xét của đánh giá ngay trong cùng câu lệnh nên
// đúng nội dung lúc báo cáo. Học viên đã báo cáo đánh giá này rồi thì MySQL báo trùng khóa
// uq_bao_cao_danh_gia_id_hoc_vien_id_danh_gia (ER_DUP_ENTRY), nơi gọi tự đổi thành lỗi 409.
export async function themPhieu({ idDanhGia, idHocVien, lyDo, ghiChu }) {
  await pool.query(
    `INSERT INTO bao_cao_danh_gia (id_danh_gia, id_hoc_vien, ly_do, ghi_chu, so_sao_luc_bao_cao, nhan_xet_luc_bao_cao)
     SELECT id, ?, ?, ?, so_sao, nhan_xet FROM danh_gia WHERE id = ?`,
    [idHocVien, lyDo, ghiChu, idDanhGia],
  );
}
