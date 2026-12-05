// Câu SQL của bảng bai_hoc và cau_hoi_bai_tap. Các phần sau (Phần 8 trở đi) thêm vào đây.
import pool from '../database/db.js';
import { TRANG_THAI_KHOA_HOC } from '../constants/trangThai.js';

// Đã có bài nào trên AVA đang dùng file có mã băm này chưa. Cột ma_bam_dang_dung tự để trống với bài
// đã xóa và bài của khóa bị gỡ vĩnh viễn, nên các bài đó không chặn (Phần chung C3).
// boQuaIds: các bài đang chờ xóa trong lần sửa khóa này, không tính là trùng (Phần 8, kế hoạch T17).
export async function coMaBamDangDung(maBam, conn = pool, boQuaIds = []) {
  const [[dong]] = await conn.query(
    'SELECT EXISTS(SELECT 1 FROM bai_hoc WHERE ma_bam_dang_dung = ? AND id NOT IN (?)) AS co',
    [maBam, boQuaIds.length > 0 ? boQuaIds : [0]],
  );
  return dong.co === 1;
}

// Dung lượng video và PDF đang tính vào hạn mức 5GB của một người cung cấp: bài chưa xóa thuộc khóa
// chưa xóa và chưa bị gỡ vĩnh viễn (Phần 7 mục 7.4). Bài trắc nghiệm không có dung lượng.
export async function dungLuongDaDung(idNguoiCungCap) {
  const [[dong]] = await pool.query(
    `SELECT COALESCE(SUM(bh.dung_luong), 0) AS tong
       FROM bai_hoc bh
       JOIN khoa_hoc kh ON kh.id = bh.id_khoa_hoc
      WHERE kh.id_nguoi_cung_cap = ? AND kh.da_xoa = 0 AND kh.trang_thai <> ? AND bh.da_xoa = 0`,
    [idNguoiCungCap, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN],
  );
  return Number(dong.tong);
}

