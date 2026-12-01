// Câu SQL của bảng danh_gia. Phần 16 thêm phần viết, sửa, ẩn đánh giá vào đây.
import pool from '../database/db.js';
import { TRANG_THAI_DON_HANG, TRANG_THAI_KHOA_HOC } from '../constants/trangThai.js';

// Đánh giá hợp lệ (Phần 16 mục 16.4): chưa bị admin ẩn, người viết còn lượt mua chưa hoàn tiền trong đơn
// 'Đã thanh toán', tài khoản người viết không bị khóa, khóa không bị gỡ vĩnh viễn.
// Bảng nối: dg (danh_gia), ndv (nguoi_dung của người viết). Cần tham số THAM_SO_DIEM_MOI_KHOA.
const TU_DANH_GIA_HOP_LE = `
    FROM danh_gia dg
    JOIN hoc_vien hv ON hv.id = dg.id_hoc_vien
    JOIN nguoi_dung ndv ON ndv.id = hv.id_nguoi_dung
    JOIN khoa_hoc kdg ON kdg.id = dg.id_khoa_hoc
   WHERE dg.bi_an = 0 AND ndv.khoa = 0 AND kdg.trang_thai <> ?
     AND EXISTS (
       SELECT 1
         FROM chi_tiet_don_hang ct
         JOIN don_hang dh ON dh.id = ct.id_don_hang
        WHERE ct.id_khoa_hoc = dg.id_khoa_hoc AND dh.id_hoc_vien = dg.id_hoc_vien
          AND dh.trang_thai = ? AND ct.da_hoan_tien = 0)`;

// Bảng phụ: điểm trung bình (làm tròn 1 chữ số) và số lượt đánh giá hợp lệ của từng khóa.
// Ghép vào câu khác bằng LEFT JOIN, cần tham số THAM_SO_DIEM_MOI_KHOA.
export const SQL_DIEM_MOI_KHOA = `
  SELECT dg.id_khoa_hoc, ROUND(AVG(dg.so_sao), 1) AS diem_trung_binh, COUNT(*) AS so_danh_gia
  ${TU_DANH_GIA_HOP_LE}
   GROUP BY dg.id_khoa_hoc`;

export const THAM_SO_DIEM_MOI_KHOA = [TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN, TRANG_THAI_DON_HANG.DA_THANH_TOAN];

// Điểm trung bình, số lượt và số lượt từng mức sao của một khóa (Phần 11 mục 11.6, Phần 16 mục 16.3).
// Chưa có đánh giá hợp lệ thì diem_trung_binh null, so_danh_gia 0.
export async function thongKeKhoa(idKhoaHoc) {
  const [[dong]] = await pool.query(
    `SELECT ROUND(AVG(dg.so_sao), 1) AS diem_trung_binh, COUNT(*) AS so_danh_gia,
            COALESCE(SUM(dg.so_sao = 5), 0) AS sao_5, COALESCE(SUM(dg.so_sao = 4), 0) AS sao_4,
            COALESCE(SUM(dg.so_sao = 3), 0) AS sao_3, COALESCE(SUM(dg.so_sao = 2), 0) AS sao_2,
            COALESCE(SUM(dg.so_sao = 1), 0) AS sao_1
     ${TU_DANH_GIA_HOP_LE} AND dg.id_khoa_hoc = ?`,
    [...THAM_SO_DIEM_MOI_KHOA, idKhoaHoc],
  );
  return {
    diem_trung_binh: dong.diem_trung_binh === null ? null : Number(dong.diem_trung_binh),
    so_danh_gia: dong.so_danh_gia,
    so_luot_sao: { 5: Number(dong.sao_5), 4: Number(dong.sao_4), 3: Number(dong.sao_3), 2: Number(dong.sao_2), 1: Number(dong.sao_1) },
  };
}

// Một đoạn danh sách đánh giá hợp lệ của khóa, mới nhất ở trên (Phần 16 mục 16.3). Phần 16 dùng lại cho
// "Xem thêm đánh giá". Trả họ tên người viết (trang tự đổi họ tên trống thành "Học viên AVA").
export async function layDanhSachHopLe(idKhoaHoc, boQua, soDong) {
  const [rows] = await pool.query(
    `SELECT dg.id, ndv.ho_ten, dg.so_sao, dg.nhan_xet, dg.ngay_tao
     ${TU_DANH_GIA_HOP_LE} AND dg.id_khoa_hoc = ?
      ORDER BY dg.ngay_tao DESC, dg.id DESC
      LIMIT ? OFFSET ?`,
    [...THAM_SO_DIEM_MOI_KHOA, idKhoaHoc, soDong, boQua],
  );
  return rows;
}
