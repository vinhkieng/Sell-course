// Câu SQL của bảng bao_cao_khoa_hoc. Phần 16 thêm phần học viên gửi phiếu; Phần 20 thêm phần admin xử lý.
import pool from '../database/db.js';
import { sqlTenKemDangNhap } from './nguoiDungRepository.js';
import { BIEN_PHAP_BAO_CAO_KHOA_HOC } from '../constants/trangThai.js';

// Khóa còn phiếu báo cáo chưa xử lý (bien_phap_xu_ly trống): phiếu về phần giới thiệu khóa hoặc về bất kỳ bài
// nào của khóa, kể cả bài đã xóa (Phần 8 mục 8.4)
export async function coPhieuChuaXuLy(idKhoaHoc, conn = pool) {
  const [[dong]] = await conn.query(
    `SELECT EXISTS(
       SELECT 1 FROM bao_cao_khoa_hoc
        WHERE bien_phap_xu_ly IS NULL
          AND (id_khoa_hoc = ? OR id_bai_hoc IN (SELECT id FROM bai_hoc WHERE id_khoa_hoc = ?))) AS co`,
    [idKhoaHoc, idKhoaHoc],
  );
  return dong.co === 1;
}

// Học viên đang có phiếu chờ xử lý ở đúng bài này: liên kết "Báo cáo bài học này" thành chữ mờ (Phần 14 mục 14.4)
export async function coPhieuChoBai(idHocVien, idBaiHoc) {
  const [[dong]] = await pool.query(
    'SELECT EXISTS(SELECT 1 FROM bao_cao_khoa_hoc WHERE id_hoc_vien = ? AND bai_hoc_dang_cho_xu_ly = ?) AS co',
    [idHocVien, idBaiHoc],
  );
  return dong.co === 1;
}

// Các mục của khóa mà học viên đang có phiếu chờ xử lý (Phần 16 mục 16.7): gioi_thieu (phần giới thiệu khóa) và bai
// (id các bài chưa xóa). conn truyền vào khi đọc trong giao dịch gửi báo cáo.
export async function layMucDangCho(idHocVien, idKhoaHoc, conn = pool) {
  const [rows] = await conn.query(
    `SELECT khoa_hoc_dang_cho_xu_ly AS id_khoa_hoc, bai_hoc_dang_cho_xu_ly AS id_bai_hoc
       FROM bao_cao_khoa_hoc
      WHERE id_hoc_vien = ? AND bien_phap_xu_ly IS NULL
        AND (id_khoa_hoc = ? OR id_bai_hoc IN (SELECT id FROM bai_hoc WHERE id_khoa_hoc = ? AND da_xoa = 0))
      ORDER BY id`,
    [idHocVien, idKhoaHoc, idKhoaHoc],
  );
  return {
    gioi_thieu: rows.some((d) => d.id_khoa_hoc !== null),
    bai: rows.filter((d) => d.id_bai_hoc !== null).map((d) => d.id_bai_hoc),
  };
}

// Thêm mọi phiếu của một lần gửi bằng một câu (Phần 16 mục 16.7): cacMuc là danh sách { idKhoaHoc } hoặc { idBaiHoc }.
// Mục đang có phiếu chờ thì MySQL báo trùng khóa của hai cột tự tính (ER_DUP_ENTRY), cả câu không thêm dòng nào.
export async function themNhieuPhieu({ idHocVien, cacMuc, lyDo, ghiChu }, conn) {
  await conn.query('INSERT INTO bao_cao_khoa_hoc (id_hoc_vien, id_khoa_hoc, id_bai_hoc, ly_do, ghi_chu) VALUES ?', [
    cacMuc.map((m) => [idHocVien, m.idKhoaHoc ?? null, m.idBaiHoc ?? null, lyDo, ghiChu]),
  ]);
}

// ===== Quản trị khóa học (Phần 19) =====

