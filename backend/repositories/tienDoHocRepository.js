// Câu SQL của bảng tien_do_hoc. Phần 14, 15, 22 thêm vào đây.
import pool from '../database/db.js';
import { SQL_LUOT_HET_GIO } from './luotLamBaiRepository.js';

// Tiến độ của một học viên ở nhiều khóa cho hộp chi tiết đơn của admin (Phần 22 mục 22.4, 22.5): mỗi khóa có tổng số
// bài chưa xóa và số bài chưa xóa đã học xong (Phần 14 mục 14.5). Bài trắc nghiệm còn lượt đã hết giờ mà chưa chấm cũng
// tính là xong; mỗi bài đếm một lần. Chỉ đọc, không chấm, không xóa lượt. Khóa không còn bài chưa xóa thì không có dòng.
// Trả [{ id_khoa_hoc, tong_so_bai, so_bai_xong }].
export async function layTienDoNhieuKhoa(idHocVien, cacIdKhoa) {
  const [rows] = await pool.query(
    `SELECT bh.id_khoa_hoc, COUNT(*) AS tong_so_bai,
            CAST(SUM(
              EXISTS(SELECT 1 FROM tien_do_hoc td WHERE td.id_hoc_vien = ? AND td.id_bai_hoc = bh.id AND td.da_hoc_xong = 1)
              OR EXISTS(SELECT 1 FROM luot_lam_bai ll WHERE ll.id_hoc_vien = ? AND ll.id_bai_hoc = bh.id AND ${SQL_LUOT_HET_GIO})
            ) AS UNSIGNED) AS so_bai_xong
       FROM bai_hoc bh
      WHERE bh.id_khoa_hoc IN (?) AND bh.da_xoa = 0
      GROUP BY bh.id_khoa_hoc`,
    [idHocVien, idHocVien, cacIdKhoa],
  );
  return rows;
}

// Tiến độ của học viên ở các bài chưa xóa của một khóa: bài đã học xong, điểm cao nhất bài trắc nghiệm
// (Phần 11 mục 11.6) và vị trí xem cũ (Phần 14). Bài chưa mở lần nào thì không có dòng.
export async function layTheoKhoa(idHocVien, idKhoaHoc) {
  const [rows] = await pool.query(
    `SELECT td.id_bai_hoc, td.da_hoc_xong, td.diem_cao_nhat, td.vi_tri_xem_cu
       FROM tien_do_hoc td JOIN bai_hoc bh ON bh.id = td.id_bai_hoc
      WHERE td.id_hoc_vien = ? AND bh.id_khoa_hoc = ? AND bh.da_xoa = 0
      ORDER BY td.id_bai_hoc`,
    [idHocVien, idKhoaHoc],
  );
  return rows;
}

// Thay video một bài: học viên chưa xong bài đó xem lại từ đầu; bài đã xong vẫn xong (Phần 8 mục 8.4)
export async function datLaiViTriVideo(idBaiHoc, conn = pool) {
  await conn.query(
    'UPDATE tien_do_hoc SET moc_luu_video = 0, vi_tri_xem_cu = 0 WHERE id_bai_hoc = ? AND da_hoc_xong = 0',
    [idBaiHoc],
  );
}

// Chấm xong một lượt trắc nghiệm: đánh dấu học xong, giữ điểm cao hơn giữa điểm cũ và điểm lần này.
// Học viên tự nộp thì lan_mo_gan_nhat = NOW() (Phần 15 mục 15.4); lượt hết giờ bị chấm do người cung cấp sửa bài
// (capNhatLanMo = false) thì giữ nguyên lan_mo_gan_nhat vì học viên không mở bài.
export async function luuKetQuaTracNghiem(idHocVien, idBaiHoc, diem, conn = pool, { capNhatLanMo = true } = {}) {
  await conn.query(
    `INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong, diem_cao_nhat) VALUES (?, ?, 1, ?) AS moi
     ON DUPLICATE KEY UPDATE ${capNhatLanMo ? 'lan_mo_gan_nhat = NOW(), ' : ''}da_hoc_xong = 1,
       diem_cao_nhat = GREATEST(COALESCE(tien_do_hoc.diem_cao_nhat, 0), moi.diem_cao_nhat)`,
    [idHocVien, idBaiHoc, diem],
  );
}

// Điểm cao nhất của học viên ở một bài trắc nghiệm (số), chưa có thì null (Phần 15)
export async function layDiemCaoNhat(idHocVien, idBaiHoc, conn = pool) {
  const [[dong]] = await conn.query(
    'SELECT diem_cao_nhat FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ?',
    [idHocVien, idBaiHoc],
  );
  return dong?.diem_cao_nhat == null ? null : Number(dong.diem_cao_nhat);
}

// ===== Trang học (Phần 14) =====

// Mở một bài: tạo hoặc cập nhật dòng, lan_mo_gan_nhat = NOW(); xongNgay (bài tài liệu) thì đánh dấu học xong.
// Đã xong thì giữ xong (mục 14.5).
export async function ghiLanMo(idHocVien, idBaiHoc, xongNgay) {
  await pool.query(
    `INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, ?) AS moi
     ON DUPLICATE KEY UPDATE lan_mo_gan_nhat = NOW(), da_hoc_xong = GREATEST(tien_do_hoc.da_hoc_xong, moi.da_hoc_xong)`,
    [idHocVien, idBaiHoc, xongNgay ? 1 : 0],
  );
}

// Bài chưa xóa có lần mở gần nhất của học viên trong khóa, bỏ qua bài boQuaIdBai (mục 14.3, 14.4).
// Cùng giây thì lấy dòng tạo sau. Chưa mở bài nào thì null.
export async function baiMoGanNhat(idHocVien, idKhoaHoc, boQuaIdBai = 0) {
  const [[dong]] = await pool.query(
    `SELECT td.id_bai_hoc
       FROM tien_do_hoc td JOIN bai_hoc bh ON bh.id = td.id_bai_hoc
      WHERE td.id_hoc_vien = ? AND bh.id_khoa_hoc = ? AND bh.da_xoa = 0 AND td.id_bai_hoc <> ?
      ORDER BY td.lan_mo_gan_nhat DESC, td.id DESC
      LIMIT 1`,
    [idHocVien, idKhoaHoc, boQuaIdBai],
  );
  return dong?.id_bai_hoc ?? null;
}

// Ghi vị trí video: tạo dòng nếu chưa có rồi khóa dòng trong giao dịch, để hai lần gửi sát nhau không ghi đè mốc
export async function khoaDongViTri(idHocVien, idBaiHoc, conn) {
  await conn.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id', [
    idHocVien,
    idBaiHoc,
  ]);
  const [[dong]] = await conn.query(
    'SELECT id, moc_luu_video, da_hoc_xong FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ? FOR UPDATE',
    [idHocVien, idBaiHoc],
  );
  return dong;
}

export async function capNhatViTri(id, { viTri, moc, daHocXong }, conn) {
  await conn.query('UPDATE tien_do_hoc SET vi_tri_xem_cu = ?, moc_luu_video = ?, da_hoc_xong = ? WHERE id = ?', [
    viTri,
    moc,
    daHocXong ? 1 : 0,
    id,
  ]);
}
