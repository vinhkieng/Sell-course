// Câu SQL của bảng danh_gia. Phần 16 thêm phần viết, sửa, ẩn đánh giá vào đây.
import { TRANG_THAI_DON_HANG, TRANG_THAI_KHOA_HOC } from '../constants/trangThai.js';

// Bảng phụ: điểm trung bình (làm tròn 1 chữ số) và số lượt đánh giá hợp lệ của từng khóa (Phần 16 mục 16.4):
// chưa bị admin ẩn, người viết còn lượt mua chưa hoàn tiền trong đơn 'Đã thanh toán', tài khoản người viết không
// bị khóa, khóa không bị gỡ vĩnh viễn. Ghép vào câu khác bằng LEFT JOIN, cần tham số THAM_SO_DIEM_MOI_KHOA.
export const SQL_DIEM_MOI_KHOA = `
  SELECT dg.id_khoa_hoc, ROUND(AVG(dg.so_sao), 1) AS diem_trung_binh, COUNT(*) AS so_danh_gia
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
          AND dh.trang_thai = ? AND ct.da_hoan_tien = 0)
   GROUP BY dg.id_khoa_hoc`;

export const THAM_SO_DIEM_MOI_KHOA = [TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN, TRANG_THAI_DON_HANG.DA_THANH_TOAN];
