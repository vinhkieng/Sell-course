// Câu SQL của bảng don_hang và chi_tiet_don_hang. Các phần sau (Phần 13, 22) thêm vào đây.
import pool from '../database/db.js';
import { TRANG_THAI_DON_HANG } from '../constants/trangThai.js';

// Học viên đã có ít nhất một đơn, bất kỳ trạng thái (Phần 5 mục 5.4)
export async function hocVienCoDonHang(idHocVien) {
  const [[dong]] = await pool.query('SELECT EXISTS(SELECT 1 FROM don_hang WHERE id_hoc_vien = ?) AS co', [
    idHocVien,
  ]);
  return dong.co === 1;
}

// "Khóa đã có người mua": còn ít nhất một dòng chi tiết của khóa trong đơn 'Đã thanh toán' chưa hoàn tiền (Phần 8 mục 8.4)
export async function khoaCoNguoiMua(idKhoaHoc, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT EXISTS(
       SELECT 1 FROM chi_tiet_don_hang ct JOIN don_hang dh ON dh.id = ct.id_don_hang
        WHERE ct.id_khoa_hoc = ? AND ct.da_hoan_tien = 0 AND dh.trang_thai = ?) AS co`,
    [idKhoaHoc, TRANG_THAI_DON_HANG.DA_THANH_TOAN],
  );
  return dong.co === 1;
}

// Có đơn 'Chờ thanh toán', 'Hết hạn' hoặc 'Thất bại' chứa khóa, tạo trong soGio giờ qua: các đơn này vẫn có thể
// được hoàn tất khi kết quả thanh toán đến muộn (Phần 8 mục 8.4)
export async function khoaCoDonChuaXong(idKhoaHoc, soGio, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT EXISTS(
       SELECT 1 FROM chi_tiet_don_hang ct JOIN don_hang dh ON dh.id = ct.id_don_hang
        WHERE ct.id_khoa_hoc = ? AND dh.trang_thai IN (?) AND dh.ngay_tao > NOW() - INTERVAL ? HOUR) AS co`,
    [
      idKhoaHoc,
      [TRANG_THAI_DON_HANG.CHO_THANH_TOAN, TRANG_THAI_DON_HANG.HET_HAN, TRANG_THAI_DON_HANG.THAT_BAI],
      soGio,
    ],
  );
  return dong.co === 1;
}

// Bảng phụ: số học viên khác nhau của từng khóa, chỉ tính lượt mua trong đơn 'Đã thanh toán' chưa hoàn tiền
// (Phần 9 mục 9.4; học viên mua hai lần chỉ tính một). Ghép vào câu khác bằng LEFT JOIN, cần 1 tham số
// TRANG_THAI_DON_HANG.DA_THANH_TOAN. Phần 10, 11 dùng lại.
export const SQL_SO_HOC_VIEN_MOI_KHOA = `
  SELECT ct.id_khoa_hoc, COUNT(DISTINCT dh.id_hoc_vien) AS so_hoc_vien
    FROM chi_tiet_don_hang ct
    JOIN don_hang dh ON dh.id = ct.id_don_hang
   WHERE dh.trang_thai = ? AND ct.da_hoan_tien = 0
   GROUP BY ct.id_khoa_hoc`;

// Số học viên khác nhau còn ít nhất một lượt mua chưa hoàn tiền trong đơn 'Đã thanh toán', không tính tài khoản
// bị khóa (Phần 9 mục 9.3, ô "Học viên" ở trang chủ)
export async function demHocVienDaMua() {
  const [[dong]] = await pool.query(
    `SELECT COUNT(DISTINCT dh.id_hoc_vien) AS so
       FROM don_hang dh
       JOIN chi_tiet_don_hang ct ON ct.id_don_hang = dh.id
       JOIN hoc_vien hv ON hv.id = dh.id_hoc_vien
       JOIN nguoi_dung nd ON nd.id = hv.id_nguoi_dung
      WHERE dh.trang_thai = ? AND ct.da_hoan_tien = 0 AND nd.khoa = 0`,
    [TRANG_THAI_DON_HANG.DA_THANH_TOAN],
  );
  return dong.so;
}
