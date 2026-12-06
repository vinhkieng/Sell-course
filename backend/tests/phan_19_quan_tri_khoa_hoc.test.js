// Kiểm thử Phần 19 theo docs/kiem_thu/phan_19_quan_tri_khoa_hoc.md (các trường hợp tự động).
// Database ava_test đã có khóa của các phần chạy trước, nên số đếm so với câu đếm thẳng trong database.
// Người cung cấp "đăng lại" ở P19-05 đổi thẳng trong database (đường Đăng của Phần 8 đã có kiểm thử riêng).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import config from '../config.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import {
  TRANG_THAI_KHOA_HOC,
  BI_AN_BOI,
  LOAI_BAI_HOC,
  LOAI_THONG_BAO,
  HANH_DONG_LICH_SU as HD,
} from '../constants/trangThai.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import {
  taoNguoiDung,
  taoAdmin,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoBaiTheoLoai,
  taoDonHang,
} from './troGiup.js';

const { DANG_BAN, BI_AN, BI_GO_VINH_VIEN } = TRANG_THAI_KHOA_HOC;
const { VIDEO, TAI_LIEU, TRAC_NGHIEM } = LOAI_BAI_HOC;
const TRANG_THAI_DOI = 'Trạng thái khóa học vừa thay đổi, vui lòng tải lại trang.';

let admin, ncc01, nccKhongTen, nccKhac, hvmua, hvA, hvB, idDanhMuc;
let K1, K2, K3, K4, K5;
const baiK1 = {};
const baiK4 = {};
const fileK1 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypmp42'), randomBytes(32)]);

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// ==========================================
const goi = (nguoi, duong) => {
  const yc = request(app).get(duong);
  return nguoi ? yc.set('Cookie', nguoi.cookie) : yc;
};
const gui = (nguoi, duong, duLieu) => {
  const yc = request(app).post(duong).set('Origin', ORIGIN_HOP_LE);
  return (nguoi ? yc.set('Cookie', nguoi.cookie) : yc).send(duLieu);
};
const lucMo = (trangThai, biAnBoi = null) => ({ trang_thai: trangThai, bi_an_boi: biAnBoi });
const an = (idKhoa, lyDo, luc, muc = null, nguoi = admin) =>
  gui(nguoi, `/api/quan-tri/khoa-hoc/${idKhoa}/an`, { ly_do: lyDo, muc, trang_thai_luc_mo: luc });
const go = (idKhoa, lyDo, luc, muc = null) =>
  gui(admin, `/api/quan-tri/khoa-hoc/${idKhoa}/go-vinh-vien`, { ly_do: lyDo, muc, trang_thai_luc_mo: luc });
const nhiPhan = (yeuCau) =>
  yeuCau.buffer(true).parse((res, xong) => {
    const cacDoan = [];
    res.on('data', (doan) => cacDoan.push(doan));
    res.on('end', () => xong(null, Buffer.concat(cacDoan)));
  });

const docKhoa = async (id) =>
  (await pool.query('SELECT trang_thai, bi_an_boi, ly_do_an FROM khoa_hoc WHERE id = ?', [id]))[0][0];
const docLichSu = async (id) =>
  (await pool.query('SELECT * FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ? ORDER BY ngay_tao DESC, id DESC', [id]))[0];
const docThongBao = async (id) =>
  (await pool.query('SELECT loai, noi_dung, id_nguoi_cung_cap FROM thong_bao WHERE id_khoa_hoc = ? ORDER BY id', [id]))[0];
const docPhieu = async (id) => (await pool.query('SELECT * FROM bao_cao_khoa_hoc WHERE id = ?', [id]))[0][0];
const docBai = async (idKhoa) =>
  (await pool.query('SELECT khong_chan_ma_bam, da_xoa FROM bai_hoc WHERE id_khoa_hoc = ?', [idKhoa]))[0];

// Phiếu báo cáo chèn thẳng; bienPhap khác null là phiếu đã xử lý (cần id quản trị viên)
async function taoPhieu(hv, { idKhoaHoc = null, idBaiHoc = null, bienPhap = null } = {}) {
  const [kq] = await pool.query(
    `INSERT INTO bao_cao_khoa_hoc (id_hoc_vien, id_khoa_hoc, id_bai_hoc, ly_do, bien_phap_xu_ly, id_quan_tri_vien)
     VALUES (?, ?, ?, 'Vi phạm bản quyền', ?, ?)`,
    [hv.id_hoc_vien, idKhoaHoc, idBaiHoc, bienPhap, bienPhap ? admin.id_quan_tri_vien : null],
  );
  return kq.insertId;
}

async function themCauHoi(idBai, soCau) {
  for (let i = 1; i <= soCau; i += 1) {
    await pool.query(
      `INSERT INTO cau_hoi_bai_tap (id_bai_hoc, so_thu_tu, noi_dung, lua_chon_a, lua_chon_b, lua_chon_c, lua_chon_d, dap_an_dung)
       VALUES (?, ?, ?, 'A1', 'B1', 'C1', 'D1', 'C')`,
      [idBai, i, `Câu hỏi ${i}`],
    );
  }
}

// Người khác tải lên đúng file của K1 (Phần 7: đường file tạm báo trùng 409 khi file đang được bài khác dùng)
const taiFileK1 = () =>
  request(app)
    .post('/api/nguoi-cung-cap/file-tam')
    .set('Cookie', nccKhac.cookie)
    .set('Origin', ORIGIN_HOP_LE)
    .field('loai', VIDEO)
    .field('thoi_luong', '125')
    .attach('file', fileK1, 'video.mp4');

