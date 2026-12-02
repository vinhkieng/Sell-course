// Kiểm thử Phần 8 theo docs/kiem_thu/phan_08_quan_ly_khoa_hoc.md (các trường hợp tự động).
// Database ava_test dùng chung cho mọi file kiểm thử, nên tên tài khoản ở đây là "p8ncc01", "p8hv01"...
// thay cho "ncc01", "hv01" của danh sách. Mỗi trường hợp tự đăng khóa riêng qua đường POST của Phần 7 để không
// ảnh hưởng nhau; K1 (đã có người mua) và K2 (chưa có người mua) đăng sẵn cho P08-01 đến P08-03.
// Đơn hàng, tiến độ, lượt làm bài, phiếu báo cáo (Phần 13, 14, 15, 16) và việc admin ẩn, gỡ (Phần 19) chưa làm:
// chèn hoặc đổi thẳng trong ava_test (kế hoạch Phần 8 câu K9).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import config from '../config.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import {
  TRANG_THAI_KHOA_HOC,
  BI_AN_BOI,
  LOAI_BAI_HOC,
  HANH_DONG_LICH_SU as HD,
  TRANG_THAI_DON_HANG,
} from '../constants/trangThai.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, cookieAdmin, taoDanhMuc, taoKhoaHoc, taoDonHang } from './troGiup.js';
import { chamLuot } from '../chuc_nang/trac_nghiem/tracNghiem.xuLy.js';

const { VIDEO, TAI_LIEU, TRAC_NGHIEM } = LOAI_BAI_HOC;
const VUA_BI_AN_GO =
  'Khóa học vừa bị quản trị viên ẩn hoặc gỡ nên thay đổi chưa được lưu. Vui lòng xem lý do ở mục Quản lý khóa học.';
const BAI_1_SAI = 'Bài số 1 phải là bài video hoặc tài liệu.';

let ncc01, ncc02, hv01, hv02, hv03, admin, idDanhMuc, K1, K2;

before(async () => {
  const taoNcc = async (ten, soDienThoai) => {
    const nd = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: ten, hoTen: 'Trần Thị Bích' });
    await pool.query('UPDATE nguoi_dung SET so_dien_thoai = ? WHERE id = ?', [soDienThoai, nd.id]);
    return nd;
  };
  ncc01 = await taoNcc('p8ncc01', '0902000001');
  ncc02 = await taoNcc('p8ncc02', '0902000002');
  hv01 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p8hv01' });
  hv02 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p8hv02' });
  hv03 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p8hv03' });
  admin = await cookieAdmin();
  idDanhMuc = await taoDanhMuc('Thiết Kế Phần Tám');
  K1 = await dangKhoa(ncc01);
  await taoDonHang(hv01.id_hoc_vien, [{ id: K1.id, gia: 349000 }]);
  K2 = await dangKhoa(ncc01);
});

after(async () => {
  await pool.end();
});

// ===== File mẫu và các lời gọi API =====

// File mẫu: mấy byte đầu đúng kiểu, thêm byte ngẫu nhiên để mỗi file có mã băm khác nhau
const ngauNhien = () => randomBytes(16);
const fileVideo = () => Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypmp42'), ngauNhien()]);
const filePdf = () => Buffer.concat([Buffer.from('%PDF-1.4\n'), ngauNhien()]);
const fileJpg = () => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), ngauNhien()]);
const bam = (buf) => createHash('sha256').update(buf).digest('hex');

// Gửi một file tạm. dangThay: id bài đang thay file; choXoa: id các bài đang chờ xóa trên trang.
function taiFile(nd, buf, loai, { ten, dangDung, dangThay, choXoa } = {}) {
  const yc = request(app)
    .post('/api/nguoi-cung-cap/file-tam')
    .set('Cookie', nd.cookie)
    .set('Origin', ORIGIN_HOP_LE)
    .field('loai', loai);
  if (loai === VIDEO) yc.field('thoi_luong', '125');
  if (dangDung) yc.field('ma_file_tam_dang_dung', JSON.stringify(dangDung));
  if (dangThay) yc.field('id_bai_hoc_dang_thay', String(dangThay));
  if (choXoa) yc.field('id_bai_hoc_cho_xoa', JSON.stringify(choXoa));
  const duoi = { [VIDEO]: 'mp4', [TAI_LIEU]: 'pdf', 'Ảnh bìa': 'jpg' }[loai];
  return yc.attach('file', buf, ten ?? `file.${duoi}`);
}
async function taiFileTam(nd, buf, loai, tuyChon) {
  const kq = await taiFile(nd, buf, loai, tuyChon);
  assert.equal(kq.status, 201, JSON.stringify(kq.body));
  return kq.body.ma_file_tam;
}

const nCau = (n, dapAn = 'B', chu = 'Câu hỏi') =>
  Array.from({ length: n }, (_, i) => ({
    noi_dung: `${chu} số ${i + 1}?`,
    lua_chon_a: 'Đáp án A',
    lua_chon_b: 'Đáp án B',
    lua_chon_c: 'Đáp án C',
    lua_chon_d: 'Đáp án D',
    dap_an_dung: dapAn,
  }));

// Đăng một khóa qua đường của Phần 7. Mặc định giống "K1" của danh sách: bài 1 video, 2 tài liệu, 3 video,
// 4 trắc nghiệm 5 câu (đáp án B), 10 phút, giá 349000. Trả { id, buf (theo số thứ tự bài), bai (dòng bai_hoc theo số) }.
async function dangKhoa(nd, { cacLoai = [VIDEO, TAI_LIEU, VIDEO, TRAC_NGHIEM], anhBia = false } = {}) {
  const buf = {};
  const baiHoc = [];
  for (const [i, loai] of cacLoai.entries()) {
    const so = i + 1;
    const ten = `Bài số ${so}`;
    if (loai === TRAC_NGHIEM) {
      baiHoc.push({ ten_bai_hoc: ten, so_thu_tu: so, loai, thoi_gian_lam_bai: 10, cau_hoi: nCau(5) });
    } else {
      buf[so] = loai === VIDEO ? fileVideo() : filePdf();
      baiHoc.push({ ten_bai_hoc: ten, so_thu_tu: so, loai, ma_file_tam: await taiFileTam(nd, buf[so], loai) });
    }
  }
  const kq = await request(app)
    .post('/api/nguoi-cung-cap/khoa-hoc')
    .set('Cookie', nd.cookie)
    .set('Origin', ORIGIN_HOP_LE)
    .send({
      thong_tin: {
        ten_khoa_hoc: 'Thiết kế giao diện với Figma',
        mo_ta: 'Mô tả ban đầu.',
        id_danh_muc: idDanhMuc,
        gia_ban: 349000,
        hoc_duoc_gi: 'Dựng giao diện',
        yeu_cau: '',
        danh_cho_ai: 'Người mới',
        ma_file_tam_anh_bia: anhBia ? await taiFileTam(nd, fileJpg(), 'Ảnh bìa') : null,
      },
      bai_hoc: baiHoc,
      cam_ket: true,
    });
  assert.equal(kq.status, 201, JSON.stringify(kq.body));
  return { id: kq.body.id, buf, bai: await baiTheoSo(kq.body.id) };
}

