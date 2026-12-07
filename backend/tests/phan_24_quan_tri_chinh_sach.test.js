// Kiểm thử Phần 24 theo docs/kiem_thu/phan_24_quan_tri_chinh_sach.md (các trường hợp tự động của máy chủ).
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import config from '../config.js';
import { chepChinhSachMacDinh } from '../lib/khoiDong.js';
import { gioVietNamHienTai } from '../lib/lichSuNoiDung.js';
import { DUOI_FILE_TAM } from '../lib/ghiFileJson.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { taoNguoiDung, taoAdmin } from './troGiup.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';

const CAU_409 = 'Chính sách vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang.';
const THU_MUC = path.dirname(config.duongDanChinhSach);
const FILE_LICH_SU = config.duongDanLichSuChinhSach;

let adminAn, adminHai, hocVien, nguoiCungCap, macDinh;

const goi = (phuongThuc, duong, cookie, origin = ORIGIN_HOP_LE) => {
  const yc = request(app)[phuongThuc](`/api${duong}`);
  if (cookie) yc.set('Cookie', cookie);
  if (origin) yc.set('Origin', origin);
  return yc;
};
const docFile = async (p = config.duongDanChinhSach) => JSON.parse(await fs.readFile(p, 'utf8'));
const homNay = () => gioVietNamHienTai().slice(0, 10);

// File chính sách có n điều, phien_ban 1
async function ghiFileNDieu(n) {
  const cacDieu = Array.from({ length: n }, (_, i) => ({ ten: `Điều thử ${i + 1}`, noi_dung: `Nội dung ${i + 1}` }));
  await fs.writeFile(config.duongDanChinhSach, JSON.stringify({ phien_ban: 1, cap_nhat_luc: null, cac_dieu: cacDieu }));
}

async function cacFileTrongThuMuc() {
  return fs.readdir(THU_MUC);
}

before(async () => {
  macDinh = await docFile(config.duongDanChinhSachMacDinh);
  adminAn = await taoAdmin({ hoTen: 'Lê Việt An', tenDangNhap: 'qtcsan' });
  adminHai = await taoAdmin({ tenDangNhap: 'qtcshai' });
  hocVien = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  nguoiCungCap = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
});

// Mỗi ca bắt đầu từ file mặc định (12 điều, phien_ban 1, cap_nhat_luc null), lịch sử trống
beforeEach(async () => {
  for (const ten of await cacFileTrongThuMuc()) {
    if (ten.startsWith('lich_su_chinh_sach')) await fs.rm(path.join(THU_MUC, ten), { force: true });
  }
  await fs.rm(config.duongDanChinhSach, { force: true });
  await chepChinhSachMacDinh();
});

after(async () => {
  await fs.rm(FILE_LICH_SU, { force: true });
  await fs.rm(config.duongDanChinhSach, { force: true });
  await chepChinhSachMacDinh();
  await pool.end();
});

test('P24-01 Đọc chính sách ở khu quản trị', async () => {
  const res = await goi('get', '/quan-tri/chinh-sach', adminAn.cookie);
  assert.equal(res.status, 200);
  assert.equal(res.body.cac_dieu.length, 12);
  assert.deepEqual(res.body.cac_dieu[0], { so: 1, ten: macDinh.cac_dieu[0].ten, noi_dung: macDinh.cac_dieu[0].noi_dung });
  assert.equal(res.body.cac_dieu[11].so, 12);
  assert.equal(res.body.phien_ban, 1);
  assert.equal(res.body.cap_nhat_luc, null);
});

