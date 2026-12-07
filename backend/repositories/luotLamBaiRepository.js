// Câu SQL của bảng luot_lam_bai: Phần 8 chấm, xóa lượt khi sửa bài; Phần 15 học viên làm bài.
import pool from '../database/db.js';

// Đoạn SQL "lượt đã hết giờ" (Phần 15 mục 15.4: thời gian còn lại bằng 0), so bằng NOW() của MySQL. ll là bí danh của
// luot_lam_bai, bh là bí danh của bai_hoc của lượt đó. Phần 8 (chấm lượt khi sửa bài) và Phần 22 (tiến độ) dùng chung.
export const SQL_LUOT_HET_GIO = 'll.thoi_diem_bat_dau + INTERVAL bh.thoi_gian_lam_bai MINUTE <= NOW()';

// Các lượt đang làm của một bài, kèm het_gio (1 khi đã quá thời gian làm bài), khóa dòng
export async function layTheoBai(idBaiHoc, conn) {
  const [rows] = await conn.query(
    `SELECT ll.id, ll.id_hoc_vien, ll.cau_tra_loi, ${SQL_LUOT_HET_GIO} AS het_gio
       FROM luot_lam_bai ll JOIN bai_hoc bh ON bh.id = ll.id_bai_hoc
      WHERE ll.id_bai_hoc = ? FOR UPDATE OF ll`,
    [idBaiHoc],
  );
  return rows;
}

export async function xoaTheoBai(idBaiHoc, conn = pool) {
  await conn.query('DELETE FROM luot_lam_bai WHERE id_bai_hoc = ?', [idBaiHoc]);
}

// ===== Học viên làm bài (Phần 15) =====

// Tạo lượt mới nếu học viên chưa có lượt ở bài này; đã có thì giữ nguyên. Chạy trước khi khóa dòng để hai lần bấm
// bắt đầu cùng lúc không sinh hai lượt và không kẹt khóa giữa hai giao dịch.
export async function taoNeuChuaCo(idHocVien, idBaiHoc, conn) {
  await conn.query(
    'INSERT INTO luot_lam_bai (id_hoc_vien, id_bai_hoc) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id',
    [idHocVien, idBaiHoc],
  );
}

// Lượt của học viên ở một bài, khóa dòng, kèm số giây đã qua tính bằng NOW() của MySQL (Phần chung C10). Không có thì null.
export async function khoaLuot(idHocVien, idBaiHoc, conn) {
  const [[luot]] = await conn.query(
    `SELECT id, id_hoc_vien, cau_tra_loi, TIMESTAMPDIFF(SECOND, thoi_diem_bat_dau, NOW()) AS giay_da_qua
       FROM luot_lam_bai WHERE id_hoc_vien = ? AND id_bai_hoc = ? FOR UPDATE`,
    [idHocVien, idBaiHoc],
  );
  return luot ?? null;
}

// Lưu một câu: chỉ đổi đúng khóa "<số thứ tự>" trong cột JSON, chọn lại thì ghi đè
export async function luuMotCau(idLuot, soThuTu, luaChon, conn) {
  await conn.query('UPDATE luot_lam_bai SET cau_tra_loi = JSON_SET(cau_tra_loi, ?, ?) WHERE id = ?', [
    `$."${soThuTu}"`,
    luaChon,
    idLuot,
  ]);
}

export async function xoa(idLuot, conn) {
  await conn.query('DELETE FROM luot_lam_bai WHERE id = ?', [idLuot]);
}
