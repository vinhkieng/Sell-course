// Kiểm thử Phần 20 theo docs/kiem_thu/phan_20_quan_tri_bao_cao.md (các trường hợp tự động).
// npm test chạy lần lượt từng file nên đầu mỗi trường hợp xóa sạch hai bảng phiếu báo cáo (phiếu của các phần chạy
// trước không còn dùng tới) rồi tự dựng phiếu, để số đếm so đúng con số trong danh sách kiểm thử.
// Phiếu chèn thẳng vào database với ngày gửi lùi theo phút để thứ tự cố định; phiếu "tới sau" gửi qua API thật (Phần 16).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { LOAI_BAI_HOC, TRANG_THAI_KHOA_HOC } from '../constants/trangThai.js';
import { themPhieu } from '../repositories/baoCaoDanhGiaRepository.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, cookieAdmin, taoDanhMuc, taoKhoaHoc, taoBaiTheoLoai, taoDonHang } from './troGiup.js';

const KVP = 'Không vi phạm';
const LUOT_SAI = 'Thông tin chưa hợp lệ, vui lòng kiểm tra lại.';

let admin, ncc01, hv1, hv2, hv3, hv4, hvviet, hvE;
let K1, K2, K9, bai05, bai07, baiK2, D, E;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// ==========================================
const goi = (nguoi, duong) => {
  const yc = request(app).get(duong);
  return nguoi ? yc.set('Cookie', nguoi.cookie) : yc;
};
const gui = (nguoi, duong, duLieu = {}) => {
  const yc = request(app).post(duong).set('Origin', ORIGIN_HOP_LE);
  return (nguoi ? yc.set('Cookie', nguoi.cookie) : yc).send(duLieu);
};
const dsKhoa = (loc = 'tat-ca', trang = 1) => goi(admin, `/api/quan-tri/bao-cao-khoa-hoc?loc=${loc}&trang=${trang}`);
const dsDanhGia = (loc = 'tat-ca') => goi(admin, `/api/quan-tri/bao-cao-danh-gia?loc=${loc}`);
const moMuc = (loai, id, denPhieu) => gui(admin, '/api/quan-tri/bao-cao-khoa-hoc/mo', { muc: { loai, id }, den_phieu: denPhieu });
const xemChiTiet = (idDanhGia, duLieu = {}) => gui(admin, `/api/quan-tri/danh-gia/${idDanhGia}/xem-chi-tiet`, duLieu);
const anDanhGia = (idDanhGia, lyDo) => gui(admin, `/api/quan-tri/danh-gia/${idDanhGia}/an`, { ly_do: lyDo });
const soCho = async () => (await goi(admin, '/api/quan-tri/so-cho-xu-ly')).body;

const xoaPhieu = async () => {
  await pool.query('DELETE FROM bao_cao_khoa_hoc');
  await pool.query('DELETE FROM bao_cao_danh_gia');
};

// Phiếu báo cáo khóa học; bienPhap khác null là phiếu đã xử lý (cần id quản trị viên). Trả id phiếu.
async function phieuKhoa(hv, { idBai = null, idKhoa = null, bienPhap = null, phutTruoc = 0, ghiChu = null } = {}) {
  const [kq] = await pool.query(
    `INSERT INTO bao_cao_khoa_hoc (id_hoc_vien, id_khoa_hoc, id_bai_hoc, ly_do, ghi_chu, bien_phap_xu_ly, id_quan_tri_vien, ngay_tao)
     VALUES (?, ?, ?, 'Vi phạm bản quyền', ?, ?, ?, NOW() - INTERVAL ? MINUTE)`,
    [hv.id_hoc_vien, idKhoa, idBai, ghiChu, bienPhap, bienPhap ? admin.id_quan_tri_vien : null, phutTruoc],
  );
  return kq.insertId;
}

// Phiếu báo cáo đánh giá, chụp số sao và nhận xét hiện tại của đánh giá như Phần 16. Trả id phiếu.
async function phieuDanhGia(hv, idDanhGia, { bienPhap = null, phutTruoc = 0, lyDo = 'Ngôn từ phản cảm', ghiChu = null } = {}) {
  const [kq] = await pool.query(
    `INSERT INTO bao_cao_danh_gia (id_danh_gia, id_hoc_vien, ly_do, ghi_chu, so_sao_luc_bao_cao, nhan_xet_luc_bao_cao,
                                   bien_phap_xu_ly, id_quan_tri_vien, ngay_tao)
     SELECT id, ?, ?, ?, so_sao, nhan_xet, ?, ?, NOW() - INTERVAL ? MINUTE FROM danh_gia WHERE id = ?`,
    [hv.id_hoc_vien, lyDo, ghiChu, bienPhap, bienPhap ? admin.id_quan_tri_vien : null, phutTruoc, idDanhGia],
  );
  return kq.insertId;
}

// Đưa đánh giá D về "1 sao - Tệ", chưa bị ẩn
const datLaiD = () =>
  pool.query(
    "UPDATE danh_gia SET so_sao = 1, nhan_xet = 'Tệ', bi_an = 0, ly_do_an = NULL, id_quan_tri_vien = NULL WHERE id = ?",
    [D],
  );

