// Câu SQL của bảng nguoi_dung và ba bảng con (hoc_vien, nguoi_cung_cap, quan_tri_vien).
// Tên bảng, tên cột đúng file database/AVA_CSDL_18-11.sql. Mọi giá trị truyền qua dấu ?.
// Tham số conn: truyền kết nối giao dịch khi cần, mặc định dùng nhóm kết nối chung.
import pool from '../database/db.js';
import { mauChua, sqlBoDauCachDoiD } from '../lib/mauTimKiem.js';

// Đoạn SQL dựng tên người ở hai trang báo cáo (Phần 20) và tab "Lịch sử thay đổi" (Phần 19 mục 19.7), ngoại lệ của
// Phần chung C10: "Họ tên (tên đăng nhập)", họ tên trống thì chỉ tên đăng nhập. bang là bí danh của bảng nguoi_dung
// trong câu SQL; nối bằng LEFT JOIN mà không có dòng thì kết quả là NULL.
export const sqlTenKemDangNhap = (bang) =>
  `IF(TRIM(COALESCE(${bang}.ho_ten, '')) = '', ${bang}.ten_dang_nhap,
      CONCAT(TRIM(${bang}.ho_ten), ' (', ${bang}.ten_dang_nhap, ')'))`;

// Tên "Họ tên (tên đăng nhập)" của nhiều người theo id, cho lịch sử chính sách và banner nằm trong file (Phần 24, 25).
// Trả Map id -> tên.
export async function layTenKemDangNhap(cacId) {
  if (cacId.length === 0) return new Map();
  const [rows] = await pool.query(
    `SELECT nd.id, ${sqlTenKemDangNhap('nd')} AS ten FROM nguoi_dung nd WHERE nd.id IN (?)`,
    [cacId],
  );
  return new Map(rows.map((r) => [r.id, r.ten]));
}

// Đọc người dùng kèm id bảng con và địa chỉ IP đã xác nhận của học viên (dùng khi kiểm phiên, Phần chung C4)
export async function timTheoId(id, conn = pool) {
  const [rows] = await conn.query(
    `SELECT nd.id, nd.ten_dang_nhap, nd.ho_ten, nd.gmail, nd.so_dien_thoai, nd.vai_tro,
            nd.ma_gioi_thieu, nd.anh_dai_dien, nd.khoa, nd.ly_do_khoa,
            hv.id AS id_hoc_vien, hv.dia_chi_ip,
            ncc.id AS id_nguoi_cung_cap,
            qtv.id AS id_quan_tri_vien
       FROM nguoi_dung nd
       LEFT JOIN hoc_vien hv ON hv.id_nguoi_dung = nd.id
       LEFT JOIN nguoi_cung_cap ncc ON ncc.id_nguoi_dung = nd.id
       LEFT JOIN quan_tri_vien qtv ON qtv.id_nguoi_dung = nd.id
      WHERE nd.id = ?`,
    [id],
  );
  return rows[0] ?? null;
}

// So không phân biệt chữ hoa chữ thường nhờ collation utf8mb4_unicode_ci của bảng
export async function timTheoTenDangNhapHoacGmail(tenDangNhap, gmail, conn = pool) {
  const [rows] = await conn.query(
    'SELECT id, ten_dang_nhap, gmail FROM nguoi_dung WHERE ten_dang_nhap = ? OR gmail = ?',
    [tenDangNhap, gmail],
  );
  return rows;
}

// Tài khoản để đăng nhập, tìm theo tên không phân biệt hoa thường (Phần 3 mục 3.4 bước 3)
export async function timDeDangNhap(tenDangNhap) {
  const [rows] = await pool.query(
    `SELECT nd.id, nd.ten_dang_nhap, nd.vai_tro, nd.gmail, nd.mat_khau_da_bam, nd.khoa, nd.ly_do_khoa,
            hv.id AS id_hoc_vien, hv.dia_chi_ip
       FROM nguoi_dung nd
       LEFT JOIN hoc_vien hv ON hv.id_nguoi_dung = nd.id
      WHERE nd.ten_dang_nhap = ?`,
    [tenDangNhap],
  );
  return rows[0] ?? null;
}

// Tài khoản theo Gmail (Gmail lưu chữ thường) để quên mật khẩu (Phần 4)
export async function timTheoGmail(gmail) {
  const [rows] = await pool.query('SELECT id, ten_dang_nhap, gmail, khoa FROM nguoi_dung WHERE gmail = ?', [
    gmail,
  ]);
  return rows[0] ?? null;
}