// Đổi kết quả phiếu khi admin ẩn hoặc gỡ khóa (mục 19.6): mọi phiếu đang chờ của khóa (phần giới thiệu và mọi bài, kể cả
// bài đã xóa) và, khi trang mở từ trang báo cáo, mọi phiếu của đúng mục đó dù đã xử lý.
// muc: null, { idKhoaHoc } (phần giới thiệu) hoặc { idBaiHoc }.
export async function doiKetQuaKhiXuLyKhoa(conn, { idKhoaHoc, bienPhap, idQuanTriVien, muc }) {
  let dieuKienMuc = '';
  const thamSoMuc = [];
  if (muc?.idBaiHoc) {
    dieuKienMuc = ' OR id_bai_hoc = ?';
    thamSoMuc.push(muc.idBaiHoc);
  } else if (muc?.idKhoaHoc) {
    dieuKienMuc = ' OR id_khoa_hoc = ?';
    thamSoMuc.push(muc.idKhoaHoc);
  }
  await conn.query(
    `UPDATE bao_cao_khoa_hoc SET bien_phap_xu_ly = ?, id_quan_tri_vien = ?
      WHERE (bien_phap_xu_ly IS NULL
             AND (id_khoa_hoc = ? OR id_bai_hoc IN (SELECT id FROM bai_hoc WHERE id_khoa_hoc = ?)))${dieuKienMuc}`,
    [bienPhap, idQuanTriVien, idKhoaHoc, idKhoaHoc, ...thamSoMuc],
  );
}

// ===== Quản trị báo cáo khóa học (Phần 20) =====

// Nối tới dòng nguoi_dung (bí danh ndq) của admin đã xử lý phiếu (bảng có bí danh bang, cột id_quan_tri_vien); phiếu chờ thì null.
// Phần báo cáo đánh giá dùng lại.
export const TU_NGUOI_XU_LY = (bang) => `
       LEFT JOIN quan_tri_vien qtvx ON qtvx.id = ${bang}.id_quan_tri_vien
       LEFT JOIN nguoi_dung ndq ON ndq.id = qtvx.id_nguoi_dung`;

// Một dòng của trang "Báo cáo khóa học" là một nhóm phiếu cùng mục (id_bai_hoc hoặc id_khoa_hoc) và cùng kết quả
// (bien_phap_xu_ly, NULL là "Chưa xử lý"), mục 20.3. Lọc theo kết quả không làm đổi nhóm nên lọc ngay từ đầu.
const DIEU_KIEN_LOC = {
  'tat-ca': '',
  'chua-xu-ly': 'WHERE bien_phap_xu_ly IS NULL',
  'da-xu-ly': 'WHERE bien_phap_xu_ly IS NOT NULL',
};

// Số dòng đã gom của ba lựa chọn lọc. conn là giao dịch đang đọc cùng trang dữ liệu để hai câu cùng một ảnh chụp.
export async function demDongQuanTri(conn) {
  const [[dong]] = await conn.query(
    `SELECT COUNT(*) AS tat_ca, COALESCE(SUM(bien_phap_xu_ly IS NULL), 0) AS chua_xu_ly,
            COALESCE(SUM(bien_phap_xu_ly IS NOT NULL), 0) AS da_xu_ly
       FROM (SELECT bien_phap_xu_ly FROM bao_cao_khoa_hoc GROUP BY id_bai_hoc, id_khoa_hoc, bien_phap_xu_ly) nhom`,
  );
  return dong;
}

// Một trang dòng đã gom, xếp theo phiếu mới nhất của dòng (ngày gửi rồi id giảm dần). Phiếu mới nhất cho lý do, ghi chú,
// ngày gửi và người xử lý ("Họ tên (tên đăng nhập)"); den_phieu là id lớn nhất trong dòng (mục 20.6). Khóa và bài
// lấy tên hiện tại, kể cả đã xóa.
export async function layTrangQuanTri(loc, soDong, boQua, conn) {
  const [rows] = await conn.query(
    `WITH nhom AS (
       SELECT id, id_bai_hoc, id_khoa_hoc, ly_do, ghi_chu, ngay_tao, bien_phap_xu_ly, id_quan_tri_vien,
              ROW_NUMBER() OVER (PARTITION BY id_bai_hoc, id_khoa_hoc, bien_phap_xu_ly ORDER BY ngay_tao DESC, id DESC) AS thu_tu,
              COUNT(*) OVER (PARTITION BY id_bai_hoc, id_khoa_hoc, bien_phap_xu_ly) AS so_bao_cao,
              MAX(id) OVER (PARTITION BY id_bai_hoc, id_khoa_hoc, bien_phap_xu_ly) AS den_phieu
         FROM bao_cao_khoa_hoc ${DIEU_KIEN_LOC[loc]})
     SELECT n.id, n.id_bai_hoc, n.id_khoa_hoc AS id_khoa_gioi_thieu, n.ly_do, n.ghi_chu, n.ngay_tao AS ngay_gui,
            n.bien_phap_xu_ly, n.so_bao_cao, n.den_phieu,
            k.id AS id_khoa_hoc, k.ten_khoa_hoc, k.da_xoa AS khoa_da_xoa,
            b.so_thu_tu, b.ten_bai_hoc, b.da_xoa AS bai_da_xoa, ${sqlTenKemDangNhap('ndq')} AS nguoi_xu_ly
       FROM nhom n
       LEFT JOIN bai_hoc b ON b.id = n.id_bai_hoc
       JOIN khoa_hoc k ON k.id = COALESCE(n.id_khoa_hoc, b.id_khoa_hoc)
       ${TU_NGUOI_XU_LY('n')}
      WHERE n.thu_tu = 1
      ORDER BY n.ngay_tao DESC, n.id DESC
      LIMIT ? OFFSET ?`,
    [soDong, boQua],
  );
  return rows;
}