before(async () => {
  admin = await cookieAdmin();
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: 'Trần Thị Bích' });
  nccKhongTen = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  nccKhac = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: 'Người Khác' });
  hvmua = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  hvA = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  hvB = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  idDanhMuc = await taoDanhMuc('P19 Danh Mục');
  const ncc = ncc01.id_nguoi_cung_cap;

  K5 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P19 K5 đã xóa', daXoa: 1 });
  K4 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P19 K4', trangThai: BI_GO_VINH_VIEN, lyDoAn: 'Nội dung lừa đảo.' });
  K3 = await taoKhoaHoc(ncc, idDanhMuc, {
    ten: 'P19 K3',
    trangThai: BI_AN,
    biAnBoi: BI_AN_BOI.ADMIN_AN,
    lyDoAn: 'Mô tả sai.',
  });
  K2 = await taoKhoaHoc(nccKhongTen.id_nguoi_cung_cap, idDanhMuc, {
    ten: 'P19 K2',
    trangThai: BI_AN,
    biAnBoi: BI_AN_BOI.TU_AN,
  });
  K1 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P19 K1' });

  // K1: 4 bài chưa xóa (video, tài liệu, trắc nghiệm, video) và 1 bài video đã xóa
  baiK1.video = (await taoBaiTheoLoai(K1, 1, VIDEO)).id;
  baiK1.taiLieu = (await taoBaiTheoLoai(K1, 2, TAI_LIEU)).id;
  baiK1.tracNghiem = (await taoBaiTheoLoai(K1, 3, TRAC_NGHIEM)).id;
  await taoBaiTheoLoai(K1, 4, VIDEO);
  baiK1.daXoa = (await taoBaiTheoLoai(K1, 5, VIDEO, { daXoa: 1 })).id;
  const maBam = createHash('sha256').update(fileK1).digest('hex');
  await pool.query('UPDATE bai_hoc SET ma_bam_file = ? WHERE id = ?', [maBam, baiK1.video]);
  await taoDonHang(hvmua.id_hoc_vien, [{ id: K1, gia: 100000 }]);
  await pool.query("INSERT INTO lich_su_khoa_hoc (id_khoa_hoc, id_nguoi_dung, hanh_dong) VALUES (?, ?, ?)", [
    K1,
    ncc01.id,
    HD.DANG_KHOA_HOC,
  ]);

  // K3: một bài video có phiếu chờ; K4: đủ ba loại bài
  baiK1.k3Video = await taoBaiTheoLoai(K3, 1, VIDEO);
  baiK4.video = (await taoBaiTheoLoai(K4, 1, VIDEO, { soByte: 1000 })).id;
  baiK4.taiLieu = (await taoBaiTheoLoai(K4, 2, TAI_LIEU)).id;
  baiK4.tracNghiem = (await taoBaiTheoLoai(K4, 3, TRAC_NGHIEM)).id;
  await themCauHoi(baiK4.tracNghiem, 5);
});

after(() => pool.end());

test('P19-01 Danh sách và bộ lọc', async () => {
  const [[dem]] = await pool.query(
    `SELECT COUNT(*) AS tat_ca, SUM(trang_thai = 'Đang bán') AS dang_ban, SUM(trang_thai = 'Bị ẩn') AS bi_an,
            SUM(trang_thai = 'Bị gỡ vĩnh viễn') AS bi_go FROM khoa_hoc WHERE da_xoa = 0`,
  );
  const mongDoi = { tat_ca: dem.tat_ca, dang_ban: Number(dem.dang_ban), bi_an: Number(dem.bi_an), bi_go: Number(dem.bi_go) };

  const res = await goi(admin, '/api/quan-tri/khoa-hoc');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.so_dem, mongDoi);
  assert.equal(res.body.tong, mongDoi.tat_ca);
  assert.equal(res.body.khoa_hoc.length, Math.min(20, mongDoi.tat_ca));
  // Mới nhất ở trên: bốn khóa vừa tạo đứng đầu theo thứ tự tạo ngược, không có K5 đã xóa
  assert.deepEqual(res.body.khoa_hoc.slice(0, 4).map((k) => k.id), [K1, K2, K3, K4]);
  assert.ok(!res.body.khoa_hoc.some((k) => k.id === K5));
  const ngay = res.body.khoa_hoc.map((k) => new Date(k.ngay_tao).getTime());
  assert.deepEqual(ngay, [...ngay].sort((a, b) => b - a));
  const dongK1 = res.body.khoa_hoc[0];
  assert.equal(dongK1.ten_khoa_hoc, 'P19 K1');
  assert.equal(dongK1.ten_nguoi_cung_cap, 'Trần Thị Bích');
  assert.equal(dongK1.ten_danh_muc, 'P19 Danh Mục');
  assert.equal(dongK1.trang_thai, DANG_BAN);
  // Người cung cấp chưa có họ tên: hiện tên đăng nhập
  const [[nd]] = await pool.query('SELECT ten_dang_nhap FROM nguoi_dung WHERE id = ?', [nccKhongTen.id]);
  assert.equal(res.body.khoa_hoc[1].ten_nguoi_cung_cap, nd.ten_dang_nhap);

  for (const [loc, tong, idCo] of [
    ['dang-ban', mongDoi.dang_ban, K1],
    ['bi-an', mongDoi.bi_an, K2],
    ['bi-go', mongDoi.bi_go, K4],
  ]) {
    const kq = await goi(admin, `/api/quan-tri/khoa-hoc?trang_thai=${loc}`);
    assert.equal(kq.body.tong, tong);
    assert.ok(kq.body.khoa_hoc.some((k) => k.id === idCo), loc);
    const trangThai = { 'dang-ban': DANG_BAN, 'bi-an': BI_AN, 'bi-go': BI_GO_VINH_VIEN }[loc];
    assert.ok(kq.body.khoa_hoc.every((k) => k.trang_thai === trangThai), loc);
  }
  // Trang 2 tiếp nối trang 1
  if (mongDoi.tat_ca > 20) {
    const trang2 = await goi(admin, '/api/quan-tri/khoa-hoc?trang=2');
    assert.equal(trang2.body.khoa_hoc.length, Math.min(20, mongDoi.tat_ca - 20));
  }
  assert.equal((await goi(admin, '/api/quan-tri/khoa-hoc?trang_thai=khac')).status, 400);
});