const docPhieuKhoa = async (id) => (await pool.query('SELECT * FROM bao_cao_khoa_hoc WHERE id = ?', [id]))[0][0];
const docPhieuDanhGia = async (id) => (await pool.query('SELECT * FROM bao_cao_danh_gia WHERE id = ?', [id]))[0][0];
const docDanhGia = async (id) => (await pool.query('SELECT * FROM danh_gia WHERE id = ?', [id]))[0][0];

// Dữ liệu của P20-01: hv1, hv2, hv3 báo cáo bài 05 (chờ); một phiếu cũ của hv4 về bài 05 đã 'Không vi phạm';
// hv1 báo cáo phần giới thiệu K1 (chờ)
async function datDuLieu01() {
  await xoaPhieu();
  const p = {};
  p.cu = await phieuKhoa(hv4, { idBai: bai05, bienPhap: KVP, phutTruoc: 100 });
  p.gioiThieu = await phieuKhoa(hv1, { idKhoa: K1, phutTruoc: 50 });
  p.hv1 = await phieuKhoa(hv1, { idBai: bai05, phutTruoc: 30 });
  p.hv2 = await phieuKhoa(hv2, { idBai: bai05, phutTruoc: 20 });
  p.hv3 = await phieuKhoa(hv3, { idBai: bai05, phutTruoc: 10, ghiChu: 'Phiếu mới nhất' });
  return p;
}

before(async () => {
  admin = await cookieAdmin();
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: 'Người Cung Cấp P20' });
  [hv1, hv2, hv3, hv4, hvviet, hvE] = await Promise.all(
    ['p20hv1', 'p20hv2', 'p20hv3', 'p20hv4', 'p20hvviet', 'p20hve'].map((ten) =>
      taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: ten }),
    ),
  );
  const idDanhMuc = await taoDanhMuc('P20 Danh Mục');
  const ncc = ncc01.id_nguoi_cung_cap;
  K9 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P20 K9 đã xóa', daXoa: 1 });
  K2 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P20 K2' });
  K1 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P20 K1' });
  bai05 = (await taoBaiTheoLoai(K1, 5, LOAI_BAI_HOC.TRAC_NGHIEM, { ten: 'CSS màu sắc' })).id;
  bai07 = (await taoBaiTheoLoai(K1, 7, LOAI_BAI_HOC.TRAC_NGHIEM, { ten: 'Bảng màu', daXoa: 1 })).id;
  baiK2 = (await taoBaiTheoLoai(K2, 2, LOAI_BAI_HOC.TRAC_NGHIEM)).id;
  for (const hv of [hv1, hv2, hv3, hv4, hvviet, hvE]) await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 100000 }]);

  // Đánh giá D (hvviet, 1 sao "Tệ") và E (hvE, 5 sao) ở K1
  const [d] = await pool.query("INSERT INTO danh_gia (id_hoc_vien, id_khoa_hoc, so_sao, nhan_xet) VALUES (?, ?, 1, 'Tệ')", [
    hvviet.id_hoc_vien,
    K1,
  ]);
  D = d.insertId;
  const [e] = await pool.query("INSERT INTO danh_gia (id_hoc_vien, id_khoa_hoc, so_sao, nhan_xet) VALUES (?, ?, 5, 'Hay')", [
    hvE.id_hoc_vien,
    K1,
  ]);
  E = e.insertId;
});

after(() => pool.end());