// Bài chưa xóa của khóa, theo số thứ tự: { 1: dòng bai_hoc, 2: ... }
async function baiTheoSo(idKhoa) {
  const [rows] = await pool.query('SELECT * FROM bai_hoc WHERE id_khoa_hoc = ? AND da_xoa = 0 ORDER BY so_thu_tu', [
    idKhoa,
  ]);
  return Object.fromEntries(rows.map((b) => [b.so_thu_tu, b]));
}

const goi = (phuongThuc, duong, nd = ncc01) =>
  request(app)[phuongThuc](`/api/nguoi-cung-cap/khoa-hoc${duong}`).set('Cookie', nd.cookie).set('Origin', ORIGIN_HOP_LE);
const layChiTiet = (idKhoa, nd) => goi('get', `/${idKhoa}`, nd);
const sua = (idKhoa, duLieu, nd) => goi('put', `/${idKhoa}`, nd).send(duLieu);

// Dữ liệu "Đăng thay đổi" giữ nguyên mọi thứ, dựng từ chi tiết khóa như trang làm; trường hợp nào cần đổi gì thì sửa tiếp
async function duLieuGiuNguyen(idKhoa, nd = ncc01) {
  const ct = (await layChiTiet(idKhoa, nd)).body;
  return {
    thong_tin: {
      ten_khoa_hoc: ct.ten_khoa_hoc,
      mo_ta: ct.mo_ta,
      id_danh_muc: ct.id_danh_muc,
      ten_danh_muc_moi: null,
      gia_ban: ct.gia_ban,
      hoc_duoc_gi: ct.hoc_duoc_gi ?? '',
      yeu_cau: ct.yeu_cau ?? '',
      danh_cho_ai: ct.danh_cho_ai ?? '',
      ma_file_tam_anh_bia: null,
    },
    bai_hoc: ct.bai_hoc.map((b) => ({
      id: b.id,
      ten_bai_hoc: b.ten_bai_hoc,
      so_thu_tu: b.so_thu_tu,
      loai: b.loai,
      ...(b.loai === TRAC_NGHIEM ? { thoi_gian_lam_bai: b.thoi_gian_lam_bai, cau_hoi: b.cau_hoi } : {}),
    })),
    bai_xoa: [],
    trang_thai_luc_mo: { trang_thai: ct.trang_thai, bi_an_boi: ct.bi_an_boi },
    cam_ket: true,
  };
}

const lichSu = async (idKhoa, hanhDong) =>
  (await pool.query('SELECT * FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ? AND hanh_dong = ? ORDER BY id', [idKhoa, hanhDong]))[0];
const demLichSu = async (idKhoa) =>
  (await pool.query('SELECT COUNT(*) AS so FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ?', [idKhoa]))[0][0].so;
const docKhoa = async (idKhoa) => (await pool.query('SELECT * FROM khoa_hoc WHERE id = ?', [idKhoa]))[0][0];
const tonTai = (duongDan) =>
  fs.access(path.join(config.thuMucLuuTru, duongDan)).then(
    () => true,
    () => false,
  );
const anAdmin = (idKhoa) =>
  pool.query("UPDATE khoa_hoc SET trang_thai = 'Bị ẩn', bi_an_boi = 'Admin ẩn', ly_do_an = 'Mô tả sai' WHERE id = ?", [idKhoa]);

// ===== Các trường hợp kiểm thử =====

test('P08-01 Danh sách khóa của mình', async () => {
  const idDaXoa = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { daXoa: 1 });
  await taoKhoaHoc(ncc02.id_nguoi_cung_cap, idDanhMuc);
  const kq = await goi('get', '');
  assert.equal(kq.status, 200);
  assert.equal(kq.body.co_du_ho_so, true);
  assert.deepEqual(
    kq.body.khoa_hoc.map((k) => k.id),
    [K2.id, K1.id],
  );
  assert.ok(!kq.body.khoa_hoc.some((k) => k.id === idDaXoa));
  const [[{ ma_gioi_thieu: ma }]] = await pool.query('SELECT ma_gioi_thieu FROM nguoi_dung WHERE id = ?', [ncc01.id]);
  const k1 = kq.body.khoa_hoc.find((k) => k.id === K1.id);
  assert.equal(k1.ten_khoa_hoc, 'Thiết kế giao diện với Figma');
  assert.equal(k1.trang_thai, TRANG_THAI_KHOA_HOC.DANG_BAN);
  assert.equal(k1.bi_an_boi, null);
  assert.equal(k1.ly_do_an, null);
  assert.equal(k1.so_bai, 4);
  assert.equal(k1.gia_ban, 349000);
  assert.equal(k1.link_gioi_thieu, `${config.clientOrigin}/khoa-hoc/${K1.id}?ref=${ma}`);

  // Khóa không "Đang bán" thì không có link
  await goi('post', `/${K2.id}/an`);
  const k2 = (await goi('get', '')).body.khoa_hoc.find((k) => k.id === K2.id);
  assert.equal(k2.link_gioi_thieu, null);
  await goi('post', `/${K2.id}/dang-lai`).send({ cam_ket: true });
});

test('P08-02 Không xem hay sửa khóa của người khác', async () => {
  const idCuaNcc02 = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, idDanhMuc);
  const idDaXoa = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { daXoa: 1 });
  const duLieu = await duLieuGiuNguyen(K1.id);
  for (const id of [idCuaNcc02, idDaXoa]) {
    const truoc = await docKhoa(id);
    assert.equal((await layChiTiet(id)).status, 404);
    assert.equal((await sua(id, duLieu)).status, 404);
    assert.equal((await goi('delete', `/${id}`)).status, 404);
    assert.equal((await goi('post', `/${id}/an`)).status, 404);
    assert.deepEqual(await docKhoa(id), truoc);
  }
});

test('P08-03 Chi tiết khóa để sửa', async () => {
  const kq = await layChiTiet(K1.id);
  assert.equal(kq.status, 200);
  const ct = kq.body;
  assert.equal(ct.ten_khoa_hoc, 'Thiết kế giao diện với Figma');
  assert.equal(ct.mo_ta, 'Mô tả ban đầu.');
  assert.equal(ct.id_danh_muc, idDanhMuc);
  assert.equal(ct.ten_danh_muc, 'Thiết Kế Phần Tám');
  assert.equal(ct.gia_ban, 349000);
  assert.deepEqual(
    ct.bai_hoc.map((b) => [b.so_thu_tu, b.loai]),
    [
      [1, VIDEO],
      [2, TAI_LIEU],
      [3, VIDEO],
      [4, TRAC_NGHIEM],
    ],
  );
  assert.equal(ct.bai_hoc[0].ten_file, 'file.mp4');
  assert.equal(ct.bai_hoc[0].thoi_luong, 125);
  assert.equal(ct.bai_hoc[0].duong_dan_file, undefined);
  assert.equal(ct.bai_hoc[0].ma_bam_file, undefined);
  assert.equal(ct.bai_hoc[3].thoi_gian_lam_bai, 10);
  assert.equal(ct.bai_hoc[3].cau_hoi.length, 5);
  assert.equal(ct.bai_hoc[3].cau_hoi[0].dap_an_dung, 'B');
  assert.equal(ct.co_nguoi_mua, true);
  assert.equal(ct.co_don_chua_thanh_toan_24h, false);
  assert.equal(ct.co_bao_cao_chua_xu_ly, false);
  assert.equal(ct.co_the_doi_gia, true);
  assert.equal(ct.doi_gia_lai_tu, null);
  assert.equal(ct.trang_thai, TRANG_THAI_KHOA_HOC.DANG_BAN);
  assert.equal(ct.bi_an_boi, null);
  assert.equal((await layChiTiet(K2.id)).body.co_nguoi_mua, false);
});

