// Câu SQL của bảng khoa_hoc. Các phần sau (Phần 7 trở đi) thêm vào đây.
import pool from '../database/db.js';

// Người cung cấp đã từng đăng khóa học, kể cả khóa đã xóa (Phần 5 mục 5.3)
export async function nguoiCungCapDaDangKhoa(idNguoiCungCap) {
  const [[dong]] = await pool.query(
    'SELECT EXISTS(SELECT 1 FROM khoa_hoc WHERE id_nguoi_cung_cap = ?) AS co',
    [idNguoiCungCap],
  );
  return dong.co === 1;
}

// Số khóa của một danh mục, đếm cả khóa bị ẩn, bị gỡ vĩnh viễn và đã xóa (Phần 6 mục 6.3)
export async function demTheoDanhMuc(idDanhMuc, conn = pool) {
  const [[dong]] = await conn.query('SELECT COUNT(*) AS so FROM khoa_hoc WHERE id_danh_muc = ?', [idDanhMuc]);
  return dong.so;
}

// Khóa (mọi trạng thái, kể cả đã xóa) thuộc các danh mục, khóa dòng trong giao dịch gộp (Phần 6 mục 6.5)
export async function khoaTheoDanhMuc(idsDanhMuc, conn) {
  const [rows] = await conn.query(
    'SELECT id, id_danh_muc FROM khoa_hoc WHERE id_danh_muc IN (?) ORDER BY id FOR UPDATE',
    [idsDanhMuc],
  );
  return rows;
}

// Khóa mới đăng: "Đang bán" ngay, chưa ẩn, chưa xóa (giá trị mặc định của file SQL, Phần 7 mục 7.6)
// khoa: { idNguoiCungCap, idDanhMuc, ten, moTa, anhBia, giaBan, hocDuocGi, yeuCau, danhChoAi }
export async function them(khoa, conn) {
  const [kq] = await conn.query(
    `INSERT INTO khoa_hoc
       (id_nguoi_cung_cap, id_danh_muc, ten_khoa_hoc, mo_ta, anh_bia, gia_ban, hoc_duoc_gi, yeu_cau, danh_cho_ai)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      khoa.idNguoiCungCap,
      khoa.idDanhMuc,
      khoa.ten,
      khoa.moTa,
      khoa.anhBia,
      khoa.giaBan,
      khoa.hocDuocGi,
      khoa.yeuCau,
      khoa.danhChoAi,
    ],
  );
  return kq.insertId;
}

export async function chuyenDanhMuc(tuIdsDanhMuc, denIdDanhMuc, conn) {
  await conn.query('UPDATE khoa_hoc SET id_danh_muc = ? WHERE id_danh_muc IN (?)', [denIdDanhMuc, tuIdsDanhMuc]);
}

// ===== Quản lý khóa học (Phần 8) =====

// Khóa chưa xóa của một người cung cấp, mới tạo ở trên, kèm số bài chưa xóa (Phần 8 mục 8.5)
export async function layCuaNguoiCungCap(idNguoiCungCap) {
  const [rows] = await pool.query(
    `SELECT kh.id, kh.ten_khoa_hoc, kh.anh_bia, kh.trang_thai, kh.bi_an_boi, kh.ly_do_an, kh.gia_ban,
            (SELECT COUNT(*) FROM bai_hoc bh WHERE bh.id_khoa_hoc = kh.id AND bh.da_xoa = 0) AS so_bai
       FROM khoa_hoc kh
      WHERE kh.id_nguoi_cung_cap = ? AND kh.da_xoa = 0
      ORDER BY kh.ngay_tao DESC, kh.id DESC`,
    [idNguoiCungCap],
  );
  return rows;
}

// Một khóa chưa xóa của đúng người cung cấp này, kèm tên danh mục; khoaDong = true thì khóa dòng khóa học
export async function timCuaNguoiCungCap(idKhoaHoc, idNguoiCungCap, conn = pool, khoaDong = false) {
  const [[dong]] = await conn.query(
    `SELECT kh.id, kh.id_danh_muc, dm.ten AS ten_danh_muc, kh.ten_khoa_hoc, kh.mo_ta, kh.anh_bia, kh.gia_ban,
            kh.hoc_duoc_gi, kh.yeu_cau, kh.danh_cho_ai, kh.trang_thai, kh.bi_an_boi, kh.ly_do_an
       FROM khoa_hoc kh JOIN danh_muc dm ON dm.id = kh.id_danh_muc
      WHERE kh.id = ? AND kh.id_nguoi_cung_cap = ? AND kh.da_xoa = 0${khoaDong ? ' FOR UPDATE OF kh' : ''}`,
    [idKhoaHoc, idNguoiCungCap],
  );
  return dong ?? null;
}

// cot: { tên cột: giá trị } của bảng khoa_hoc (thông tin, trạng thái, xóa mềm)
export async function capNhat(idKhoaHoc, cot, conn = pool) {
  await conn.query('UPDATE khoa_hoc SET ? WHERE id = ?', [cot, idKhoaHoc]);
}