test('P20-01 Gom phiếu báo cáo khóa học thành dòng', async () => {
  const p = await datDuLieu01();

  const res = await dsKhoa('tat-ca');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.so_dem, { tat_ca: 3, chua_xu_ly: 2, da_xu_ly: 1 });
  assert.equal(res.body.tong, 3);
  const [cho, gioiThieu, daXuLy] = res.body.dong;

  // Dòng "Chưa xử lý" của bài 05: 3 báo cáo, lý do, ghi chú, ngày của phiếu mới nhất
  assert.equal(cho.loai, 'bai');
  assert.equal(cho.id_muc, bai05);
  assert.equal(cho.id_khoa_hoc, K1);
  assert.equal(cho.ten_khoa_hoc, 'P20 K1');
  assert.deepEqual(cho.bai, { so_thu_tu: 5, ten_bai_hoc: 'CSS màu sắc', da_xoa: false });
  assert.equal(cho.bien_phap_xu_ly, null);
  assert.equal(cho.so_bao_cao, 3);
  assert.equal(cho.ly_do, 'Vi phạm bản quyền');
  assert.equal(cho.ghi_chu, 'Phiếu mới nhất');
  assert.equal(new Date(cho.ngay_gui).getTime(), new Date((await docPhieuKhoa(p.hv3)).ngay_tao).getTime());
  assert.equal(cho.den_phieu, p.hv3);
  assert.equal(cho.nguoi_xu_ly, null);
  assert.deepEqual(
    cho.cac_phieu.map((x) => [x.id, x.nguoi_bao_cao]),
    [
      [p.hv3, 'p20hv3'],
      [p.hv2, 'p20hv2'],
      [p.hv1, 'p20hv1'],
    ],
  );

  // Phần giới thiệu: một dòng "Chưa xử lý"
  assert.equal(gioiThieu.loai, 'gioi_thieu');
  assert.equal(gioiThieu.id_muc, K1);
  assert.equal(gioiThieu.bai, null);
  assert.equal(gioiThieu.so_bao_cao, 1);

  // Phiếu cũ đã 'Không vi phạm' của bài 05 tách dòng riêng
  assert.equal(daXuLy.id_muc, bai05);
  assert.equal(daXuLy.bien_phap_xu_ly, KVP);
  assert.equal(daXuLy.so_bao_cao, 1);
  assert.equal(daXuLy.den_phieu, p.cu);
  assert.equal(daXuLy.nguoi_xu_ly, 'adminkiemthu');
  assert.equal(daXuLy.cac_phieu[0].nguoi_xu_ly, 'adminkiemthu');

  // Lọc
  const chua = (await dsKhoa('chua-xu-ly')).body;
  assert.equal(chua.tong, 2);
  assert.deepEqual(
    chua.dong.map((x) => x.loai),
    ['bai', 'gioi_thieu'],
  );
  const da = (await dsKhoa('da-xu-ly')).body;
  assert.equal(da.tong, 1);
  assert.equal(da.dong[0].bien_phap_xu_ly, KVP);

  // 20 dòng mỗi trang: thêm 20 bài có phiếu chờ cũ hơn, thành 23 dòng
  for (let i = 0; i < 20; i += 1) {
    const idBai = (await taoBaiTheoLoai(K2, 10 + i, LOAI_BAI_HOC.TRAC_NGHIEM)).id;
    await phieuKhoa(hv1, { idBai, phutTruoc: 200 + i });
  }
  const trang1 = (await dsKhoa('tat-ca', 1)).body;
  const trang2 = (await dsKhoa('tat-ca', 2)).body;
  assert.equal(trang1.tong, 23);
  assert.equal(trang1.dong.length, 20);
  assert.equal(trang2.dong.length, 3);
  assert.equal(trang2.trang, 2);
  assert.equal((await dsKhoa('tat-ca', 3)).body.dong.length, 0);
});

test('P20-02 Số tròn ở menu', async () => {
  await datDuLieu01();
  await phieuDanhGia(hv1, D);
  await phieuDanhGia(hv2, D);
  await phieuDanhGia(hv1, E);
  const so = await soCho();
  assert.equal(so.bao_cao_khoa_hoc, 2);
  assert.equal(so.bao_cao_danh_gia, 2);
  // Khớp số "Chưa xử lý" của hai trang
  assert.equal((await dsKhoa()).body.so_dem.chua_xu_ly, 2);
  assert.equal((await dsDanhGia()).body.so_dem.chua_xu_ly, 2);
});

test('P20-03 Mở khóa học từ dòng chưa xử lý', async () => {
  const p = await datDuLieu01();
  const den = (await dsKhoa('chua-xu-ly')).body.dong.find((x) => x.id_muc === bai05).den_phieu;

  const res = await moMuc('bai', bai05, den);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { id_khoa_hoc: K1 });
  for (const id of [p.hv1, p.hv2, p.hv3]) {
    const phieu = await docPhieuKhoa(id);
    assert.equal(phieu.bien_phap_xu_ly, KVP);
    assert.equal(phieu.id_quan_tri_vien, admin.id_quan_tri_vien);
  }
  assert.equal((await docPhieuKhoa(p.gioiThieu)).bien_phap_xu_ly, null);
  assert.equal((await soCho()).bao_cao_khoa_hoc, 1);
  // Ba phiếu gộp vào dòng "Không vi phạm" cùng phiếu cũ
  const da = (await dsKhoa('da-xu-ly')).body.dong;
  assert.equal(da.length, 1);
  assert.equal(da[0].so_bao_cao, 4);
});

test('P20-04 Mở từ dòng đã xử lý không đổi phiếu; mục chưa có phiếu 404', async () => {
  // Nối tiếp P20-03: bài 05 không còn phiếu chờ
  const truoc = (await pool.query('SELECT * FROM bao_cao_khoa_hoc ORDER BY id'))[0];
  const res = await moMuc('bai', bai05, 2147483647);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { id_khoa_hoc: K1 });
  assert.deepEqual((await pool.query('SELECT * FROM bao_cao_khoa_hoc ORDER BY id'))[0], truoc);

  assert.equal((await moMuc('bai', baiK2, 1)).status, 404);
  assert.equal((await moMuc('bai', 999999, 1)).status, 404);
  assert.equal((await moMuc('gioi_thieu', K2, 1)).status, 404);
  // Dữ liệu sai dạng
  const sai = await gui(admin, '/api/quan-tri/bao-cao-khoa-hoc/mo', { muc: { loai: 'khoa', id: K1 }, den_phieu: 1 });
  assert.equal(sai.status, 400);
  assert.equal(sai.body.loi, LUOT_SAI);
  assert.equal((await gui(admin, '/api/quan-tri/bao-cao-khoa-hoc/mo', { muc: { loai: 'bai', id: bai05 } })).status, 400);
});

