// Kiểm thử Phần 12 theo docs/kiem_thu/phan_12_gio_hang.md (các trường hợp tự động).
// Database ava_test dùng chung cho mọi file kiểm thử nên tên tài khoản ở đây có tiền tố "p12".
// Đơn hàng (Phần 13), admin ẩn, gỡ khóa (Phần 19), khóa tài khoản (Phần 21) chưa làm: chèn hoặc đổi thẳng trong ava_test.
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI } from '../constants/trangThai.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import {
  taoNguoiDung,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoBaiHoc,
  taoDonHang,
  khoaTaiKhoan,
} from './troGiup.js';

let hv01, ncc01, ncc02, admin;
let K1, K2, K3, K4, K5, K6, K9, K10, K11;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// K1, K2, K3 đang bán; K4 bị ẩn; K5 bị gỡ; K6 đã xóa; K9 hv01 đã mua.
// Thêm: K10 bị ẩn mà hv01 đã mua (kế hoạch câu U3); K11 đang bán của ncc02 bị khóa tài khoản (câu K2).
// ==========================================
before(async () => {
  admin = await cookieAdmin();
  hv01 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p12hv01' });
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p12ncc01', hoTen: 'Trần Thị Bích' });
  ncc02 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p12ncc02' });
  const dm = await taoDanhMuc('P12 Lập trình');
  const tao = (tuyChon) => taoKhoaHoc(ncc01.id_nguoi_cung_cap, dm, tuyChon);
  const AN = { trangThai: TRANG_THAI_KHOA_HOC.BI_AN, biAnBoi: BI_AN_BOI.ADMIN_AN, lyDoAn: 'Vi phạm kiểm thử' };

  K1 = await tao({ ten: 'P12 K1', giaBan: 299000 });
  K2 = await tao({ ten: 'P12 K2', giaBan: 249000 });
  K3 = await tao({ ten: 'P12 K3' });
  K4 = await tao({ ten: 'P12 K4', ...AN });
  K5 = await tao({ ten: 'P12 K5', trangThai: TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN, lyDoAn: 'Vi phạm kiểm thử' });
  K6 = await tao({ ten: 'P12 K6', daXoa: 1 });
  K9 = await tao({ ten: 'P12 K9' });
  K10 = await tao({ ten: 'P12 K10', ...AN });
  K11 = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: 'P12 K11' });
  await taoBaiHoc(K1, 3);
  await taoBaiHoc(K1, 1, { daXoa: 1 }); // bài đã xóa không được đếm
  await taoDonHang(hv01.id_hoc_vien, [
    { id: K9, gia: 100000 },
    { id: K10, gia: 100000 },
  ]);
  await khoaTaiKhoan(ncc02.id, admin.id_quan_tri_vien);
});

// Mỗi trường hợp bắt đầu với giỏ trống
beforeEach(async () => {
  await pool.query('DELETE FROM gio_hang WHERE id_hoc_vien = ?', [hv01.id_hoc_vien]);
});

after(() => pool.end());

const gui = (phuongThuc, duongDan, nguoiDung, duLieu) => {
  let yc = request(app)[phuongThuc](`/api${duongDan}`);
  if (phuongThuc !== 'get') yc = yc.set('Origin', ORIGIN_HOP_LE);
  if (nguoiDung) yc = yc.set('Cookie', nguoiDung.cookie);
  return duLieu === undefined ? yc : yc.send(duLieu);
};

const chenGio = (...ids) =>
  pool.query('INSERT INTO gio_hang (id_hoc_vien, id_khoa_hoc) VALUES ?', [ids.map((id) => [hv01.id_hoc_vien, id])]);

async function idTrongBang() {
  const [rows] = await pool.query('SELECT id_khoa_hoc FROM gio_hang WHERE id_hoc_vien = ? ORDER BY id_khoa_hoc', [
    hv01.id_hoc_vien,
  ]);
  return rows.map((r) => r.id_khoa_hoc);
}

// Bảng tra id khóa sang tình trạng trong kết quả trả về
const tinhTrangTheoId = (khoaHoc) => Object.fromEntries(khoaHoc.map((k) => [k.id, k.tinh_trang]));

