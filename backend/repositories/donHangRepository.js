// Câu SQL của bảng don_hang và chi_tiet_don_hang. Các phần sau (Phần 13, 22) thêm vào đây.
import pool from '../database/db.js';
import { TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import { HAN_THANH_TOAN_PHUT, HAN_KIEM_TRA_LAI_GIO } from '../constants/nghiepVu.js';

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

// Cờ "Đã sở hữu" của thẻ khóa học (Phần 9 mục 9.3, Phần 10 mục 10.3): học viên đang xem có dòng chi tiết của khóa
// kh.id trong đơn 'Đã thanh toán' của chính mình, chưa hoàn tiền. Thẻ chỉ hiện khóa đang bán, chưa xóa, người cung
// cấp không bị khóa và phiên học viên đã được kiểm không bị khóa, nên cờ này trùng với quyền học (Phần chung C5).
// Cần 2 tham số: id học viên (null với khách và vai trò khác thì luôn ra 0), TRANG_THAI_DON_HANG.DA_THANH_TOAN.
export const SQL_HOC_VIEN_DA_MUA_KHOA = `
  EXISTS(
    SELECT 1
      FROM chi_tiet_don_hang ctm
      JOIN don_hang dhm ON dhm.id = ctm.id_don_hang
     WHERE ctm.id_khoa_hoc = kh.id AND dhm.id_hoc_vien = ? AND dhm.trang_thai = ? AND ctm.da_hoan_tien = 0)`;

// "Học viên đã mua" một khóa (Phần chung C5): có dòng chi tiết của khóa trong đơn 'Đã thanh toán' của chính học viên,
// chưa hoàn tiền; không xét trạng thái khóa và tài khoản người cung cấp (Phần 11 mục 11.4)
export async function hocVienDaMuaKhoa(idHocVien, idKhoaHoc) {
  const [[dong]] = await pool.query(`SELECT ${SQL_HOC_VIEN_DA_MUA_KHOA} AS co FROM khoa_hoc kh WHERE kh.id = ?`, [
    idHocVien,
    TRANG_THAI_DON_HANG.DA_THANH_TOAN,
    idKhoaHoc,
  ]);
  return dong?.co === 1;
}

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

// ===== Đặt hàng, thanh toán (Phần 13) =====

// Khóa dòng hoc_vien trong giao dịch tạo đơn: hai thẻ cùng bấm "Thanh toán" thì chạy lần lượt, không đụng ràng buộc
// "mỗi học viên một đơn đang chờ" (kế hoạch Phần 13 câu K6)
export async function khoaDongHocVien(idHocVien, conn) {
  await conn.query('SELECT id FROM hoc_vien WHERE id = ? FOR UPDATE', [idHocVien]);
}

// Đơn 'Chờ thanh toán' cũ của học viên chuyển 'Hết hạn' trước khi tạo đơn mới (Phần 13 mục 13.4)
export async function hetHanDonChoCuaHocVien(idHocVien, conn) {
  await conn.query('UPDATE don_hang SET trang_thai = ? WHERE id_hoc_vien = ? AND trang_thai = ?', [
    TRANG_THAI_DON_HANG.HET_HAN,
    idHocVien,
    TRANG_THAI_DON_HANG.CHO_THANH_TOAN,
  ]);
}

// Đơn 'Chờ thanh toán' quá 30 phút từ ngay_tao chuyển 'Hết hạn' (Phần 13 mục 13.9). Trả số đơn đã chuyển.
// Không lọc: mọi đơn (việc chạy mỗi phút). Lọc theo idDonHang hoặc idHocVien: chỗ đọc đơn chạy lại cho đơn liên quan.
export async function chuyenDonQuaHan({ idDonHang, idHocVien } = {}, conn = pool) {
  let loc = '';
  const thamSo = [TRANG_THAI_DON_HANG.HET_HAN, TRANG_THAI_DON_HANG.CHO_THANH_TOAN, HAN_THANH_TOAN_PHUT];
  if (idDonHang !== undefined) {
    loc = ' AND id = ?';
    thamSo.push(idDonHang);
  } else if (idHocVien !== undefined) {
    loc = ' AND id_hoc_vien = ?';
    thamSo.push(idHocVien);
  }
  const [kq] = await conn.query(
    `UPDATE don_hang SET trang_thai = ? WHERE trang_thai = ? AND ngay_tao < NOW() - INTERVAL ? MINUTE${loc}`,
    thamSo,
  );
  return kq.affectedRows;
}

// Thêm đơn 'Chờ thanh toán' và các dòng chi tiết; ngay_tao và ngay_gui_cong_thanh_toan cùng là NOW() của MySQL.
// cacDong: [{ id_khoa_hoc, ten_khoa_hoc, gia, nguon_ban, ti_le_chia }]. Trả id đơn.
export async function themDon({ idHocVien, tongTien, ghiChu, cacDong }, conn) {
  const [kq] = await conn.query(
    `INSERT INTO don_hang (id_hoc_vien, id_cong_thanh_toan, tong_tien, ghi_chu, ngay_gui_cong_thanh_toan)
     VALUES (?, 1, ?, ?, NOW())`,
    [idHocVien, tongTien, ghiChu],
  );
  await conn.query(
    'INSERT INTO chi_tiet_don_hang (id_don_hang, id_khoa_hoc, ten_khoa_hoc, gia, nguon_ban, ti_le_chia) VALUES ?',
    [cacDong.map((d) => [kq.insertId, d.id_khoa_hoc, d.ten_khoa_hoc, d.gia, d.nguon_ban, d.ti_le_chia])],
  );
  return kq.insertId;
}

// Thông tin đơn để gửi VNPay: tổng tiền, phần ngày của mã đơn (yymmdd), ngay_gui_cong_thanh_toan và hạn
// ngay_tao + 30 phút dạng yyyyMMddHHmmss (Phần 13 mục 13.5; giờ lấy từ MySQL, Phần chung C10)
export async function docDeGuiCong(idDonHang, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT id, tong_tien, DATE_FORMAT(ngay_tao, '%y%m%d') AS ngay_ma_don,
            DATE_FORMAT(ngay_gui_cong_thanh_toan, '%Y%m%d%H%i%s') AS ngay_gui,
            DATE_FORMAT(ngay_tao + INTERVAL ? MINUTE, '%Y%m%d%H%i%s') AS het_han
       FROM don_hang WHERE id = ?`,
    [HAN_THANH_TOAN_PHUT, idDonHang],
  );
  return dong ?? null;
}

// ===== Nhận kết quả thanh toán, lịch sử và chi tiết đơn (Phần 13 mục 13.6 đến 13.10) =====

// Cờ "có nút Kiểm tra lại thanh toán" (mục 13.8): đơn 'Chờ thanh toán' (chỗ đọc đã chạy câu chuyển hết hạn trước)
// hoặc đơn 'Hết hạn' tạo chưa quá 24 giờ. Cần 3 tham số: CHO_THANH_TOAN, HET_HAN, HAN_KIEM_TRA_LAI_GIO.
const SQL_CO_KIEM_TRA_LAI = `(dh.trang_thai = ? OR (dh.trang_thai = ? AND dh.ngay_tao > NOW() - INTERVAL ? HOUR))`;
const THAM_SO_KIEM_TRA_LAI = [TRANG_THAI_DON_HANG.CHO_THANH_TOAN, TRANG_THAI_DON_HANG.HET_HAN, HAN_KIEM_TRA_LAI_GIO];

// Một đơn theo id (không khóa dòng): chủ đơn, tổng tiền, trạng thái, phần ngày của mã đơn, ngay_gui_cong_thanh_toan
// dạng yyyyMMddHHmmss, cờ kiểm tra lại. Không có thì null.
export async function docCoBan(idDonHang) {
  const [[dong]] = await pool.query(
    `SELECT dh.id, dh.id_hoc_vien, dh.tong_tien, dh.trang_thai, DATE_FORMAT(dh.ngay_tao, '%y%m%d') AS ngay_ma_don,
            DATE_FORMAT(dh.ngay_gui_cong_thanh_toan, '%Y%m%d%H%i%s') AS ngay_gui,
            ${SQL_CO_KIEM_TRA_LAI} AS co_kiem_tra_lai
       FROM don_hang dh WHERE dh.id = ?`,
    [...THAM_SO_KIEM_TRA_LAI, idDonHang],
  );
  return dong ?? null;
}

// Khóa dòng đơn trong giao dịch xử lý kết quả (mục 13.6), kèm cờ đã quá 30 phút từ ngay_tao
export async function khoaDongDon(idDonHang, conn) {
  const [[dong]] = await conn.query(
    `SELECT id, id_hoc_vien, trang_thai, ngay_tao < NOW() - INTERVAL ? MINUTE AS qua_han
       FROM don_hang WHERE id = ? FOR UPDATE`,
    [HAN_THANH_TOAN_PHUT, idDonHang],
  );
  return dong;
}

export async function doiTrangThai(idDonHang, trangThai, conn) {
  await conn.query('UPDATE don_hang SET trang_thai = ? WHERE id = ?', [trangThai, idDonHang]);
}

// Đơn thành 'Đã thanh toán', trỏ tới dòng sổ thành công vừa ghi (mục 13.6)
export async function hoanTat(idDonHang, idGiaoDich, conn) {
  await conn.query('UPDATE don_hang SET trang_thai = ?, id_giao_dich_thanh_toan = ? WHERE id = ?', [
    TRANG_THAI_DON_HANG.DA_THANH_TOAN,
    idGiaoDich,
    idDonHang,
  ]);
}

// Lịch sử đơn của học viên (mục 13.10): đơn mới nhất ở trên, soDong đơn mỗi trang, mỗi đơn kèm tên các khóa đã
// chụp lúc mua. Trả { tong, cacDon }.
export async function layLichSu(idHocVien, trang, soDong) {
  const [[dem]] = await pool.query('SELECT COUNT(*) AS so FROM don_hang WHERE id_hoc_vien = ?', [idHocVien]);
  const [cacDon] = await pool.query(
    `SELECT dh.id, dh.ngay_tao, DATE_FORMAT(dh.ngay_tao, '%y%m%d') AS ngay_ma_don, dh.tong_tien, dh.trang_thai,
            ${SQL_CO_KIEM_TRA_LAI} AS co_kiem_tra_lai
       FROM don_hang dh
      WHERE dh.id_hoc_vien = ?
      ORDER BY dh.ngay_tao DESC, dh.id DESC
      LIMIT ? OFFSET ?`,
    [...THAM_SO_KIEM_TRA_LAI, idHocVien, soDong, (trang - 1) * soDong],
  );
  if (cacDon.length > 0) {
    const [cacKhoa] = await pool.query(
      'SELECT id_don_hang, ten_khoa_hoc FROM chi_tiet_don_hang WHERE id_don_hang IN (?) ORDER BY id',
      [cacDon.map((d) => d.id)],
    );
    for (const don of cacDon) {
      don.khoa_hoc = cacKhoa.filter((k) => k.id_don_hang === don.id).map((k) => k.ten_khoa_hoc);
    }
  }
  return { tong: dem.so, cacDon };
}

// Chi tiết một đơn của đúng học viên này (mục 13.10), không có thì null: thời điểm thanh toán và mã giao dịch cổng
// lấy từ dòng sổ mà id_giao_dich_thanh_toan trỏ tới; tên cổng; thông tin người đặt từ hồ sơ hiện tại; các khóa kèm
// giá lúc mua, cờ hoàn tiền và ảnh bìa hiện tại (khóa đã xóa thì không có ảnh, câu U7). Không lấy nguồn bán, mức chia.
export async function docChiTiet(idDonHang, idHocVien) {
  const [[don]] = await pool.query(
    `SELECT dh.id, dh.trang_thai, dh.ngay_tao, DATE_FORMAT(dh.ngay_tao, '%y%m%d') AS ngay_ma_don, dh.tong_tien,
            dh.ghi_chu, gd.thoi_diem_nhan_ket_qua AS ngay_thanh_toan, gd.ma_giao_dich_cong, ctt.ten AS ten_cong,
            nd.ho_ten, nd.gmail, nd.so_dien_thoai, ${SQL_CO_KIEM_TRA_LAI} AS co_kiem_tra_lai
       FROM don_hang dh
       JOIN cong_thanh_toan ctt ON ctt.id = dh.id_cong_thanh_toan
       JOIN hoc_vien hv ON hv.id = dh.id_hoc_vien
       JOIN nguoi_dung nd ON nd.id = hv.id_nguoi_dung
       LEFT JOIN giao_dich_thanh_toan gd ON gd.id = dh.id_giao_dich_thanh_toan
      WHERE dh.id = ? AND dh.id_hoc_vien = ?`,
    [...THAM_SO_KIEM_TRA_LAI, idDonHang, idHocVien],
  );
  if (!don) return null;
  const [cacKhoa] = await pool.query(
    `SELECT ct.id_khoa_hoc AS id, ct.ten_khoa_hoc, ct.gia, ct.da_hoan_tien, IF(kh.da_xoa = 1, NULL, kh.anh_bia) AS anh_bia
       FROM chi_tiet_don_hang ct JOIN khoa_hoc kh ON kh.id = ct.id_khoa_hoc
      WHERE ct.id_don_hang = ? ORDER BY ct.id`,
    [idDonHang],
  );
  return { ...don, khoa_hoc: cacKhoa };
}

// ===== Khóa học của tôi (Phần 14 mục 14.7) =====

// Mỗi khóa học viên đang có lượt mua trong đơn 'Đã thanh toán' chưa hoàn tiền, khóa mua gần nhất ở trên (theo thời
// điểm AVA ghi nhận kết quả thanh toán của đơn). Kèm cờ không khả dụng (khóa bị gỡ hoặc người cung cấp bị khóa), số bài
// chưa xóa và số bài chưa xóa đã học xong.
export async function layKhoaDaMua(idHocVien, trangThaiBiGo) {
  const [rows] = await pool.query(
    `SELECT kh.id, kh.ten_khoa_hoc, kh.anh_bia, (kh.trang_thai = ? OR nd.khoa = 1) AS khong_kha_dung,
            (SELECT COUNT(*) FROM bai_hoc bh WHERE bh.id_khoa_hoc = kh.id AND bh.da_xoa = 0) AS so_bai,
            (SELECT COUNT(*) FROM tien_do_hoc td JOIN bai_hoc bh ON bh.id = td.id_bai_hoc
              WHERE td.id_hoc_vien = ? AND bh.id_khoa_hoc = kh.id AND bh.da_xoa = 0 AND td.da_hoc_xong = 1) AS so_bai_xong
       FROM (SELECT ct.id_khoa_hoc, MAX(gd.thoi_diem_nhan_ket_qua) AS ngay_mua
               FROM chi_tiet_don_hang ct
               JOIN don_hang dh ON dh.id = ct.id_don_hang
               JOIN giao_dich_thanh_toan gd ON gd.id = dh.id_giao_dich_thanh_toan
              WHERE dh.id_hoc_vien = ? AND dh.trang_thai = ? AND ct.da_hoan_tien = 0
              GROUP BY ct.id_khoa_hoc) mua
       JOIN khoa_hoc kh ON kh.id = mua.id_khoa_hoc
       JOIN nguoi_cung_cap ncc ON ncc.id = kh.id_nguoi_cung_cap
       JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung
      WHERE kh.da_xoa = 0
      ORDER BY mua.ngay_mua DESC, kh.id DESC`,
    [trangThaiBiGo, idHocVien, idHocVien, TRANG_THAI_DON_HANG.DA_THANH_TOAN],
  );
  return rows;
}

// ===== Quản trị đơn hàng (Phần 22) =====

// Điều kiện tìm (mục 22.3): tim = { maDon: { id, ngay } } tìm đúng đơn có id đó và phần ngày khớp ngay_tao;
// tim = { chu } tìm chứa chữ trong tên đăng nhập hoặc Gmail của học viên (collation không phân biệt hoa thường; thoát
// %, _ và \ như Phần 10, 21); tim = {} không lọc. Bí danh: dh (don_hang), nd (nguoi_dung của học viên).
function dieuKienTim({ maDon, chu }) {
  if (maDon) return { sql: "dh.id = ? AND DATE_FORMAT(dh.ngay_tao, '%y%m%d') = ?", thamSo: [maDon.id, maDon.ngay] };
  if (chu) {
    const mau = `%${chu.replace(/[\\%_]/g, '\\$&')}%`;
    return { sql: '(nd.ten_dang_nhap LIKE ? OR nd.gmail LIKE ?)', thamSo: [mau, mau] };
  }
  return { sql: '1 = 1', thamSo: [] };
}

const TU_DON_HOC_VIEN = `FROM don_hang dh
       JOIN hoc_vien hv ON hv.id = dh.id_hoc_vien
       JOIN nguoi_dung nd ON nd.id = hv.id_nguoi_dung`;

// Số đơn của năm lựa chọn lọc, tính theo điều kiện tìm đang có (kế hoạch câu U2)
export async function demQuanTri(tim) {
  const { sql, thamSo } = dieuKienTim(tim);
  const { DA_THANH_TOAN, CHO_THANH_TOAN, THAT_BAI, HET_HAN } = TRANG_THAI_DON_HANG;
  const [[dong]] = await pool.query(
    `SELECT COUNT(*) AS tat_ca,
            CAST(COALESCE(SUM(dh.trang_thai = ?), 0) AS UNSIGNED) AS da_thanh_toan,
            CAST(COALESCE(SUM(dh.trang_thai = ?), 0) AS UNSIGNED) AS cho_thanh_toan,
            CAST(COALESCE(SUM(dh.trang_thai = ?), 0) AS UNSIGNED) AS that_bai,
            CAST(COALESCE(SUM(dh.trang_thai = ?), 0) AS UNSIGNED) AS het_han
       ${TU_DON_HOC_VIEN}
      WHERE ${sql}`,
    [DA_THANH_TOAN, CHO_THANH_TOAN, THAT_BAI, HET_HAN, ...thamSo],
  );
  return dong;
}

// Một trang danh sách đơn cho admin (mục 22.3): mới nhất ở trên; mỗi đơn kèm tên khóa đầu tiên (tên đã chụp lúc mua,
// theo thứ tự dòng chi tiết) và số khóa còn lại. trangThai null là tất cả.
export async function layTrangQuanTri(tim, trangThai, soDong, boQua) {
  const { sql, thamSo } = dieuKienTim(tim);
  const locTrangThai = trangThai ? ' AND dh.trang_thai = ?' : '';
  const [rows] = await pool.query(
    `SELECT dh.id, DATE_FORMAT(dh.ngay_tao, '%y%m%d') AS ngay_ma_don, dh.ngay_tao, nd.ten_dang_nhap, nd.gmail,
            dh.tong_tien, dh.trang_thai,
            (SELECT ct.ten_khoa_hoc FROM chi_tiet_don_hang ct WHERE ct.id_don_hang = dh.id ORDER BY ct.id LIMIT 1) AS khoa_dau,
            (SELECT COUNT(*) - 1 FROM chi_tiet_don_hang ct WHERE ct.id_don_hang = dh.id) AS so_khoa_khac
       ${TU_DON_HOC_VIEN}
      WHERE ${sql}${locTrangThai}
      ORDER BY dh.ngay_tao DESC, dh.id DESC
      LIMIT ? OFFSET ?`,
    [...thamSo, ...(trangThai ? [trangThai] : []), soDong, boQua],
  );
  return rows;
}

// Một đơn cho hộp chi tiết của admin (mục 22.4), không có thì null: thông tin học viên từ hồ sơ hiện tại, thời điểm
// thanh toán và mã giao dịch cổng từ dòng sổ mà id_giao_dich_thanh_toan trỏ tới, tên cổng (Phần chung C11).
export async function docQuanTri(idDonHang) {
  const [[don]] = await pool.query(
    `SELECT dh.id, dh.id_hoc_vien, dh.trang_thai, dh.ngay_tao, DATE_FORMAT(dh.ngay_tao, '%y%m%d') AS ngay_ma_don,
            dh.tong_tien, dh.ghi_chu, gd.thoi_diem_nhan_ket_qua AS ngay_thanh_toan, gd.ma_giao_dich_cong,
            ctt.ten AS ten_cong, nd.ho_ten, nd.gmail, nd.so_dien_thoai
       ${TU_DON_HOC_VIEN}
       JOIN cong_thanh_toan ctt ON ctt.id = dh.id_cong_thanh_toan
       LEFT JOIN giao_dich_thanh_toan gd ON gd.id = dh.id_giao_dich_thanh_toan
      WHERE dh.id = ?`,
    [idDonHang],
  );
  return don ?? null;
}