test('P08-04 Sửa thông tin khóa, mỗi ô một dòng lịch sử', async () => {
  const k = await dangKhoa(ncc01);
  const duLieu = await duLieuGiuNguyen(k.id);
  duLieu.thong_tin.mo_ta = 'Mô tả mới.';
  duLieu.thong_tin.danh_cho_ai = 'Sinh viên';
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  const dong = await lichSu(k.id, HD.SUA_THONG_TIN_KHOA);
  assert.deepEqual(
    dong.map((d) => [d.noi_dung_thay_doi, d.gia_tri_cu, d.gia_tri_moi]),
    [
      ['Sửa thông tin khóa - Mô tả', 'Mô tả ban đầu.', 'Mô tả mới.'],
      ['Sửa thông tin khóa - Dành cho ai', 'Người mới', 'Sinh viên'],
    ],
  );
  assert.equal((await docKhoa(k.id)).trang_thai, TRANG_THAI_KHOA_HOC.DANG_BAN);
  // Gửi lại y nguyên thì không ghi gì thêm
  const soDong = await demLichSu(k.id);
  assert.equal((await sua(k.id, await duLieuGiuNguyen(k.id))).status, 200);
  assert.equal(await demLichSu(k.id), soDong);
});

test('P08-05 Đổi giá một lần mỗi 24 giờ', async () => {
  const k = await dangKhoa(ncc01);
  const doiGia = async (gia) => {
    const duLieu = await duLieuGiuNguyen(k.id);
    duLieu.thong_tin.gia_ban = gia;
    return sua(k.id, duLieu);
  };
  assert.equal((await doiGia(399000)).status, 200);
  const dong = await lichSu(k.id, HD.DOI_GIA);
  assert.equal(dong.length, 1);
  assert.equal(dong[0].gia_tri_cu, '349.000đ');
  assert.equal(dong[0].gia_tri_moi, '399.000đ');
  const ct = (await layChiTiet(k.id)).body;
  assert.equal(ct.co_the_doi_gia, false);
  assert.ok(ct.doi_gia_lai_tu);

  const soDong = await demLichSu(k.id);
  const lan2 = await doiGia(299000);
  assert.equal(lan2.status, 400);
  assert.equal(lan2.body.loi, 'Giá chỉ được đổi 1 lần mỗi 24 giờ.');
  assert.equal(lan2.body.cac_o['thong_tin.gia_ban'], 'Giá chỉ được đổi 1 lần mỗi 24 giờ.');
  assert.equal((await docKhoa(k.id)).gia_ban, 399000);
  assert.equal(await demLichSu(k.id), soDong);

  await pool.query(
    "UPDATE lich_su_khoa_hoc SET ngay_tao = NOW() - INTERVAL 25 HOUR WHERE id_khoa_hoc = ? AND hanh_dong = 'Đổi giá'",
    [k.id],
  );
  assert.equal((await doiGia(299000)).status, 200);
  assert.equal((await docKhoa(k.id)).gia_ban, 299000);
});

test('P08-06 Đơn đã tạo giữ giá cũ', async () => {
  const k = await dangKhoa(ncc01);
  const idDon = await taoDonHang(hv03.id_hoc_vien, [{ id: k.id, gia: 349000 }], {
    trangThai: TRANG_THAI_DON_HANG.CHO_THANH_TOAN,
  });
  const duLieu = await duLieuGiuNguyen(k.id);
  duLieu.thong_tin.gia_ban = 399000;
  assert.equal((await sua(k.id, duLieu)).status, 200);
  const [[ct]] = await pool.query('SELECT gia FROM chi_tiet_don_hang WHERE id_don_hang = ?', [idDon]);
  assert.equal(ct.gia, 349000);
  await pool.query("UPDATE don_hang SET trang_thai = 'Hết hạn' WHERE id = ?", [idDon]);
});

test('P08-07 Đổi ảnh bìa và đổi danh mục', async () => {
  const k = await dangKhoa(ncc01, { anhBia: true });
  const anhCu = (await docKhoa(k.id)).anh_bia;
  assert.ok((await layChiTiet(k.id)).body.anh_bia_dung_luong > 0);
  const duLieu = await duLieuGiuNguyen(k.id);
  duLieu.thong_tin.ma_file_tam_anh_bia = await taiFileTam(ncc01, fileJpg(), 'Ảnh bìa');
  duLieu.thong_tin.id_danh_muc = null;
  duLieu.thong_tin.ten_danh_muc_moi = 'Nhiếp Ảnh Tám';
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));

  const khoa = await docKhoa(k.id);
  assert.notEqual(khoa.anh_bia, anhCu);
  assert.ok(await tonTai(khoa.anh_bia));
  assert.equal(await tonTai(anhCu), false);
  const [dongAnh] = await lichSu(k.id, HD.DOI_ANH_BIA);
  assert.match(dongAnh.duong_dan_file_cu, /^kho_luu_tru\/[0-9a-f-]{36}\.jpg$/);
  assert.ok(await tonTai(dongAnh.duong_dan_file_cu));
  const [[dm]] = await pool.query("SELECT id FROM danh_muc WHERE ten = 'Nhiếp Ảnh Tám'");
  assert.equal(khoa.id_danh_muc, dm.id);
  const [dongDm] = await lichSu(k.id, HD.DOI_DANH_MUC);
  assert.equal(dongDm.gia_tri_cu, 'Thiết Kế Phần Tám');
  assert.equal(dongDm.gia_tri_moi, 'Nhiếp Ảnh Tám');

  // Bỏ ảnh bìa (kế hoạch Phần 8 câu T13)
  const boAnh = await duLieuGiuNguyen(k.id);
  boAnh.thong_tin.xoa_anh_bia = true;
  assert.equal((await sua(k.id, boAnh)).status, 200);
  assert.equal((await docKhoa(k.id)).anh_bia, null);
  assert.equal((await lichSu(k.id, HD.DOI_ANH_BIA)).length, 2);
  assert.equal(await tonTai(khoa.anh_bia), false);
});