test('P19-02 Chi tiết khóa cho admin', async () => {
  const k1 = await goi(admin, `/api/quan-tri/khoa-hoc/${K1}`);
  assert.equal(k1.status, 200);
  assert.equal(k1.body.ten_khoa_hoc, 'P19 K1');
  assert.equal(k1.body.ten_nguoi_cung_cap, 'Trần Thị Bích');
  assert.equal(k1.body.ten_danh_muc, 'P19 Danh Mục');
  assert.equal(k1.body.trang_thai, DANG_BAN);
  assert.equal(k1.body.so_dong_lich_su, 1);
  assert.equal(k1.body.bai_hoc.length, 4);
  assert.ok(!k1.body.bai_hoc.some((b) => b.id === baiK1.daXoa));
  assert.ok(k1.body.bai_hoc.every((b) => !('duong_dan_file' in b) && !('ma_bam_file' in b)));
  assert.ok(!('id_nguoi_cung_cap' in k1.body) && !('hoc_vien_hoc_duoc' in k1.body));

  const k3 = await goi(admin, `/api/quan-tri/khoa-hoc/${K3}`);
  assert.equal(k3.body.bi_an_boi, BI_AN_BOI.ADMIN_AN);
  assert.equal(k3.body.ly_do_an, 'Mô tả sai.');

  const k4 = await goi(admin, `/api/quan-tri/khoa-hoc/${K4}`);
  assert.equal(k4.body.ly_do_an, 'Nội dung lừa đảo.');
  assert.equal(k4.body.trang_thai, BI_GO_VINH_VIEN);
  const tracNghiem = k4.body.bai_hoc.find((b) => b.id === baiK4.tracNghiem);
  assert.equal(tracNghiem.so_cau, 5);
  assert.equal(tracNghiem.thoi_gian_lam_bai, 10);

  assert.equal((await goi(admin, `/api/quan-tri/khoa-hoc/${K5}`)).status, 404);
  assert.equal((await goi(admin, '/api/quan-tri/khoa-hoc/99999999')).status, 404);
});

test('P19-03 Admin xem bài ở mọi trạng thái', async () => {
  const video = await nhiPhan(goi(admin, `/api/quan-tri/bai-hoc/${baiK4.video}/video`).set('Range', 'bytes=100-199'));
  assert.equal(video.status, 206);
  assert.equal(video.headers['content-range'], 'bytes 100-199/1000');
  assert.equal(video.body.length, 100);
  assert.equal(video.body[0], 100);

  const pdf = await nhiPhan(goi(admin, `/api/quan-tri/bai-hoc/${baiK4.taiLieu}/tai-lieu`));
  assert.equal(pdf.status, 200);
  assert.equal(pdf.body.subarray(0, 5).toString(), '%PDF-');

  const tn = await goi(admin, `/api/quan-tri/bai-hoc/${baiK4.tracNghiem}/trac-nghiem`);
  assert.equal(tn.status, 200);
  assert.equal(tn.body.thoi_gian_lam_bai, 10);
  assert.equal(tn.body.cau_hoi.length, 5);
  assert.deepEqual(tn.body.cau_hoi[0], {
    so_thu_tu: 1,
    noi_dung: 'Câu hỏi 1',
    lua_chon_a: 'A1',
    lua_chon_b: 'B1',
    lua_chon_c: 'C1',
    lua_chon_d: 'D1',
    dap_an_dung: 'C',
  });

  // Sai loại, bài đã xóa, bài của khóa đã xóa: 404
  assert.equal((await goi(admin, `/api/quan-tri/bai-hoc/${baiK4.video}/tai-lieu`)).status, 404);
  assert.equal((await goi(admin, `/api/quan-tri/bai-hoc/${baiK4.taiLieu}/trac-nghiem`)).status, 404);
  assert.equal((await goi(admin, `/api/quan-tri/bai-hoc/${baiK1.daXoa}/video`)).status, 404);
  const baiK5 = (await taoBaiTheoLoai(K5, 1, VIDEO)).id;
  assert.equal((await goi(admin, `/api/quan-tri/bai-hoc/${baiK5}/video`)).status, 404);
});