// bai: { idKhoaHoc, ten, soThuTu, loai, duongDanFile, tenFile, dungLuong, thoiLuong, maBam, thoiGianLamBai }
export async function them(bai, conn) {
  const [kq] = await conn.query(
    `INSERT INTO bai_hoc
       (id_khoa_hoc, ten_bai_hoc, so_thu_tu, loai, duong_dan_file, ten_file, dung_luong, thoi_luong, ma_bam_file, thoi_gian_lam_bai)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      bai.idKhoaHoc,
      bai.ten,
      bai.soThuTu,
      bai.loai,
      bai.duongDanFile ?? null,
      bai.tenFile ?? null,
      bai.dungLuong ?? null,
      bai.thoiLuong ?? null,
      bai.maBam ?? null,
      bai.thoiGianLamBai ?? null,
    ],
  );
  return kq.insertId;
}

// Câu hỏi của một bài trắc nghiệm, đánh số 1, 2, 3 theo thứ tự trong mảng
export async function themCauHoi(idBaiHoc, cacCau, conn) {
  const giaTri = cacCau.map((cau, i) => [
    idBaiHoc,
    i + 1,
    cau.noi_dung,
    cau.lua_chon_a,
    cau.lua_chon_b,
    cau.lua_chon_c,
    cau.lua_chon_d,
    cau.dap_an_dung,
  ]);
  await conn.query(
    `INSERT INTO cau_hoi_bai_tap
       (id_bai_hoc, so_thu_tu, noi_dung, lua_chon_a, lua_chon_b, lua_chon_c, lua_chon_d, dap_an_dung)
     VALUES ?`,
    [giaTri],
  );
}

// ===== Quản lý khóa học (Phần 8) =====

// Bài chưa xóa thuộc khóa chưa xóa, chưa bị gỡ vĩnh viễn của một người cung cấp (thay file, bài chờ xóa)
const BAI_CUA_NGUOI_CUNG_CAP = 'bh.da_xoa = 0 AND kh.da_xoa = 0 AND kh.trang_thai <> ? AND kh.id_nguoi_cung_cap = ?';

export async function timBaiCuaNguoiCungCap(idBai, idNguoiCungCap) {
  const [[dong]] = await pool.query(
    `SELECT bh.id, bh.loai, bh.ma_bam_file, bh.dung_luong
       FROM bai_hoc bh JOIN khoa_hoc kh ON kh.id = bh.id_khoa_hoc
      WHERE bh.id = ? AND ${BAI_CUA_NGUOI_CUNG_CAP}`,
    [idBai, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN, idNguoiCungCap],
  );
  return dong ?? null;
}

export async function layBaiCuaNguoiCungCap(ids, idNguoiCungCap) {
  if (ids.length === 0) return [];
  const [rows] = await pool.query(
    `SELECT bh.id, bh.ma_bam_file, bh.dung_luong
       FROM bai_hoc bh JOIN khoa_hoc kh ON kh.id = bh.id_khoa_hoc
      WHERE bh.id IN (?) AND ${BAI_CUA_NGUOI_CUNG_CAP}`,
    [ids, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN, idNguoiCungCap],
  );
  return rows;
}

// Các bài chưa xóa của một khóa theo số thứ tự; khoaDong = true thì khóa dòng trong giao dịch
export async function layTheoKhoa(idKhoaHoc, conn = pool, khoaDong = false) {
  const [rows] = await conn.query(
    `SELECT id, ten_bai_hoc, so_thu_tu, loai, duong_dan_file, ten_file, dung_luong, thoi_luong, ma_bam_file, thoi_gian_lam_bai
       FROM bai_hoc WHERE id_khoa_hoc = ? AND da_xoa = 0 ORDER BY so_thu_tu, id${khoaDong ? ' FOR UPDATE' : ''}`,
    [idKhoaHoc],
  );
  return rows;
}

// Câu hỏi của các bài trắc nghiệm, theo bài rồi theo số thứ tự câu
export async function layCauHoi(idsBai, conn = pool) {
  if (idsBai.length === 0) return [];
  const [rows] = await conn.query(
    `SELECT id_bai_hoc, so_thu_tu, noi_dung, lua_chon_a, lua_chon_b, lua_chon_c, lua_chon_d, dap_an_dung
       FROM cau_hoi_bai_tap WHERE id_bai_hoc IN (?) ORDER BY id_bai_hoc, so_thu_tu`,
    [idsBai],
  );
  return rows;
}

// Câu hỏi gửi cho học viên đang làm bài (Phần 15 mục 15.5): cố ý không SELECT cột dap_an_dung để không bao giờ lộ đáp án
export async function layCauHoiLamBai(idBai, conn = pool) {
  const [rows] = await conn.query(
    `SELECT so_thu_tu, noi_dung, lua_chon_a, lua_chon_b, lua_chon_c, lua_chon_d
       FROM cau_hoi_bai_tap WHERE id_bai_hoc = ? ORDER BY so_thu_tu`,
    [idBai],
  );
  return rows;
}

// Số câu của từng bài trắc nghiệm: [{ id_bai_hoc, so_cau }] (nhãn "Trắc nghiệm, N câu, M phút", Phần 11 mục 11.3)
export async function demCauHoi(idsBai) {
  if (idsBai.length === 0) return [];
  const [rows] = await pool.query(
    'SELECT id_bai_hoc, COUNT(*) AS so_cau FROM cau_hoi_bai_tap WHERE id_bai_hoc IN (?) GROUP BY id_bai_hoc',
    [idsBai],
  );
  return rows;
}

// cot: { tên cột: giá trị } của bảng bai_hoc
export async function capNhat(idBai, cot, conn) {
  await conn.query('UPDATE bai_hoc SET ? WHERE id = ?', [cot, idBai]);
}

export async function xoaMem(idsBai, conn) {
  if (idsBai.length > 0) await conn.query('UPDATE bai_hoc SET da_xoa = 1 WHERE id IN (?)', [idsBai]);
}

export async function xoaCauHoi(idBai, conn) {
  await conn.query('DELETE FROM cau_hoi_bai_tap WHERE id_bai_hoc = ?', [idBai]);
}

// ===== Trang học (Phần 14) =====

// Khóa của một bài, kể cả bài đã xóa (bước sau tự loại bài đã xóa); không có bài thì null
export async function timIdKhoa(idBai) {
  const [[dong]] = await pool.query('SELECT id_khoa_hoc FROM bai_hoc WHERE id = ?', [idBai]);
  return dong?.id_khoa_hoc ?? null;
}

// ===== Báo cáo khóa học (Phần 16) =====

// Id các bài trong danh sách idsBai thuộc khóa và chưa xóa, khóa đọc dòng (FOR SHARE) trong giao dịch gửi báo cáo
// (mục 16.8)
export async function khoaDocBaiChuaXoa(idsBai, idKhoaHoc, conn) {
  if (idsBai.length === 0) return [];
  const [rows] = await conn.query(
    'SELECT id FROM bai_hoc WHERE id IN (?) AND id_khoa_hoc = ? AND da_xoa = 0 FOR SHARE',
    [idsBai, idKhoaHoc],
  );
  return rows.map((b) => b.id);
}

// ===== Quản trị khóa học (Phần 19) =====

// Bài chưa xóa của khóa chưa xóa, ở mọi trạng thái khóa, để admin xem (mục 19.4). Không có thì null.
export async function timChoQuanTri(idBai) {
  const [[dong]] = await pool.query(
    `SELECT bh.id, bh.so_thu_tu, bh.ten_bai_hoc, bh.loai, bh.duong_dan_file, bh.thoi_gian_lam_bai
       FROM bai_hoc bh JOIN khoa_hoc kh ON kh.id = bh.id_khoa_hoc
      WHERE bh.id = ? AND bh.da_xoa = 0 AND kh.da_xoa = 0`,
    [idBai],
  );
  return dong ?? null;
}

// Bài (kể cả đã xóa) có thuộc khóa này không: kiểm mục ?muc=bai-<id> mở từ trang báo cáo (mục 19.6)
export async function thuocKhoa(idBai, idKhoaHoc, conn = pool) {
  const [[dong]] = await conn.query(
    'SELECT EXISTS(SELECT 1 FROM bai_hoc WHERE id = ? AND id_khoa_hoc = ?) AS co',
    [idBai, idKhoaHoc],
  );
  return dong.co === 1;
}

// Khóa bị gỡ vĩnh viễn: mọi bài (kể cả bài đã xóa) không còn chặn người khác đăng cùng file (Phần chung C3)
export async function datKhongChanMaBam(idKhoaHoc, conn) {
  await conn.query('UPDATE bai_hoc SET khong_chan_ma_bam = 1 WHERE id_khoa_hoc = ?', [idKhoaHoc]);
}
