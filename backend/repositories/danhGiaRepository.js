// Câu SQL của bảng danh_gia: đánh giá hợp lệ, điểm trung bình (Phần 11, 16), viết và sửa đánh giá (Phần 16),
// admin xem và ẩn đánh giá (Phần 20).
import pool from '../database/db.js';
import { sqlTenKemDangNhap } from './nguoiDungRepository.js';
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

// Điểm trung bình làm tròn 1 chữ số, nửa lên, chỉ bằng phép chia số nguyên (DIV) nên không làm tròn hai lần như
// ROUND(AVG()) (kế hoạch Phần 16 câu K3): round(tổng / số lượt, 1) = (tổng x 20 + số lượt) DIV (số lượt x 2) / 10.
// Không có đánh giá thì tổng là NULL nên kết quả NULL.
const SQL_DIEM_TRUNG_BINH = '(SUM(dg.so_sao) * 20 + COUNT(*)) DIV (COUNT(*) * 2) / 10';

// Bảng phụ: điểm trung bình (làm tròn 1 chữ số) và số lượt đánh giá hợp lệ của từng khóa.
// Ghép vào câu khác bằng LEFT JOIN, cần tham số THAM_SO_DIEM_MOI_KHOA.
export const SQL_DIEM_MOI_KHOA = `
  SELECT dg.id_khoa_hoc, ${SQL_DIEM_TRUNG_BINH} AS diem_trung_binh, COUNT(*) AS so_danh_gia
  ${TU_DANH_GIA_HOP_LE}
   GROUP BY dg.id_khoa_hoc`;

export const THAM_SO_DIEM_MOI_KHOA = [TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN, TRANG_THAI_DON_HANG.DA_THANH_TOAN];

