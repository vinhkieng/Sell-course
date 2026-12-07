// Kiểm thử Phần 25 theo docs/kiem_thu/phan_25_quan_tri_banner.md (các trường hợp tự động của máy chủ).
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import config from '../config.js';
import { chepBannerMacDinh } from '../lib/khoiDong.js';
import { DUOI_FILE_TAM } from '../lib/ghiFileJson.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { taoNguoiDung, taoAdmin } from './troGiup.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';

const CAU_409 = 'Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang.';
const ANH_SAI = 'Ảnh phải là jpg hoặc png, tối đa 2MB';
const THU_MUC_NOI_DUNG = path.dirname(config.duongDanBanner);
const THU_MUC_ANH = path.join(config.thuMucLuuTru, 'anh_banner');
const FILE_LICH_SU = config.duongDanLichSuBanner;
const HAI_MB = 2 * 1024 * 1024;
const MAU_TEN_ANH = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg)$/;

// Ảnh mẫu: chỉ cần đúng mấy byte đầu (máy chủ kiểm loại theo byte đầu, không đọc kích thước ảnh)
const taoFile = (dau, coBan = 64) => {
  const buf = Buffer.alloc(coBan, 7);
  Buffer.from(dau).copy(buf);
  return buf;
};
const PNG = taoFile([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPG = taoFile([0xff, 0xd8, 0xff, 0xe0]);
const PDF = taoFile(Buffer.from('%PDF-1.4'));
const GIF = taoFile(Buffer.from('GIF89a'));

let adminAn, adminHai, hocVien, nguoiCungCap, macDinh;

const goi = (phuongThuc, duong, cookie, origin = ORIGIN_HOP_LE) => {
  const yc = request(app)[phuongThuc](`/api${duong}`);
  if (cookie) yc.set('Cookie', cookie);
  if (origin) yc.set('Origin', origin);
  return yc;
};
const docJson = async (p) => JSON.parse(await fs.readFile(p, 'utf8'));
const cacAnh = () => fs.readdir(THU_MUC_ANH);
const dsQuanTri = async () => (await goi('get', '/quan-tri/banner', adminAn.cookie)).body.cac_banner;
const lichSuFile = async () => {
  try {
    return (await docJson(FILE_LICH_SU)).cac_dong;
  } catch {
    return [];
  }
};

// Gửi multipart thêm banner. anh: { buf, ten } hoặc null (không gửi file); moTa: undefined thì không gửi ô mô tả
function themBanner(cookie, anh, moTa) {
  const yc = goi('post', '/quan-tri/banner', cookie);
  if (moTa !== undefined) yc.field('chu_thay_the', moTa);
  if (anh) yc.attach('anh', anh.buf, anh.ten);
  return yc;
}
const themPng = (moTa = 'Banner thử', cookie = adminAn.cookie) => themBanner(cookie, { buf: PNG, ten: 'a.png' }, moTa);
const xoaBanner = (tenAnh, cookie = adminAn.cookie) => goi('delete', `/quan-tri/banner/${tenAnh}`, cookie);

// Trạng thái để so "không đổi gì": nội dung banner.json, các file ảnh, số dòng lịch sử
async function chupTrangThai() {
  return {
    banner: await fs.readFile(config.duongDanBanner, 'utf8'),
    anh: (await cacAnh()).sort(),
    lichSu: (await lichSuFile()).length,
  };
}

before(async () => {
  // Ca kiểm thử xóa thư mục anh_banner: chỉ chạy khi npm test đã trỏ THU_MUC_LUU_TRU vào thư mục tạm, không đụng file thật
  assert.ok(path.resolve(config.thuMucLuuTru).startsWith(path.resolve(os.tmpdir())), 'THU_MUC_LUU_TRU phải nằm trong thư mục tạm');
  macDinh = (await docJson(path.join(config.thuMucMacDinh, 'banner.json'))).cac_banner;
  adminAn = await taoAdmin({ hoTen: 'Lê Việt An', tenDangNhap: 'qtbn01' });
  adminHai = await taoAdmin({ tenDangNhap: 'qtbn02' });
  hocVien = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  nguoiCungCap = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
});

// Mỗi ca bắt đầu từ 3 banner mặc định, lịch sử trống, thư mục anh_banner chỉ có 3 ảnh mặc định
async function veMacDinh() {
  for (const ten of await fs.readdir(THU_MUC_NOI_DUNG)) {
    if (ten.startsWith('lich_su_banner')) await fs.rm(path.join(THU_MUC_NOI_DUNG, ten), { force: true });
  }
  await fs.rm(config.duongDanBanner, { force: true });
  await fs.rm(THU_MUC_ANH, { recursive: true, force: true });
  await chepBannerMacDinh();
}

beforeEach(veMacDinh);

after(async () => {
  await veMacDinh();
  await pool.end();
});

test('P25-01 Đọc danh sách banner ở khu quản trị', async () => {
  const res = await goi('get', '/quan-tri/banner', adminAn.cookie);
  assert.equal(res.status, 200);
  assert.equal(res.body.so_toi_thieu, 1);
  assert.equal(res.body.so_toi_da, 5);
  assert.equal(res.body.cac_banner.length, 3);
  const file = (await docJson(config.duongDanBanner)).cac_banner;
  for (const [i, b] of res.body.cac_banner.entries()) {
    assert.match(b.ten_anh, MAU_TEN_ANH);
    assert.equal(b.anh, `/api/anh/anh_banner/${b.ten_anh}`);
    assert.equal(`anh_banner/${b.ten_anh}`, file[i].anh);
    assert.equal(b.chu_thay_the, macDinh[i].chu_thay_the);
  }

  // Mục sai không hiện, giống hệt danh sách trang chủ
  await fs.writeFile(
    config.duongDanBanner,
    JSON.stringify({ cac_banner: [...file, { ...file[0], anh: 'anh_banner/abc.png', thu_tu: 9 }] }),
  );
  const quanTri = await goi('get', '/quan-tri/banner', adminAn.cookie);
  const trangChu = await goi('get', '/trang-chu/banner');
  assert.equal(quanTri.body.cac_banner.length, 3);
  assert.deepEqual(
    quanTri.body.cac_banner.map((b) => [b.anh, b.chu_thay_the]),
    trangChu.body.cac_banner.map((b) => [b.anh, b.chu_thay_the]),
  );
});

test('P25-02 Thêm banner', async () => {
  const res = await themPng('Khuyến mãi tháng 12');
  assert.equal(res.status, 200);
  assert.equal(res.body.cac_banner.length, 4);
  const moi = res.body.cac_banner[3];
  assert.match(moi.ten_anh, /\.png$/);
  assert.match(moi.ten_anh, MAU_TEN_ANH);
  assert.equal(moi.chu_thay_the, 'Khuyến mãi tháng 12');

  const file = (await docJson(config.duongDanBanner)).cac_banner;
  assert.deepEqual(file[3], {
    anh: `anh_banner/${moi.ten_anh}`,
    duong_dan: '/khoa-hoc',
    thu_tu: 4,
    chu_thay_the: 'Khuyến mãi tháng 12',
  });
  assert.ok((await cacAnh()).includes(moi.ten_anh));

  const trangChu = await goi('get', '/trang-chu/banner');
  assert.equal(trangChu.body.cac_banner.length, 4);
  assert.deepEqual(trangChu.body.cac_banner[3], { anh: moi.anh, duong_dan: '/khoa-hoc', chu_thay_the: 'Khuyến mãi tháng 12' });
  const anh = await request(app).get(moi.anh);
  assert.equal(anh.status, 200);
  assert.equal(anh.body.length, PNG.length);

  // Lần JPG: đuôi .jpg, banner thứ 5
  const jpg = await themBanner(adminAn.cookie, { buf: JPG, ten: 'b.jpeg' }, 'Ảnh JPG');
  assert.equal(jpg.status, 200);
  assert.equal(jpg.body.cac_banner.length, 5);
  assert.match(jpg.body.cac_banner[4].ten_anh, /\.jpg$/);
  assert.equal((await docJson(config.duongDanBanner)).cac_banner[4].thu_tu, 5);
});

test('P25-03 Kiểm tra ảnh gửi lên', async () => {
  const truoc = await chupTrangThai();

  const khongFile = await themBanner(adminAn.cookie, null, 'Mô tả');
  assert.equal(khongFile.status, 400);
  assert.equal(khongFile.body.cac_o.anh, 'Vui lòng chọn ảnh');

  for (const anh of [
    { buf: PDF, ten: 'gia.png' },
    { buf: GIF, ten: 'dong.gif' },
  ]) {
    const res = await themBanner(adminAn.cookie, anh, 'Mô tả');
    assert.equal(res.status, 400, anh.ten);
    assert.equal(res.body.cac_o.anh, ANH_SAI);
  }

  const quaCo = await themBanner(adminAn.cookie, { buf: taoFile(PNG.subarray(0, 8), HAI_MB + 1), ten: 'to.png' }, 'Mô tả');
  assert.equal(quaCo.status, 413);
  assert.equal(quaCo.body.loi, ANH_SAI);
  assert.equal(quaCo.body.cac_o.anh, ANH_SAI);

  assert.deepEqual(await chupTrangThai(), truoc);

  // Biên: đúng 2MB được nhận
  const dung = await themBanner(adminAn.cookie, { buf: taoFile(PNG.subarray(0, 8), HAI_MB), ten: 'vua.png' }, 'Mô tả');
  assert.equal(dung.status, 200);
  assert.equal(dung.body.cac_banner.length, 4);
});

test('P25-04 Kiểm tra mô tả ảnh', async () => {
  const truoc = await chupTrangThai();
  for (const [moTa, cau] of [
    ['   ', 'Vui lòng nhập mô tả ảnh'],
    [undefined, 'Vui lòng nhập mô tả ảnh'],
    ['a'.repeat(301), 'Nội dung quá dài.'],
  ]) {
    // Gọi themBanner trực tiếp: themPng có mô tả mặc định nên không gửi được "không có ô mô tả"
    const res = await themBanner(adminAn.cookie, { buf: PNG, ten: 'a.png' }, moTa);
    assert.equal(res.status, 400, String(moTa).slice(0, 10));
    assert.equal(res.body.cac_o.chu_thay_the, cau);
  }
  assert.deepEqual(await chupTrangThai(), truoc);

  // Không chọn ảnh và mô tả trống: báo cả hai ô
  const haiO = await themBanner(adminAn.cookie, null, '');
  assert.deepEqual(haiO.body.cac_o, { anh: 'Vui lòng chọn ảnh', chu_thay_the: 'Vui lòng nhập mô tả ảnh' });

  const bien = await themPng('ệ'.repeat(300));
  assert.equal(bien.status, 200);
  await veMacDinh();

  const catDau = await themPng('  Banner mùa hè  ');
  assert.equal(catDau.status, 200);
  assert.equal(catDau.body.cac_banner[3].chu_thay_the, 'Banner mùa hè');
  assert.equal((await docJson(config.duongDanBanner)).cac_banner[3].chu_thay_the, 'Banner mùa hè');
});

test('P25-05 Tối đa 5 banner', async () => {
  assert.equal((await themPng('Bốn')).status, 200);
  assert.equal((await themPng('Năm')).status, 200);
  const truoc = await chupTrangThai();

  const res = await themPng('Sáu');
  assert.equal(res.status, 400);
  assert.equal(res.body.ma, 'QUA_SO_BANNER');
  assert.equal(res.body.loi, 'Chỉ được có tối đa 5 banner.');
  assert.deepEqual(await chupTrangThai(), truoc);
  assert.equal((await docJson(config.duongDanBanner)).cac_banner.length, 5);
  assert.equal(truoc.lichSu, 2);
});

test('P25-06 Xóa banner', async () => {
  const [b1, b2, b3] = await dsQuanTri();
  const fileTruoc = (await docJson(config.duongDanBanner)).cac_banner;

  const res = await xoaBanner(b2.ten_anh);
  assert.equal(res.status, 200);
  assert.deepEqual(
    res.body.cac_banner.map((b) => b.ten_anh),
    [b1.ten_anh, b3.ten_anh],
  );
  assert.deepEqual((await docJson(config.duongDanBanner)).cac_banner, [fileTruoc[0], fileTruoc[2]]);

  const trangChu = await goi('get', '/trang-chu/banner');
  assert.deepEqual(
    trangChu.body.cac_banner.map((b) => b.anh),
    [b1.anh, b3.anh],
  );
  assert.equal((await request(app).get(b2.anh)).status, 404);
  assert.ok(!(await cacAnh()).includes(b2.ten_anh));
  const kho = await fs.readdir(path.join(config.thuMucLuuTru, 'kho_luu_tru'), { recursive: true }).catch(() => []);
  assert.ok(!kho.some((ten) => ten.includes(b2.ten_anh)));
  for (const b of macDinh) await fs.access(path.join(config.thuMucMacDinh, 'anh_banner', b.anh));
});

test('P25-07 Xóa banner không có hoặc đã bị xóa', async () => {
  const truoc = await chupTrangThai();
  for (const ten of ['abc.png', '..%2Fnoi_dung%2Fbanner.json', '..%2F..%2Fpackage.json']) {
    assert.equal((await xoaBanner(ten)).status, 404, ten);
  }
  const khongCo = await xoaBanner('11111111-2222-4333-8444-555555555555.png');
  assert.equal(khongCo.status, 409);
  assert.equal(khongCo.body.loi, CAU_409);
  assert.deepEqual(await chupTrangThai(), truoc);

  const [b1, b2, b3] = await dsQuanTri();
  assert.equal((await xoaBanner(b2.ten_anh, adminAn.cookie)).status, 200);
  const lanSau = await xoaBanner(b2.ten_anh, adminHai.cookie);
  assert.equal(lanSau.status, 409);
  assert.equal(lanSau.body.loi, CAU_409);
  assert.deepEqual(
    (await dsQuanTri()).map((b) => b.ten_anh),
    [b1.ten_anh, b3.ten_anh],
  );
  assert.equal((await lichSuFile()).length, 1);
});

test('P25-08 Phải còn ít nhất 1 banner', async () => {
  const [b1, b2, b3] = await dsQuanTri();
  assert.equal((await xoaBanner(b3.ten_anh)).status, 200);
  assert.equal((await xoaBanner(b2.ten_anh)).status, 200);
  const truoc = await chupTrangThai();

  const res = await xoaBanner(b1.ten_anh);
  assert.equal(res.status, 400);
  assert.equal(res.body.ma, 'CON_MOT_BANNER');
  assert.equal(res.body.loi, 'Phải còn ít nhất 1 banner.');
  assert.deepEqual(await chupTrangThai(), truoc);
  assert.ok(truoc.anh.includes(b1.ten_anh));
  assert.equal((await goi('get', '/trang-chu/banner')).body.cac_banner.length, 1);
});

test('P25-09 Ghi lịch sử khi thêm, xóa', async () => {
  const lucDau = Date.now();
  assert.equal((await themPng('Khuyến mãi tháng 12', adminAn.cookie)).status, 200);
  const [b1] = await dsQuanTri();
  assert.equal((await xoaBanner(b1.ten_anh, adminHai.cookie)).status, 200);

  // Các lần bị từ chối không thêm dòng
  await themBanner(adminAn.cookie, null, 'Mô tả');
  await themBanner(adminAn.cookie, { buf: PDF, ten: 'gia.png' }, 'Mô tả');
  await themPng('   ');
  await xoaBanner('abc.png');
  await xoaBanner(b1.ten_anh);

  const cacDong = await lichSuFile();
  assert.deepEqual(
    cacDong.map((d) => [d.id_nguoi_dung, d.hanh_dong]),
    [
      [adminAn.id, 'Thêm Banner 4: Khuyến mãi tháng 12'],
      [adminHai.id, `Xóa Banner 1: ${macDinh[0].chu_thay_the}`],
    ],
  );
  for (const d of cacDong) {
    assert.deepEqual(Object.keys(d).sort(), ['hanh_dong', 'id_nguoi_dung', 'thoi_diem']);
    assert.match(d.thoi_diem, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+07:00$/);
    const lech = new Date(d.thoi_diem).getTime() - lucDau;
    assert.ok(lech > -2000 && lech < 60000, 'thời điểm là giờ lúc gọi');
  }

  const res = await goi('get', '/quan-tri/banner/lich-su', adminAn.cookie);
  assert.equal(res.status, 200);
  assert.equal(res.body.tong, 2);
  assert.deepEqual(
    res.body.lich_su.map((d) => [d.nguoi_thuc_hien, d.hanh_dong]),
    [
      ['qtbn02', `Xóa Banner 1: ${macDinh[0].chu_thay_the}`],
      ['Lê Việt An (qtbn01)', 'Thêm Banner 4: Khuyến mãi tháng 12'],
    ],
  );
});

test('P25-10 Phân trang lịch sử', async () => {
  const cacDong = Array.from({ length: 25 }, (_, i) => ({
    thoi_diem: `2026-12-07T10:${String(i).padStart(2, '0')}:00+07:00`,
    id_nguoi_dung: adminAn.id,
    hanh_dong: `Dòng ${i + 1}`,
  }));
  await fs.writeFile(FILE_LICH_SU, JSON.stringify({ cac_dong: cacDong }));
  const lich = (trang) => goi('get', `/quan-tri/banner/lich-su?trang=${trang}`, adminAn.cookie);

  const t1 = await lich(1);
  assert.equal(t1.status, 200);
  assert.equal(t1.body.tong, 25);
  assert.equal(t1.body.lich_su.length, 20);
  assert.equal(t1.body.lich_su[0].hanh_dong, 'Dòng 25');
  assert.equal(t1.body.lich_su[0].thoi_diem, '2026-12-07T10:24:00+07:00');

  const t2 = await lich(2);
  assert.equal(t2.body.lich_su.length, 5);
  assert.equal(t2.body.lich_su[4].hanh_dong, 'Dòng 1');

  const t3 = await lich(3);
  assert.equal(t3.status, 200);
  assert.deepEqual(t3.body.lich_su, []);
  assert.equal(t3.body.tong, 25);

  assert.equal((await lich(0)).status, 400);
  assert.equal((await lich('abc')).status, 400);
});

test('P25-11 Ghi lần lượt và ghi an toàn', async () => {
  const cacRes = await Promise.all(Array.from({ length: 4 }, (_, i) => themPng(`Đồng thời ${i + 1}`)));
  const cacMa = cacRes.map((r) => r.status).sort();
  assert.deepEqual(cacMa, [200, 200, 400, 400]);
  for (const r of cacRes.filter((x) => x.status === 400)) assert.equal(r.body.ma, 'QUA_SO_BANNER');

  const file = (await docJson(config.duongDanBanner)).cac_banner;
  assert.equal(file.length, 5);
  assert.equal(new Set(file.map((b) => b.thu_tu)).size, 5);
  assert.equal((await lichSuFile()).length, 2);
  assert.equal((await cacAnh()).length, 5);
  assert.ok((await fs.readdir(THU_MUC_NOI_DUNG)).every((ten) => !ten.endsWith(DUOI_FILE_TAM)));
});

test('P25-12 File hỏng', async (t) => {
  const ghiLoi = t.mock.method(console, 'error', () => {});
  const [b1] = await dsQuanTri();
  const anhTruoc = (await cacAnh()).sort();

  // banner.json hỏng: đọc, thêm, xóa đều 500, không ghi gì, không lưu ảnh mới
  await fs.writeFile(config.duongDanBanner, 'khong phai json');
  assert.equal((await goi('get', '/quan-tri/banner', adminAn.cookie)).status, 500);
  assert.equal((await themPng('Mô tả')).status, 500);
  assert.equal((await xoaBanner(b1.ten_anh)).status, 500);
  assert.equal(await fs.readFile(config.duongDanBanner, 'utf8'), 'khong phai json');
  assert.deepEqual((await cacAnh()).sort(), anhTruoc);
  assert.equal((await lichSuFile()).length, 0);
  assert.ok(ghiLoi.mock.calls.length > 0);

  // Lịch sử hỏng: đổi tên file hỏng, bắt đầu file mới, thêm banner vẫn được
  await veMacDinh();
  ghiLoi.mock.resetCalls();
  await fs.writeFile(FILE_LICH_SU, 'khong phai json');
  const res = await goi('get', '/quan-tri/banner/lich-su', adminAn.cookie);
  assert.equal(res.status, 200);
  assert.equal(res.body.tong, 0);
  const fileHong = (await fs.readdir(THU_MUC_NOI_DUNG)).filter((ten) =>
    /^lich_su_banner\.hong-\d{8}-\d{6}\.json$/.test(ten),
  );
  assert.equal(fileHong.length, 1);
  assert.equal(await fs.readFile(path.join(THU_MUC_NOI_DUNG, fileHong[0]), 'utf8'), 'khong phai json');
  assert.ok(ghiLoi.mock.calls.some((c) => String(c.arguments[0]).includes('File lịch sử hỏng')));

  assert.equal((await themPng('Sau khi hỏng')).status, 200);
  const sau = await goi('get', '/quan-tri/banner/lich-su', adminAn.cookie);
  assert.equal(sau.body.tong, 1);
  assert.equal(sau.body.lich_su[0].hanh_dong, 'Thêm Banner 4: Sau khi hỏng');
});

test('P25-13 Phân quyền và Origin', async () => {
  const [b1] = await dsQuanTri();
  const truoc = await chupTrangThai();
  const cacYeuCau = [
    (cookie, origin) => goi('get', '/quan-tri/banner', cookie, origin),
    (cookie, origin) => goi('get', '/quan-tri/banner/lich-su', cookie, origin),
    (cookie, origin) =>
      goi('post', '/quan-tri/banner', cookie, origin).field('chu_thay_the', 'Mô tả').attach('anh', PNG, 'a.png'),
    (cookie, origin) => goi('delete', `/quan-tri/banner/${b1.ten_anh}`, cookie, origin),
  ];
  for (const [i, yeuCau] of cacYeuCau.entries()) {
    assert.equal((await yeuCau(hocVien.cookie)).status, 403, `học viên ${i}`);
    assert.equal((await yeuCau(nguoiCungCap.cookie)).status, 403, `người cung cấp ${i}`);
    assert.equal((await yeuCau(undefined)).status, 401, `khách ${i}`);
  }
  assert.equal((await cacYeuCau[2](adminAn.cookie, null)).status, 403);
  assert.equal((await cacYeuCau[3](adminAn.cookie, null)).status, 403);
  assert.deepEqual(await chupTrangThai(), truoc);
});

test('P25-14 Không đụng database', async () => {
  const dem = async () => {
    const [[a]] = await pool.query('SELECT COUNT(*) AS so FROM lich_su_khoa_hoc');
    const [[b]] = await pool.query('SELECT COUNT(*) AS so FROM thong_bao');
    return [a.so, b.so];
  };
  const truoc = await dem();
  const [b1] = await dsQuanTri();
  assert.equal((await themPng('Không đụng database')).status, 200);
  assert.equal((await xoaBanner(b1.ten_anh)).status, 200);
  assert.deepEqual(await dem(), truoc);
});