export async function capNhatMatKhau(id, matKhauDaBam, conn = pool) {
  await conn.query('UPDATE nguoi_dung SET mat_khau_da_bam = ? WHERE id = ?', [matKhauDaBam, id]);
}

// ===== Hồ sơ (Phần 5) =====

// Nghề nghiệp, ngày sinh (chuỗi yyyy-mm-dd) của học viên
export async function docHocVien(idHocVien) {
  const [[dong]] = await pool.query('SELECT nghe_nghiep, ngay_sinh FROM hoc_vien WHERE id = ?', [idHocVien]);
  return dong;
}

// Giá trị rỗng truyền vào là null (để trống)
export async function capNhatThongTin(id, { hoTen, soDienThoai }, conn = pool) {
  await conn.query('UPDATE nguoi_dung SET ho_ten = ?, so_dien_thoai = ? WHERE id = ?', [hoTen, soDienThoai, id]);
}

// gmail đã viết thường. Trùng tài khoản khác thì MySQL báo ER_DUP_ENTRY (uq_nguoi_dung_gmail).
export async function capNhatGmail(id, gmail, conn = pool) {
  await conn.query('UPDATE nguoi_dung SET gmail = ? WHERE id = ?', [gmail, id]);
}

export async function capNhatHocVien(idHocVien, { ngheNghiep, ngaySinh }, conn = pool) {
  await conn.query('UPDATE hoc_vien SET nghe_nghiep = ?, ngay_sinh = ? WHERE id = ?', [
    ngheNghiep,
    ngaySinh,
    idHocVien,
  ]);
}

// duongDan: đường dẫn tương đối tính từ luu_tru, ví dụ anh_dai_dien/<uuid>.png (Phần chung C12)
export async function capNhatAnhDaiDien(id, duongDan) {
  await pool.query('UPDATE nguoi_dung SET anh_dai_dien = ? WHERE id = ?', [duongDan, id]);
}

export async function layMatKhauDaBam(id) {
  const [[dong]] = await pool.query('SELECT mat_khau_da_bam FROM nguoi_dung WHERE id = ?', [id]);
  return dong.mat_khau_da_bam;
}

// Địa chỉ IP đã xác nhận của học viên (Phần 3 mục 3.4)
export async function capNhatDiaChiIp(idHocVien, ip, conn = pool) {
  await conn.query('UPDATE hoc_vien SET dia_chi_ip = ? WHERE id = ?', [ip, idHocVien]);
}

// Tài khoản có mã giới thiệu này, kể cả tài khoản đang bị khóa (Phần 11 mục 11.5, kế hoạch câu N3). So không phân
// biệt hoa thường nhờ collation của bảng; trả mã đúng như đang lưu. Không có thì trả null.
export async function timTheoMaGioiThieu(ma) {
  const [[dong]] = await pool.query('SELECT id, ma_gioi_thieu FROM nguoi_dung WHERE ma_gioi_thieu = ?', [ma]);
  return dong ?? null;
}

export async function maGioiThieuDaCo(ma, conn = pool) {
  const [rows] = await conn.query('SELECT 1 FROM nguoi_dung WHERE ma_gioi_thieu = ? LIMIT 1', [ma]);
  return rows.length > 0;
}