test('P08-08 Thêm bài, đổi tên bài, đổi thứ tự', async () => {
  const k = await dangKhoa(ncc01);
  const duLieu = await duLieuGiuNguyen(k.id);
  const [b1, b2, b3, b4] = duLieu.bai_hoc;
  Object.assign(b3, { ten_bai_hoc: 'Khung lưới và bố cục', so_thu_tu: 2, doi_so_thu_tu: true });
  b2.so_thu_tu = 3;
  duLieu.bai_hoc = [
    b1,
    b3,
    b2,
    b4,
    { ten_bai_hoc: 'Màu sắc và chữ', so_thu_tu: 5, loai: VIDEO, ma_file_tam: await taiFileTam(ncc01, fileVideo(), VIDEO) },
  ];
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));

  const bai = await baiTheoSo(k.id);
  assert.deepEqual(
    Object.values(bai).map((b) => [b.so_thu_tu, b.ten_bai_hoc]),
    [
      [1, 'Bài số 1'],
      [2, 'Khung lưới và bố cục'],
      [3, 'Bài số 2'],
      [4, 'Bài số 4'],
      [5, 'Màu sắc và chữ'],
    ],
  );
  const [them] = await lichSu(k.id, HD.THEM_BAI);
  assert.equal(them.noi_dung_thay_doi, 'Thêm bài - Bài 05 Màu sắc và chữ');
  assert.equal(them.gia_tri_moi, 'Màu sắc và chữ');
  assert.equal(them.id_bai_hoc, bai[5].id);
  const [suaTen] = await lichSu(k.id, HD.SUA_BAI);
  assert.equal(suaTen.noi_dung_thay_doi, 'Sửa bài - Bài 02 Khung lưới và bố cục');
  assert.equal(suaTen.gia_tri_cu, 'Bài số 3');
  assert.equal(suaTen.gia_tri_moi, 'Khung lưới và bố cục');
  const doiSo = await lichSu(k.id, HD.DOI_THU_TU_BAI);
  assert.equal(doiSo.length, 1);
  assert.equal(doiSo[0].id_bai_hoc, b3.id);
  assert.equal(doiSo[0].gia_tri_cu, '3');
  assert.equal(doiSo[0].gia_tri_moi, '2');
  assert.equal(doiSo[0].noi_dung_thay_doi, 'Đổi thứ tự bài - Bài 02 Khung lưới và bố cục');
});

test('P08-09 Thay file video', async () => {
  const k = await dangKhoa(ncc01);
  await taoDonHang(hv01.id_hoc_vien, [{ id: k.id, gia: 349000 }]);
  await taoDonHang(hv02.id_hoc_vien, [{ id: k.id, gia: 349000 }]);
  const b3 = k.bai[3];
  await pool.query(
    `INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, vi_tri_xem_cu, moc_luu_video, da_hoc_xong)
     VALUES (?, ?, 120, 120, 1), (?, ?, 120, 120, 0)`,
    [hv01.id_hoc_vien, b3.id, hv02.id_hoc_vien, b3.id],
  );
  const videoMoi = fileVideo();
  const duLieu = await duLieuGiuNguyen(k.id);
  duLieu.bai_hoc[2].ma_file_tam = await taiFileTam(ncc01, videoMoi, VIDEO, { ten: 'video-moi.mp4', dangThay: b3.id });
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));

  const moi = (await baiTheoSo(k.id))[3];
  assert.equal(moi.id, b3.id);
  assert.equal(moi.ten_bai_hoc, b3.ten_bai_hoc);
  assert.equal(moi.ten_file, 'video-moi.mp4');
  assert.equal(moi.ma_bam_file, bam(videoMoi));
  assert.equal(moi.dung_luong, videoMoi.length);
  assert.notEqual(moi.duong_dan_file, b3.duong_dan_file);
  assert.ok(await tonTai(moi.duong_dan_file));
  assert.equal(await tonTai(b3.duong_dan_file), false);
  const [dong] = await lichSu(k.id, HD.THAY_FILE);
  assert.equal(dong.noi_dung_thay_doi, 'Thay file - Bài 03 Bài số 3');
  assert.equal(dong.gia_tri_cu, 'file.mp4');
  assert.equal(dong.gia_tri_moi, 'video-moi.mp4');
  assert.match(dong.duong_dan_file_cu, /^kho_luu_tru\/.+\.mp4$/);
  assert.ok(await tonTai(dong.duong_dan_file_cu));
  const [tienDo] = await pool.query(
    'SELECT id_hoc_vien, vi_tri_xem_cu, moc_luu_video, da_hoc_xong FROM tien_do_hoc WHERE id_bai_hoc = ? ORDER BY id',
    [b3.id],
  );
  assert.deepEqual(tienDo, [
    { id_hoc_vien: hv01.id_hoc_vien, vi_tri_xem_cu: 120, moc_luu_video: 120, da_hoc_xong: 1 },
    { id_hoc_vien: hv02.id_hoc_vien, vi_tri_xem_cu: 0, moc_luu_video: 0, da_hoc_xong: 0 },
  ]);
});

test('P08-10 Thay file giống hệt file hiện tại', async () => {
  const k = await dangKhoa(ncc01);
  const kq = await taiFile(ncc01, k.buf[3], VIDEO, { dangThay: k.bai[3].id });
  assert.equal(kq.status, 409);
  assert.equal(kq.body.loi, 'File giống hệt file hiện tại');
  assert.equal(kq.body.cac_o.file, 'File giống hệt file hiện tại');
  // Bài của người khác: không nhận
  const khac = await taiFile(ncc02, fileVideo(), VIDEO, { dangThay: k.bai[3].id });
  assert.equal(khac.status, 400);
});

