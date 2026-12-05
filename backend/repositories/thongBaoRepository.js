// Câu SQL của bảng thong_bao (Phần 18). Mọi câu đọc, đếm, đánh dấu đều kèm id_nguoi_cung_cap của người đang đăng nhập.
import pool from '../database/db.js';

export async function demChuaDoc(idNguoiCungCap) {
  const [[dong]] = await pool.query(
    'SELECT COUNT(*) AS so FROM thong_bao WHERE id_nguoi_cung_cap = ? AND da_doc = 0',
    [idNguoiCungCap],
  );
  return dong.so;
}

export async function demTong(idNguoiCungCap) {
  const [[dong]] = await pool.query('SELECT COUNT(*) AS so FROM thong_bao WHERE id_nguoi_cung_cap = ?', [
    idNguoiCungCap,
  ]);
  return dong.so;
}

// Một trang thông báo, mới nhất ở trên; cùng thời điểm thì id lớn hơn ở trên. Kèm giờ MySQL hiện tại (bay_gio)
// để trang tính thời điểm tương đối theo giờ máy chủ (kế hoạch Phần 18 câu U2).
export async function layTrang(idNguoiCungCap, trang, soDong) {
  const [cacThongBao] = await pool.query(
    `SELECT id, loai, noi_dung, da_doc, ngay_tao
       FROM thong_bao
      WHERE id_nguoi_cung_cap = ?
      ORDER BY ngay_tao DESC, id DESC
      LIMIT ? OFFSET ?`,
    [idNguoiCungCap, soDong, (trang - 1) * soDong],
  );
  const [[dong]] = await pool.query('SELECT NOW() AS bay_gio');
  return { bayGio: dong.bay_gio, cacThongBao };
}

// Thông báo của chính người cung cấp; của người khác hoặc không có thì undefined
export async function layCuaNguoiCungCap(id, idNguoiCungCap) {
  const [[dong]] = await pool.query(
    'SELECT id, loai, id_khoa_hoc, id_yeu_cau_rut_tien FROM thong_bao WHERE id = ? AND id_nguoi_cung_cap = ?',
    [id, idNguoiCungCap],
  );
  return dong;
}

export async function danhDauDaDoc(id, idNguoiCungCap) {
  await pool.query('UPDATE thong_bao SET da_doc = 1 WHERE id = ? AND id_nguoi_cung_cap = ?', [id, idNguoiCungCap]);
}

export async function danhDauTatCa(idNguoiCungCap) {
  await pool.query('UPDATE thong_bao SET da_doc = 1 WHERE id_nguoi_cung_cap = ? AND da_doc = 0', [idNguoiCungCap]);
}

// Thêm một thông báo trên kết nối của giao dịch đang mở (việc gây ra thông báo và thông báo cùng thành hoặc cùng hỏng)
export async function them(ketNoi, { idNguoiCungCap, loai, idKhoaHoc, idYeuCauRutTien, noiDung }) {
  const [kq] = await ketNoi.query(
    `INSERT INTO thong_bao (id_nguoi_cung_cap, loai, id_khoa_hoc, id_yeu_cau_rut_tien, noi_dung)
     VALUES (?, ?, ?, ?, ?)`,
    [idNguoiCungCap, loai, idKhoaHoc, idYeuCauRutTien, noiDung],
  );
  return kq.insertId;
}