export async function themNguoiDung(
  { tenDangNhap, gmail, matKhauDaBam, vaiTro, maGioiThieu, hoTen = null },
  conn = pool,
) {
  const [ketQua] = await conn.query(
    `INSERT INTO nguoi_dung (ten_dang_nhap, ho_ten, gmail, mat_khau_da_bam, vai_tro, ma_gioi_thieu)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [tenDangNhap, hoTen, gmail, matKhauDaBam, vaiTro, maGioiThieu],
  );
  return ketQua.insertId;
}

// Học viên mới chưa có địa chỉ IP đã xác nhận (Phần 2 mục 2.5)
export async function themHocVien(idNguoiDung, conn = pool) {
  await conn.query('INSERT INTO hoc_vien (id_nguoi_dung) VALUES (?)', [idNguoiDung]);
}

// Người cung cấp mới chưa có thông tin ngân hàng (Phần 2 mục 2.5)
export async function themNguoiCungCap(idNguoiDung, conn = pool) {
  await conn.query('INSERT INTO nguoi_cung_cap (id_nguoi_dung) VALUES (?)', [idNguoiDung]);
}

// ===== Quản trị người dùng (Phần 21) =====

// Một trang danh sách cho admin (mục 21.3): tìm chứa chữ trong tên đăng nhập, họ tên hoặc Gmail (collation
// utf8mb4_unicode_ci nên không phân biệt hoa thường và dấu, trừ "đ" với "d"; bỏ dấu cách và đổi "đ" thành "d" ở từ
// khóa và họ tên trước khi so, tên đăng nhập và Gmail vốn không có dấu cách và chữ đ), lọc vai trò (null là tất cả). Bảng không có cột ngày
// tạo nên "mới tạo ở trên" xếp theo id giảm dần (kế hoạch câu K1). Không đọc cột nhạy cảm.
// ten_kem_dang_nhap là "Họ tên (tên đăng nhập)" cho dòng "Tài khoản:" trong hộp (kế hoạch câu U3). nguoi_khoa: tên cùng
// dạng của admin ghi ở nguoi_dung.id_quan_tri_vien (admin đã khóa), null khi tài khoản không bị khóa.
// Trả { tong, cacNguoiDung }.
export async function layTrangQuanTri({ tuKhoa, vaiTro }, soDong, boQua) {
  const cacDieuKien = [];
  const thamSo = [];
  if (vaiTro) {
    cacDieuKien.push('nd.vai_tro = ?');
    thamSo.push(vaiTro);
  }
  if (tuKhoa) {
    const mau = mauChua(tuKhoa);
    cacDieuKien.push(`(nd.ten_dang_nhap LIKE ? OR ${sqlBoDauCachDoiD('nd.ho_ten')} LIKE ? OR nd.gmail LIKE ?)`);
    thamSo.push(mau, mau, mau);
  }
  const where = cacDieuKien.length ? `WHERE ${cacDieuKien.join(' AND ')}` : '';
  const [[dem]] = await pool.query(`SELECT COUNT(*) AS so FROM nguoi_dung nd ${where}`, thamSo);
  const [cacNguoiDung] = await pool.query(
    `SELECT nd.id, nd.ten_dang_nhap, nd.ho_ten, nd.gmail, nd.vai_tro, nd.khoa, nd.ly_do_khoa,
            ${sqlTenKemDangNhap('nd')} AS ten_kem_dang_nhap, ${sqlTenKemDangNhap('ndk')} AS nguoi_khoa
       FROM nguoi_dung nd
       LEFT JOIN quan_tri_vien qtv ON qtv.id = nd.id_quan_tri_vien
       LEFT JOIN nguoi_dung ndk ON ndk.id = qtv.id_nguoi_dung
      ${where}
      ORDER BY nd.id DESC
      LIMIT ? OFFSET ?`,
    [...thamSo, soDong, boQua],
  );
  return { tong: dem.so, cacNguoiDung };
}

// Khóa dòng tài khoản trong giao dịch khóa, mở khóa (mục 21.4, 21.5), gọi sau khi đã khóa các dòng khóa học
// (khoaHocRepository.khoaDongCuaTaiKhoan). Dòng nguoi_cung_cap (nếu có) khóa trước rồi mới tới nguoi_dung, cùng thứ tự
// với khoaDongNhanTien (Phần 17), để hai giao dịch không chờ nhau mãi (kế hoạch câu K2). Không có thì null.
export async function khoaDongTaiKhoan(id, conn) {
  const [[con]] = await conn.query('SELECT id FROM nguoi_cung_cap WHERE id_nguoi_dung = ? FOR UPDATE', [id]);
  const [[dong]] = await conn.query(
    `SELECT nd.id, nd.vai_tro, nd.khoa, hv.id AS id_hoc_vien
       FROM nguoi_dung nd
       LEFT JOIN hoc_vien hv ON hv.id_nguoi_dung = nd.id
      WHERE nd.id = ?
        FOR UPDATE OF nd`,
    [id],
  );
  return dong ? { ...dong, id_nguoi_cung_cap: con?.id ?? null } : null;
}

// Khóa tài khoản (lyDo, idQuanTriVien) hoặc mở khóa (cả hai null), đúng CHECK ck_nguoi_dung_khoa của file SQL
export async function datKhoa(id, lyDo, idQuanTriVien, conn) {
  await conn.query('UPDATE nguoi_dung SET khoa = ?, ly_do_khoa = ?, id_quan_tri_vien = ? WHERE id = ?', [
    lyDo ? 1 : 0,
    lyDo,
    idQuanTriVien,
    id,
  ]);
}