test('P08-11 Xóa bài khi khóa đã có người mua', async () => {
  const k = await dangKhoa(ncc01);
  await taoDonHang(hv01.id_hoc_vien, [{ id: k.id, gia: 349000 }]);
  const b2 = k.bai[2];
  const xoaBai2 = async (lyDo) => {
    const duLieu = await duLieuGiuNguyen(k.id);
    duLieu.bai_hoc = duLieu.bai_hoc.filter((b) => b.id !== b2.id).map((b, i) => ({ ...b, so_thu_tu: i + 1 }));
    duLieu.bai_xoa = [{ id: b2.id, ly_do_xoa: lyDo }];
    return sua(k.id, duLieu);
  };
  const soDong = await demLichSu(k.id);
  const khongLyDo = await xoaBai2(undefined);
  assert.equal(khongLyDo.status, 400);
  assert.equal(khongLyDo.body.loi, 'Vui lòng nhập lý do');
  assert.equal(khongLyDo.body.cac_o['bai_xoa.0.ly_do_xoa'], 'Vui lòng nhập lý do');
  assert.equal((await xoaBai2('a'.repeat(256))).status, 400);
  assert.equal(await demLichSu(k.id), soDong);
  assert.equal((await baiTheoSo(k.id))[2].id, b2.id);

  assert.equal((await xoaBai2('Tài liệu sai')).status, 200);
  const [[daXoa]] = await pool.query('SELECT da_xoa FROM bai_hoc WHERE id = ?', [b2.id]);
  assert.equal(daXoa.da_xoa, 1);
  const [dong] = await lichSu(k.id, HD.XOA_BAI);
  assert.equal(dong.noi_dung_thay_doi, 'Xóa bài - Bài 02 Bài số 2');
  assert.equal(dong.ghi_chu, 'Tài liệu sai');
  assert.equal(dong.id_bai_hoc, b2.id);
  assert.match(dong.duong_dan_file_cu, /^kho_luu_tru\/.+\.pdf$/);
  assert.ok(await tonTai(dong.duong_dan_file_cu));
  assert.equal(await tonTai(b2.duong_dan_file), false);
  assert.deepEqual(
    Object.values(await baiTheoSo(k.id)).map((b) => [b.so_thu_tu, b.id]),
    [
      [1, k.bai[1].id],
      [2, k.bai[3].id],
      [3, k.bai[4].id],
    ],
  );

  // Học viên đã mua không còn thấy bài 2 ở trang học (Phần 14), mở thẳng bài 2 thì 404
  const trangHoc = await request(app).get(`/api/khoa-hoc/${k.id}/hoc/${k.bai[1].id}`).set('Cookie', hv01.cookie);
  assert.equal(trangHoc.status, 200);
  assert.deepEqual(
    trangHoc.body.bai_hoc.map((b) => b.id),
    [k.bai[1].id, k.bai[3].id, k.bai[4].id],
  );
  assert.equal((await request(app).get(`/api/khoa-hoc/${k.id}/hoc/${b2.id}`).set('Cookie', hv01.cookie)).status, 404);
});

test('P08-12 Xóa bài khi chưa có người mua', async () => {
  const k = await dangKhoa(ncc01);
  const duLieu = await duLieuGiuNguyen(k.id);
  duLieu.bai_hoc = duLieu.bai_hoc.filter((b) => b.id !== k.bai[2].id).map((b, i) => ({ ...b, so_thu_tu: i + 1 }));
  duLieu.bai_xoa = [{ id: k.bai[2].id }];
  assert.equal((await sua(k.id, duLieu)).status, 200);
  const [dong] = await lichSu(k.id, HD.XOA_BAI);
  assert.equal(dong.ghi_chu, null);
});

test('P08-13 Giữ 3 đến 50 bài và bài 1 không phải trắc nghiệm', async () => {
  const ba = await dangKhoa(ncc01, { cacLoai: [VIDEO, TAI_LIEU, VIDEO] });
  const duLieu = await duLieuGiuNguyen(ba.id);
  duLieu.bai_xoa = [{ id: duLieu.bai_hoc[2].id }];
  duLieu.bai_hoc = duLieu.bai_hoc.slice(0, 2);
  const soDongBa = await demLichSu(ba.id);
  assert.equal((await sua(ba.id, duLieu)).status, 400);
  assert.equal(Object.keys(await baiTheoSo(ba.id)).length, 3);
  assert.equal(await demLichSu(ba.id), soDongBa);

  const k = await dangKhoa(ncc01, { cacLoai: [VIDEO, TRAC_NGHIEM, TAI_LIEU, VIDEO] });
  const soDong = await demLichSu(k.id);
  const xoaBai1 = await duLieuGiuNguyen(k.id);
  xoaBai1.bai_xoa = [{ id: xoaBai1.bai_hoc[0].id }];
  xoaBai1.bai_hoc = xoaBai1.bai_hoc.slice(1).map((b, i) => ({ ...b, so_thu_tu: i + 1 }));
  const kq1 = await sua(k.id, xoaBai1);
  assert.equal(kq1.status, 400);
  assert.equal(kq1.body.cac_o.bai_hoc, BAI_1_SAI);

  const doiSo = await duLieuGiuNguyen(k.id);
  const [v1, q2, t3, v4] = doiSo.bai_hoc;
  doiSo.bai_hoc = [
    { ...q2, so_thu_tu: 1, doi_so_thu_tu: true },
    { ...v1, so_thu_tu: 2 },
    t3,
    v4,
  ];
  const kq2 = await sua(k.id, doiSo);
  assert.equal(kq2.status, 400);
  assert.equal(kq2.body.cac_o.bai_hoc, BAI_1_SAI);
  assert.equal(await demLichSu(k.id), soDong);
  assert.equal((await baiTheoSo(k.id))[1].id, k.bai[1].id);
});

test('P08-14 Sửa bài trắc nghiệm', async () => {
  const k = await dangKhoa(ncc01);
  const b4 = k.bai[4];
  await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong, diem_cao_nhat) VALUES (?, ?, 1, 8)', [
    hv01.id_hoc_vien,
    b4.id,
  ]);
  // hv02 đã mở bài từ lâu (có dòng tiến độ, chưa xong): chấm do người cung cấp sửa bài thì giữ nguyên lần mở gần nhất
  await pool.query(
    "INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, lan_mo_gan_nhat, da_hoc_xong) VALUES (?, ?, '2026-01-02 08:00:00', 0)",
    [hv02.id_hoc_vien, b4.id],
  );
  // hv02: lượt đã hết giờ (bắt đầu 20 phút trước, bài 10 phút), đúng 2/5 câu; hv03: lượt còn giờ
  await pool.query(
    `INSERT INTO luot_lam_bai (id_hoc_vien, id_bai_hoc, thoi_diem_bat_dau, cau_tra_loi)
     VALUES (?, ?, NOW() - INTERVAL 20 MINUTE, ?), (?, ?, NOW(), ?)`,
    [hv02.id_hoc_vien, b4.id, JSON.stringify({ 1: 'B', 2: 'B', 3: 'A' }), hv03.id_hoc_vien, b4.id, '{"1":"B"}'],
  );

  // Gửi y nguyên đề cũ: không coi là sửa (kế hoạch Phần 8 câu N3)
  assert.equal((await sua(k.id, await duLieuGiuNguyen(k.id))).status, 200);
  assert.equal((await pool.query('SELECT * FROM luot_lam_bai WHERE id_bai_hoc = ?', [b4.id]))[0].length, 2);

  const duLieu = await duLieuGiuNguyen(k.id);
  Object.assign(duLieu.bai_hoc[3], { thoi_gian_lam_bai: 15, cau_hoi: nCau(6, 'C', 'Câu mới') });
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));

  const [cau] = await pool.query('SELECT noi_dung, dap_an_dung FROM cau_hoi_bai_tap WHERE id_bai_hoc = ? ORDER BY so_thu_tu', [
    b4.id,
  ]);
  assert.equal(cau.length, 6);
  assert.ok(cau.every((c) => c.noi_dung.startsWith('Câu mới') && c.dap_an_dung === 'C'));
  assert.equal((await baiTheoSo(k.id))[4].thoi_gian_lam_bai, 15);
  const tienDo = async (hv) =>
    (await pool.query('SELECT da_hoc_xong, diem_cao_nhat FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ?', [
      hv.id_hoc_vien,
      b4.id,
    ]))[0][0];
  assert.deepEqual(await tienDo(hv01), { da_hoc_xong: 1, diem_cao_nhat: 8 });
  assert.deepEqual(await tienDo(hv02), { da_hoc_xong: 1, diem_cao_nhat: 4 });
  const [[lanMo]] = await pool.query(
    "SELECT DATE_FORMAT(lan_mo_gan_nhat, '%Y-%m-%d %H:%i:%s') AS luc FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ?",
    [hv02.id_hoc_vien, b4.id],
  );
  assert.equal(lanMo.luc, '2026-01-02 08:00:00');
  assert.equal(await tienDo(hv03), undefined);
  assert.equal((await pool.query('SELECT * FROM luot_lam_bai WHERE id_bai_hoc = ?', [b4.id]))[0].length, 0);
  const dong = await lichSu(k.id, HD.SUA_BAI);
  assert.equal(dong.length, 1);
  assert.equal(dong[0].noi_dung_thay_doi, 'Sửa bài - Bài 04 Bài số 4');
  assert.equal(dong[0].gia_tri_cu, '5 câu, 10 phút');
  assert.equal(dong[0].gia_tri_moi, '6 câu, 15 phút');
});

