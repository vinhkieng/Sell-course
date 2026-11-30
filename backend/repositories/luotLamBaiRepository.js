// Câu SQL của bảng luot_lam_bai. Phần 15 thêm vào đây.
import pool from '../database/db.js';

// Các lượt đang làm của một bài, kèm het_gio (1 khi đã quá thời gian làm bài, so bằng NOW() của MySQL), khóa dòng
export async function layTheoBai(idBaiHoc, conn) {
  const [rows] = await conn.query(
    `SELECT ll.id, ll.id_hoc_vien, ll.cau_tra_loi,
            ll.thoi_diem_bat_dau + INTERVAL bh.thoi_gian_lam_bai MINUTE <= NOW() AS het_gio
       FROM luot_lam_bai ll JOIN bai_hoc bh ON bh.id = ll.id_bai_hoc
      WHERE ll.id_bai_hoc = ? FOR UPDATE OF ll`,
    [idBaiHoc],
  );
  return rows;
}

export async function xoaTheoBai(idBaiHoc, conn = pool) {
  await conn.query('DELETE FROM luot_lam_bai WHERE id_bai_hoc = ?', [idBaiHoc]);
}
