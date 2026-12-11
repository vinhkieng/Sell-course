// Câu SQL của bảng khoa_hoc. Các phần sau (Phần 7 trở đi) thêm vào đây.
import pool from '../database/db.js';
import { TRANG_THAI_KHOA_HOC, TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import { SQL_SO_HOC_VIEN_MOI_KHOA, SQL_HOC_VIEN_DA_MUA_KHOA } from './donHangRepository.js';
import { SQL_DIEM_MOI_KHOA, THAM_SO_DIEM_MOI_KHOA } from './danhGiaRepository.js';
import { SQL_NGUOI_XU_LY_KHOA, THAM_SO_NGUOI_XU_LY_KHOA } from './lichSuKhoaHocRepository.js';
import { mauChua, moRongTuKhoa, sqlBoDauCach } from '../lib/mauTimKiem.js';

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


// ===== Thẻ khóa học công khai (Phần 9 trang chủ, Phần 10 danh sách; Phần 11 dùng lại) =====

// Khóa được hiện ở trang công khai: 'Đang bán', chưa xóa, người cung cấp không bị khóa tài khoản (Phần 9 mục 9.4).
// Bảng nối dùng chung cho câu lấy thẻ và câu đếm: kh (khoa_hoc), dm (danh_muc), nd (nguoi_dung của người cung cấp).
const TU_BANG_CONG_KHAI = `
  FROM khoa_hoc kh
  JOIN danh_muc dm ON dm.id = kh.id_danh_muc
  JOIN nguoi_cung_cap ncc ON ncc.id = kh.id_nguoi_cung_cap
  JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung`;

// Thứ tự cho phép (chữ cố định trong code, không lấy từ người dùng), khóa là giá trị sap_xep của Phần 10 mục 10.5.
// Bằng nhau thì khóa mới hơn đứng trước.
const THU_TU_THE_KHOA = {
  'nhieu-hoc-vien': 'so_hoc_vien DESC, kh.ngay_tao DESC, kh.id DESC',
  'moi-nhat': 'kh.ngay_tao DESC, kh.id DESC',
  'gia-tang': 'kh.gia_ban ASC, kh.ngay_tao DESC, kh.id DESC',
  'gia-giam': 'kh.gia_ban DESC, kh.ngay_tao DESC, kh.id DESC',
  'nhieu-bai': 'so_bai DESC, kh.ngay_tao DESC, kh.id DESC',
};

// Điều kiện WHERE của khóa công khai kèm bộ lọc Phần 10 (mục nào trống thì không lọc theo mục đó).
// boLoc: { tuKhoa, danhMuc: [id], giaTu, giaDen }. Từ khóa so với tên khóa và tên danh mục sau khi bỏ dấu cách ở cả
// hai bên; hai cột dùng bảng mã utf8mb4_0900_ai_ci nên LIKE không phân biệt hoa thường và dấu (Phần 10 mục 10.4).
// Khóa khớp khi chứa từ khóa hoặc một cách viết bằng từ đồng nghĩa (moRongTuKhoa). Câu lấy thẻ và câu đếm cùng dùng
// điều kiện này nên số "Hiển thị N khóa học" luôn khớp danh sách.
function dieuKienLoc({ tuKhoa, danhMuc, giaTu, giaDen } = {}) {
  const cacDieuKien = ['kh.trang_thai = ? AND kh.da_xoa = 0 AND nd.khoa = 0'];
  const thamSo = [TRANG_THAI_KHOA_HOC.DANG_BAN];
  if (tuKhoa) {
    const cacMau = moRongTuKhoa(tuKhoa).map(mauChua);
    const motMau = `${sqlBoDauCach('kh.ten_khoa_hoc')} LIKE ? OR ${sqlBoDauCach('dm.ten')} LIKE ?`;
    cacDieuKien.push(`(${cacMau.map(() => motMau).join(' OR ')})`);
    thamSo.push(...cacMau.flatMap((mau) => [mau, mau]));
  }
  if (danhMuc?.length) {
    cacDieuKien.push('kh.id_danh_muc IN (?)');
    thamSo.push(danhMuc);
  }
  if (giaTu !== undefined) {
    cacDieuKien.push('kh.gia_ban >= ?');
    thamSo.push(giaTu);
  }
  if (giaDen !== undefined) {
    cacDieuKien.push('kh.gia_ban <= ?');
    thamSo.push(giaDen);
  }
  return { where: cacDieuKien.join(' AND '), thamSo };
}

// Dữ liệu thẻ khóa học dùng chung (Phần 9 mục 9.3, Phần 10 mục 10.3): danh mục, tên khóa, họ tên người cung cấp,
// số bài chưa xóa, số học viên, điểm và số lượt đánh giá hợp lệ, giá, ngày đăng, cờ đăng trong 7 ngày qua (la_moi),
// cờ học viên đang xem đã sở hữu (da_so_huu; idHocVien null với khách và vai trò khác), cờ khóa do chính người cung cấp
// đang xem tạo (la_khoa_cua_toi, nhãn "Khóa học của tôi"; idNguoiCungCap null với vai trò khác).
// sapXep: một khóa của THU_TU_THE_KHOA. boQua: số khóa bỏ qua ở đầu (phân trang).
export async function layTheKhoaHoc({ boLoc, sapXep, soKhoa, boQua = 0, idHocVien = null, idNguoiCungCap = null }) {
  const { where, thamSo } = dieuKienLoc(boLoc);
  const [rows] = await pool.query(
    `SELECT kh.id, kh.ten_khoa_hoc, kh.anh_bia, kh.gia_ban, kh.ngay_tao,
            kh.ngay_tao >= NOW() - INTERVAL 7 DAY AS la_moi,
            ${SQL_HOC_VIEN_DA_MUA_KHOA} AS da_so_huu,
            kh.id_nguoi_cung_cap <=> ? AS la_khoa_cua_toi,
            dm.ten AS ten_danh_muc, nd.ho_ten AS ho_ten_nguoi_cung_cap,
            (SELECT COUNT(*) FROM bai_hoc bh WHERE bh.id_khoa_hoc = kh.id AND bh.da_xoa = 0) AS so_bai,
            COALESCE(hv.so_hoc_vien, 0) AS so_hoc_vien,
            dg.diem_trung_binh, COALESCE(dg.so_danh_gia, 0) AS so_danh_gia
       ${TU_BANG_CONG_KHAI}
       LEFT JOIN (${SQL_SO_HOC_VIEN_MOI_KHOA}) hv ON hv.id_khoa_hoc = kh.id
       LEFT JOIN (${SQL_DIEM_MOI_KHOA}) dg ON dg.id_khoa_hoc = kh.id
      WHERE ${where}
      ORDER BY ${THU_TU_THE_KHOA[sapXep]}
      LIMIT ? OFFSET ?`,
    [
      idHocVien,
      TRANG_THAI_DON_HANG.DA_THANH_TOAN,
      idNguoiCungCap,
      TRANG_THAI_DON_HANG.DA_THANH_TOAN,
      ...THAM_SO_DIEM_MOI_KHOA,
      ...thamSo,
      soKhoa,
      boQua,
    ],
  );
  // MySQL trả 0 hoặc 1, đổi thành đúng hoặc sai
  return rows.map((k) => ({
    ...k,
    la_moi: k.la_moi === 1,
    da_so_huu: k.da_so_huu === 1,
    la_khoa_cua_toi: k.la_khoa_cua_toi === 1,
  }));
}

// ===== Chi tiết khóa học (Phần 11) =====

// Một khóa theo id ở mọi trạng thái, kể cả đã xóa (xuLy tự xét quyền xem theo Phần 11 mục 11.4), kèm tên danh mục,
// họ tên, cờ khóa tài khoản và mã giới thiệu của người cung cấp (để xét "link của chủ khóa", mục 11.5; không trả
// ra API), số bài chưa xóa, số học viên. Không có thì trả null.
export async function timChiTiet(idKhoaHoc) {
  const [[dong]] = await pool.query(
    `SELECT kh.id, kh.id_nguoi_cung_cap, kh.id_danh_muc, dm.ten AS ten_danh_muc, kh.ten_khoa_hoc, kh.mo_ta,
            kh.anh_bia, kh.gia_ban, kh.hoc_duoc_gi, kh.yeu_cau, kh.danh_cho_ai, kh.trang_thai, kh.da_xoa,
            nd.ho_ten AS ho_ten_nguoi_cung_cap, nd.khoa AS nguoi_cung_cap_bi_khoa,
            nd.ma_gioi_thieu AS ma_nguoi_cung_cap,
            (SELECT COUNT(*) FROM bai_hoc bh WHERE bh.id_khoa_hoc = kh.id AND bh.da_xoa = 0) AS so_bai,
            COALESCE(hv.so_hoc_vien, 0) AS so_hoc_vien
       ${TU_BANG_CONG_KHAI}
       LEFT JOIN (${SQL_SO_HOC_VIEN_MOI_KHOA}) hv ON hv.id_khoa_hoc = kh.id
      WHERE kh.id = ?`,
    [TRANG_THAI_DON_HANG.DA_THANH_TOAN, idKhoaHoc],
  );
  return dong ?? null;
}

// Số khóa công khai thỏa bộ lọc: ô "Khóa học" ở trang chủ (Phần 9 mục 9.3, không lọc) và dòng
// "Hiển thị N khóa học" ở trang danh sách (Phần 10 mục 10.3)
export async function demKhoaCongKhai(boLoc) {
  const { where, thamSo } = dieuKienLoc(boLoc);
  const [[dong]] = await pool.query(`SELECT COUNT(*) AS so ${TU_BANG_CONG_KHAI} WHERE ${where}`, thamSo);
  return dong.so;
}

// ===== Giỏ hàng (Phần 12) =====

// Tình trạng của khóa trong giỏ (Phần 12 mục 12.3): 'da_so_huu' khi học viên đang có quyền học (đã mua, khóa không
// bị gỡ, người cung cấp không bị khóa; khóa bị ẩn vẫn tính, kế hoạch Phần 12 câu U3), 'mua_duoc' khi khóa công khai
// (câu K2), còn lại 'khong_con_ban'. Câu gọi lọc kh.da_xoa = 0. Tham số đi kèm: thamSoTinhTrangGio(idHocVien).
const SQL_COT_GIO_HANG = `
  kh.id, kh.ten_khoa_hoc, kh.anh_bia, kh.gia_ban, nd.ho_ten AS ho_ten_nguoi_cung_cap,
  (SELECT COUNT(*) FROM bai_hoc bh WHERE bh.id_khoa_hoc = kh.id AND bh.da_xoa = 0) AS so_bai,
  CASE
    WHEN ${SQL_HOC_VIEN_DA_MUA_KHOA} AND kh.trang_thai <> ? AND nd.khoa = 0 THEN 'da_so_huu'
    WHEN kh.trang_thai = ? AND nd.khoa = 0 THEN 'mua_duoc'
    ELSE 'khong_con_ban'
  END AS tinh_trang`;

// idHocVien null (khách) thì không khóa nào ra 'da_so_huu'
const thamSoTinhTrangGio = (idHocVien) => [
  idHocVien,
  TRANG_THAI_DON_HANG.DA_THANH_TOAN,
  TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN,
  TRANG_THAI_KHOA_HOC.DANG_BAN,
];

// Các khóa chưa xóa trong giỏ của học viên, khóa thêm sau đứng trước (kế hoạch Phần 12 câu U5)
export async function layKhoaTrongGio(idHocVien) {
  const [rows] = await pool.query(
    `SELECT ${SQL_COT_GIO_HANG}
       ${TU_BANG_CONG_KHAI}
       JOIN gio_hang g ON g.id_khoa_hoc = kh.id
      WHERE g.id_hoc_vien = ? AND kh.da_xoa = 0
      ORDER BY g.id DESC`,
    [...thamSoTinhTrangGio(idHocVien), idHocVien],
  );
  return rows;
}

// Thông tin hiện tại của các khóa chưa xóa trong giỏ tạm của khách (Phần 12 mục 12.4); id không có thì bị bỏ.
// Thứ tự do trang tự xếp theo giỏ tạm.
export async function layKhoaGioTam(ids) {
  if (ids.length === 0) return [];
  const [rows] = await pool.query(
    `SELECT ${SQL_COT_GIO_HANG} ${TU_BANG_CONG_KHAI} WHERE kh.id IN (?) AND kh.da_xoa = 0`,
    [...thamSoTinhTrangGio(null), ids],
  );
  return rows;
}

// Tình trạng một khóa đối với học viên khi thêm vào giỏ; khóa không có hoặc đã xóa thì trả null
export async function tinhTrangTrongGio(idKhoaHoc, idHocVien) {
  const [[dong]] = await pool.query(
    `SELECT ${SQL_COT_GIO_HANG} ${TU_BANG_CONG_KHAI} WHERE kh.id = ? AND kh.da_xoa = 0`,
    [...thamSoTinhTrangGio(idHocVien), idKhoaHoc],
  );
  return dong?.tinh_trang ?? null;
}

// ===== Đặt hàng (Phần 13) =====

// Các khóa có id trong danh sách, kể cả khóa đã xóa, kèm tình trạng như giỏ hàng ('mua_duoc', 'khong_con_ban',
// 'da_so_huu') và mã giới thiệu của người cung cấp (để chốt nguồn bán, không trả ra API). id không có thì bị bỏ.
// khoaDong = true (trong giao dịch tạo đơn): khóa dòng khoa_hoc theo id tăng dần (kế hoạch Phần 8, Phần 13 câu K6).
export async function layKhoaDeDat(ids, idHocVien, conn = pool, khoaDong = false) {
  const [rows] = await conn.query(
    `SELECT ${SQL_COT_GIO_HANG}, kh.da_xoa, nd.ma_gioi_thieu AS ma_nguoi_cung_cap
       ${TU_BANG_CONG_KHAI}
      WHERE kh.id IN (?)
      ORDER BY kh.id${khoaDong ? ' FOR UPDATE OF kh' : ''}`,
    [...thamSoTinhTrangGio(idHocVien), ids],
  );
  return rows;
}

// ===== Báo cáo khóa học (Phần 16) =====

// Trạng thái của khóa, khóa đọc dòng (FOR SHARE) trong giao dịch gửi báo cáo để admin không đổi trạng thái giữa chừng
// (mục 16.8). Không có thì null.
export async function khoaDocTrangThai(idKhoaHoc, conn) {
  const [[dong]] = await conn.query('SELECT trang_thai, da_xoa FROM khoa_hoc WHERE id = ? FOR SHARE', [idKhoaHoc]);
  return dong ?? null;
}

// ===== Quản trị khóa học (Phần 19) =====

// Bảng nối và cột dùng chung cho admin: khóa, danh mục, người cung cấp. Tên người cung cấp là họ tên, trống thì tên
// đăng nhập (mục 19.3, kế hoạch câu U11).
const TU_BANG_QUAN_TRI = `
  FROM khoa_hoc kh
  JOIN danh_muc dm ON dm.id = kh.id_danh_muc
  JOIN nguoi_cung_cap ncc ON ncc.id = kh.id_nguoi_cung_cap
  JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung`;
const COT_TEN_NGUOI_CUNG_CAP = "COALESCE(NULLIF(TRIM(nd.ho_ten), ''), nd.ten_dang_nhap) AS ten_nguoi_cung_cap";

// Số khóa chưa xóa của bốn lựa chọn lọc (mục 19.3)
export async function demQuanTri() {
  const [[dong]] = await pool.query(
    `SELECT COUNT(*) AS tat_ca, COALESCE(SUM(trang_thai = ?), 0) AS dang_ban,
            COALESCE(SUM(trang_thai = ?), 0) AS bi_an, COALESCE(SUM(trang_thai = ?), 0) AS bi_go
       FROM khoa_hoc WHERE da_xoa = 0`,
    [TRANG_THAI_KHOA_HOC.DANG_BAN, TRANG_THAI_KHOA_HOC.BI_AN, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN],
  );
  return { tat_ca: dong.tat_ca, dang_ban: Number(dong.dang_ban), bi_an: Number(dong.bi_an), bi_go: Number(dong.bi_go) };
}

// Một trang danh sách khóa chưa xóa, mới nhất ở trên; trangThai null là tất cả (mục 19.3). nguoi_xu_ly: người đã ẩn hoặc
// gỡ khóa (mục 19.4), null với khóa đang bán, tự ẩn hoặc không tìm được dòng lịch sử.
export async function layTrangQuanTri(trangThai, soDong, boQua) {
  const [rows] = await pool.query(
    `SELECT kh.id, kh.ten_khoa_hoc, kh.anh_bia, dm.ten AS ten_danh_muc, ${COT_TEN_NGUOI_CUNG_CAP},
            kh.ngay_tao, kh.trang_thai, kh.bi_an_boi, ${SQL_NGUOI_XU_LY_KHOA} AS nguoi_xu_ly
       ${TU_BANG_QUAN_TRI}
      WHERE kh.da_xoa = 0 AND (? IS NULL OR kh.trang_thai = ?)
      ORDER BY kh.ngay_tao DESC, kh.id DESC
      LIMIT ? OFFSET ?`,
    [...THAM_SO_NGUOI_XU_LY_KHOA, trangThai, trangThai, soDong, boQua],
  );
  return rows;
}

// ===== Quản trị người dùng (Phần 21) =====

// Khóa chưa xóa của tài khoản người cung cấp có id người dùng này, ở một trạng thái (biAnBoi null là không có
// bi_an_boi); tài khoản khác vai trò thì rỗng. Khóa dòng khoa_hoc theo id tăng dần, là việc ĐẦU TIÊN của giao dịch khóa,
// mở khóa tài khoản (mục 21.4, 21.5): cùng thứ tự với Phần 19 (khóa dòng khóa học trước, dòng người cung cấp sau) để
// hai giao dịch không chờ nhau mãi (kế hoạch câu K2).
export async function khoaDongCuaTaiKhoan(idNguoiDung, trangThai, biAnBoi, conn) {
  const [rows] = await conn.query(
    `SELECT kh.id, kh.id_nguoi_cung_cap, kh.ten_khoa_hoc
       FROM khoa_hoc kh
       JOIN nguoi_cung_cap ncc ON ncc.id = kh.id_nguoi_cung_cap
      WHERE ncc.id_nguoi_dung = ? AND kh.da_xoa = 0 AND kh.trang_thai = ? AND kh.bi_an_boi <=> ?
      ORDER BY kh.id
        FOR UPDATE OF kh`,
    [idNguoiDung, trangThai, biAnBoi],
  );
  return rows;
}

// Một khóa chưa xóa cho admin, kèm tên danh mục và tên người cung cấp (mục 19.4).
// khoaDong = true thì khóa dòng khóa học trong giao dịch ẩn hoặc gỡ (mục 19.5). Không có thì null.
export async function timChoQuanTri(idKhoaHoc, conn = pool, khoaDong = false) {
  const [[dong]] = await conn.query(
    `SELECT kh.id, kh.id_nguoi_cung_cap, kh.ten_khoa_hoc, kh.mo_ta, kh.anh_bia, kh.gia_ban, kh.hoc_duoc_gi, kh.yeu_cau,
            kh.danh_cho_ai, kh.trang_thai, kh.bi_an_boi, kh.ly_do_an, dm.ten AS ten_danh_muc,
            ${COT_TEN_NGUOI_CUNG_CAP}
       ${TU_BANG_QUAN_TRI}
      WHERE kh.id = ? AND kh.da_xoa = 0${khoaDong ? ' FOR UPDATE OF kh' : ''}`,
    [idKhoaHoc],
  );
  return dong ?? null;
}
