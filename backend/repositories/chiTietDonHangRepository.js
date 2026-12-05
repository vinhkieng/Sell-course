// Câu SQL của bảng chi_tiet_don_hang dùng cho ví người cung cấp (Phần 17 mục 17.3).
// Câu chi tiết đơn của học viên (Phần 13) nằm ở donHangRepository.js.
import pool from '../database/db.js';
import { TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import { TAM_GIU_TIEN_NGAY } from '../constants/nghiepVu.js';

// Lượt bán của một người cung cấp: dòng chi_tiet_don_hang của khóa thuộc người đó, nằm trong đơn 'Đã thanh toán'.
// Thời điểm thanh toán là thoi_diem_nhan_ket_qua của dòng sổ mà đơn trỏ tới (Phần 13 mục 13.6).
// Cần 2 tham số: DA_THANH_TOAN, id người cung cấp.
const TU_LUOT_BAN = `FROM chi_tiet_don_hang ct
       JOIN don_hang dh ON dh.id = ct.id_don_hang AND dh.trang_thai = ?
       JOIN giao_dich_thanh_toan gd ON gd.id = dh.id_giao_dich_thanh_toan
       JOIN khoa_hoc kh ON kh.id = ct.id_khoa_hoc
      WHERE kh.id_nguoi_cung_cap = ?`;

// Tiền người cung cấp nhận của một lượt: làm tròn xuống từng lượt (DECIMAL, không sai số), đã hoàn tiền thì 0
const SQL_TIEN_NHAN = 'IF(ct.da_hoan_tien = 1, 0, FLOOR(ct.gia * ct.ti_le_chia / 100))';
// Còn trong 7 ngày tạm giữ: NOW() nhỏ hơn thời điểm thanh toán cộng 7 ngày. Cần 1 tham số: TAM_GIU_TIEN_NGAY.
const SQL_DANG_TAM_GIU = 'NOW() < gd.thoi_diem_nhan_ket_qua + INTERVAL ? DAY';

// Tổng tiền nhận còn tạm giữ và đã qua 7 ngày. conn: kết nối của giao dịch gửi yêu cầu rút (đọc sau khi khóa dòng).
export async function tongTienNhan(idNguoiCungCap, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT COALESCE(SUM(IF(${SQL_DANG_TAM_GIU}, ${SQL_TIEN_NHAN}, 0)), 0) AS tam_giu,
            COALESCE(SUM(IF(${SQL_DANG_TAM_GIU}, 0, ${SQL_TIEN_NHAN})), 0) AS qua_tam_giu
       ${TU_LUOT_BAN}`,
    [TAM_GIU_TIEN_NGAY, TAM_GIU_TIEN_NGAY, TRANG_THAI_DON_HANG.DA_THANH_TOAN, idNguoiCungCap],
  );
  return dong;
}

// Một trang "Doanh thu gần đây": mới nhất ở trên, cùng thời điểm thì dòng thêm sau ở trên. Trả { tong, cacLuot }.
export async function layDoanhThu(idNguoiCungCap, trang, soDong) {
  const thamSo = [TRANG_THAI_DON_HANG.DA_THANH_TOAN, idNguoiCungCap];
  const [[dem]] = await pool.query(`SELECT COUNT(*) AS so ${TU_LUOT_BAN}`, thamSo);
  const [cacLuot] = await pool.query(
    `SELECT ct.id, gd.thoi_diem_nhan_ket_qua AS ngay_thanh_toan, ct.ten_khoa_hoc, ct.gia, ct.nguon_ban, ct.ti_le_chia,
            ct.da_hoan_tien, ${SQL_TIEN_NHAN} AS ban_nhan
       ${TU_LUOT_BAN}
      ORDER BY gd.thoi_diem_nhan_ket_qua DESC, ct.id DESC
      LIMIT ? OFFSET ?`,
    [...thamSo, soDong, (trang - 1) * soDong],
  );
  return { tong: dem.so, cacLuot };
}