test('P19-04 Ẩn lần đầu', async () => {
  const phieuBai2 = await taoPhieu(hvA, { idBaiHoc: baiK1.taiLieu });
  const phieuGioiThieu = await taoPhieu(hvB, { idKhoaHoc: K1 });

  const res = await an(K1, 'Vi phạm bản quyền', lucMo(DANG_BAN));
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(res.body, { trang_thai: BI_AN, bi_an_boi: BI_AN_BOI.ADMIN_AN });
  assert.deepEqual(await docKhoa(K1), {
    trang_thai: BI_AN,
    bi_an_boi: BI_AN_BOI.ADMIN_AN,
    ly_do_an: 'Vi phạm bản quyền',
  });

  const lichSu = await docLichSu(K1);
  assert.equal(lichSu.length, 2);
  assert.equal(lichSu[0].hanh_dong, HD.QUAN_TRI_VIEN_AN_KHOA);
  assert.equal(lichSu[0].ghi_chu, 'Vi phạm bản quyền');
  assert.equal(lichSu[0].gia_tri_cu, 'Đang bán');
  assert.equal(lichSu[0].gia_tri_moi, 'Bị ẩn (admin ẩn)');
  assert.equal(lichSu[0].id_nguoi_dung, admin.id);

  const thongBao = await docThongBao(K1);
  assert.equal(thongBao.length, 1);
  assert.equal(thongBao[0].loai, LOAI_THONG_BAO.KHOA_HOC_BI_AN);
  assert.equal(thongBao[0].id_nguoi_cung_cap, ncc01.id_nguoi_cung_cap);
  assert.match(thongBao[0].noi_dung, /Lý do: Vi phạm bản quyền\./);

  for (const id of [phieuBai2, phieuGioiThieu]) {
    const phieu = await docPhieu(id);
    assert.equal(phieu.bien_phap_xu_ly, 'Ẩn khóa');
    assert.equal(phieu.id_quan_tri_vien, admin.id_quan_tri_vien);
  }

  // Học viên đã mua vẫn học được
  const hoc = await goi(hvmua, `/api/khoa-hoc/${K1}/vao-hoc`);
  assert.equal(hoc.status, 200);
  assert.ok(hoc.body.id_bai_hoc);
});

test('P19-05 Ẩn lần thứ hai thành gỡ vĩnh viễn', async () => {
  // Người cung cấp sửa rồi đăng lại: khóa về 'Đang bán'
  await pool.query('UPDATE khoa_hoc SET trang_thai = ?, bi_an_boi = NULL, ly_do_an = NULL WHERE id = ?', [DANG_BAN, K1]);
  await pool.query('INSERT INTO lich_su_khoa_hoc (id_khoa_hoc, id_nguoi_dung, hanh_dong) VALUES (?, ?, ?)', [
    K1,
    ncc01.id,
    HD.NGUOI_CUNG_CAP_DANG_LAI,
  ]);
  const phieuCho = await taoPhieu(hvA, { idBaiHoc: baiK1.video });
  const phieuCu = await taoPhieu(hvB, { idBaiHoc: baiK1.tracNghiem, bienPhap: 'Ẩn khóa' });
  // Trước khi gỡ, file của K1 còn chặn người khác
  assert.equal((await taiFileK1()).status, 409);
  const soLichSu = (await docLichSu(K1)).length;

  const res = await an(K1, 'Tái phạm', lucMo(DANG_BAN));
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(res.body, { trang_thai: BI_GO_VINH_VIEN, bi_an_boi: null });
  assert.deepEqual(await docKhoa(K1), { trang_thai: BI_GO_VINH_VIEN, bi_an_boi: null, ly_do_an: 'Tái phạm' });

  const lichSu = await docLichSu(K1);
  assert.equal(lichSu.length, soLichSu + 2);
  const [dongGo, dongAn] = lichSu;
  assert.equal(dongGo.hanh_dong, HD.HE_THONG_GO_VINH_VIEN);
  assert.equal(dongGo.gia_tri_cu, 'Bị ẩn (admin ẩn)');
  assert.equal(dongGo.gia_tri_moi, 'Bị gỡ vĩnh viễn');
  assert.equal(dongGo.duong_dan_file_cu, null);
  assert.equal(dongAn.hanh_dong, HD.QUAN_TRI_VIEN_AN_KHOA);
  assert.equal(dongAn.gia_tri_cu, 'Đang bán');
  assert.equal(dongAn.gia_tri_moi, 'Bị ẩn (admin ẩn)');
  for (const d of [dongGo, dongAn]) {
    assert.equal(d.ghi_chu, 'Tái phạm');
    assert.equal(d.id_nguoi_dung, admin.id);
  }

  const cacBai = await docBai(K1);
  assert.ok(cacBai.some((b) => b.da_xoa === 1));
  assert.ok(cacBai.every((b) => b.khong_chan_ma_bam === 1));

  const thongBao = await docThongBao(K1);
  assert.equal(thongBao.length, 2); // thông báo ẩn của P19-04 và đúng một thông báo gỡ
  assert.equal(thongBao[1].loai, LOAI_THONG_BAO.KHOA_HOC_BI_GO_VINH_VIEN);
  assert.match(thongBao[1].noi_dung, /đã bị gỡ vĩnh viễn\. Lý do: Tái phạm\.$/);

  assert.equal((await docPhieu(phieuCho)).bien_phap_xu_ly, 'Gỡ vĩnh viễn');
  assert.equal((await docPhieu(phieuCu)).bien_phap_xu_ly, 'Ẩn khóa'); // không mở từ báo cáo: phiếu đã xử lý giữ nguyên

  assert.equal((await taiFileK1()).status, 201);
  assert.deepEqual((await goi(hvmua, `/api/khoa-hoc/${K1}/vao-hoc`)).body, { khong_kha_dung: true });
});

test('P19-06 Ẩn đè khóa tự ẩn', async () => {
  const res = await an(K2, 'Ảnh bìa phản cảm', lucMo(BI_AN, BI_AN_BOI.TU_AN));
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal((await docKhoa(K2)).bi_an_boi, BI_AN_BOI.ADMIN_AN);
  const lichSu = await docLichSu(K2);
  assert.equal(lichSu.length, 1);
  assert.equal(lichSu[0].gia_tri_cu, 'Bị ẩn (tự ẩn)');
  const [[dem]] = await pool.query(
    'SELECT COUNT(*) AS so FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ? AND hanh_dong IN (?, ?)',
    [K2, HD.QUAN_TRI_VIEN_AN_KHOA, HD.HE_THONG_AN_DO_KHOA_TAI_KHOAN],
  );
  assert.equal(dem.so, 1);
});

