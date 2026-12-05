// Câu SQL của bảng bao_cao_khoa_hoc. Phần 16 thêm phần học viên gửi phiếu; Phần 20 thêm phần admin xử lý.
import pool from '../database/db.js';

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