test('P08-15 Đăng khi khóa vừa bị admin ẩn hoặc gỡ', async () => {
  const k = await dangKhoa(ncc01);
  const duLieu = await duLieuGiuNguyen(k.id); // mở trang lúc "Đang bán"
  duLieu.thong_tin.mo_ta = 'Mô tả mới.';
  const soDong = await demLichSu(k.id);

  await anAdmin(k.id);
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 409);
  assert.equal(kq.body.loi, VUA_BI_AN_GO);
  assert.equal((await docKhoa(k.id)).mo_ta, 'Mô tả ban đầu.');
  assert.equal(await demLichSu(k.id), soDong);

  await pool.query(
    "UPDATE khoa_hoc SET trang_thai = 'Bị gỡ vĩnh viễn', bi_an_boi = NULL, ly_do_an = 'Lừa đảo' WHERE id = ?",
    [k.id],
  );
  const go = await sua(k.id, duLieu);
  assert.equal(go.status, 409);
  assert.equal(go.body.loi, VUA_BI_AN_GO);
  assert.equal(await demLichSu(k.id), soDong);
});

test('P08-16 Đăng thay đổi khi khóa đang admin ẩn', async () => {
  const k = await dangKhoa(ncc01);
  await anAdmin(k.id);
  const duLieu = await duLieuGiuNguyen(k.id); // mở trang khi đang admin ẩn
  assert.deepEqual(duLieu.trang_thai_luc_mo, { trang_thai: TRANG_THAI_KHOA_HOC.BI_AN, bi_an_boi: BI_AN_BOI.ADMIN_AN });
  duLieu.thong_tin.mo_ta = 'Đã sửa nội dung vi phạm.';
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  const khoa = await docKhoa(k.id);
  assert.equal(khoa.trang_thai, TRANG_THAI_KHOA_HOC.DANG_BAN);
  assert.equal(khoa.bi_an_boi, null);
  assert.equal(khoa.ly_do_an, null);
  assert.equal((await lichSu(k.id, HD.SUA_THONG_TIN_KHOA)).length, 1);
  assert.equal((await lichSu(k.id, HD.NGUOI_CUNG_CAP_DANG_LAI)).length, 1);
});

test('P08-17 Tự ẩn và đăng lại', async () => {
  const k = await dangKhoa(ncc01);
  const demThongBao = async () => (await pool.query('SELECT COUNT(*) AS so FROM thong_bao'))[0][0].so;
  const thongBaoTruoc = await demThongBao();

  assert.equal((await goi('post', `/${k.id}/an`)).status, 200);
  let khoa = await docKhoa(k.id);
  assert.equal(khoa.trang_thai, TRANG_THAI_KHOA_HOC.BI_AN);
  assert.equal(khoa.bi_an_boi, BI_AN_BOI.TU_AN);
  assert.equal(khoa.ly_do_an, null);
  assert.equal((await lichSu(k.id, HD.NGUOI_CUNG_CAP_AN)).length, 1);
  assert.equal(await demThongBao(), thongBaoTruoc);

  assert.equal((await goi('post', `/${k.id}/an`)).status, 409);
  assert.equal((await goi('post', `/${k.id}/dang-lai`).send({})).status, 400);
  assert.equal((await docKhoa(k.id)).trang_thai, TRANG_THAI_KHOA_HOC.BI_AN);

  assert.equal((await goi('post', `/${k.id}/dang-lai`).send({ cam_ket: true })).status, 200);
  khoa = await docKhoa(k.id);
  assert.equal(khoa.trang_thai, TRANG_THAI_KHOA_HOC.DANG_BAN);
  assert.equal(khoa.bi_an_boi, null);
  assert.equal((await lichSu(k.id, HD.NGUOI_CUNG_CAP_DANG_LAI)).length, 1);
  const soLanAn =
    (await lichSu(k.id, HD.QUAN_TRI_VIEN_AN_KHOA)).length + (await lichSu(k.id, HD.HE_THONG_AN_DO_KHOA_TAI_KHOAN)).length;
  assert.equal(soLanAn, 0);
});

test('P08-18 Đăng lại chỉ cho khóa tự ẩn', async () => {
  const k = await dangKhoa(ncc01);
  await anAdmin(k.id);
  assert.equal((await goi('post', `/${k.id}/dang-lai`).send({ cam_ket: true })).status, 409);
  const khoa = await docKhoa(k.id);
  assert.equal(khoa.trang_thai, TRANG_THAI_KHOA_HOC.BI_AN);
  assert.equal(khoa.bi_an_boi, BI_AN_BOI.ADMIN_AN);
});

test('P08-19 Xóa khóa bị chặn', async () => {
  const k3 = await dangKhoa(ncc01);
  await taoDonHang(hv02.id_hoc_vien, [{ id: k3.id, gia: 349000 }], {
    trangThai: TRANG_THAI_DON_HANG.HET_HAN,
    gioTruoc: 2,
  });
  const k4 = await dangKhoa(ncc01);
  await pool.query("INSERT INTO bao_cao_khoa_hoc (id_hoc_vien, id_bai_hoc, ly_do) VALUES (?, ?, 'Vi phạm bản quyền')", [
    hv01.id_hoc_vien,
    k4.bai[2].id,
  ]);
  const cacTruongHop = [
    [K1.id, 'CO_NGUOI_MUA', 'Khóa đã có người mua chỉ được ẩn.'],
    [k3.id, 'CO_DON_CHO', 'Khóa đang có đơn chờ thanh toán, vui lòng thử lại sau.'],
    [k4.id, 'CO_BAO_CAO', 'Khóa đang có báo cáo vi phạm chưa được xử lý, chưa xóa được.'],
  ];
  for (const [id, ma, cau] of cacTruongHop) {
    const kq = await goi('delete', `/${id}`);
    assert.equal(kq.status, 409);
    assert.equal(kq.body.ma, ma);
    assert.equal(kq.body.loi, cau);
    assert.equal((await docKhoa(id)).da_xoa, 0);
  }
  const ct = (await layChiTiet(k4.id)).body;
  assert.equal(ct.co_bao_cao_chua_xu_ly, true);
  assert.equal((await layChiTiet(k3.id)).body.co_don_chua_thanh_toan_24h, true);
});