// ==========================================
// CÁC TRƯỜNG HỢP
// ==========================================
test('P12-01 Thêm vào giỏ', async () => {
  const lan1 = await gui('post', '/gio-hang', hv01, { id_khoa_hoc: K1 });
  assert.equal(lan1.status, 201);
  assert.deepEqual(lan1.body, { so_khoa_trong_gio: 1 });
  assert.deepEqual(await idTrongBang(), [K1]);

  const lan2 = await gui('post', '/gio-hang', hv01, { id_khoa_hoc: K1 });
  assert.equal(lan2.status, 409);
  assert.equal(lan2.body.loi, 'Khóa học đã có trong giỏ hàng');
  assert.deepEqual(await idTrongBang(), [K1]);

  // Số trên biểu tượng giỏ ở đầu trang đọc cùng bảng
  assert.equal((await gui('get', '/tai-khoan/toi', hv01)).body.so_khoa_trong_gio, 1);

  // Dữ liệu sai dạng: 400
  for (const sai of [{}, { id_khoa_hoc: 'abc' }, { id_khoa_hoc: 0 }, { id_khoa_hoc: 1.5 }]) {
    assert.equal((await gui('post', '/gio-hang', hv01, sai)).status, 400);
  }
});

test('P12-02 Không thêm khóa không bán hoặc đã sở hữu', async () => {
  for (const id of [K4, K5, K11]) {
    const ph = await gui('post', '/gio-hang', hv01, { id_khoa_hoc: id });
    assert.equal(ph.status, 409, `khóa ${id}`);
    assert.equal(ph.body.loi, 'Không còn bán');
    assert.equal(ph.body.ma, 'KHONG_CON_BAN');
  }
  // Khóa đã xóa hoặc không có: 404
  for (const id of [K6, 99999999]) {
    assert.equal((await gui('post', '/gio-hang', hv01, { id_khoa_hoc: id })).status, 404);
  }
  // Khóa đang có quyền học (kể cả khóa bị ẩn mà đã mua, kế hoạch câu U3)
  for (const id of [K9, K10]) {
    const ph = await gui('post', '/gio-hang', hv01, { id_khoa_hoc: id });
    assert.equal(ph.status, 409);
    assert.equal(ph.body.loi, 'Bạn đã sở hữu khóa học này');
  }
  assert.deepEqual(await idTrongBang(), []);
});

test('P12-03 Xem giỏ và trạng thái từng khóa', async () => {
  await chenGio(K1, K4, K6, K9, K10, K11, K5);
  await pool.query('UPDATE khoa_hoc SET gia_ban = 350000 WHERE id = ?', [K1]);
  try {
    const ph = await gui('get', '/gio-hang', hv01);
    assert.equal(ph.status, 200);
    const { khoa_hoc: khoaHoc } = ph.body;
    assert.deepEqual(tinhTrangTheoId(khoaHoc), {
      [K1]: 'mua_duoc',
      [K4]: 'khong_con_ban',
      [K5]: 'khong_con_ban',
      [K9]: 'da_so_huu',
      [K10]: 'da_so_huu',
      [K11]: 'khong_con_ban',
    });
    assert.equal(ph.body.so_khoa_trong_gio, 6);

    // Khóa thêm sau đứng trước (kế hoạch câu U5)
    assert.deepEqual(
      khoaHoc.map((k) => k.id),
      [K5, K11, K10, K9, K4, K1],
    );
    // Giá bán hiện tại, số bài chưa xóa, họ tên người cung cấp
    const k1 = khoaHoc.find((k) => k.id === K1);
    assert.equal(k1.gia_ban, 350000);
    assert.equal(k1.so_bai, 3);
    assert.equal(k1.ho_ten_nguoi_cung_cap, 'Trần Thị Bích');
    assert.equal(k1.ten_khoa_hoc, 'P12 K1');

    // Dòng của K6 đã bị xóa khỏi bảng
    assert.ok(!(await idTrongBang()).includes(K6));
  } finally {
    await pool.query('UPDATE khoa_hoc SET gia_ban = 299000 WHERE id = ?', [K1]);
  }
});

test('P12-04 Xóa một khóa và xóa tất cả', async () => {
  await chenGio(K1, K2, K3);
  const lan1 = await gui('delete', `/gio-hang/${K1}`, hv01);
  assert.equal(lan1.status, 200);
  assert.deepEqual(lan1.body, { so_khoa_trong_gio: 2 });
  assert.deepEqual(await idTrongBang(), [K2, K3]);

  // Khóa không còn trong giỏ vẫn trả 200 (kế hoạch câu K1); id sai dạng 400
  assert.equal((await gui('delete', `/gio-hang/${K1}`, hv01)).status, 200);
  assert.equal((await gui('delete', '/gio-hang/abc', hv01)).status, 400);

  const lan2 = await gui('delete', '/gio-hang', hv01);
  assert.equal(lan2.status, 200);
  assert.deepEqual(lan2.body, { so_khoa_trong_gio: 0 });
  assert.deepEqual(await idTrongBang(), []);
});