// Điểm trung bình, số lượt và số lượt từng mức sao của một khóa (Phần 11 mục 11.6, Phần 16 mục 16.3).
// Chưa có đánh giá hợp lệ thì diem_trung_binh null, so_danh_gia 0.
export async function thongKeKhoa(idKhoaHoc) {
  const [[dong]] = await pool.query(
    `SELECT ${SQL_DIEM_TRUNG_BINH} AS diem_trung_binh, COUNT(*) AS so_danh_gia,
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

// Một đoạn danh sách đánh giá hợp lệ của khóa, mới nhất ở trên (Phần 16 mục 16.3, 16.8). Trả họ tên người viết (trang
// tự đổi họ tên trống thành "Học viên AVA") và hai cờ theo học viên đang xem: da_bao_cao (đã từng báo cáo đánh giá đó,
// kể cả phiếu đã xử lý), la_cua_toi. idHocVien null (khách, vai trò khác) thì hai cờ đều sai.
export async function layDanhSachHopLe(idKhoaHoc, boQua, soDong, idHocVien = null) {
  const [rows] = await pool.query(
    `SELECT dg.id, ndv.ho_ten, dg.so_sao, dg.nhan_xet, dg.ngay_tao,
            dg.id_hoc_vien <=> ? AS la_cua_toi,
            EXISTS(SELECT 1 FROM bao_cao_danh_gia bc WHERE bc.id_danh_gia = dg.id AND bc.id_hoc_vien <=> ?) AS da_bao_cao
     ${TU_DANH_GIA_HOP_LE} AND dg.id_khoa_hoc = ?
      ORDER BY dg.ngay_tao DESC, dg.id DESC
      LIMIT ? OFFSET ?`,
    [idHocVien, idHocVien, ...THAM_SO_DIEM_MOI_KHOA, idKhoaHoc, soDong, boQua],
  );
  return rows.map((d) => ({ ...d, la_cua_toi: d.la_cua_toi === 1, da_bao_cao: d.da_bao_cao === 1 }));
}

// Một đánh giá đang hợp lệ theo id (để báo cáo, mục 16.6), kèm khóa và người viết; không có thì null
export async function timHopLe(idDanhGia) {
  const [[dong]] = await pool.query(
    `SELECT dg.id, dg.id_khoa_hoc, dg.id_hoc_vien ${TU_DANH_GIA_HOP_LE} AND dg.id = ?`,
    [...THAM_SO_DIEM_MOI_KHOA, idDanhGia],
  );
  return dong ?? null;
}

// Đánh giá của một học viên ở một khóa, kể cả đã bị ẩn (mục "Đánh giá của bạn", mục 16.5); chưa có thì null
export async function layCuaHocVien(idHocVien, idKhoaHoc) {
  const [[dong]] = await pool.query(
    'SELECT so_sao, nhan_xet, bi_an, ngay_tao FROM danh_gia WHERE id_hoc_vien = ? AND id_khoa_hoc = ?',
    [idHocVien, idKhoaHoc],
  );
  return dong ? { ...dong, bi_an: dong.bi_an === 1 } : null;
}

// Thêm hoặc sửa đánh giá của học viên trong một câu (mục 16.5): chưa có thì thêm, có rồi thì sửa số sao và nhận xét,
// giữ ngay_tao. Đánh giá đã bị admin ẩn thì giữ nguyên (chống ghi đè khi admin vừa ẩn). Trả true khi vừa thêm dòng mới.
export async function luu(idHocVien, idKhoaHoc, soSao, nhanXet) {
  const [kq] = await pool.query(
    `INSERT INTO danh_gia (id_hoc_vien, id_khoa_hoc, so_sao, nhan_xet) VALUES (?, ?, ?, ?) AS moi
     ON DUPLICATE KEY UPDATE
       so_sao = IF(danh_gia.bi_an = 0, moi.so_sao, danh_gia.so_sao),
       nhan_xet = IF(danh_gia.bi_an = 0, moi.nhan_xet, danh_gia.nhan_xet)`,
    [idHocVien, idKhoaHoc, soSao, nhanXet],
  );
  // MySQL: 1 là thêm mới, 2 là đã sửa, 0 là dòng có sẵn mà không đổi gì
  return kq.affectedRows === 1;
}

// ===== Quản trị báo cáo đánh giá (Phần 20) =====

// Một đánh giá cho hộp chi tiết của admin (mục 20.5), kể cả đã bị ẩn: tên khóa, tên người viết, số sao, nhận
// xét, ngày viết; đã bị ẩn thì kèm tên admin đã ẩn (nguoi_an) và lý do ẩn, chỉ trả cho admin. Tên dạng "Họ tên (tên
// đăng nhập)", họ tên trống thì chỉ tên đăng nhập.
// khoaDong = true: khóa dòng danh_gia trong giao dịch ẩn (FOR UPDATE OF chỉ khóa dòng đánh giá). Không có thì null.
export async function timChoQuanTri(idDanhGia, conn = pool, khoaDong = false) {
  const [[dong]] = await conn.query(
    `SELECT dg.id, dg.so_sao, dg.nhan_xet, dg.ngay_tao, dg.bi_an, dg.ly_do_an, k.ten_khoa_hoc,
            ${sqlTenKemDangNhap('ndv')} AS nguoi_viet, ${sqlTenKemDangNhap('nda')} AS nguoi_an
       FROM danh_gia dg
       JOIN khoa_hoc k ON k.id = dg.id_khoa_hoc
       JOIN hoc_vien hv ON hv.id = dg.id_hoc_vien
       JOIN nguoi_dung ndv ON ndv.id = hv.id_nguoi_dung
       LEFT JOIN quan_tri_vien qtva ON qtva.id = dg.id_quan_tri_vien
       LEFT JOIN nguoi_dung nda ON nda.id = qtva.id_nguoi_dung
      WHERE dg.id = ?${khoaDong ? ' FOR UPDATE OF dg' : ''}`,
    [idDanhGia],
  );
  return dong ? { ...dong, bi_an: dong.bi_an === 1 } : null;
}

// Admin ẩn đánh giá (mục 20.5). Gọi trong giao dịch sau khi đã khóa dòng.
export async function an(idDanhGia, lyDo, idQuanTriVien, conn) {
  await conn.query('UPDATE danh_gia SET bi_an = 1, ly_do_an = ?, id_quan_tri_vien = ? WHERE id = ?', [
    lyDo,
    idQuanTriVien,
    idDanhGia,
  ]);
}