test('P24-02 Sửa một điều', async () => {
  const res = await goi('put', '/quan-tri/chinh-sach/dieu/2', adminAn.cookie).send({
    ten: 'Tài khoản người dùng',
    noi_dung: '1. Khoản mới',
    phien_ban: 1,
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.phien_ban, 2);
  assert.equal(res.body.cac_dieu.length, 12);
  assert.deepEqual(res.body.cac_dieu[1], { so: 2, ten: 'Tài khoản người dùng', noi_dung: '1. Khoản mới' });
  assert.equal(res.body.cap_nhat_luc.slice(0, 10), homNay());

  const file = await docFile();
  assert.equal(file.phien_ban, 2);
  assert.equal(file.cac_dieu[1].ten, 'Tài khoản người dùng');

  const congKhai = await goi('get', '/chinh-sach');
  assert.equal(congKhai.body.cac_dieu[1].noi_dung, '1. Khoản mới');
  assert.equal(congKhai.body.cap_nhat_luc, res.body.cap_nhat_luc);
});

test('P24-03 Thêm điều', async () => {
  const res = await goi('post', '/quan-tri/chinh-sach/dieu', adminAn.cookie).send({
    ten: 'Điều mới',
    noi_dung: 'Nội dung điều mới',
    phien_ban: 1,
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.cac_dieu.length, 13);
  assert.deepEqual(res.body.cac_dieu[12], { so: 13, ten: 'Điều mới', noi_dung: 'Nội dung điều mới' });

  // File 50 điều: không thêm được, không ghi gì
  await ghiFileNDieu(50);
  const truoc = await fs.readFile(config.duongDanChinhSach, 'utf8');
  const day = await goi('post', '/quan-tri/chinh-sach/dieu', adminAn.cookie).send({
    ten: 'Điều 51',
    noi_dung: 'x',
    phien_ban: 1,
  });
  assert.equal(day.status, 400);
  assert.equal(day.body.ma, 'QUA_SO_DIEU');
  assert.equal(await fs.readFile(config.duongDanChinhSach, 'utf8'), truoc);
});

test('P24-04 Xóa điều', async () => {
  const res = await goi('delete', '/quan-tri/chinh-sach/dieu/3', adminAn.cookie).send({ phien_ban: 1 });
  assert.equal(res.status, 200);
  assert.equal(res.body.cac_dieu.length, 11);
  assert.deepEqual(res.body.cac_dieu[2], { so: 3, ten: macDinh.cac_dieu[3].ten, noi_dung: macDinh.cac_dieu[3].noi_dung });

  const khongCo = await goi('delete', '/quan-tri/chinh-sach/dieu/99', adminAn.cookie).send({ phien_ban: 2 });
  assert.equal(khongCo.status, 404);

  await ghiFileNDieu(1);
  const conMot = await goi('delete', '/quan-tri/chinh-sach/dieu/1', adminAn.cookie).send({ phien_ban: 1 });
  assert.equal(conMot.status, 400);
  assert.equal(conMot.body.ma, 'CON_MOT_DIEU');
  assert.equal((await docFile()).cac_dieu.length, 1);
});

test('P24-05 Đổi thứ tự', async () => {
  const res = await goi('post', '/quan-tri/chinh-sach/dieu/1/doi-thu-tu', adminAn.cookie).send({
    huong: 'xuong',
    phien_ban: 1,
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.phien_ban, 2);
  assert.equal(res.body.cac_dieu[0].ten, macDinh.cac_dieu[1].ten);
  assert.equal(res.body.cac_dieu[1].ten, macDinh.cac_dieu[0].ten);

  const dauLen = await goi('post', '/quan-tri/chinh-sach/dieu/1/doi-thu-tu', adminAn.cookie).send({
    huong: 'len',
    phien_ban: 2,
  });
  assert.equal(dauLen.status, 400);
  const cuoiXuong = await goi('post', '/quan-tri/chinh-sach/dieu/12/doi-thu-tu', adminAn.cookie).send({
    huong: 'xuong',
    phien_ban: 2,
  });
  assert.equal(cuoiXuong.status, 400);
  assert.equal((await docFile()).phien_ban, 2);
});

test('P24-06 Kiểm tra ô tên và nội dung', async () => {
  const sua = (body) => goi('put', '/quan-tri/chinh-sach/dieu/1', adminAn.cookie).send({ phien_ban: 1, ...body });

  let res = await sua({ ten: '   ', noi_dung: 'abc' });
  assert.equal(res.status, 400);
  assert.equal(res.body.cac_o.ten, 'Vui lòng nhập tên điều');

  res = await sua({ ten: 'a'.repeat(201), noi_dung: 'abc' });
  assert.equal(res.status, 400);
  assert.ok(res.body.cac_o.ten);

  res = await sua({ ten: 'Tên', noi_dung: '\n\n  \n' });
  assert.equal(res.status, 400);
  assert.equal(res.body.cac_o.noi_dung, 'Vui lòng nhập nội dung');

  res = await sua({ ten: 'Tên', noi_dung: 'a'.repeat(20001) });
  assert.equal(res.status, 400);
  assert.equal(res.body.cac_o.noi_dung, 'Nội dung quá dài.');
  assert.equal((await docFile()).phien_ban, 1);

  // Biên đúng: tên 200 ký tự, nội dung 20.000 ký tự (chữ có dấu vẫn đếm theo ký tự)
  res = await sua({ ten: 'ệ'.repeat(200), noi_dung: 'ệ'.repeat(20000) });
  assert.equal(res.status, 200);

  res = await goi('put', '/quan-tri/chinh-sach/dieu/1', adminAn.cookie).send({
    ten: '  Bảo mật  ',
    noi_dung: '\n  Nội dung  \n\n',
    phien_ban: 2,
  });
  assert.equal(res.status, 200);
  assert.equal((await docFile()).cac_dieu[0].ten, 'Bảo mật');
  assert.equal((await docFile()).cac_dieu[0].noi_dung, 'Nội dung');
});

test('P24-07 Hai admin cùng sửa', async () => {
  const thuNhat = await goi('put', '/quan-tri/chinh-sach/dieu/2', adminAn.cookie).send({
    ten: 'Của thẻ một',
    noi_dung: 'Nội dung thẻ một',
    phien_ban: 1,
  });
  assert.equal(thuNhat.status, 200);
  assert.equal(thuNhat.body.phien_ban, 2);

  const thuHai = await goi('put', '/quan-tri/chinh-sach/dieu/5', adminHai.cookie).send({
    ten: 'Của thẻ hai',
    noi_dung: 'Nội dung thẻ hai',
    phien_ban: 1,
  });
  assert.equal(thuHai.status, 409);
  assert.equal(thuHai.body.loi, CAU_409);

  const file = await docFile();
  assert.equal(file.phien_ban, 2);
  assert.equal(file.cac_dieu[1].ten, 'Của thẻ một');
  assert.equal(file.cac_dieu[4].ten, macDinh.cac_dieu[4].ten);
});

test('P24-08 Ghi lần lượt và ghi an toàn', async () => {
  const cacRes = await Promise.all(
    Array.from({ length: 5 }, () =>
      goi('post', '/quan-tri/chinh-sach/dieu/1/doi-thu-tu', adminAn.cookie).send({ huong: 'xuong', phien_ban: 1 }),
    ),
  );
  const cacMa = cacRes.map((r) => r.status).sort();
  assert.deepEqual(cacMa, [200, 409, 409, 409, 409]);

  const file = await docFile();
  assert.equal(file.phien_ban, 2);
  assert.equal(file.cac_dieu[0].ten, macDinh.cac_dieu[1].ten);
  assert.ok((await cacFileTrongThuMuc()).every((ten) => !ten.endsWith(DUOI_FILE_TAM)));
  assert.equal((await docFile(FILE_LICH_SU)).cac_dong.length, 1);
});

test('P24-09 File hỏng thì dùng file mặc định', async (t) => {
  const ghiLoi = t.mock.method(console, 'error', () => {});
  await fs.writeFile(config.duongDanChinhSach, 'khong phai json');

  const congKhai = await goi('get', '/chinh-sach');
  assert.equal(congKhai.status, 200);
  assert.equal(congKhai.body.cac_dieu.length, 12);
  const quanTri = await goi('get', '/quan-tri/chinh-sach', adminAn.cookie);
  assert.equal(quanTri.status, 200);
  assert.equal(quanTri.body.cac_dieu.length, 12);
  assert.ok(ghiLoi.mock.calls.some((c) => String(c.arguments[0]).includes('chinh_sach.json hỏng')));
});

test('P24-10 Phân quyền và Origin', async () => {
  const truoc = await fs.readFile(config.duongDanChinhSach, 'utf8');
  const cacDuong = [
    ['get', '/quan-tri/chinh-sach', undefined],
    ['get', '/quan-tri/chinh-sach/lich-su', undefined],
    ['post', '/quan-tri/chinh-sach/dieu', { ten: 'a', noi_dung: 'b', phien_ban: 1 }],
    ['put', '/quan-tri/chinh-sach/dieu/1', { ten: 'a', noi_dung: 'b', phien_ban: 1 }],
    ['delete', '/quan-tri/chinh-sach/dieu/1', { phien_ban: 1 }],
    ['post', '/quan-tri/chinh-sach/dieu/1/doi-thu-tu', { huong: 'xuong', phien_ban: 1 }],
  ];
  for (const [phuongThuc, duong, body] of cacDuong) {
    assert.equal((await goi(phuongThuc, duong, hocVien.cookie).send(body)).status, 403, `học viên ${duong}`);
    assert.equal((await goi(phuongThuc, duong, nguoiCungCap.cookie).send(body)).status, 403, `người cung cấp ${duong}`);
    assert.equal((await goi(phuongThuc, duong).send(body)).status, 401, `khách ${duong}`);
  }
  const thieuOrigin = await goi('put', '/quan-tri/chinh-sach/dieu/1', adminAn.cookie, null).send({
    ten: 'a',
    noi_dung: 'b',
    phien_ban: 1,
  });
  assert.equal(thieuOrigin.status, 403);
  assert.equal(await fs.readFile(config.duongDanChinhSach, 'utf8'), truoc);
});

test('P24-11 Không đụng database', async () => {
  const dem = async () => {
    const [[a]] = await pool.query('SELECT COUNT(*) AS n FROM lich_su_khoa_hoc');
    const [[b]] = await pool.query('SELECT COUNT(*) AS n FROM thong_bao');
    return [a.n, b.n];
  };
  const truoc = await dem();
  const c = adminAn.cookie;
  assert.equal((await goi('put', '/quan-tri/chinh-sach/dieu/1', c).send({ ten: 'a', noi_dung: 'b', phien_ban: 1 })).status, 200);
  assert.equal((await goi('post', '/quan-tri/chinh-sach/dieu', c).send({ ten: 'a', noi_dung: 'b', phien_ban: 2 })).status, 200);
  assert.equal((await goi('delete', '/quan-tri/chinh-sach/dieu/13', c).send({ phien_ban: 3 })).status, 200);
  assert.equal(
    (await goi('post', '/quan-tri/chinh-sach/dieu/1/doi-thu-tu', c).send({ huong: 'xuong', phien_ban: 4 })).status,
    200,
  );
  assert.deepEqual(await dem(), truoc);
});

test('P24-15 Ghi lịch sử mỗi thay đổi', async () => {
  const lucDau = Date.now();
  const ok = async (yc) => assert.equal((await yc).status, 200);
  await ok(goi('put', '/quan-tri/chinh-sach/dieu/2', adminAn.cookie).send({ ten: 'Tài khoản người dùng', noi_dung: 'x', phien_ban: 1 }));
  await ok(goi('post', '/quan-tri/chinh-sach/dieu', adminHai.cookie).send({ ten: 'Điều mới', noi_dung: 'y', phien_ban: 2 }));
  await ok(goi('delete', '/quan-tri/chinh-sach/dieu/3', adminAn.cookie).send({ phien_ban: 3 }));
  await ok(goi('post', '/quan-tri/chinh-sach/dieu/1/doi-thu-tu', adminAn.cookie).send({ huong: 'xuong', phien_ban: 4 }));

  // Các lần bị từ chối không thêm dòng
  assert.equal((await goi('put', '/quan-tri/chinh-sach/dieu/1', adminAn.cookie).send({ ten: '', noi_dung: 'x', phien_ban: 5 })).status, 400);
  assert.equal((await goi('put', '/quan-tri/chinh-sach/dieu/99', adminAn.cookie).send({ ten: 'a', noi_dung: 'x', phien_ban: 5 })).status, 404);
  assert.equal((await goi('put', '/quan-tri/chinh-sach/dieu/1', adminAn.cookie).send({ ten: 'a', noi_dung: 'x', phien_ban: 1 })).status, 409);
  assert.equal(
    (await goi('post', '/quan-tri/chinh-sach/dieu/1/doi-thu-tu', adminAn.cookie).send({ huong: 'len', phien_ban: 5 })).status,
    400,
  );

  const { cac_dong: cacDong } = await docFile(FILE_LICH_SU);
  assert.deepEqual(
    cacDong.map((d) => [d.id_nguoi_dung, d.hanh_dong]),
    [
      [adminAn.id, 'Sửa Điều 2. Tài khoản người dùng'],
      [adminHai.id, 'Thêm Điều 13. Điều mới'],
      [adminAn.id, `Xóa Điều 3. ${macDinh.cac_dieu[2].ten}`],
      [adminAn.id, `Chuyển Điều 1. ${macDinh.cac_dieu[0].ten} xuống Điều 2`],
    ],
  );
  for (const d of cacDong) {
    assert.match(d.thoi_diem, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+07:00$/);
    const lech = new Date(d.thoi_diem).getTime() - lucDau;
    assert.ok(lech > -2000 && lech < 60000, 'thời điểm là giờ lúc gọi');
  }
});

test('P24-16 Đọc lịch sử và phân trang', async () => {
  const cacDong = Array.from({ length: 25 }, (_, i) => ({
    thoi_diem: `2026-12-07T10:${String(i).padStart(2, '0')}:00+07:00`,
    id_nguoi_dung: i % 2 === 0 ? adminAn.id : adminHai.id,
    hanh_dong: `Dòng ${i + 1}`,
  }));
  await fs.writeFile(FILE_LICH_SU, JSON.stringify({ cac_dong: cacDong }));
  const lich = (trang) => goi('get', `/quan-tri/chinh-sach/lich-su?trang=${trang}`, adminAn.cookie);

  const t1 = await lich(1);
  assert.equal(t1.status, 200);
  assert.equal(t1.body.tong, 25);
  assert.equal(t1.body.lich_su.length, 20);
  assert.deepEqual(t1.body.lich_su[0], {
    thoi_diem: '2026-12-07T10:24:00+07:00',
    nguoi_thuc_hien: 'Lê Việt An (qtcsan)',
    hanh_dong: 'Dòng 25',
  });
  assert.equal(t1.body.lich_su[1].nguoi_thuc_hien, 'qtcshai');

  const t2 = await lich(2);
  assert.equal(t2.body.lich_su.length, 5);
  assert.equal(t2.body.lich_su[4].hanh_dong, 'Dòng 1');

  const t3 = await lich(3);
  assert.equal(t3.status, 200);
  assert.deepEqual(t3.body.lich_su, []);
  assert.equal(t3.body.tong, 25);

  assert.equal((await lich(0)).status, 400);
  assert.equal((await lich('abc')).status, 400);
  assert.equal((await goi('get', '/quan-tri/chinh-sach/lich-su', hocVien.cookie)).status, 403);
  assert.equal((await goi('get', '/quan-tri/chinh-sach/lich-su', nguoiCungCap.cookie)).status, 403);
  assert.equal((await goi('get', '/quan-tri/chinh-sach/lich-su')).status, 401);
});

test('P24-17 File lịch sử hỏng', async (t) => {
  const ghiLoi = t.mock.method(console, 'error', () => {});
  await fs.writeFile(FILE_LICH_SU, 'khong phai json');

  const res = await goi('get', '/quan-tri/chinh-sach/lich-su', adminAn.cookie);
  assert.equal(res.status, 200);
  assert.equal(res.body.tong, 0);
  const fileHong = (await cacFileTrongThuMuc()).filter((ten) => /^lich_su_chinh_sach\.hong-\d{8}-\d{6}\.json$/.test(ten));
  assert.equal(fileHong.length, 1);
  assert.equal(await fs.readFile(path.join(THU_MUC, fileHong[0]), 'utf8'), 'khong phai json');
  assert.ok(ghiLoi.mock.calls.some((c) => String(c.arguments[0]).includes('File lịch sử hỏng')));

  const sua = await goi('put', '/quan-tri/chinh-sach/dieu/2', adminAn.cookie).send({ ten: 'a', noi_dung: 'b', phien_ban: 1 });
  assert.equal(sua.status, 200);
  const sau = await goi('get', '/quan-tri/chinh-sach/lich-su', adminAn.cookie);
  assert.equal(sau.body.tong, 1);
  assert.equal(sau.body.lich_su[0].hanh_dong, 'Sửa Điều 2. a');
  assert.equal((await docFile()).phien_ban, 2);
});
