// Câu SQL của bảng tien_do_hoc. Phần 14, 15 thêm vào đây.
import pool from '../database/db.js';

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
