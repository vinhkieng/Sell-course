// Câu SQL của bảng yeu_cau_rut_tien (Phần 17; Phần 23 thêm phần của admin).
import pool from '../database/db.js';
import { TRANG_THAI_RUT_TIEN } from '../constants/trangThai.js';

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

// Từ chối một yêu cầu (Phần 21 mục 21.4): lý do, admin xử lý, thời điểm xử lý theo giờ MySQL
export async function tuChoi(id, lyDo, idQuanTriVien, conn) {
  await conn.query(
    'UPDATE yeu_cau_rut_tien SET trang_thai = ?, ly_do_tu_choi = ?, id_quan_tri_vien = ?, ngay_xu_ly = NOW() WHERE id = ?',
    [TRANG_THAI_RUT_TIEN.TU_CHOI, lyDo, idQuanTriVien, id],
  );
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
