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

// ===== Giỏ hàng (Phần 12) =====

// Xóa khỏi giỏ của học viên các khóa đã bị xóa (Phần 12 mục 12.5)
export async function xoaKhoaDaXoa(idHocVien) {
  await pool.query(
    `DELETE g FROM gio_hang g JOIN khoa_hoc kh ON kh.id = g.id_khoa_hoc
      WHERE g.id_hoc_vien = ? AND kh.da_xoa = 1`,
    [idHocVien],
  );
}

// Thêm một khóa; đã có trong giỏ thì không thêm (ràng buộc không trùng) và trả false
export async function them(idHocVien, idKhoaHoc) {
  const [kq] = await pool.query('INSERT IGNORE INTO gio_hang (id_hoc_vien, id_khoa_hoc) VALUES (?, ?)', [
    idHocVien,
    idKhoaHoc,
  ]);
  return kq.affectedRows === 1;
}

export async function xoaMot(idHocVien, idKhoaHoc) {
  await pool.query('DELETE FROM gio_hang WHERE id_hoc_vien = ? AND id_khoa_hoc = ?', [idHocVien, idKhoaHoc]);
}

export async function xoaHet(idHocVien) {
  await pool.query('DELETE FROM gio_hang WHERE id_hoc_vien = ?', [idHocVien]);
}

// Gộp giỏ tạm (Phần 12 mục 12.3, kế hoạch câu K3): thêm các khóa chưa xóa theo đúng thứ tự trong danh sách
// (khóa thêm sau vào giỏ tạm có id dòng lớn hơn, đứng trước khi hiện); id không có, khóa đã xóa bị bỏ;
// khóa đã có trong giỏ thì bỏ qua nhờ ràng buộc không trùng.
export async function gop(idHocVien, ids) {
  if (ids.length === 0) return;
  await pool.query(
    `INSERT IGNORE INTO gio_hang (id_hoc_vien, id_khoa_hoc)
     SELECT ?, kh.id FROM khoa_hoc kh WHERE kh.id IN (?) AND kh.da_xoa = 0 ORDER BY FIELD(kh.id, ?)`,
    [idHocVien, ids, ids],
  );
}

// Xóa khỏi giỏ của học viên các khóa của một đơn vừa thanh toán xong (Phần 13 mục 13.6)
export async function xoaKhoaCuaDon(idHocVien, idDonHang, conn = pool) {
  await conn.query(
    `DELETE g FROM gio_hang g JOIN chi_tiet_don_hang ct ON ct.id_khoa_hoc = g.id_khoa_hoc
      WHERE g.id_hoc_vien = ? AND ct.id_don_hang = ?`,
    [idHocVien, idDonHang],
  );
}