test('P20-05 Đổi ý và ẩn khóa sau khi đã "Không vi phạm"', async () => {
  // Nối tiếp P20-03: 3 phiếu bài 05 đã 'Không vi phạm', phiếu phần giới thiệu vẫn chờ
  const res = await gui(admin, `/api/quan-tri/khoa-hoc/${K1}/an`, {
    ly_do: 'Vi phạm bản quyền',
    muc: `bai-${bai05}`,
    trang_thai_luc_mo: { trang_thai: TRANG_THAI_KHOA_HOC.DANG_BAN, bi_an_boi: null },
  });
  assert.equal(res.status, 200);
  const [phieu] = await pool.query('SELECT id_bai_hoc, bien_phap_xu_ly FROM bao_cao_khoa_hoc');
  assert.equal(phieu.length, 5);
  for (const x of phieu) assert.equal(x.bien_phap_xu_ly, 'Ẩn khóa');
  const dong = (await dsKhoa()).body.dong;
  assert.deepEqual(
    dong.map((x) => [x.loai, x.bien_phap_xu_ly, x.so_bao_cao]),
    [
      ['bai', 'Ẩn khóa', 4],
      ['gioi_thieu', 'Ẩn khóa', 1],
    ],
  );
  // Trả K1 về "Đang bán" cho các trường hợp sau
  await pool.query("UPDATE khoa_hoc SET trang_thai = 'Đang bán', bi_an_boi = NULL, ly_do_an = NULL WHERE id = ?", [K1]);
});

test('P20-06 Phiếu của bài đã xóa và khóa đã xóa', async () => {
  await xoaPhieu();
  const pBai07 = await phieuKhoa(hv1, { idBai: bai07, phutTruoc: 5 });
  await phieuKhoa(hv1, { idKhoa: K9, bienPhap: KVP, phutTruoc: 10 });

  const [dongBai07, dongK9] = (await dsKhoa()).body.dong;
  assert.deepEqual(dongBai07.bai, { so_thu_tu: 7, ten_bai_hoc: 'Bảng màu', da_xoa: true });
  assert.equal(dongBai07.khoa_da_xoa, false);
  assert.equal(dongK9.loai, 'gioi_thieu');
  assert.equal(dongK9.ten_khoa_hoc, 'P20 K9 đã xóa');
  assert.equal(dongK9.khoa_da_xoa, true);

  // Phiếu về bài đã xóa vẫn xử lý như thường
  const res = await moMuc('bai', bai07, dongBai07.den_phieu);
  assert.deepEqual(res.body, { id_khoa_hoc: K1 });
  assert.equal((await docPhieuKhoa(pBai07)).bien_phap_xu_ly, KVP);
});

test('P20-07 Gom phiếu báo cáo đánh giá và nhãn đã sửa', async () => {
  await xoaPhieu();
  await datLaiD();
  await phieuDanhGia(hv1, D, { phutTruoc: 20 });
  await phieuDanhGia(hv2, D, { phutTruoc: 10, lyDo: 'Lý do khác', ghiChu: 'Lời lẽ xúc phạm' });
  await phieuDanhGia(hv1, E, { phutTruoc: 30 });
  await pool.query('UPDATE danh_gia SET so_sao = 3 WHERE id = ?', [D]);

  const res = await dsDanhGia('chua-xu-ly');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.so_dem, { tat_ca: 2, chua_xu_ly: 2, da_xu_ly: 0 });
  const [dongD, dongE] = res.body.dong;
  assert.equal(dongD.id_danh_gia, D);
  assert.equal(dongD.ten_khoa_hoc, 'P20 K1');
  assert.equal(dongD.nguoi_viet, 'p20hvviet');
  assert.equal(dongD.so_bao_cao, 2);
  assert.equal(dongD.so_sao_luc_bao_cao, 1);
  assert.equal(dongD.nhan_xet_luc_bao_cao, 'Tệ');
  assert.equal(dongD.ly_do, 'Lý do khác');
  assert.equal(dongD.ghi_chu, 'Lời lẽ xúc phạm');
  assert.equal(dongD.da_sua, true);
  assert.equal(dongE.da_sua, false);

  // Sửa về đúng như cũ thì không còn nhãn; chỉ đổi hoa thường hoặc dấu vẫn tính là đã sửa
  await pool.query('UPDATE danh_gia SET so_sao = 1 WHERE id = ?', [D]);
  assert.equal((await dsDanhGia()).body.dong[0].da_sua, false);
  await pool.query("UPDATE danh_gia SET nhan_xet = 'tệ' WHERE id = ?", [D]);
  assert.equal((await dsDanhGia()).body.dong[0].da_sua, true);
  await pool.query("UPDATE danh_gia SET nhan_xet = 'Te' WHERE id = ?", [D]);
  assert.equal((await dsDanhGia()).body.dong[0].da_sua, true);
});

