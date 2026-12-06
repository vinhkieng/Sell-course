// Câu SQL của bảng bao_cao_danh_gia. Phần 16 thêm phiếu; Phần 20 thêm phần admin xử lý.
import pool from '../database/db.js';
import { sqlTenKemDangNhap } from './nguoiDungRepository.js';
import { BIEN_PHAP_BAO_CAO_DANH_GIA } from '../constants/trangThai.js';
import { TU_NGUOI_XU_LY } from './baoCaoKhoaHocRepository.js';

// Thêm phiếu báo cáo đánh giá (Phần 16 mục 16.6), chụp số sao và nhận xét của đánh giá ngay trong cùng câu lệnh nên
// đúng nội dung lúc báo cáo. Học viên đã báo cáo đánh giá này rồi thì MySQL báo trùng khóa
// uq_bao_cao_danh_gia_id_hoc_vien_id_danh_gia (ER_DUP_ENTRY), nơi gọi tự đổi thành lỗi 409.
// Điều kiện bi_an = 0 chặn phiếu lọt vào đánh giá admin vừa ẩn đúng lúc học viên gửi (kế hoạch Phần 20 câu K2):
// câu này chờ giao dịch ẩn xong rồi đọc lại dòng, khi đó không thêm dòng nào. Trả số phiếu đã thêm (0 hoặc 1).
export async function themPhieu({ idDanhGia, idHocVien, lyDo, ghiChu }) {
  const [kq] = await pool.query(
    `INSERT INTO bao_cao_danh_gia (id_danh_gia, id_hoc_vien, ly_do, ghi_chu, so_sao_luc_bao_cao, nhan_xet_luc_bao_cao)
     SELECT id, ?, ?, ?, so_sao, nhan_xet FROM danh_gia WHERE id = ? AND bi_an = 0`,
    [idHocVien, lyDo, ghiChu, idDanhGia],
  );
  return kq.affectedRows;
}

// ===== Quản trị báo cáo đánh giá (Phần 20) =====

// Nội dung lúc báo cáo (bảng bc) khác nội dung hiện tại (bảng dg): so an toàn với NULL và so từng byte, vì kiểu so chữ
// mặc định không phân biệt dấu và hoa thường ("tệ" và "te" bị coi là giống nhau).
const SQL_DA_SUA = `NOT (dg.so_sao <=> bc.so_sao_luc_bao_cao
  AND dg.nhan_xet COLLATE utf8mb4_0900_bin <=> bc.nhan_xet_luc_bao_cao COLLATE utf8mb4_0900_bin)`;

// Một dòng của trang "Báo cáo đánh giá" là một nhóm phiếu cùng đánh giá và cùng kết quả (mục 20.3).
const DIEU_KIEN_LOC = {
  'tat-ca': '',
  'chua-xu-ly': 'WHERE bien_phap_xu_ly IS NULL',
  'da-xu-ly': 'WHERE bien_phap_xu_ly IS NOT NULL',
};

// Số dòng đã gom của ba lựa chọn lọc; conn là giao dịch đang đọc cùng trang dữ liệu (cùng một ảnh chụp)
export async function demDongQuanTri(conn) {
  const [[dong]] = await conn.query(
    `SELECT COUNT(*) AS tat_ca, COALESCE(SUM(bien_phap_xu_ly IS NULL), 0) AS chua_xu_ly,
            COALESCE(SUM(bien_phap_xu_ly IS NOT NULL), 0) AS da_xu_ly
       FROM (SELECT bien_phap_xu_ly FROM bao_cao_danh_gia GROUP BY id_danh_gia, bien_phap_xu_ly) nhom`,
  );
  return dong;
}

// Một trang dòng đã gom, xếp theo phiếu mới nhất của dòng. Phiếu mới nhất cho lý do, ghi chú, ngày gửi và nội dung lúc
// bị báo cáo; da_sua so nội dung đó với đánh giá hiện tại; den_phieu là id lớn nhất trong dòng (mục 20.5, 20.6).
export async function layTrangQuanTri(loc, soDong, boQua, conn) {
  const [rows] = await conn.query(
    `WITH nhom AS (
       SELECT id, id_danh_gia, ly_do, ghi_chu, ngay_tao, bien_phap_xu_ly, so_sao_luc_bao_cao, nhan_xet_luc_bao_cao,
              id_quan_tri_vien,
              ROW_NUMBER() OVER (PARTITION BY id_danh_gia, bien_phap_xu_ly ORDER BY ngay_tao DESC, id DESC) AS thu_tu,
              COUNT(*) OVER (PARTITION BY id_danh_gia, bien_phap_xu_ly) AS so_bao_cao,
              MAX(id) OVER (PARTITION BY id_danh_gia, bien_phap_xu_ly) AS den_phieu
         FROM bao_cao_danh_gia ${DIEU_KIEN_LOC[loc]})
     SELECT bc.id_danh_gia, k.ten_khoa_hoc, ${sqlTenKemDangNhap('ndv')} AS nguoi_viet,
            bc.so_sao_luc_bao_cao, bc.nhan_xet_luc_bao_cao, ${SQL_DA_SUA} AS da_sua,
            bc.ly_do, bc.ghi_chu, bc.ngay_tao AS ngay_gui, bc.bien_phap_xu_ly, bc.so_bao_cao, bc.den_phieu,
            ${sqlTenKemDangNhap('ndq')} AS nguoi_xu_ly
       FROM nhom bc
       JOIN danh_gia dg ON dg.id = bc.id_danh_gia
       JOIN khoa_hoc k ON k.id = dg.id_khoa_hoc
       JOIN hoc_vien hv ON hv.id = dg.id_hoc_vien
       JOIN nguoi_dung ndv ON ndv.id = hv.id_nguoi_dung
       ${TU_NGUOI_XU_LY('bc')}
      WHERE bc.thu_tu = 1
      ORDER BY bc.ngay_tao DESC, bc.id DESC
      LIMIT ? OFFSET ?`,
    [soDong, boQua],
  );
  return rows.map((d) => ({ ...d, da_sua: d.da_sua === 1 }));
}