// Mọi phiếu của các mục đang hiện trên trang (cho hộp "Các báo cáo (N)", mục 20.4), mới nhất ở trên, kèm tên người
// báo cáo và admin đã xử lý ("Họ tên (tên đăng nhập)", phiếu chờ thì null). Nơi gọi tự chia phiếu vào đúng dòng theo
// mục và kết quả.
export async function layPhieuCuaCacMuc(idsBai, idsKhoa, conn) {
  if (idsBai.length === 0 && idsKhoa.length === 0) return [];
  const [rows] = await conn.query(
    `SELECT bc.id, bc.id_bai_hoc, bc.id_khoa_hoc, bc.bien_phap_xu_ly, ${sqlTenKemDangNhap('nd')} AS nguoi_bao_cao,
            bc.ly_do, bc.ghi_chu, bc.ngay_tao AS ngay_gui, ${sqlTenKemDangNhap('ndq')} AS nguoi_xu_ly
       FROM bao_cao_khoa_hoc bc
       JOIN hoc_vien hv ON hv.id = bc.id_hoc_vien
       JOIN nguoi_dung nd ON nd.id = hv.id_nguoi_dung
       ${TU_NGUOI_XU_LY('bc')}
      WHERE bc.id_bai_hoc IN (?) OR bc.id_khoa_hoc IN (?)
      ORDER BY bc.ngay_tao DESC, bc.id DESC`,
    [idsBai.length ? idsBai : [0], idsKhoa.length ? idsKhoa : [0]],
  );
  return rows;
}

// Khóa của một mục bị báo cáo (mục 20.6); mục chưa có phiếu nào thì null. muc: { loai: 'bai' | 'gioi_thieu', id }.
// Bài đã bị người cung cấp xóa vẫn tìm được.
export async function timKhoaCuaMuc(muc) {
  const [[dong]] =
    muc.loai === 'bai'
      ? await pool.query(
          `SELECT b.id_khoa_hoc FROM bao_cao_khoa_hoc bc JOIN bai_hoc b ON b.id = bc.id_bai_hoc
            WHERE bc.id_bai_hoc = ? LIMIT 1`,
          [muc.id],
        )
      : await pool.query('SELECT id_khoa_hoc FROM bao_cao_khoa_hoc WHERE id_khoa_hoc = ? LIMIT 1', [muc.id]);
  return dong?.id_khoa_hoc ?? null;
}

// Admin mở mục từ dòng "Chưa xử lý" (mục 20.4): chỉ phiếu đang chờ mà dòng đang hiện (id không lớn hơn denPhieu) thành
// 'Không vi phạm'. Hai admin cùng bấm thì người sau đổi 0 phiếu.
export async function doiChoThanhKhongViPham(muc, denPhieu, idQuanTriVien) {
  await pool.query(
    `UPDATE bao_cao_khoa_hoc SET bien_phap_xu_ly = ?, id_quan_tri_vien = ?
      WHERE bien_phap_xu_ly IS NULL AND ${muc.loai === 'bai' ? 'id_bai_hoc' : 'id_khoa_hoc'} = ? AND id <= ?`,
    [BIEN_PHAP_BAO_CAO_KHOA_HOC.KHONG_VI_PHAM, idQuanTriVien, muc.id, denPhieu],
  );
}

// ===== Quản trị người dùng (Phần 21) =====

// Khóa tài khoản học viên (mục 21.4): xóa hẳn mọi phiếu chờ do học viên gửi; phiếu đã xử lý giữ lại
export async function xoaPhieuChoCuaHocVien(idHocVien, conn) {
  await conn.query('DELETE FROM bao_cao_khoa_hoc WHERE id_hoc_vien = ? AND bien_phap_xu_ly IS NULL', [idHocVien]);
}