test('P20-08 Xem chi tiết đánh giá', async () => {
  await xoaPhieu();
  await datLaiD();
  const cu = await phieuDanhGia(hv3, D, { bienPhap: KVP, phutTruoc: 60 });
  const p1 = await phieuDanhGia(hv1, D, { phutTruoc: 20, ghiChu: 'Lời lẽ xúc phạm người dạy.' });
  const p2 = await phieuDanhGia(hv2, D, { phutTruoc: 10 });
  await pool.query("UPDATE danh_gia SET so_sao = 3, nhan_xet = 'Ổn' WHERE id = ?", [D]);
  const den = (await dsDanhGia('chua-xu-ly')).body.dong[0].den_phieu;
  assert.equal(den, p2);

  const res = await xemChiTiet(D, { den_phieu: den });
  assert.equal(res.status, 200);
  assert.equal(res.body.ten_khoa_hoc, 'P20 K1');
  assert.equal(res.body.nguoi_viet, 'p20hvviet');
  assert.equal(res.body.danh_gia.so_sao, 3);
  assert.equal(res.body.danh_gia.nhan_xet, 'Ổn');
  assert.equal(res.body.danh_gia.bi_an, false);
  assert.equal(res.body.danh_gia.da_sua, true);
  assert.ok(res.body.danh_gia.ngay_tao);
  assert.deepEqual(
    res.body.cac_phieu.map((x) => [x.id, x.nguoi_bao_cao, x.so_sao_luc_bao_cao, x.nhan_xet_luc_bao_cao, x.khac_hien_tai]),
    [
      [p2, 'p20hv2', 1, 'Tệ', true],
      [p1, 'p20hv1', 1, 'Tệ', true],
      [cu, 'p20hv3', 1, 'Tệ', true],
    ],
  );
  assert.equal(res.body.cac_phieu[1].ghi_chu, 'Lời lẽ xúc phạm người dạy.');
  assert.equal(res.body.cac_phieu[1].ly_do, 'Ngôn từ phản cảm');
  assert.ok(res.body.cac_phieu.every((x) => x.nguoi_xu_ly === 'adminkiemthu'));
  assert.equal(res.body.danh_gia.nguoi_an, null);
  assert.equal(res.body.danh_gia.ly_do_an, null);

  for (const id of [p1, p2]) {
    const phieu = await docPhieuDanhGia(id);
    assert.equal(phieu.bien_phap_xu_ly, KVP);
    assert.equal(phieu.id_quan_tri_vien, admin.id_quan_tri_vien);
  }
  // D vẫn hiện công khai
  const congKhai = (await goi(null, `/api/khoa-hoc/${K1}/danh-gia?tu=0&so=10`)).body.danh_sach;
  assert.ok(congKhai.some((x) => x.id === D));

  // Nội dung hiện tại giống bản lúc báo cáo thì không có nhãn
  await pool.query("UPDATE danh_gia SET so_sao = 1, nhan_xet = 'Tệ' WHERE id = ?", [D]);
  const giong = (await xemChiTiet(D)).body;
  assert.equal(giong.danh_gia.da_sua, false);
  assert.ok(giong.cac_phieu.every((x) => !x.khac_hien_tai));
});

test('P20-09 Ẩn đánh giá', async () => {
  await xoaPhieu();
  await datLaiD();
  await phieuDanhGia(hv1, D, { bienPhap: KVP, phutTruoc: 20 });
  await phieuDanhGia(hv2, D, { phutTruoc: 10 });
  const truoc = (await goi(null, `/api/khoa-hoc/${K1}`)).body.danh_gia;
  assert.equal(truoc.so_danh_gia, 2);
  assert.equal(truoc.diem_trung_binh, 3);

  const rong = await anDanhGia(D, '   ');
  assert.equal(rong.status, 400);
  assert.equal(rong.body.cac_o.ly_do, 'Vui lòng nhập lý do');
  assert.equal((await gui(admin, `/api/quan-tri/danh-gia/${D}/an`, {})).body.cac_o.ly_do, 'Vui lòng nhập lý do');
  assert.equal((await anDanhGia(D, 'a'.repeat(256))).status, 400);
  assert.equal((await docDanhGia(D)).bi_an, 0);

  const res = await anDanhGia(D, 'Ngôn từ xúc phạm');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { bi_an: true });
  const dg = await docDanhGia(D);
  assert.equal(dg.bi_an, 1);
  assert.equal(dg.ly_do_an, 'Ngôn từ xúc phạm');
  assert.equal(dg.id_quan_tri_vien, admin.id_quan_tri_vien);
  const [phieu] = await pool.query('SELECT bien_phap_xu_ly, id_quan_tri_vien FROM bao_cao_danh_gia WHERE id_danh_gia = ?', [D]);
  assert.equal(phieu.length, 2);
  for (const x of phieu) {
    assert.equal(x.bien_phap_xu_ly, 'Ẩn đánh giá');
    assert.equal(x.id_quan_tri_vien, admin.id_quan_tri_vien);
  }

  // D biến khỏi trang khóa, điểm trung bình tính lại; người viết vẫn thấy đánh giá của mình kèm cờ bị ẩn
  const sau = (await goi(null, `/api/khoa-hoc/${K1}`)).body.danh_gia;
  assert.equal(sau.so_danh_gia, 1);
  assert.equal(sau.diem_trung_binh, 5);
  assert.ok(!sau.danh_sach.some((x) => x.id === D));
  assert.equal((await goi(hvviet, `/api/khoa-hoc/${K1}`)).body.danh_gia.cua_toi.bi_an, true);
  // Hộp chi tiết mở lại: đánh giá đã bị ẩn, kèm người ẩn và lý do ẩn
  const moLai = (await xemChiTiet(D)).body.danh_gia;
  assert.equal(moLai.bi_an, true);
  assert.equal(moLai.nguoi_an, 'adminkiemthu');
  assert.equal(moLai.ly_do_an, 'Ngôn từ xúc phạm');

  // Ẩn lần nữa (admin khác vừa ẩn): 409, không đổi gì
  const lai = await anDanhGia(D, 'Lý do khác');
  assert.equal(lai.status, 409);
  assert.equal(lai.body.loi, 'Đánh giá này đã bị ẩn.');
  assert.equal((await docDanhGia(D)).ly_do_an, 'Ngôn từ xúc phạm');
  await datLaiD();
});