test('P12-05 Gộp giỏ tạm', async () => {
  await chenGio(K1);
  const ph = await gui('post', '/gio-hang/gop', hv01, { ids_khoa_hoc: [K1, K2, K4, K9, K6, 99999, K2] });
  assert.equal(ph.status, 200);
  assert.deepEqual(ph.body, { so_khoa_trong_gio: 4 });
  assert.deepEqual(await idTrongBang(), [K1, K2, K4, K9].sort((a, b) => a - b));

  // Khóa vừa gộp đứng trên khóa đã có, khóa thêm sau vào giỏ tạm đứng trước (kế hoạch câu U5)
  const gio = (await gui('get', '/gio-hang', hv01)).body.khoa_hoc;
  assert.deepEqual(
    gio.map((k) => k.id),
    [K9, K4, K2, K1],
  );

  // Danh sách rỗng không đổi gì; quá 200 id hoặc sai dạng thì 400
  assert.deepEqual((await gui('post', '/gio-hang/gop', hv01, { ids_khoa_hoc: [] })).body, { so_khoa_trong_gio: 4 });
  const quaNhieu = Array.from({ length: 201 }, (_, i) => i + 1);
  assert.equal((await gui('post', '/gio-hang/gop', hv01, { ids_khoa_hoc: quaNhieu })).status, 400);
  assert.equal((await gui('post', '/gio-hang/gop', hv01, { ids_khoa_hoc: ['a'] })).status, 400);
  assert.equal((await gui('post', '/gio-hang/gop', hv01, {})).status, 400);
});

test('P12-06 Xem giỏ tạm của khách', async () => {
  const ph = await gui('post', '/gio-hang/xem-tam', null, { ids_khoa_hoc: [K1, K4, K6, K9] });
  assert.equal(ph.status, 200);
  assert.deepEqual(tinhTrangTheoId(ph.body.khoa_hoc), {
    [K1]: 'mua_duoc',
    [K4]: 'khong_con_ban',
    [K9]: 'mua_duoc', // khách không có "đã sở hữu"
  });
  assert.equal(ph.body.khoa_hoc.find((k) => k.id === K1).gia_ban, 299000);

  assert.deepEqual((await gui('post', '/gio-hang/xem-tam', null, { ids_khoa_hoc: [] })).body, { khoa_hoc: [] });
  const quaNhieu = Array.from({ length: 201 }, (_, i) => i + 1);
  assert.equal((await gui('post', '/gio-hang/xem-tam', null, { ids_khoa_hoc: quaNhieu })).status, 400);
  // Thiếu tiêu đề Origin: bị chặn như mọi đường ghi
  assert.equal((await request(app).post('/api/gio-hang/xem-tam').send({ ids_khoa_hoc: [K1] })).status, 403);
});

test('P12-07 Người cung cấp, admin và khách gọi API giỏ', async () => {
  const cacDuong = [
    ['get', '/gio-hang', undefined],
    ['post', '/gio-hang', { id_khoa_hoc: K1 }],
    ['post', '/gio-hang/gop', { ids_khoa_hoc: [K1] }],
    ['delete', `/gio-hang/${K1}`, undefined],
    ['delete', '/gio-hang', undefined],
  ];
  for (const [phuongThuc, duongDan, duLieu] of cacDuong) {
    const ten = `${phuongThuc} ${duongDan}`;
    assert.equal((await gui(phuongThuc, duongDan, ncc01, duLieu)).status, 403, `người cung cấp ${ten}`);
    assert.equal((await gui(phuongThuc, duongDan, admin, duLieu)).status, 403, `admin ${ten}`);
    assert.equal((await gui(phuongThuc, duongDan, null, duLieu)).status, 401, `khách ${ten}`);
  }
  const [[{ so }]] = await pool.query('SELECT COUNT(*) AS so FROM gio_hang WHERE id_khoa_hoc = ?', [K1]);
  assert.equal(so, 0);
});
