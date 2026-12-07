// Câu SQL của bảng nguoi_cung_cap (kèm dòng nguoi_dung của người đó). Các phần sau thêm vào đây.
import pool from '../database/db.js';
import { TRANG_THAI_KHOA_HOC, TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import { SQL_SO_HOC_VIEN_MOI_KHOA } from './donHangRepository.js';

// Số người cung cấp không bị khóa tài khoản có ít nhất một khóa 'Đang bán' chưa xóa (Phần 9 mục 9.3)
export async function demCoKhoaDangBan() {
  const [[dong]] = await pool.query(
    `SELECT COUNT(DISTINCT kh.id_nguoi_cung_cap) AS so
       FROM khoa_hoc kh
       JOIN nguoi_cung_cap ncc ON ncc.id = kh.id_nguoi_cung_cap
       JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung
      WHERE kh.trang_thai = ? AND kh.da_xoa = 0 AND nd.khoa = 0`,
    [TRANG_THAI_KHOA_HOC.DANG_BAN],
  );
  return dong.so;
}

// Chuyên gia ở trang chủ (Phần 9 mục 9.3): người cung cấp không bị khóa, có ít nhất một khóa 'Đang bán' chưa xóa.
// Tổng học viên = cộng số học viên của từng khóa chưa xóa đang 'Đang bán' hoặc 'Bị ẩn' (không tính khóa bị gỡ).
// Bằng nhau thì người tham gia AVA trước (id nhỏ hơn) đứng trước.
export async function layChuyenGia(soNguoi) {
  const [rows] = await pool.query(
    `SELECT nd.id, nd.ho_ten, nd.anh_dai_dien, COALESCE(SUM(hv.so_hoc_vien), 0) AS tong_hoc_vien
       FROM nguoi_cung_cap ncc
       JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung
       JOIN khoa_hoc kh ON kh.id_nguoi_cung_cap = ncc.id AND kh.da_xoa = 0 AND kh.trang_thai IN (?, ?)
       LEFT JOIN (${SQL_SO_HOC_VIEN_MOI_KHOA}) hv ON hv.id_khoa_hoc = kh.id
      WHERE nd.khoa = 0
      GROUP BY nd.id, nd.ho_ten, nd.anh_dai_dien
     HAVING SUM(kh.trang_thai = ?) > 0
      ORDER BY tong_hoc_vien DESC, nd.id
      LIMIT ?`,
    [
      TRANG_THAI_KHOA_HOC.DANG_BAN,
      TRANG_THAI_KHOA_HOC.BI_AN,
      TRANG_THAI_DON_HANG.DA_THANH_TOAN,
      TRANG_THAI_KHOA_HOC.DANG_BAN,
      soNguoi,
    ],
  );
  return rows;
}

// ===== Thông tin nhận tiền (Phần 17 mục 17.4, 17.5) =====

// Ba cột thông tin nhận tiền (cùng có hoặc cùng NULL theo ràng buộc ck_nguoi_cung_cap_nhan_tien)
export async function layThongTinNhanTien(idNguoiCungCap) {
  const [[dong]] = await pool.query(
    'SELECT ten_ngan_hang, so_tai_khoan, chu_tai_khoan FROM nguoi_cung_cap WHERE id = ?',
    [idNguoiCungCap],
  );
  return dong;
}

export async function luuThongTinNhanTien(idNguoiCungCap, { ten_ngan_hang, so_tai_khoan, chu_tai_khoan }) {
  await pool.query('UPDATE nguoi_cung_cap SET ten_ngan_hang = ?, so_tai_khoan = ?, chu_tai_khoan = ? WHERE id = ?', [
    ten_ngan_hang,
    so_tai_khoan,
    chu_tai_khoan,
    idNguoiCungCap,
  ]);
}

// Khóa dòng người cung cấp và dòng nguoi_dung của người đó trong giao dịch gửi yêu cầu rút: hai lần gửi cùng lúc chạy
// lần lượt; admin khóa tài khoản (Phần 21) cũng phải chờ. Trả thông tin nhận tiền kèm khoa, ly_do_khoa.
export async function khoaDongNhanTien(idNguoiCungCap, conn) {
  const [[dong]] = await conn.query(
    `SELECT ncc.ten_ngan_hang, ncc.so_tai_khoan, ncc.chu_tai_khoan, nd.khoa, nd.ly_do_khoa
       FROM nguoi_cung_cap ncc
       JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung
      WHERE ncc.id = ?
        FOR UPDATE`,
    [idNguoiCungCap],
  );
  return dong;
}

// Khóa dòng người cung cấp chủ khóa trong giao dịch hoàn tiền (Phần 22 mục 22.5, kế hoạch câu K3): hoàn tiền và gửi
// yêu cầu rút (khoaDongNhanTien, Phần 17) của cùng người chạy lần lượt, ví không âm ở đúng mốc 7 ngày
export async function khoaDong(idNguoiCungCap, conn) {
  await conn.query('SELECT id FROM nguoi_cung_cap WHERE id = ? FOR UPDATE', [idNguoiCungCap]);
}