test('P20-10 Phân quyền', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const cacDuong = [
    ['get', '/api/quan-tri/bao-cao-khoa-hoc'],
    ['post', '/api/quan-tri/bao-cao-khoa-hoc/mo'],
    ['get', '/api/quan-tri/bao-cao-danh-gia'],
    ['post', `/api/quan-tri/danh-gia/${D}/xem-chi-tiet`],
    ['post', `/api/quan-tri/danh-gia/${D}/an`],
  ];
  for (const [cach, duong] of cacDuong) {
    const yeuCau = (nguoi) => (cach === 'get' ? goi(nguoi, duong) : gui(nguoi, duong, { ly_do: 'x' }));
    assert.equal((await yeuCau(hv)).status, 403, duong);
    assert.equal((await yeuCau(ncc)).status, 403, duong);
    assert.equal((await yeuCau(null)).status, 401, duong);
  }
  assert.equal((await docDanhGia(D)).bi_an, 0);
});

test('P20-13 Phiếu báo cáo khóa học tới sau lúc tải bảng', async () => {
  await xoaPhieu();
  const cacPhieu = [];
  for (const [hv, phut] of [
    [hv1, 30],
    [hv2, 20],
    [hv3, 10],
  ]) {
    cacPhieu.push(await phieuKhoa(hv, { idBai: bai05, phutTruoc: phut }));
  }
  const den = (await dsKhoa()).body.dong[0].den_phieu;

  // hv4 gửi báo cáo bài 05 sau khi admin đã tải bảng
  const guiPhieu = await gui(hv4, `/api/khoa-hoc/${K1}/bao-cao`, { bai: [bai05], ly_do: 'Nội dung phản cảm' });
  assert.equal(guiPhieu.status, 200);

  assert.equal((await moMuc('bai', bai05, den)).status, 200);
  for (const id of cacPhieu) assert.equal((await docPhieuKhoa(id)).bien_phap_xu_ly, KVP);
  const [[phieu4]] = await pool.query('SELECT bien_phap_xu_ly FROM bao_cao_khoa_hoc WHERE id_hoc_vien = ?', [
    hv4.id_hoc_vien,
  ]);
  assert.equal(phieu4.bien_phap_xu_ly, null);

  const dong = (await dsKhoa()).body.dong;
  assert.deepEqual(
    dong.map((x) => [x.id_muc, x.bien_phap_xu_ly, x.so_bao_cao]),
    [
      [bai05, null, 1],
      [bai05, KVP, 3],
    ],
  );
  assert.equal(dong[0].cac_phieu[0].nguoi_bao_cao, 'p20hv4');
  assert.equal((await soCho()).bao_cao_khoa_hoc, 1);
});

test('P20-14 Phiếu báo cáo đánh giá tới sau, mở từ dòng đã xử lý', async () => {
  await xoaPhieu();
  await datLaiD();
  const p1 = await phieuDanhGia(hv1, D, { phutTruoc: 10 });
  const den = (await dsDanhGia()).body.dong[0].den_phieu;

  // hv2 báo cáo D sau khi admin đã tải bảng
  assert.equal((await gui(hv2, `/api/danh-gia/${D}/bao-cao`, { ly_do: 'Quảng cáo hoặc spam' })).status, 200);
  const [[p2]] = await pool.query('SELECT id FROM bao_cao_danh_gia WHERE id_hoc_vien = ? AND id_danh_gia = ?', [
    hv2.id_hoc_vien,
    D,
  ]);

  const res = await xemChiTiet(D, { den_phieu: den });
  assert.equal(res.status, 200);
  assert.equal(res.body.cac_phieu.length, 2);
  assert.equal((await docPhieuDanhGia(p1)).bien_phap_xu_ly, KVP);
  assert.equal((await docPhieuDanhGia(p2.id)).bien_phap_xu_ly, null);

  // Mở từ dòng "Không vi phạm" (không có den_phieu): không phiếu nào đổi
  assert.equal((await xemChiTiet(D)).status, 200);
  assert.equal((await xemChiTiet(D, { den_phieu: null })).status, 200);
  assert.equal((await docPhieuDanhGia(p2.id)).bien_phap_xu_ly, null);
  assert.equal((await soCho()).bao_cao_danh_gia, 1);

  // Đánh giá chưa có phiếu nào, đánh giá không tồn tại: 404
  assert.equal((await xemChiTiet(E)).status, 404);
  assert.equal((await xemChiTiet(999999)).status, 404);
});

