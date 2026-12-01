// Câu SQL của bảng gio_hang.
import pool from '../database/db.js';

export async function demTheoHocVien(idHocVien) {
  const [[dong]] = await pool.query('SELECT COUNT(*) AS so FROM gio_hang WHERE id_hoc_vien = ?', [
    idHocVien,
  ]);
  return dong.so;
}

// Khóa đã có trong giỏ của học viên chưa (nút "Đã có trong giỏ - Xem giỏ hàng", Phần 11 mục 11.3)
export async function coTrongGio(idHocVien, idKhoaHoc) {
  const [[dong]] = await pool.query(
    'SELECT EXISTS(SELECT 1 FROM gio_hang WHERE id_hoc_vien = ? AND id_khoa_hoc = ?) AS co',
    [idHocVien, idKhoaHoc],
  );
  return dong.co === 1;
}

// Xóa khóa khỏi giỏ của mọi học viên (khi người cung cấp xóa khóa, Phần 8 mục 8.4)
export async function xoaTheoKhoaHoc(idKhoaHoc, conn = pool) {
  await conn.query('DELETE FROM gio_hang WHERE id_khoa_hoc = ?', [idKhoaHoc]);
}
