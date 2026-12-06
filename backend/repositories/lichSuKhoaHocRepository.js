// Câu SQL của bảng lich_su_khoa_hoc (Phần chung C15). Chỉ thêm dòng, không bao giờ sửa hay xóa.
import pool from '../database/db.js';
import { HANH_DONG_LICH_SU, TRANG_THAI_KHOA_HOC, BI_AN_BOI } from '../constants/trangThai.js';
import { sqlTenKemDangNhap } from './nguoiDungRepository.js';

// Người xử lý của khóa đang "Bị ẩn (admin ẩn)", "Bị ẩn (hệ thống - khóa tài khoản)" hoặc "Bị gỡ vĩnh viễn" (Phần 19 mục
// 19.3, 19.4): tên "Họ tên (tên đăng nhập)" của người ghi dòng lịch sử mới nhất đã đưa khóa vào trạng thái hiện tại.
// Trạng thái khác hoặc không có dòng nào thì NULL. Câu con theo từng dòng, bảng khóa học có bí danh kh; xếp theo id lịch
// sử giảm dần để hai dòng cùng giây vẫn đúng thứ tự. Cần tham số THAM_SO_NGUOI_XU_LY_KHOA đúng chỗ đoạn này đứng.
export const SQL_NGUOI_XU_LY_KHOA = `(
  SELECT ${sqlTenKemDangNhap('ndx')}
    FROM lich_su_khoa_hoc lsx
    JOIN nguoi_dung ndx ON ndx.id = lsx.id_nguoi_dung
   WHERE lsx.id_khoa_hoc = kh.id
     AND ((kh.trang_thai = ? AND kh.bi_an_boi = ? AND lsx.hanh_dong = ?)
       OR (kh.trang_thai = ? AND kh.bi_an_boi = ? AND lsx.hanh_dong = ?)
       OR (kh.trang_thai = ? AND lsx.hanh_dong IN (?, ?)))
   ORDER BY lsx.id DESC
   LIMIT 1)`;

export const THAM_SO_NGUOI_XU_LY_KHOA = [
  TRANG_THAI_KHOA_HOC.BI_AN,
  BI_AN_BOI.ADMIN_AN,
  HANH_DONG_LICH_SU.QUAN_TRI_VIEN_AN_KHOA,
  TRANG_THAI_KHOA_HOC.BI_AN,
  BI_AN_BOI.HE_THONG_KHOA_TAI_KHOAN,
  HANH_DONG_LICH_SU.HE_THONG_AN_DO_KHOA_TAI_KHOAN,
  TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN,
  HANH_DONG_LICH_SU.QUAN_TRI_VIEN_GO_VINH_VIEN,
  HANH_DONG_LICH_SU.HE_THONG_GO_VINH_VIEN,
];

// Người xử lý của một khóa cho trang chi tiết của admin (Phần 19 mục 19.4); không có thì null
export async function timNguoiXuLy(idKhoaHoc) {
  const [[dong]] = await pool.query(`SELECT ${SQL_NGUOI_XU_LY_KHOA} AS nguoi_xu_ly FROM khoa_hoc kh WHERE kh.id = ?`, [
    ...THAM_SO_NGUOI_XU_LY_KHOA,
    idKhoaHoc,
  ]);
  return dong?.nguoi_xu_ly ?? null;
}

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

// ===== Quản trị khóa học (Phần 19) =====

// Số lần khóa đã bị ẩn, dùng cho luật hai lần (Phần chung C15): người cung cấp tự ẩn không tính
export async function demLanAn(idKhoaHoc, conn = pool) {
  const [[dong]] = await conn.query(
    'SELECT COUNT(*) AS so FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ? AND hanh_dong IN (?, ?)',
    [idKhoaHoc, HANH_DONG_LICH_SU.QUAN_TRI_VIEN_AN_KHOA, HANH_DONG_LICH_SU.HE_THONG_AN_DO_KHOA_TAI_KHOAN],
  );
  return dong.so;
}

export async function demTheoKhoa(idKhoaHoc) {
  const [[dong]] = await pool.query('SELECT COUNT(*) AS so FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ?', [idKhoaHoc]);
  return dong.so;
}

// Một trang lịch sử của khóa, mới nhất ở trên; các dòng ghi cùng một giây thì dòng ghi sau đứng trên (mục 19.7).
// nguoi_thuc_hien là "Họ tên (tên đăng nhập)", họ tên trống thì chỉ tên đăng nhập.
export async function layTrang(idKhoaHoc, soDong, boQua) {
  const [rows] = await pool.query(
    `SELECT ls.id, ls.ngay_tao, ${sqlTenKemDangNhap('nd')} AS nguoi_thuc_hien, ls.hanh_dong, ls.noi_dung_thay_doi, ls.gia_tri_cu, ls.gia_tri_moi,
            ls.ghi_chu, ls.duong_dan_file_cu
       FROM lich_su_khoa_hoc ls JOIN nguoi_dung nd ON nd.id = ls.id_nguoi_dung
      WHERE ls.id_khoa_hoc = ?
      ORDER BY ls.ngay_tao DESC, ls.id DESC
      LIMIT ? OFFSET ?`,
    [idKhoaHoc, soDong, boQua],
  );
  return rows;
}

// Đường dẫn file cũ của một dòng lịch sử thuộc khóa chưa xóa (mục 19.8); không có dòng hoặc không có file thì null
export async function timFileCu(idDong) {
  const [[dong]] = await pool.query(
    `SELECT ls.duong_dan_file_cu FROM lich_su_khoa_hoc ls JOIN khoa_hoc kh ON kh.id = ls.id_khoa_hoc
      WHERE ls.id = ? AND kh.da_xoa = 0`,
    [idDong],
  );
  return dong?.duong_dan_file_cu ?? null;
}