test('P20-15 Danh sách phiếu của một dòng (hộp "Các báo cáo (N)")', async () => {
  const p = await datDuLieu01();
  const truoc = (await pool.query('SELECT * FROM bao_cao_khoa_hoc ORDER BY id'))[0];
  const dong = (await dsKhoa()).body.dong;
  const tim = (id, bienPhap) => dong.find((x) => x.id_muc === id && x.bien_phap_xu_ly === bienPhap);

  assert.deepEqual(
    tim(bai05, null).cac_phieu.map((x) => x.id),
    [p.hv3, p.hv2, p.hv1],
  );
  assert.deepEqual(tim(bai05, null).cac_phieu[0], {
    id: p.hv3,
    nguoi_bao_cao: 'p20hv3',
    ly_do: 'Vi phạm bản quyền',
    ghi_chu: 'Phiếu mới nhất',
    ngay_gui: tim(bai05, null).ngay_gui,
    nguoi_xu_ly: null,
  });
  assert.equal(tim(bai05, null).cac_phieu[1].ghi_chu, null);
  assert.deepEqual(
    tim(bai05, KVP).cac_phieu.map((x) => [x.id, x.nguoi_bao_cao]),
    [[p.cu, 'p20hv4']],
  );
  assert.deepEqual(
    tim(K1, null).cac_phieu.map((x) => x.id),
    [p.gioiThieu],
  );
  // Xem danh sách không đổi phiếu nào
  assert.deepEqual((await pool.query('SELECT * FROM bao_cao_khoa_hoc ORDER BY id'))[0], truoc);
});

test('P20-16 Phiếu không lọt vào đánh giá vừa bị ẩn', async () => {
  await xoaPhieu();
  await datLaiD();
  await phieuDanhGia(hv1, D);
  assert.equal((await anDanhGia(D, 'Spam')).status, 200);

  // Bước học viên đã qua kiểm tra đánh giá hợp lệ ngay trước khi admin ẩn: câu thêm phiếu không thêm dòng nào
  assert.equal(await themPhieu({ idDanhGia: D, idHocVien: hv3.id_hoc_vien, lyDo: 'Ngôn từ phản cảm', ghiChu: null }), 0);
  const [[dem]] = await pool.query('SELECT COUNT(*) AS so FROM bao_cao_danh_gia WHERE id_hoc_vien = ?', [hv3.id_hoc_vien]);
  assert.equal(dem.so, 0);
  // Đường báo cáo trả 404 như đánh giá không hợp lệ
  assert.equal((await gui(hv3, `/api/danh-gia/${D}/bao-cao`, { ly_do: 'Ngôn từ phản cảm' })).status, 404);
  // Ẩn đánh giá chưa có phiếu nào: 404, không đổi gì
  assert.equal((await anDanhGia(E, 'Spam')).status, 404);
  assert.equal((await docDanhGia(E)).bi_an, 0);
  await datLaiD();
});

test('P20-17 Người xử lý và người ẩn', async () => {
  // Admin thứ hai: nguoi_dung vai trò admin kèm dòng quan_tri_vien đủ ràng buộc của file SQL
  const admin2 = await taoNguoiDung(VAI_TRO.ADMIN, { tenDangNhap: 'p20admin2' });
  const [qtv] = await pool.query(
    `INSERT INTO quan_tri_vien (id_nguoi_dung, so_cccd, ngay_cap_cccd, noi_cap_cccd, so_hop_dong, ngay_bat_dau_lam)
     VALUES (?, '079299992020', '2021-05-01', 'Nơi cấp kiểm thử', 'HD-P20-KT', '2026-01-02')`,
    [admin2.id],
  );
  admin2.id_quan_tri_vien = qtv.insertId;

  await xoaPhieu();
  await datLaiD();
  // Bài 05: phiếu cũ do admin thứ hai xử lý, phiếu mới hơn do admin chính xử lý, một phiếu đang chờ
  const cu = await phieuKhoa(hv1, { idBai: bai05, bienPhap: KVP, phutTruoc: 30 });
  await pool.query('UPDATE bao_cao_khoa_hoc SET id_quan_tri_vien = ? WHERE id = ?', [admin2.id_quan_tri_vien, cu]);
  const moi = await phieuKhoa(hv2, { idBai: bai05, bienPhap: KVP, phutTruoc: 20 });
  const cho = await phieuKhoa(hv3, { idBai: bai05, phutTruoc: 10 });

  const dong = (await dsKhoa()).body.dong;
  const dongCho = dong.find((x) => x.bien_phap_xu_ly === null);
  const dongXuLy = dong.find((x) => x.bien_phap_xu_ly === KVP);
  assert.equal(dongCho.nguoi_xu_ly, null);
  assert.deepEqual(
    dongCho.cac_phieu.map((x) => [x.id, x.nguoi_xu_ly]),
    [[cho, null]],
  );
  assert.equal(dongXuLy.nguoi_xu_ly, 'adminkiemthu');
  assert.deepEqual(
    dongXuLy.cac_phieu.map((x) => [x.id, x.nguoi_xu_ly]),
    [
      [moi, 'adminkiemthu'],
      [cu, 'p20admin2'],
    ],
  );

  // Đánh giá D: admin thứ hai ẩn
  await phieuDanhGia(hv1, D, { phutTruoc: 5 });
  assert.equal((await gui(admin2, `/api/quan-tri/danh-gia/${D}/an`, { ly_do: 'Spam quảng cáo' })).status, 200);
  const dongD = (await dsDanhGia()).body.dong[0];
  assert.equal(dongD.bien_phap_xu_ly, 'Ẩn đánh giá');
  assert.equal(dongD.nguoi_xu_ly, 'p20admin2');
  const chiTiet = (await xemChiTiet(D)).body;
  assert.equal(chiTiet.danh_gia.nguoi_an, 'p20admin2');
  assert.equal(chiTiet.danh_gia.ly_do_an, 'Spam quảng cáo');
  assert.ok(chiTiet.cac_phieu.every((x) => x.nguoi_xu_ly === 'p20admin2'));

  // Người viết và khách không nhận được người ẩn, lý do ẩn
  for (const nguoi of [hvviet, null]) {
    const chuTraVe = JSON.stringify((await goi(nguoi, `/api/khoa-hoc/${K1}`)).body);
    assert.ok(!chuTraVe.includes('Spam quảng cáo'));
    assert.ok(!chuTraVe.includes('p20admin2'));
    assert.ok(!chuTraVe.includes('ly_do_an'));
  }
  assert.equal((await goi(hvviet, `/api/khoa-hoc/${K1}`)).body.danh_gia.cua_toi.bi_an, true);
  await datLaiD();
});