test('P08-20 Mọi lượt mua đã hoàn tiền thì xóa được', async () => {
  const k5 = await dangKhoa(ncc01);
  await taoDonHang(hv02.id_hoc_vien, [{ id: k5.id, gia: 349000 }], {
    daHoanTien: 1,
    idQuanTriVien: admin.id_quan_tri_vien,
  });
  await taoDonHang(hv03.id_hoc_vien, [{ id: k5.id, gia: 349000 }], {
    trangThai: TRANG_THAI_DON_HANG.THAT_BAI,
    gioTruoc: 25,
  });
  assert.equal((await goi('post', `/${k5.id}/an`)).status, 200);
  assert.equal((await layChiTiet(k5.id)).body.co_nguoi_mua, false);
  assert.equal((await goi('delete', `/${k5.id}`)).status, 200);
  assert.equal((await docKhoa(k5.id)).da_xoa, 1);
});

test('P08-21 Xóa khóa thành công', async () => {
  const k = await dangKhoa(ncc01, { cacLoai: [VIDEO, TAI_LIEU, VIDEO], anhBia: true });
  // Đổi ảnh bìa một lần để có file cũ trong kho lưu trữ
  const doiAnh = await duLieuGiuNguyen(k.id);
  doiAnh.thong_tin.ma_file_tam_anh_bia = await taiFileTam(ncc01, fileJpg(), 'Ảnh bìa');
  assert.equal((await sua(k.id, doiAnh)).status, 200);
  const [dongAnh] = await lichSu(k.id, HD.DOI_ANH_BIA);
  const anhHienTai = (await docKhoa(k.id)).anh_bia;
  await pool.query('INSERT INTO gio_hang (id_hoc_vien, id_khoa_hoc) VALUES (?, ?), (?, ?)', [
    hv01.id_hoc_vien,
    k.id,
    hv02.id_hoc_vien,
    k.id,
  ]);

  assert.equal((await goi('delete', `/${k.id}`)).status, 200);
  assert.equal((await docKhoa(k.id)).da_xoa, 1);
  const [cacBai] = await pool.query('SELECT da_xoa, duong_dan_file FROM bai_hoc WHERE id_khoa_hoc = ?', [k.id]);
  assert.ok(cacBai.every((b) => b.da_xoa === 1));
  const [[gio]] = await pool.query('SELECT COUNT(*) AS so FROM gio_hang WHERE id_khoa_hoc = ?', [k.id]);
  assert.equal(gio.so, 0);
  assert.equal((await lichSu(k.id, HD.NGUOI_CUNG_CAP_XOA_KHOA_HOC)).length, 1);
  for (const b of cacBai) assert.equal(await tonTai(b.duong_dan_file), false);
  assert.equal(await tonTai(anhHienTai), false);
  assert.ok(await tonTai(dongAnh.duong_dan_file_cu));
  assert.equal((await layChiTiet(k.id)).status, 404);
  // Trang chi tiết công khai (Phần 11): khóa đã xóa thì chủ khóa cũng nhận 404
  assert.equal((await request(app).get(`/api/khoa-hoc/${k.id}`).set('Cookie', ncc01.cookie)).status, 404);
  assert.ok(!(await goi('get', '')).body.khoa_hoc.some((kh) => kh.id === k.id));
});

test('P08-22 Khóa bị gỡ vĩnh viễn không thao tác được', async () => {
  const k = await dangKhoa(ncc01);
  await pool.query(
    "UPDATE khoa_hoc SET trang_thai = 'Bị gỡ vĩnh viễn', bi_an_boi = NULL, ly_do_an = 'Nội dung lừa đảo' WHERE id = ?",
    [k.id],
  );
  const duLieu = await duLieuGiuNguyen(k.id); // mở trang khi đã bị gỡ
  duLieu.thong_tin.mo_ta = 'Sửa thử.';
  const truoc = await docKhoa(k.id);
  const soDong = await demLichSu(k.id);
  assert.equal((await sua(k.id, duLieu)).status, 409);
  assert.equal((await goi('post', `/${k.id}/an`)).status, 409);
  assert.equal((await goi('post', `/${k.id}/dang-lai`).send({ cam_ket: true })).status, 409);
  assert.equal((await goi('delete', `/${k.id}`)).status, 409);
  assert.deepEqual(await docKhoa(k.id), truoc);
  assert.equal(await demLichSu(k.id), soDong);
});

test('P08-26 Dùng file của bài đang chờ xóa cho bài khác', async () => {
  // Thay file: bài 3 (tài liệu) dùng lại file của bài 2 (tài liệu) đang chờ xóa
  const k = await dangKhoa(ncc01, { cacLoai: [VIDEO, TAI_LIEU, TAI_LIEU, VIDEO] });
  const [b2, b3] = [k.bai[2], k.bai[3]];
  const khongChoXoa = await taiFile(ncc01, k.buf[2], TAI_LIEU, { dangThay: b3.id });
  assert.equal(khongChoXoa.status, 409);
  assert.equal(khongChoXoa.body.ma, 'TRUNG_FILE');
  const ma = await taiFileTam(ncc01, k.buf[2], TAI_LIEU, { dangThay: b3.id, choXoa: [b2.id] });
  const duLieu = await duLieuGiuNguyen(k.id);
  duLieu.bai_xoa = [{ id: b2.id }];
  duLieu.bai_hoc = duLieu.bai_hoc.filter((b) => b.id !== b2.id).map((b, i) => ({ ...b, so_thu_tu: i + 1 }));
  duLieu.bai_hoc[1].ma_file_tam = ma;
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  const bai = await baiTheoSo(k.id);
  assert.equal(bai[2].id, b3.id);
  assert.equal(bai[2].ma_bam_file, bam(k.buf[2]));

  // Bài mới: lúc đăng máy chủ kiểm lại; bài kia không nằm trong bai_xoa thì vẫn báo trùng
  const k2 = await dangKhoa(ncc01);
  const b2k2 = k2.bai[2];
  const maMoi = await taiFileTam(ncc01, k2.buf[2], TAI_LIEU, { choXoa: [b2k2.id] });
  const khongXoa = await duLieuGiuNguyen(k2.id);
  khongXoa.bai_hoc.push({ ten_bai_hoc: 'Tài liệu mới', so_thu_tu: 5, loai: TAI_LIEU, ma_file_tam: maMoi });
  const trung = await sua(k2.id, khongXoa);
  assert.equal(trung.status, 409);
  assert.equal(trung.body.ma, 'TRUNG_FILE');
  assert.equal(trung.body.vi_tri_bai, 5);

  const coXoa = await duLieuGiuNguyen(k2.id);
  coXoa.bai_xoa = [{ id: b2k2.id }];
  coXoa.bai_hoc = coXoa.bai_hoc.filter((b) => b.id !== b2k2.id).map((b, i) => ({ ...b, so_thu_tu: i + 1 }));
  coXoa.bai_hoc.push({ ten_bai_hoc: 'Tài liệu mới', so_thu_tu: 4, loai: TAI_LIEU, ma_file_tam: maMoi });
  const ok = await sua(k2.id, coXoa);
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  assert.equal((await baiTheoSo(k2.id))[4].ma_bam_file, bam(k2.buf[2]));
});

