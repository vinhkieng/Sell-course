// Câu SQL của bảng yeu_cau_rut_tien (Phần 17; Phần 23 thêm phần của admin).
import pool from '../database/db.js';
import { TRANG_THAI_RUT_TIEN } from '../constants/trangThai.js';
import { sqlTenKemDangNhap } from './nguoiDungRepository.js';

// Tổng tiền 'Chờ duyệt', 'Đã chuyển' và số yêu cầu 'Chờ duyệt' (0 hoặc 1) của một người cung cấp.
// conn: kết nối của giao dịch gửi yêu cầu rút (đọc sau khi khóa dòng).
export async function tongTheoTrangThai(idNguoiCungCap, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT COALESCE(SUM(IF(trang_thai = ?, so_tien, 0)), 0) AS cho_duyet,
            COALESCE(SUM(IF(trang_thai = ?, so_tien, 0)), 0) AS da_chuyen,
            COALESCE(SUM(trang_thai = ?), 0) AS so_cho_duyet
       FROM yeu_cau_rut_tien WHERE id_nguoi_cung_cap = ?`,
    [TRANG_THAI_RUT_TIEN.CHO_DUYET, TRANG_THAI_RUT_TIEN.DA_CHUYEN, TRANG_THAI_RUT_TIEN.CHO_DUYET, idNguoiCungCap],
  );
  return dong;
}

// Yêu cầu mới 'Chờ duyệt' kèm bản chép thông tin nhận tiền lúc gửi (Phần 17 mục 17.5). Trả id.
export async function them({ id_nguoi_cung_cap, so_tien, ten_ngan_hang, so_tai_khoan, chu_tai_khoan }, conn) {
  const [kq] = await conn.query(
    `INSERT INTO yeu_cau_rut_tien (id_nguoi_cung_cap, so_tien, ten_ngan_hang, so_tai_khoan, chu_tai_khoan)
     VALUES (?, ?, ?, ?, ?)`,
    [id_nguoi_cung_cap, so_tien, ten_ngan_hang, so_tai_khoan, chu_tai_khoan],
  );
  return kq.insertId;
}

// Yêu cầu 'Chờ duyệt' (nhiều nhất một) của người cung cấp, đọc có khóa dòng trong giao dịch khóa tài khoản (Phần 21) để
// thấy cả yêu cầu vừa gửi xong. Không có thì null.
export async function khoaDongChoDuyet(idNguoiCungCap, conn) {
  const [[dong]] = await conn.query(
    'SELECT id, so_tien FROM yeu_cau_rut_tien WHERE id_nguoi_cung_cap = ? AND trang_thai = ? FOR UPDATE',
    [idNguoiCungCap, TRANG_THAI_RUT_TIEN.CHO_DUYET],
  );
  return dong ?? null;
}

// Từ chối một yêu cầu còn 'Chờ duyệt' (Phần 21 mục 21.4, Phần 23 mục 23.4): lý do, admin xử lý, thời điểm xử lý theo
// giờ MySQL. Trả số dòng đã đổi (0 là yêu cầu đã được xử lý trước đó).
export async function tuChoi(id, lyDo, idQuanTriVien, conn) {
  const [kq] = await conn.query(
    `UPDATE yeu_cau_rut_tien SET trang_thai = ?, ly_do_tu_choi = ?, id_quan_tri_vien = ?, ngay_xu_ly = NOW()
      WHERE id = ? AND trang_thai = ?`,
    [TRANG_THAI_RUT_TIEN.TU_CHOI, lyDo, idQuanTriVien, id, TRANG_THAI_RUT_TIEN.CHO_DUYET],
  );
  return kq.affectedRows;
}

// ===== Quản trị yêu cầu rút tiền (Phần 23) =====

// "Đã chuyển" một yêu cầu còn 'Chờ duyệt' (mục 23.4): mã giao dịch (null khi bỏ trống), admin xử lý, thời điểm xử lý.
// Trả số dòng đã đổi (0 là yêu cầu đã được xử lý trước đó).
export async function daChuyen(id, maGiaoDich, idQuanTriVien, conn) {
  const [kq] = await conn.query(
    `UPDATE yeu_cau_rut_tien SET trang_thai = ?, ma_giao_dich_ngan_hang = ?, id_quan_tri_vien = ?, ngay_xu_ly = NOW()
      WHERE id = ? AND trang_thai = ?`,
    [TRANG_THAI_RUT_TIEN.DA_CHUYEN, maGiaoDich, idQuanTriVien, id, TRANG_THAI_RUT_TIEN.CHO_DUYET],
  );
  return kq.affectedRows;
}

// Người cung cấp của một yêu cầu (đọc thường: không bao giờ đổi). Không có yêu cầu thì null.
export async function docNguoiCungCap(id) {
  const [[dong]] = await pool.query('SELECT id_nguoi_cung_cap FROM yeu_cau_rut_tien WHERE id = ?', [id]);
  return dong?.id_nguoi_cung_cap ?? null;
}

// Khóa dòng một yêu cầu trong giao dịch xử lý của admin, sau khi đã khóa dòng người cung cấp (kế hoạch Phần 23 câu K2)
export async function khoaDong(id, conn) {
  const [[dong]] = await conn.query('SELECT id, so_tien, trang_thai FROM yeu_cau_rut_tien WHERE id = ? FOR UPDATE', [
    id,
  ]);
  return dong;
}

// Số yêu cầu của bốn lựa chọn lọc (mục 23.3)
export async function demQuanTri() {
  const { CHO_DUYET, DA_CHUYEN, TU_CHOI } = TRANG_THAI_RUT_TIEN;
  const [[dong]] = await pool.query(
    `SELECT COUNT(*) AS tat_ca,
            CAST(COALESCE(SUM(trang_thai = ?), 0) AS UNSIGNED) AS cho_duyet,
            CAST(COALESCE(SUM(trang_thai = ?), 0) AS UNSIGNED) AS da_chuyen,
            CAST(COALESCE(SUM(trang_thai = ?), 0) AS UNSIGNED) AS tu_choi
       FROM yeu_cau_rut_tien`,
    [CHO_DUYET, DA_CHUYEN, TU_CHOI],
  );
  return dong;
}

// Một trang danh sách cho admin (mục 23.3): mới nhất ở trên (kế hoạch câu U3); tên người cung cấp và người xử lý dạng
// "Họ tên (tên đăng nhập)" (câu U6, U2; người xử lý null khi còn chờ duyệt). trangThai null là tất cả.
export async function layTrangQuanTri(trangThai, soDong, boQua) {
  const locTrangThai = trangThai ? 'WHERE yc.trang_thai = ?' : '';
  const [rows] = await pool.query(
    `SELECT yc.id, ${sqlTenKemDangNhap('nd')} AS nguoi_cung_cap, yc.so_tien, yc.ten_ngan_hang, yc.so_tai_khoan,
            yc.chu_tai_khoan, yc.ngay_tao, yc.trang_thai, yc.ma_giao_dich_ngan_hang, yc.ly_do_tu_choi,
            ${sqlTenKemDangNhap('ndx')} AS nguoi_xu_ly, yc.ngay_xu_ly
       FROM yeu_cau_rut_tien yc
       JOIN nguoi_cung_cap ncc ON ncc.id = yc.id_nguoi_cung_cap
       JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung
       LEFT JOIN quan_tri_vien qtv ON qtv.id = yc.id_quan_tri_vien
       LEFT JOIN nguoi_dung ndx ON ndx.id = qtv.id_nguoi_dung
      ${locTrangThai}
      ORDER BY yc.ngay_tao DESC, yc.id DESC
      LIMIT ? OFFSET ?`,
    [...(trangThai ? [trangThai] : []), soDong, boQua],
  );
  return rows;
}

// Lịch sử yêu cầu (Phần 17 mục 17.6): mới nhất ở trên, soDong mỗi trang. Trả { tong, cacYeuCau }.
export async function layLichSu(idNguoiCungCap, trang, soDong) {
  const [[dem]] = await pool.query('SELECT COUNT(*) AS so FROM yeu_cau_rut_tien WHERE id_nguoi_cung_cap = ?', [
    idNguoiCungCap,
  ]);
  const [cacYeuCau] = await pool.query(
    `SELECT id, ngay_tao, so_tien, trang_thai, ma_giao_dich_ngan_hang, ly_do_tu_choi
       FROM yeu_cau_rut_tien
      WHERE id_nguoi_cung_cap = ?
      ORDER BY ngay_tao DESC, id DESC
      LIMIT ? OFFSET ?`,
    [idNguoiCungCap, soDong, (trang - 1) * soDong],
  );
  return { tong: dem.so, cacYeuCau };
}