test('P20-18 Tên người: họ tên kèm tên đăng nhập, họ tên trống thì tên đăng nhập', async () => {
  // Admin thứ ba có họ tên; admin kiểm thử, hv2 chưa có họ tên
  const admin3 = await taoNguoiDung(VAI_TRO.ADMIN, { tenDangNhap: 'p20admin3', hoTen: 'Phạm Quản Trị' });
  const [qtv] = await pool.query(
    `INSERT INTO quan_tri_vien (id_nguoi_dung, so_cccd, ngay_cap_cccd, noi_cap_cccd, so_hop_dong, ngay_bat_dau_lam)
     VALUES (?, '079299992021', '2021-05-01', 'Nơi cấp kiểm thử', 'HD-P20-KT3', '2026-01-02')`,
    [admin3.id],
  );
  admin3.id_quan_tri_vien = qtv.insertId;
  const ADMIN3 = 'Phạm Quản Trị (p20admin3)';
  const HV1 = 'Lê Thị Một (p20hv1)';
  const VIET = 'Nguyễn Văn Viết (p20hvviet)';
  await pool.query('UPDATE nguoi_dung SET ho_ten = ? WHERE id = ?', ['Lê Thị Một', hv1.id]);
  await pool.query('UPDATE nguoi_dung SET ho_ten = ? WHERE id = ?', ['Nguyễn Văn Viết', hvviet.id]);
  await xoaPhieu();
  await datLaiD();

  // Báo cáo khóa học: phiếu mới nhất của hv1 do admin thứ ba xử lý, phiếu cũ của hv2 do admin kiểm thử xử lý
  const cu = await phieuKhoa(hv2, { idBai: bai05, bienPhap: KVP, phutTruoc: 20 });
  const moi = await phieuKhoa(hv1, { idBai: bai05, bienPhap: KVP, phutTruoc: 10 });
  await pool.query('UPDATE bao_cao_khoa_hoc SET id_quan_tri_vien = ? WHERE id = ?', [admin3.id_quan_tri_vien, moi]);
  const [dongKhoa] = (await dsKhoa()).body.dong;
  assert.equal(dongKhoa.nguoi_xu_ly, ADMIN3);
  assert.deepEqual(
    dongKhoa.cac_phieu.map((x) => [x.id, x.nguoi_bao_cao, x.nguoi_xu_ly]),
    [
      [moi, HV1, ADMIN3],
      [cu, 'p20hv2', 'adminkiemthu'],
    ],
  );

  // Báo cáo đánh giá: admin thứ ba ẩn D
  const p1 = await phieuDanhGia(hv1, D, { phutTruoc: 10 });
  const p2 = await phieuDanhGia(hv2, D, { phutTruoc: 5 });
  assert.equal((await gui(admin3, `/api/quan-tri/danh-gia/${D}/an`, { ly_do: 'Spam' })).status, 200);
  const [dongD] = (await dsDanhGia()).body.dong;
  assert.equal(dongD.nguoi_viet, VIET);
  assert.equal(dongD.nguoi_xu_ly, ADMIN3);
  const chiTiet = (await xemChiTiet(D)).body;
  assert.equal(chiTiet.nguoi_viet, VIET);
  assert.equal(chiTiet.danh_gia.nguoi_an, ADMIN3);
  assert.deepEqual(
    chiTiet.cac_phieu.map((x) => [x.id, x.nguoi_bao_cao, x.nguoi_xu_ly]),
    [
      [p2, 'p20hv2', ADMIN3],
      [p1, HV1, ADMIN3],
    ],
  );

  // Họ tên chỉ có dấu cách coi như trống
  await pool.query('UPDATE nguoi_dung SET ho_ten = ? WHERE id = ?', ['   ', hvviet.id]);
  assert.equal((await dsDanhGia()).body.dong[0].nguoi_viet, 'p20hvviet');

  await pool.query('UPDATE nguoi_dung SET ho_ten = NULL WHERE id IN (?)', [[hv1.id, hvviet.id]]);
  await datLaiD();
});