test('P19-07 Trạng thái không cho phép', async () => {
  const kTuAn = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, {
    ten: 'P19 Khóa tự ẩn khác',
    trangThai: BI_AN,
    biAnBoi: BI_AN_BOI.TU_AN,
  });
  const truoc = async () => ({
    khoa: await Promise.all([K3, K4, kTuAn].map(docKhoa)),
    lichSu: (await pool.query('SELECT COUNT(*) AS so FROM lich_su_khoa_hoc'))[0][0].so,
    thongBao: (await pool.query('SELECT COUNT(*) AS so FROM thong_bao'))[0][0].so,
  });
  const luc = await truoc();

  for (const res of [
    await an(K3, 'Lý do', lucMo(BI_AN, BI_AN_BOI.ADMIN_AN)),
    await an(K4, 'Lý do', lucMo(BI_GO_VINH_VIEN)),
    await go(K4, 'Lý do', lucMo(BI_GO_VINH_VIEN)),
    // Khác trạng thái lúc mở trang (người cung cấp vừa tự ẩn): từ chối dù bảng 19.4 cho phép
    await an(kTuAn, 'Lý do', lucMo(DANG_BAN)),
    await go(kTuAn, 'Lý do', lucMo(DANG_BAN)),
  ]) {
    assert.equal(res.status, 409);
    assert.equal(res.body.loi, TRANG_THAI_DOI);
    assert.equal(res.body.ma, 'TRANG_THAI_DA_DOI');
  }
  assert.deepEqual(await truoc(), luc);
  assert.equal((await an(K5, 'Lý do', lucMo(DANG_BAN))).status, 404);
});

test('P19-08 Gỡ vĩnh viễn', async () => {
  const phieuCho = await taoPhieu(hvA, { idBaiHoc: baiK1.k3Video.id });
  const res = await go(K3, 'Nội dung sai sự thật', lucMo(BI_AN, BI_AN_BOI.ADMIN_AN));
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(await docKhoa(K3), {
    trang_thai: BI_GO_VINH_VIEN,
    bi_an_boi: null,
    ly_do_an: 'Nội dung sai sự thật',
  });
  const [dong] = await docLichSu(K3);
  assert.equal(dong.hanh_dong, HD.QUAN_TRI_VIEN_GO_VINH_VIEN);
  assert.equal(dong.gia_tri_cu, 'Bị ẩn (admin ẩn)');
  assert.equal(dong.gia_tri_moi, 'Bị gỡ vĩnh viễn');
  assert.equal(dong.ghi_chu, 'Nội dung sai sự thật');
  assert.equal(dong.duong_dan_file_cu, null);
  assert.equal(dong.id_nguoi_dung, admin.id);
  assert.ok((await docBai(K3)).every((b) => b.khong_chan_ma_bam === 1));
  const thongBao = await docThongBao(K3);
  assert.equal(thongBao.length, 1);
  assert.equal(thongBao[0].loai, LOAI_THONG_BAO.KHOA_HOC_BI_GO_VINH_VIEN);
  const phieu = await docPhieu(phieuCho);
  assert.equal(phieu.bien_phap_xu_ly, 'Gỡ vĩnh viễn');
  assert.equal(phieu.id_quan_tri_vien, admin.id_quan_tri_vien);
  // File vẫn ở chỗ cũ
  const [[bai]] = await pool.query('SELECT duong_dan_file FROM bai_hoc WHERE id = ?', [baiK1.k3Video.id]);
  assert.equal(bai.duong_dan_file, baiK1.k3Video.duongDan);
  await fs.access(path.join(config.thuMucLuuTru, bai.duong_dan_file));
});

test('P19-09 Lý do bắt buộc', async () => {
  const k = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 Khóa lý do' });
  for (const goiApi of [an, go]) {
    for (const lyDo of ['', '   ', undefined]) {
      const res = await goiApi(k, lyDo, lucMo(DANG_BAN));
      assert.equal(res.status, 400);
      assert.equal(res.body.cac_o.ly_do, 'Vui lòng nhập lý do');
    }
    const dai = await goiApi(k, 'a'.repeat(256), lucMo(DANG_BAN));
    assert.equal(dai.status, 400);
    assert.equal(dai.body.cac_o.ly_do, 'Nội dung quá dài.');
  }
  assert.deepEqual(await docKhoa(k), { trang_thai: DANG_BAN, bi_an_boi: null, ly_do_an: null });
  assert.equal((await docLichSu(k)).length, 0);
});