test('P08-28 Hạn mức 5GB không tính hai lần file của bài chờ xóa', async () => {
  // Người cung cấp riêng, dùng đúng 5GB: khóa mẫu cộng các bài video chèn thẳng (không tạo file 5GB thật)
  const ncc03 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p8ncc03', hoTen: 'Lê Văn Ba' });
  await pool.query("UPDATE nguoi_dung SET so_dien_thoai = '0902000003' WHERE id = ?", [ncc03.id]);
  const k = await dangKhoa(ncc03);
  const idKhoaDem = await taoKhoaHoc(ncc03.id_nguoi_cung_cap, idDanhMuc);
  const daCo = Object.values(k.bai).reduce((tong, b) => tong + (b.dung_luong ?? 0), 0);
  const conLai = 5368709120 - daCo;
  const cacCo = [...Array(Math.floor(conLai / 314572800)).fill(314572800), conLai % 314572800];
  for (const [i, co] of cacCo.entries()) {
    await pool.query(
      `INSERT INTO bai_hoc (id_khoa_hoc, ten_bai_hoc, so_thu_tu, loai, duong_dan_file, ten_file, dung_luong, thoi_luong, ma_bam_file)
       VALUES (?, 'Bài đệm', ?, 'Video', ?, 'dem.mp4', ?, 60, ?)`,
      [idKhoaDem, i + 1, `video/dem-${ncc03.id}-${i}.mp4`, co, bam(randomBytes(16))],
    );
  }
  const fileKhac = Buffer.concat([filePdf(), Buffer.alloc(k.buf[2].length - filePdf().length)]);
  const hetDungLuong = await taiFile(ncc03, fileKhac, TAI_LIEU);
  assert.equal(hetDungLuong.status, 400);
  assert.equal(hetDungLuong.body.loi, 'Bạn đã dùng hết 5GB dung lượng.');
  // Dùng lại đúng file của bài 2 đang chờ xóa: không tính dung lượng hai lần
  assert.equal((await taiFile(ncc03, k.buf[2], TAI_LIEU, { choXoa: [k.bai[2].id] })).status, 201);
});

test('P08-27 Bài mới chưa đăng bị xóa thì video của nó dùng lại được', async () => {
  const k = await dangKhoa(ncc01);
  const video = fileVideo();
  // Thêm bài mới, tải video, lưu, rồi xóa bài đó: trang xóa file tạm của bài
  const ma1 = await taiFileTam(ncc01, video, VIDEO);
  const xoa = await request(app)
    .delete(`/api/nguoi-cung-cap/file-tam/${ma1}`)
    .set('Cookie', ncc01.cookie)
    .set('Origin', ORIGIN_HOP_LE);
  assert.equal(xoa.status, 200);
  // Dùng lại video đó cho bài khác: không báo trùng
  const ma2 = await taiFileTam(ncc01, video, VIDEO);
  // File tạm của bài đã bỏ khỏi trang mà chưa kịp xóa cũng không chặn, vì trang không gửi mã đó trong danh sách
  const ma3 = await taiFileTam(ncc01, video, VIDEO, { dangDung: [] });
  assert.notEqual(ma2, ma3);
  const duLieu = await duLieuGiuNguyen(k.id);
  duLieu.bai_hoc.push({ ten_bai_hoc: 'Bài thay thế', so_thu_tu: 5, loai: VIDEO, ma_file_tam: ma3 });
  const kq = await sua(k.id, duLieu);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  assert.equal((await baiTheoSo(k.id))[5].ma_bam_file, bam(video));
});

test('P08-29 Chấm lượt trắc nghiệm: học viên tự nộp thì lần mở gần nhất là lúc nộp', async () => {
  const k = await dangKhoa(ncc01);
  const b4 = k.bai[4];
  await pool.query(
    "INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, lan_mo_gan_nhat, da_hoc_xong) VALUES (?, ?, '2026-01-02 08:00:00', 0)",
    [hv03.id_hoc_vien, b4.id],
  );
  const [cacCau] = await pool.query('SELECT so_thu_tu, dap_an_dung FROM cau_hoi_bai_tap WHERE id_bai_hoc = ?', [b4.id]);
  const kq = await chamLuot({ id_hoc_vien: hv03.id_hoc_vien, cau_tra_loi: { 1: 'B', 2: 'B', 3: 'B', 4: 'B' } }, b4.id, cacCau, pool);
  assert.deepEqual(kq, { diem: 8, so_cau_dung: 4, tong_so_cau: 5 });
  const [[dong]] = await pool.query(
    `SELECT da_hoc_xong, diem_cao_nhat, TIMESTAMPDIFF(SECOND, lan_mo_gan_nhat, NOW()) AS cach_giay
       FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ?`,
    [hv03.id_hoc_vien, b4.id],
  );
  assert.equal(dong.da_hoc_xong, 1);
  assert.equal(dong.diem_cao_nhat, 8);
  assert.ok(dong.cach_giay < 60);
});

test('P08-30 Hồ sơ thiếu số điện thoại thì không đăng thay đổi được, vẫn ẩn được', async () => {
  const ncc04 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p8ncc04', hoTen: 'Phạm Thị Bốn' });
  await pool.query("UPDATE nguoi_dung SET so_dien_thoai = '0902000004' WHERE id = ?", [ncc04.id]);
  const k = await dangKhoa(ncc04);
  await pool.query('UPDATE nguoi_dung SET so_dien_thoai = NULL WHERE id = ?', [ncc04.id]);
  const duLieu = await duLieuGiuNguyen(k.id, ncc04);
  duLieu.thong_tin.mo_ta = 'Sửa thử.';
  const soDong = await demLichSu(k.id);
  const kq = await sua(k.id, duLieu, ncc04);
  assert.equal(kq.status, 400);
  assert.equal(kq.body.ma, 'THIEU_HO_SO');
  assert.equal(kq.body.loi, 'Hãy cập nhật họ tên và số điện thoại trong hồ sơ trước khi tạo khóa học.');
  assert.equal((await docKhoa(k.id)).mo_ta, 'Mô tả ban đầu.');
  assert.equal(await demLichSu(k.id), soDong);
  assert.equal((await goi('post', `/${k.id}/an`, ncc04)).status, 200);
});
