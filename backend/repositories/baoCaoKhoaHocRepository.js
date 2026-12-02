// Câu SQL của bảng bao_cao_khoa_hoc. Phần 16, 20 thêm vào đây.
import pool from '../database/db.js';

// Khóa còn phiếu báo cáo chưa xử lý (bien_phap_xu_ly trống): phiếu về phần giới thiệu khóa hoặc về bất kỳ bài
// nào của khóa, kể cả bài đã xóa (Phần 8 mục 8.4)
export async function coPhieuChuaXuLy(idKhoaHoc, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT EXISTS(
       SELECT 1 FROM bao_cao_khoa_hoc
        WHERE bien_phap_xu_ly IS NULL
          AND (id_khoa_hoc = ? OR id_bai_hoc IN (SELECT id FROM bai_hoc WHERE id_khoa_hoc = ?))) AS co`,
    [idKhoaHoc, idKhoaHoc],
  );
  return dong.co === 1;
}

// Học viên đang có phiếu chờ xử lý ở đúng bài này: liên kết "Báo cáo bài học này" thành chữ mờ (Phần 14 mục 14.4)
export async function coPhieuChoBai(idHocVien, idBaiHoc) {
  const [[dong]] = await pool.query(
    'SELECT EXISTS(SELECT 1 FROM bao_cao_khoa_hoc WHERE id_hoc_vien = ? AND bai_hoc_dang_cho_xu_ly = ?) AS co',
    [idHocVien, idBaiHoc],
  );
  return dong.co === 1;
}