test('P19-10 Đổi kết quả phiếu theo mục được mở', async () => {
  // Một khóa có phiếu bài 2 đã 'Không vi phạm', phiếu bài 2 đang chờ, phiếu bài 3 đã 'Không vi phạm'
  async function taoK6() {
    const k = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 K6' });
    await taoBaiTheoLoai(k, 1, VIDEO);
    const bai2 = (await taoBaiTheoLoai(k, 2, TAI_LIEU)).id;
    const bai3 = (await taoBaiTheoLoai(k, 3, TAI_LIEU)).id;
    return {
      k,
      bai2,
      bai2DaXuLy: await taoPhieu(hvA, { idBaiHoc: bai2, bienPhap: 'Không vi phạm' }),
      bai2Cho: await taoPhieu(hvB, { idBaiHoc: bai2 }),
      bai3DaXuLy: await taoPhieu(hvA, { idBaiHoc: bai3, bienPhap: 'Không vi phạm' }),
    };
  }
  const ketQua = async (...ids) => Promise.all(ids.map(async (id) => (await docPhieu(id)).bien_phap_xu_ly));

  // Lần một: mở từ trang báo cáo ở bài 2
  const lan1 = await taoK6();
  assert.equal((await an(lan1.k, 'Vi phạm', lucMo(DANG_BAN), `bai-${lan1.bai2}`)).status, 200);
  assert.deepEqual(await ketQua(lan1.bai2DaXuLy, lan1.bai2Cho, lan1.bai3DaXuLy), [
    'Ẩn khóa',
    'Ẩn khóa',
    'Không vi phạm',
  ]);
  // Gỡ tiếp từ cùng mục: phiếu đang 'Ẩn khóa' của mục đó cũng đổi
  assert.equal((await go(lan1.k, 'Vi phạm nặng', lucMo(BI_AN, BI_AN_BOI.ADMIN_AN), `bai-${lan1.bai2}`)).status, 200);
  assert.deepEqual(await ketQua(lan1.bai2DaXuLy, lan1.bai2Cho, lan1.bai3DaXuLy), [
    'Gỡ vĩnh viễn',
    'Gỡ vĩnh viễn',
    'Không vi phạm',
  ]);

  // Lần hai: mở từ menu (không có muc), chỉ phiếu đang chờ đổi
  const lan2 = await taoK6();
  assert.equal((await an(lan2.k, 'Vi phạm', lucMo(DANG_BAN))).status, 200);
  assert.deepEqual(await ketQua(lan2.bai2DaXuLy, lan2.bai2Cho, lan2.bai3DaXuLy), [
    'Không vi phạm',
    'Ẩn khóa',
    'Không vi phạm',
  ]);

  // Mục phần giới thiệu
  const lan3 = await taoK6();
  const gioiThieu = await taoPhieu(hvA, { idKhoaHoc: lan3.k, bienPhap: 'Không vi phạm' });
  assert.equal((await an(lan3.k, 'Vi phạm', lucMo(DANG_BAN), 'gioi-thieu')).status, 200);
  assert.deepEqual(await ketQua(gioiThieu, lan3.bai2DaXuLy), ['Ẩn khóa', 'Không vi phạm']);

  // Mục là bài của khóa khác: 400, không đổi gì
  const lan4 = await taoK6();
  const sai = await an(lan4.k, 'Vi phạm', lucMo(DANG_BAN), `bai-${lan1.bai2}`);
  assert.equal(sai.status, 400);
  assert.equal((await docKhoa(lan4.k)).trang_thai, DANG_BAN);
  assert.deepEqual(await ketQua(lan4.bai2Cho), [null]);
});

test('P19-11 Lịch sử thay đổi và file cũ', async () => {
  const k = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 Khóa lịch sử' });
  const bai = (await taoBaiTheoLoai(k, 1, VIDEO)).id;
  const fileCu = `kho_luu_tru/${randomUUID()}.mp4`;
  await fs.mkdir(path.join(config.thuMucLuuTru, 'kho_luu_tru'), { recursive: true });
  await fs.writeFile(path.join(config.thuMucLuuTru, fileCu), Buffer.alloc(500, 7));
  // 25 dòng, dòng thứ i cũ hơn dòng i + 1 một phút; dòng thứ 10 là 'Thay file' có file cũ
  for (let i = 1; i <= 25; i += 1) {
    const thayFile = i === 10;
    await pool.query(
      `INSERT INTO lich_su_khoa_hoc (id_khoa_hoc, id_bai_hoc, id_nguoi_dung, hanh_dong, noi_dung_thay_doi, gia_tri_cu,
                                     gia_tri_moi, duong_dan_file_cu, ngay_tao)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? MINUTE)`,
      [
        k,
        thayFile ? bai : null,
        ncc01.id,
        thayFile ? HD.THAY_FILE : HD.DOI_GIA,
        thayFile ? 'Thay file - Bài 01 Bài 1' : null,
        thayFile ? 'bai-01.mp4' : `${i}.000đ`,
        thayFile ? 'bai-01-moi.mp4' : `${i + 1}.000đ`,
        thayFile ? fileCu : null,
        30 - i,
      ],
    );
  }
  const [[nd]] = await pool.query('SELECT ten_dang_nhap FROM nguoi_dung WHERE id = ?', [ncc01.id]);

  const trang1 = await goi(admin, `/api/quan-tri/khoa-hoc/${k}/lich-su?trang=1`);
  assert.equal(trang1.status, 200);
  assert.equal(trang1.body.tong, 25);
  assert.equal(trang1.body.lich_su.length, 20);
  assert.equal(trang1.body.lich_su[0].gia_tri_cu, '25.000đ'); // mới nhất ở trên
  assert.equal(trang1.body.lich_su[0].hanh_dong, HD.DOI_GIA);
  // Người thực hiện: họ tên kèm tên đăng nhập (ngoại lệ Phần chung C10)
  assert.equal(trang1.body.lich_su[0].nguoi_thuc_hien, `Trần Thị Bích (${nd.ten_dang_nhap})`);
  assert.equal(trang1.body.lich_su[0].co_file_cu, false);
  assert.ok(trang1.body.lich_su.every((d) => !('duong_dan_file_cu' in d)));
  const trang2 = await goi(admin, `/api/quan-tri/khoa-hoc/${k}/lich-su?trang=2`);
  assert.equal(trang2.body.lich_su.length, 5);
  const dongThayFile = trang1.body.lich_su.find((d) => d.co_file_cu);
  assert.equal(dongThayFile.hanh_dong, 'Thay file - Bài 01 Bài 1');
  assert.equal(dongThayFile.loai_file_cu, 'video');

  const file = await nhiPhan(goi(admin, `/api/quan-tri/lich-su/${dongThayFile.id}/file-cu`).set('Range', 'bytes=0-9'));
  assert.equal(file.status, 206);
  assert.equal(file.body.length, 10);
  assert.equal(file.body[0], 7);

  assert.equal((await goi(admin, `/api/quan-tri/lich-su/${trang1.body.lich_su[0].id}/file-cu`)).status, 404);
  assert.equal((await goi(admin, '/api/quan-tri/lich-su/99999999/file-cu')).status, 404);
  assert.equal((await goi(admin, `/api/quan-tri/khoa-hoc/${K5}/lich-su`)).status, 404);
  assert.equal((await goi(admin, `/api/quan-tri/khoa-hoc/${k}`)).body.so_dong_lich_su, 25);
});

