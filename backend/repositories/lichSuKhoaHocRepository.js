// Câu SQL của bảng lich_su_khoa_hoc (Phần chung C15). Chỉ thêm dòng, không bao giờ sửa hay xóa.
import pool from '../database/db.js';
import { HANH_DONG_LICH_SU } from '../constants/trangThai.js';

// cacDong: [{ idKhoaHoc, idNguoiDung, hanhDong, idBaiHoc, noiDung, giaTriCu, giaTriMoi, duongDanFileCu, ghiChu }]
// (từ idBaiHoc trở đi không bắt buộc). Ghi tất cả trong một câu INSERT; conn là kết nối của giao dịch đang chạy.
export async function ghiLichSu(cacDong, conn = pool) {
  if (cacDong.length === 0) return;
  const giaTri = cacDong.map((d) => [
    d.idKhoaHoc,
    d.idBaiHoc ?? null,
    d.idNguoiDung,
    d.hanhDong,
    d.noiDung ?? null,
    d.giaTriCu ?? null,
    d.giaTriMoi ?? null,
    d.duongDanFileCu ?? null,
    d.ghiChu ?? null,
  ]);
  await conn.query(
    `INSERT INTO lich_su_khoa_hoc
       (id_khoa_hoc, id_bai_hoc, id_nguoi_dung, hanh_dong, noi_dung_thay_doi, gia_tri_cu, gia_tri_moi, duong_dan_file_cu, ghi_chu)
     VALUES ?`,
    [giaTri],
  );
}

// Giá chỉ đổi được 1 lần mỗi soGio giờ, tính từ dòng 'Đổi giá' gần nhất; chưa có dòng nào thì đổi được (Phần 8 mục 8.4).
// So giờ bằng NOW() của MySQL (Phần chung C10). Trả { co_the_doi_gia, doi_gia_lai_tu (null khi đổi được) }.
export async function kiemDoiGia(idKhoaHoc, soGio, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT MAX(ngay_tao) + INTERVAL ? HOUR AS doi_lai_tu, COALESCE(MAX(ngay_tao) + INTERVAL ? HOUR > NOW(), 0) AS chua_duoc
       FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ? AND hanh_dong = ?`,
    [soGio, soGio, idKhoaHoc, HANH_DONG_LICH_SU.DOI_GIA],
  );
  return dong.chua_duoc === 1
    ? { co_the_doi_gia: false, doi_gia_lai_tu: dong.doi_lai_tu }
    : { co_the_doi_gia: true, doi_gia_lai_tu: null };
}