// Đánh giá đã có ít nhất một phiếu báo cáo chưa (mục 20.6: chưa có phiếu nào thì 404)
export async function coPhieu(idDanhGia, conn = pool) {
  const [[dong]] = await conn.query('SELECT EXISTS(SELECT 1 FROM bao_cao_danh_gia WHERE id_danh_gia = ?) AS co', [
    idDanhGia,
  ]);
  return dong.co === 1;
}

// Mọi phiếu của một đánh giá cho hộp chi tiết (mục 20.5), mới nhất ở trên, kèm tên người báo cáo, admin đã
// xử lý (phiếu chờ thì null) và cờ nội dung lúc báo cáo khác nội dung hiện tại
export async function layCuaDanhGia(idDanhGia) {
  const [rows] = await pool.query(
    `SELECT bc.id, ${sqlTenKemDangNhap('ndb')} AS nguoi_bao_cao, bc.ly_do, bc.ghi_chu, bc.ngay_tao AS ngay_gui,
            bc.bien_phap_xu_ly, ${sqlTenKemDangNhap('ndq')} AS nguoi_xu_ly,
            bc.so_sao_luc_bao_cao, bc.nhan_xet_luc_bao_cao, ${SQL_DA_SUA} AS khac_hien_tai
       FROM bao_cao_danh_gia bc
       JOIN danh_gia dg ON dg.id = bc.id_danh_gia
       JOIN hoc_vien hv ON hv.id = bc.id_hoc_vien
       JOIN nguoi_dung ndb ON ndb.id = hv.id_nguoi_dung
       ${TU_NGUOI_XU_LY('bc')}
      WHERE bc.id_danh_gia = ?
      ORDER BY bc.ngay_tao DESC, bc.id DESC`,
    [idDanhGia],
  );
  return rows.map((d) => ({ ...d, khac_hien_tai: d.khac_hien_tai === 1 }));
}

// Admin mở hộp chi tiết từ dòng "Chưa xử lý" (mục 20.5): chỉ phiếu đang chờ mà dòng đang hiện (id không lớn hơn
// denPhieu) thành 'Không vi phạm'
export async function doiChoThanhKhongViPham(idDanhGia, denPhieu, idQuanTriVien) {
  await pool.query(
    `UPDATE bao_cao_danh_gia SET bien_phap_xu_ly = ?, id_quan_tri_vien = ?
      WHERE id_danh_gia = ? AND bien_phap_xu_ly IS NULL AND id <= ?`,
    [BIEN_PHAP_BAO_CAO_DANH_GIA.KHONG_VI_PHAM, idQuanTriVien, idDanhGia, denPhieu],
  );
}

// Ẩn đánh giá (mục 20.5): mọi phiếu của đánh giá, dù chờ hay đã 'Không vi phạm', thành 'Ẩn đánh giá'. Gọi trong giao dịch.
export async function doiTatCaThanhAn(idDanhGia, idQuanTriVien, conn) {
  await conn.query('UPDATE bao_cao_danh_gia SET bien_phap_xu_ly = ?, id_quan_tri_vien = ? WHERE id_danh_gia = ?', [
    BIEN_PHAP_BAO_CAO_DANH_GIA.AN_DANH_GIA,
    idQuanTriVien,
    idDanhGia,
  ]);
}

// ===== Quản trị người dùng (Phần 21) =====

// Khóa tài khoản học viên (mục 21.4): xóa hẳn phiếu chờ do học viên gửi và phiếu chờ người khác gửi về đánh giá của
// học viên đó; phiếu đã xử lý giữ lại
export async function xoaPhieuChoLienQuanHocVien(idHocVien, conn) {
  await conn.query(
    `DELETE FROM bao_cao_danh_gia
      WHERE bien_phap_xu_ly IS NULL
        AND (id_hoc_vien = ? OR id_danh_gia IN (SELECT id FROM danh_gia WHERE id_hoc_vien = ?))`,
    [idHocVien, idHocVien],
  );
}