test('P19-12 Phân quyền', async () => {
  const [[dong]] = await pool.query('SELECT id FROM lich_su_khoa_hoc WHERE duong_dan_file_cu IS NOT NULL LIMIT 1');
  const k = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 Khóa phân quyền' });
  const cacYeuCau = (nguoi) => [
    goi(nguoi, '/api/quan-tri/khoa-hoc'),
    goi(nguoi, `/api/quan-tri/khoa-hoc/${k}`),
    goi(nguoi, `/api/quan-tri/bai-hoc/${baiK4.video}/video`),
    an(k, 'Lý do', lucMo(DANG_BAN), null, nguoi),
    gui(nguoi, `/api/quan-tri/khoa-hoc/${k}/go-vinh-vien`, { ly_do: 'Lý do', trang_thai_luc_mo: lucMo(DANG_BAN) }),
    goi(nguoi, `/api/quan-tri/lich-su/${dong.id}/file-cu`),
  ];
  for (const [nguoi, maMongDoi] of [
    [ncc01, 403],
    [hvmua, 403],
    [null, 401],
  ]) {
    for (const res of await Promise.all(cacYeuCau(nguoi))) assert.equal(res.status, maMongDoi);
  }
  assert.equal((await docKhoa(k)).trang_thai, DANG_BAN);
});

test('P19-15 Hai admin ẩn cùng lúc', async () => {
  const k = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 Khóa hai admin' });
  await taoBaiTheoLoai(k, 1, VIDEO);
  // Hai lệnh gửi cùng lúc như hai admin cùng mở trang lúc khóa đang bán
  const [mot, hai] = await Promise.all([an(k, 'Lý do một', lucMo(DANG_BAN)), an(k, 'Lý do hai', lucMo(DANG_BAN))]);
  assert.deepEqual([mot.status, hai.status].sort(), [200, 409]);
  assert.equal((mot.status === 409 ? mot : hai).body.loi, TRANG_THAI_DOI);

  const lichSu = await docLichSu(k);
  assert.equal(lichSu.length, 1);
  assert.equal(lichSu[0].hanh_dong, HD.QUAN_TRI_VIEN_AN_KHOA);
  const khoa = await docKhoa(k);
  assert.equal(khoa.trang_thai, BI_AN);
  assert.equal(khoa.bi_an_boi, BI_AN_BOI.ADMIN_AN);
  assert.equal(lichSu[0].ghi_chu, khoa.ly_do_an); // lý do của đúng lệnh thành công
  assert.ok((await docBai(k)).every((b) => b.khong_chan_ma_bam === 0));
  const thongBao = await docThongBao(k);
  assert.equal(thongBao.length, 1);
  assert.equal(thongBao[0].loai, LOAI_THONG_BAO.KHOA_HOC_BI_AN);
});

test('P19-16 Người thực hiện ở tab lịch sử: họ tên kèm tên đăng nhập, họ tên trống thì tên đăng nhập', async () => {
  const k = await taoKhoaHoc(nccKhongTen.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 Khóa tên người thực hiện' });
  // Ba dòng: người cung cấp chưa có họ tên, người cung cấp có họ tên toàn dấu cách, admin kiểm thử (không có họ tên)
  const nccCach = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: '   ' });
  for (const [idNguoiDung, giay] of [
    [nccKhongTen.id, 3],
    [nccCach.id, 2],
    [admin.id, 1],
  ]) {
    await pool.query(
      'INSERT INTO lich_su_khoa_hoc (id_khoa_hoc, id_nguoi_dung, hanh_dong, ngay_tao) VALUES (?, ?, ?, NOW() - INTERVAL ? SECOND)',
      [k, idNguoiDung, HD.DOI_GIA, giay],
    );
  }
  const [cacTen] = await pool.query('SELECT id, ten_dang_nhap FROM nguoi_dung WHERE id IN (?)', [
    [nccKhongTen.id, nccCach.id, admin.id],
  ]);
  const tenDangNhap = (id) => cacTen.find((d) => d.id === id).ten_dang_nhap;

  const res = await goi(admin, `/api/quan-tri/khoa-hoc/${k}/lich-su?trang=1`);
  assert.deepEqual(
    res.body.lich_su.map((d) => d.nguoi_thuc_hien),
    [tenDangNhap(admin.id), tenDangNhap(nccCach.id), tenDangNhap(nccKhongTen.id)],
  );
  assert.ok(res.body.lich_su.every((d) => !('ten_dang_nhap' in d)));
});

