// Câu SQL của bảng chi_tiet_don_hang dùng cho ví người cung cấp (Phần 17 mục 17.3) và hộp chi tiết đơn, hoàn tiền
// của admin (Phần 22). Câu chi tiết đơn của học viên (Phần 13) nằm ở donHangRepository.js.
import pool from '../database/db.js';
import { TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import { TAM_GIU_TIEN_NGAY, HAN_HOAN_TIEN_NGAY } from '../constants/nghiepVu.js';
import { sqlTenKemDangNhap } from './nguoiDungRepository.js';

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

// ===== Quản trị đơn hàng và hoàn tiền (Phần 22) =====

// Các khóa của một đơn cho hộp chi tiết (mục 22.4), thứ tự dòng chi tiết: giá và tên đã chụp lúc mua, nguồn, mức chia,
// phần người cung cấp nhận (SQL_TIEN_NHAN, đã hoàn thì 0), người hoàn tiền dạng "Họ tên (tên đăng nhập)" (null khi chưa
// hoàn), cờ quá 7 ngày kể từ thời điểm thanh toán (tính bằng NOW(); đơn chưa thanh toán thì null).
export async function layTheoDonQuanTri(idDonHang) {
  const [rows] = await pool.query(
    `SELECT ct.id, ct.id_khoa_hoc, ct.ten_khoa_hoc, ct.gia, ct.nguon_ban, ct.ti_le_chia, ct.da_hoan_tien,
            ${SQL_TIEN_NHAN} AS nguoi_cung_cap_nhan, ${sqlTenKemDangNhap('ndh')} AS nguoi_hoan_tien,
            NOW() >= gd.thoi_diem_nhan_ket_qua + INTERVAL ? DAY AS qua_7_ngay
       FROM chi_tiet_don_hang ct
       JOIN don_hang dh ON dh.id = ct.id_don_hang
       LEFT JOIN giao_dich_thanh_toan gd ON gd.id = dh.id_giao_dich_thanh_toan
       LEFT JOIN quan_tri_vien qtv ON qtv.id = ct.id_quan_tri_vien
       LEFT JOIN nguoi_dung ndh ON ndh.id = qtv.id_nguoi_dung
      WHERE ct.id_don_hang = ?
      ORDER BY ct.id`,
    [HAN_HOAN_TIEN_NGAY, idDonHang],
  );
  return rows;
}

// Người cung cấp chủ khóa của một dòng chi tiết (đọc thường: chủ khóa không bao giờ đổi). Không có dòng thì null.
export async function docChuKhoa(idChiTiet) {
  const [[dong]] = await pool.query(
    `SELECT kh.id_nguoi_cung_cap FROM chi_tiet_don_hang ct JOIN khoa_hoc kh ON kh.id = ct.id_khoa_hoc WHERE ct.id = ?`,
    [idChiTiet],
  );
  return dong ?? null;
}

// Khóa dòng chi tiết trong giao dịch hoàn tiền (mục 22.5), kèm trạng thái đơn và cờ còn hạn: NOW() nhỏ hơn thời điểm
// thanh toán cộng 7 ngày. Chỉ khóa dòng chi tiết (FOR UPDATE OF ct).
export async function khoaDongHoanTien(idChiTiet, conn) {
  const [[dong]] = await conn.query(
    `SELECT ct.id, ct.id_don_hang, ct.da_hoan_tien, dh.trang_thai,
            COALESCE(NOW() < gd.thoi_diem_nhan_ket_qua + INTERVAL ? DAY, 0) AS con_han
       FROM chi_tiet_don_hang ct
       JOIN don_hang dh ON dh.id = ct.id_don_hang
       LEFT JOIN giao_dich_thanh_toan gd ON gd.id = dh.id_giao_dich_thanh_toan
      WHERE ct.id = ?
        FOR UPDATE OF ct`,
    [HAN_HOAN_TIEN_NGAY, idChiTiet],
  );
  return dong;
}

export async function datHoanTien(idChiTiet, idQuanTriVien, conn) {
  await conn.query('UPDATE chi_tiet_don_hang SET da_hoan_tien = 1, id_quan_tri_vien = ? WHERE id = ?', [
    idQuanTriVien,
    idChiTiet,
  ]);
}