test('P19-17 Người xử lý ở danh sách và chi tiết khóa', async () => {
  const adminB = await taoAdmin({ tenDangNhap: 'p19adminb', hoTen: 'Phạm Quản Trị' });
  const adminC = await taoAdmin({ tenDangNhap: 'p19adminc' });
  const [[nd]] = await pool.query('SELECT ten_dang_nhap, ho_ten FROM nguoi_dung WHERE id = ?', [admin.id]);
  const tenAdmin = nd.ho_ten?.trim() ? `${nd.ho_ten.trim()} (${nd.ten_dang_nhap})` : nd.ten_dang_nhap;
  const tenB = 'Phạm Quản Trị (p19adminb)';
  const tenC = 'p19adminc';
  const nccX = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: 'P19 Người Cung Cấp X' });
  const nccY = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: 'P19 Người Cung Cấp Y' });
  const ncc = nccX.id_nguoi_cung_cap;

  // Người xử lý đọc ở trang chi tiết và ở danh sách (tìm qua các trang) phải giống nhau
  async function nguoiXuLy(id) {
    const ct = await goi(admin, `/api/quan-tri/khoa-hoc/${id}`);
    assert.equal(ct.status, 200);
    for (let trang = 1; ; trang += 1) {
      const ds = await goi(admin, `/api/quan-tri/khoa-hoc?trang_thai=tat-ca&trang=${trang}`);
      assert.ok(ds.body.khoa_hoc.length > 0, 'không thấy khóa trong danh sách');
      const dong = ds.body.khoa_hoc.find((k) => k.id === id);
      if (dong) {
        assert.equal(dong.nguoi_xu_ly, ct.body.nguoi_xu_ly);
        return ct.body.nguoi_xu_ly;
      }
    }
  }
  // Người cung cấp đăng lại (đổi thẳng, như P19-05)
  async function dangLai(id, nguoiCungCap) {
    await pool.query('UPDATE khoa_hoc SET trang_thai = ?, bi_an_boi = NULL, ly_do_an = NULL WHERE id = ?', [DANG_BAN, id]);
    await pool.query('INSERT INTO lich_su_khoa_hoc (id_khoa_hoc, id_nguoi_dung, hanh_dong) VALUES (?, ?, ?)', [
      id,
      nguoiCungCap.id,
      HD.NGUOI_CUNG_CAP_DANG_LAI,
    ]);
  }

  // Đang bán, tự ẩn: không có; bị gỡ mà không có dòng lịch sử nào (K4 tạo thẳng): không có
  const kBan = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P19 XL đang bán' });
  const kTu = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P19 XL tự ẩn', trangThai: BI_AN, biAnBoi: BI_AN_BOI.TU_AN });
  assert.equal(await nguoiXuLy(kBan), null);
  assert.equal(await nguoiXuLy(kTu), null);
  assert.equal(await nguoiXuLy(K4), null);

  // Admin ẩn: người ẩn; đăng lại: không có; admin B ẩn lần hai thành gỡ: admin B
  const kA = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P19 XL ẩn rồi gỡ' });
  assert.equal((await an(kA, 'Ẩn lần đầu', lucMo(DANG_BAN))).status, 200);
  assert.equal(await nguoiXuLy(kA), tenAdmin);
  await dangLai(kA, nccX);
  assert.equal(await nguoiXuLy(kA), null);
  assert.equal((await an(kA, 'Ẩn lần hai', lucMo(DANG_BAN), null, adminB)).status, 200);
  assert.equal((await docKhoa(kA)).trang_thai, BI_GO_VINH_VIEN);
  assert.equal(await nguoiXuLy(kA), tenB);

  // Admin gỡ thẳng: người gỡ; admin B ẩn đè khóa tự ẩn: admin B
  const kG = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P19 XL gỡ thẳng' });
  assert.equal((await go(kG, 'Gỡ thẳng', lucMo(DANG_BAN))).status, 200);
  assert.equal(await nguoiXuLy(kG), tenAdmin);
  assert.equal((await an(kTu, 'Ẩn đè', lucMo(BI_AN, BI_AN_BOI.TU_AN), null, adminB)).status, 200);
  assert.equal(await nguoiXuLy(kTu), tenB);

  // Khóa tài khoản (Phần 21) bởi admin C: hệ thống ẩn và hệ thống gỡ đều là admin C, dù khóa thứ hai từng do admin ẩn
  const kH1 = await taoKhoaHoc(nccY.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 XL hệ thống ẩn' });
  const kH2 = await taoKhoaHoc(nccY.id_nguoi_cung_cap, idDanhMuc, { ten: 'P19 XL hệ thống gỡ' });
  assert.equal((await an(kH2, 'Ẩn một lần', lucMo(DANG_BAN))).status, 200);
  await dangLai(kH2, nccY);
  assert.equal((await gui(adminC, `/api/quan-tri/nguoi-dung/${nccY.id}/khoa`, { ly_do: 'Kiểm thử người xử lý' })).status, 200);
  assert.equal((await docKhoa(kH1)).bi_an_boi, BI_AN_BOI.HE_THONG_KHOA_TAI_KHOAN);
  assert.equal((await docKhoa(kH2)).trang_thai, BI_GO_VINH_VIEN);
  assert.equal(await nguoiXuLy(kH1), tenC);
  assert.equal(await nguoiXuLy(kH2), tenC);

  // Admin B mở khóa: khóa bán lại thì không còn người xử lý; khóa đã gỡ vẫn là admin C
  assert.equal((await gui(adminB, `/api/quan-tri/nguoi-dung/${nccY.id}/mo-khoa`)).status, 200);
  assert.equal(await nguoiXuLy(kH1), null);
  assert.equal(await nguoiXuLy(kH2), tenC);
});
