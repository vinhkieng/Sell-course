// Kiểm thử Phần 16 theo docs/kiem_thu/phan_16_danh_gia_bao_cao.md (các trường hợp tự động).
// Database ava_test dùng chung cho mọi file kiểm thử nên tên khóa ở đây có tiền tố "P16".
// Hoàn tiền (Phần 22), khóa tài khoản (Phần 21), admin ẩn đánh giá và xử lý phiếu (Phần 20), gỡ khóa (Phần 19) chưa
// làm: đổi thẳng trong ava_test. Trường hợp nào đổi trạng thái K1 thì trả lại 'Đang bán' ở cuối.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI, LOAI_BAI_HOC } from '../constants/trangThai.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import {
  taoNguoiDung,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoDonHang,
  taoDanhGia,
  khoaTaiKhoan,
  taoBaiTheoLoai,
} from './troGiup.js';

const CHON_SO_SAO = 'Hãy chọn số sao trước khi gửi';
const CHON_LY_DO = 'Hãy chọn lý do báo cáo';
const CHON_MUC = 'Hãy chọn ít nhất một mục để báo cáo';
const GHI_CHU_LY_DO_KHAC = 'Vui lòng ghi chú khi chọn Lý do khác';

let ncc01, admin, hvA, hvB, hvC, hvchua, hvHoan, hvAn, hvKhoa;
let idDanhMuc, K1, K3;
let b1, b2, b3, b4;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// ==========================================
const mua = (hv, idKhoa, tuyChon) => taoDonHang(hv.id_hoc_vien, [{ id: idKhoa, gia: 100000 }], tuyChon);

async function hocXong(hv, idBai) {
  await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, 1)', [
    hv.id_hoc_vien,
    idBai,
  ]);
}

async function datTrangThai(idKhoaHoc, trangThai, biAnBoi = null) {
  await pool.query('UPDATE khoa_hoc SET trang_thai = ?, bi_an_boi = ?, ly_do_an = ? WHERE id = ?', [
    trangThai,
    biAnBoi,
    trangThai === TRANG_THAI_KHOA_HOC.DANG_BAN || biAnBoi === BI_AN_BOI.TU_AN ? null : 'Vi phạm kiểm thử',
    idKhoaHoc,
  ]);
}

const voiCookie = (yc, nguoiDung) => (nguoiDung ? yc.set('Cookie', nguoiDung.cookie) : yc);
const xem = (idKhoa, nguoiDung) => voiCookie(request(app).get(`/api/khoa-hoc/${idKhoa}`), nguoiDung);
const taiThem = (idKhoa, query, nguoiDung) =>
  voiCookie(request(app).get(`/api/khoa-hoc/${idKhoa}/danh-gia${query}`), nguoiDung);
const vietDanhGia = (nguoiDung, idKhoa, body) =>
  voiCookie(request(app).put(`/api/khoa-hoc/${idKhoa}/danh-gia-cua-toi`).set('Origin', ORIGIN_HOP_LE), nguoiDung).send(
    body,
  );
const baoCaoDanhGia = (nguoiDung, idDanhGia, body) =>
  voiCookie(request(app).post(`/api/danh-gia/${idDanhGia}/bao-cao`).set('Origin', ORIGIN_HOP_LE), nguoiDung).send(
    body,
  );
const baoCaoKhoa = (nguoiDung, idKhoa, body) =>
  voiCookie(request(app).post(`/api/khoa-hoc/${idKhoa}/bao-cao`).set('Origin', ORIGIN_HOP_LE), nguoiDung).send(body);

async function dongDanhGia(hv, idKhoa) {
  const [rows] = await pool.query('SELECT * FROM danh_gia WHERE id_hoc_vien = ? AND id_khoa_hoc = ?', [
    hv.id_hoc_vien,
    idKhoa,
  ]);
  return rows;
}

const demBang = async (bang) => (await pool.query(`SELECT COUNT(*) AS so FROM ${bang}`))[0][0].so;

before(async () => {
  admin = await cookieAdmin();
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: 'Người cung cấp P16' });
  idDanhMuc = await taoDanhMuc('Danh mục P16');
  K1 = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P16 Khoa mot' });
  b1 = (await taoBaiTheoLoai(K1, 1, LOAI_BAI_HOC.TAI_LIEU)).id;
  b2 = (await taoBaiTheoLoai(K1, 2, LOAI_BAI_HOC.TRAC_NGHIEM)).id;
  b3 = (await taoBaiTheoLoai(K1, 3, LOAI_BAI_HOC.TRAC_NGHIEM)).id;
  b4 = (await taoBaiTheoLoai(K1, 4, LOAI_BAI_HOC.TRAC_NGHIEM)).id;

  hvA = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên A P16' });
  hvB = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên B P16' });
  hvC = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên C P16' });
  hvchua = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  for (const hv of [hvA, hvB, hvC]) await mua(hv, K1);
  await hocXong(hvA, b1);
  await hocXong(hvC, b2);
});

after(async () => {
  await pool.end();
});

// ==========================================
// VIẾT, SỬA ĐÁNH GIÁ
// ==========================================
test('P16-01 Viết đánh giá lần đầu', async () => {
  const res = await vietDanhGia(hvA, K1, { so_sao: 5, nhan_xet: 'Rất hay' });
  assert.equal(res.status, 200);
  assert.equal(res.body.moi, true);
  assert.equal(res.body.danh_gia.so_sao, 5);

  const rows = await dongDanhGia(hvA, K1);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].bi_an, 0);
  assert.equal(rows[0].nhan_xet, 'Rất hay');
  assert.ok(rows[0].ngay_tao instanceof Date);

  // Trang chi tiết trả đánh giá của tôi và các mục đang chờ cho học viên có quyền học; người khác null
  const cuaHvA = (await xem(K1, hvA)).body;
  assert.equal(cuaHvA.danh_gia.cua_toi.so_sao, 5);
  assert.equal(cuaHvA.danh_gia.cua_toi.nhan_xet, 'Rất hay');
  assert.equal(cuaHvA.danh_gia.cua_toi.bi_an, false);
  assert.deepEqual(cuaHvA.bao_cao_cho, { gioi_thieu: false, bai: [] });
  const cuaHvB = (await xem(K1, hvB)).body;
  assert.equal(cuaHvB.danh_gia.cua_toi, null);
  for (const nguoiXem of [null, hvchua, ncc01, admin]) {
    const d = (await xem(K1, nguoiXem)).body;
    assert.equal(d.danh_gia.cua_toi, null);
    assert.equal(d.bao_cao_cho, null);
  }
});

test('P16-02 Sửa đánh giá', async () => {
  const truoc = (await dongDanhGia(hvA, K1))[0];
  const res = await vietDanhGia(hvA, K1, { so_sao: 4, nhan_xet: '' });
  assert.equal(res.status, 200);
  assert.equal(res.body.moi, false);

  const rows = await dongDanhGia(hvA, K1);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].so_sao, 4);
  assert.equal(rows[0].nhan_xet, null);
  assert.equal(rows[0].ngay_tao.getTime(), truoc.ngay_tao.getTime());

  // Chỉ có dấu cách cũng lưu NULL
  await vietDanhGia(hvA, K1, { so_sao: 4, nhan_xet: '   ' });
  assert.equal((await dongDanhGia(hvA, K1))[0].nhan_xet, null);
});

test('P16-03 Không đủ điều kiện viết đánh giá', async () => {
  const truoc = await demBang('danh_gia');

  const chuaHocXong = await vietDanhGia(hvB, K1, { so_sao: 5 });
  assert.equal(chuaHocXong.status, 409);
  assert.equal(chuaHocXong.body.ma, 'CHUA_HOC_XONG_BAI');
  assert.equal(chuaHocXong.body.loi, 'Hãy học xong ít nhất 1 bài để viết đánh giá.');

  const chuaMua = await vietDanhGia(hvchua, K1, { so_sao: 5 });
  assert.equal(chuaMua.status, 404);
  assert.equal(chuaMua.body.loi, 'Mua khóa học này để viết đánh giá.');

  assert.equal((await vietDanhGia(ncc01, K1, { so_sao: 5 })).status, 403);
  assert.equal((await vietDanhGia(admin, K1, { so_sao: 5 })).status, 403);
  assert.equal((await vietDanhGia(null, K1, { so_sao: 5 })).status, 401);

  assert.equal(await demBang('danh_gia'), truoc);
});

test('P16-04 Số sao và nhận xét sai', async () => {
  const truoc = (await dongDanhGia(hvA, K1))[0];

  const thieu = await vietDanhGia(hvA, K1, { nhan_xet: 'Không chọn sao' });
  assert.equal(thieu.status, 400);
  assert.equal(thieu.body.cac_o.so_sao, CHON_SO_SAO);

  for (const soSao of [0, 6, 2.5, '5']) {
    const res = await vietDanhGia(hvA, K1, { so_sao: soSao });
    assert.equal(res.status, 400, `so_sao ${soSao}`);
    assert.ok(res.body.cac_o.so_sao);
  }
  const dai = await vietDanhGia(hvA, K1, { so_sao: 5, nhan_xet: 'a'.repeat(1001) });
  assert.equal(dai.status, 400);
  assert.ok(dai.body.cac_o.nhan_xet);
  assert.equal((await vietDanhGia(hvA, K1, { so_sao: 5, nhan_xet: 'a'.repeat(1000) })).status, 200);

  // Trả lại như trước
  await vietDanhGia(hvA, K1, { so_sao: truoc.so_sao, nhan_xet: truoc.nhan_xet });
});

// ==========================================
// ĐÁNH GIÁ HỢP LỆ VÀ ĐIỂM TRUNG BÌNH
// ==========================================
test('P16-05 Đánh giá hợp lệ và điểm trung bình', async () => {
  hvHoan = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên hoàn tiền P16' });
  hvAn = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên bị ẩn P16' });
  hvKhoa = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên bị khóa P16' });
  await vietDanhGia(hvA, K1, { so_sao: 5, nhan_xet: 'Rất hay' });
  await vietDanhGia(hvC, K1, { so_sao: 3 });
  await mua(hvHoan, K1, { daHoanTien: 1, idQuanTriVien: admin.id_quan_tri_vien });
  await taoDanhGia(hvHoan.id_hoc_vien, K1, 1);
  await mua(hvAn, K1);
  await taoDanhGia(hvAn.id_hoc_vien, K1, 2, { biAn: true, idQuanTriVien: admin.id_quan_tri_vien });
  await mua(hvKhoa, K1);
  await taoDanhGia(hvKhoa.id_hoc_vien, K1, 4);
  await khoaTaiKhoan(hvKhoa.id, admin.id_quan_tri_vien);

  const d = (await xem(K1)).body.danh_gia;
  assert.equal(d.diem_trung_binh, 4);
  assert.equal(d.so_danh_gia, 2);
  assert.deepEqual(d.so_luot_sao, { 5: 1, 4: 0, 3: 1, 2: 0, 1: 0 });
  assert.deepEqual(d.danh_sach.map((dg) => dg.so_sao).sort(), [3, 5]);

  const them = (await taiThem(K1, '')).body;
  assert.equal(them.so_danh_gia, 2);
  assert.equal(them.danh_sach.length, 2);

  // Thẻ khóa ở trang danh sách dùng cùng câu đánh giá hợp lệ
  const the = (await request(app).get('/api/khoa-hoc').query({ tu_khoa: 'P16 Khoa mot' })).body.khoa_hoc;
  assert.equal(the.find((k) => k.id === K1).diem_trung_binh, 4);
  assert.equal(the.find((k) => k.id === K1).so_danh_gia, 2);

  // Bảng danh_gia không đổi: đánh giá của người hoàn tiền và người bị khóa vẫn bi_an 0
  assert.equal((await dongDanhGia(hvHoan, K1))[0].bi_an, 0);
  assert.equal((await dongDanhGia(hvKhoa, K1))[0].bi_an, 0);

  // Đánh giá đã bị admin ẩn: học viên đó vẫn thấy ở "Đánh giá của bạn" nhưng không sửa được
  assert.equal((await xem(K1, hvAn)).body.danh_gia.cua_toi.bi_an, true);
  const sua = await vietDanhGia(hvAn, K1, { so_sao: 5 });
  assert.equal(sua.status, 409);
  assert.equal(sua.body.ma, 'DANH_GIA_BI_AN');
  assert.equal(sua.body.loi, 'Đánh giá này đã bị ẩn khỏi trang khóa học.');
  assert.equal((await dongDanhGia(hvAn, K1))[0].so_sao, 2);
});

test('P16-06 Đánh giá hiện lại', async () => {
  await pool.query('UPDATE nguoi_dung SET khoa = 0, ly_do_khoa = NULL, id_quan_tri_vien = NULL WHERE id = ?', [
    hvKhoa.id,
  ]);
  await mua(hvHoan, K1);

  const d = (await xem(K1)).body.danh_gia;
  assert.equal(d.so_danh_gia, 4);
  assert.deepEqual(d.so_luot_sao, { 5: 1, 4: 1, 3: 1, 2: 0, 1: 1 });

  // Người mua lại sửa được đánh giá cũ (chưa học xong bài nào nhưng đã có đánh giá)
  const sua = await vietDanhGia(hvHoan, K1, { so_sao: 2 });
  assert.equal(sua.status, 200);
  assert.equal(sua.body.moi, false);
  assert.equal((await dongDanhGia(hvHoan, K1)).length, 1);
  assert.equal((await dongDanhGia(hvHoan, K1))[0].so_sao, 2);
});

test('P16-07 Khóa bị gỡ không tính đánh giá', async () => {
  await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);
  try {
    const d = (await xem(K1, admin)).body.danh_gia;
    assert.equal(d.so_danh_gia, 0);
    assert.equal(d.diem_trung_binh, null);
    assert.deepEqual(d.danh_sach, []);
    assert.deepEqual((await taiThem(K1, '', admin)).body.danh_sach, []);
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
  }
});

test('P16-08 Tải thêm đánh giá và cờ của người xem', async () => {
  K3 = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P16 Khoa ba' });
  await taoBaiTheoLoai(K3, 1, LOAI_BAI_HOC.TAI_LIEU);

  // 15 người viết, người thứ i (từ 0) viết cách đây i + 1 giờ; hvA đứng thứ 4, người thứ 7 không có họ tên
  const nguoiViet = [];
  for (let i = 0; i < 15; i += 1) {
    nguoiViet.push(i === 4 ? hvA : await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: i === 7 ? null : `Người viết ${i}` }));
  }
  const idsTheoThuTu = [];
  for (const [i, hv] of nguoiViet.entries()) {
    await mua(hv, K3);
    await taoDanhGia(hv.id_hoc_vien, K3, (i % 5) + 1);
    await pool.query(
      'UPDATE danh_gia SET ngay_tao = NOW() - INTERVAL ? HOUR WHERE id_hoc_vien = ? AND id_khoa_hoc = ?',
      [i + 1, hv.id_hoc_vien, K3],
    );
    idsTheoThuTu.push((await dongDanhGia(hv, K3))[0].id);
  }
  // hvA báo cáo đánh giá thứ 6
  assert.equal((await baoCaoDanhGia(hvA, idsTheoThuTu[6], { ly_do: 'Ngôn từ phản cảm' })).status, 200);

  const res = await taiThem(K3, '?tu=3&so=10', hvA);
  assert.equal(res.status, 200);
  assert.equal(res.body.so_danh_gia, 15);
  const ds = res.body.danh_sach;
  assert.deepEqual(
    ds.map((dg) => dg.id),
    idsTheoThuTu.slice(3, 13),
  );
  for (let i = 1; i < ds.length; i += 1) assert.ok(new Date(ds[i - 1].ngay_tao) >= new Date(ds[i].ngay_tao));
  assert.deepEqual(
    ds.filter((dg) => dg.la_cua_toi).map((dg) => dg.id),
    [idsTheoThuTu[4]],
  );
  assert.deepEqual(
    ds.filter((dg) => dg.da_bao_cao).map((dg) => dg.id),
    [idsTheoThuTu[6]],
  );
  // Họ tên trống trả null, trang đổi thành "Học viên AVA" (hàm tenCongKhai của frontend)
  assert.equal(ds.find((dg) => dg.id === idsTheoThuTu[7]).ho_ten, null);

  // Khách: cùng danh sách, hai cờ đều sai
  const khach = (await taiThem(K3, '?tu=3&so=10')).body.danh_sach;
  assert.deepEqual(
    khach.map((dg) => dg.id),
    idsTheoThuTu.slice(3, 13),
  );
  assert.ok(khach.every((dg) => !dg.la_cua_toi && !dg.da_bao_cao));

  // Trang chi tiết trả 3 cái đầu; tải thêm từ 13 còn 2; mặc định tu=0, so=10
  assert.deepEqual(
    (await xem(K3, hvA)).body.danh_gia.danh_sach.map((dg) => dg.id),
    idsTheoThuTu.slice(0, 3),
  );
  assert.equal((await taiThem(K3, '?tu=13&so=10')).body.danh_sach.length, 2);
  assert.equal((await taiThem(K3, '')).body.danh_sach.length, 10);
  for (const sai of ['?so=11', '?so=0', '?tu=-1', '?tu=abc']) {
    assert.equal((await taiThem(K3, sai)).status, 400, sai);
  }
});

// ==========================================
// BÁO CÁO ĐÁNH GIÁ
// ==========================================
test('P16-09 Báo cáo đánh giá', async () => {
  await vietDanhGia(hvA, K1, { so_sao: 4, nhan_xet: 'Nhận xét X' });
  const idDanhGia = (await dongDanhGia(hvA, K1))[0].id;

  const res = await baoCaoDanhGia(hvC, idDanhGia, { ly_do: 'Quảng cáo hoặc spam' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { da_bao_cao: true });

  const [phieu] = await pool.query('SELECT * FROM bao_cao_danh_gia WHERE id_danh_gia = ? AND id_hoc_vien = ?', [
    idDanhGia,
    hvC.id_hoc_vien,
  ]);
  assert.equal(phieu.length, 1);
  assert.equal(phieu[0].bien_phap_xu_ly, null);
  assert.equal(phieu[0].ly_do, 'Quảng cáo hoặc spam');
  assert.equal(phieu[0].ghi_chu, null);
  assert.equal(phieu[0].so_sao_luc_bao_cao, 4);
  assert.equal(phieu[0].nhan_xet_luc_bao_cao, 'Nhận xét X');

  // Người viết sửa sau đó thì phiếu vẫn giữ nội dung lúc báo cáo
  await vietDanhGia(hvA, K1, { so_sao: 5, nhan_xet: 'Đã sửa' });
  const [[sau]] = await pool.query('SELECT so_sao_luc_bao_cao, nhan_xet_luc_bao_cao FROM bao_cao_danh_gia WHERE id = ?', [
    phieu[0].id,
  ]);
  assert.deepEqual(sau, { so_sao_luc_bao_cao: 4, nhan_xet_luc_bao_cao: 'Nhận xét X' });

  // Người báo cáo thấy cờ đã báo cáo
  const dsHvC = (await taiThem(K1, '?tu=0&so=10', hvC)).body.danh_sach;
  assert.equal(dsHvC.find((dg) => dg.id === idDanhGia).da_bao_cao, true);
});

test('P16-10 Báo cáo đánh giá bị từ chối', async () => {
  const idCuaHvA = (await dongDanhGia(hvA, K1))[0].id;
  const idBiAn = (await dongDanhGia(hvAn, K1))[0].id;
  const truoc = await demBang('bao_cao_danh_gia');

  const lan2 = await baoCaoDanhGia(hvC, idCuaHvA, { ly_do: 'Lý do khác' });
  assert.equal(lan2.status, 409);
  assert.equal(lan2.body.ma, 'DA_BAO_CAO');

  // Admin xử lý xong (Phần 20 chưa làm): vẫn không báo cáo lại được, cờ vẫn là đã báo cáo
  await pool.query(
    "UPDATE bao_cao_danh_gia SET bien_phap_xu_ly = 'Không vi phạm', id_quan_tri_vien = ? WHERE id_danh_gia = ? AND id_hoc_vien = ?",
    [admin.id_quan_tri_vien, idCuaHvA, hvC.id_hoc_vien],
  );
  assert.equal((await baoCaoDanhGia(hvC, idCuaHvA, { ly_do: 'Lý do khác' })).status, 409);
  const dsHvC = (await taiThem(K1, '?tu=0&so=10', hvC)).body.danh_sach;
  assert.equal(dsHvC.find((dg) => dg.id === idCuaHvA).da_bao_cao, true);

  const cuaMinh = await baoCaoDanhGia(hvA, idCuaHvA, { ly_do: 'Lý do khác' });
  assert.equal(cuaMinh.status, 400);
  assert.equal(cuaMinh.body.ma, 'LA_DANH_GIA_CUA_MINH');

  assert.equal((await baoCaoDanhGia(hvchua, idCuaHvA, { ly_do: 'Lý do khác' })).status, 404);
  assert.equal((await baoCaoDanhGia(hvC, idBiAn, { ly_do: 'Lý do khác' })).status, 404);
  assert.equal((await baoCaoDanhGia(hvC, 999999999, { ly_do: 'Lý do khác' })).status, 404);
  assert.equal((await baoCaoDanhGia(ncc01, idCuaHvA, { ly_do: 'Lý do khác' })).status, 403);
  assert.equal((await baoCaoDanhGia(null, idCuaHvA, { ly_do: 'Lý do khác' })).status, 401);

  const khongLyDo = await baoCaoDanhGia(hvB, idCuaHvA, { ghi_chu: 'abc' });
  assert.equal(khongLyDo.status, 400);
  assert.equal(khongLyDo.body.cac_o.ly_do, CHON_LY_DO);
  const lyDoLa = await baoCaoDanhGia(hvB, idCuaHvA, { ly_do: 'Lý do lạ' });
  assert.equal(lyDoLa.status, 400);
  assert.notEqual(lyDoLa.body.cac_o.ly_do, CHON_LY_DO);
  assert.equal((await baoCaoDanhGia(hvB, idCuaHvA, { ly_do: 'Lý do khác', ghi_chu: 'a'.repeat(501) })).status, 400);

  assert.equal(await demBang('bao_cao_danh_gia'), truoc);
});

// ==========================================
// BÁO CÁO KHÓA HỌC
// ==========================================
test('P16-11 Báo cáo khóa học nhiều mục', async () => {
  const res = await baoCaoKhoa(hvA, K1, { gioi_thieu: true, bai: [b2, b3], ly_do: 'Vi phạm bản quyền', ghi_chu: '' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.bao_cao_cho, { gioi_thieu: true, bai: [b2, b3] });

  const [phieu] = await pool.query('SELECT * FROM bao_cao_khoa_hoc WHERE id_hoc_vien = ? ORDER BY id', [
    hvA.id_hoc_vien,
  ]);
  assert.equal(phieu.length, 3);
  assert.deepEqual(
    phieu.map((p) => [p.id_khoa_hoc, p.id_bai_hoc]),
    [
      [K1, null],
      [null, b2],
      [null, b3],
    ],
  );
  assert.ok(phieu.every((p) => p.ly_do === 'Vi phạm bản quyền' && p.ghi_chu === null && p.bien_phap_xu_ly === null));

  assert.deepEqual((await xem(K1, hvA)).body.bao_cao_cho, { gioi_thieu: true, bai: [b2, b3] });
});

test('P16-12 Báo cáo khóa học bị từ chối', async () => {
  const baiXoa = (await taoBaiTheoLoai(K1, 5, LOAI_BAI_HOC.TRAC_NGHIEM, { daXoa: 1 })).id;
  const baiKhoaKhac = (await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ?', [K3]))[0][0].id;
  const truoc = await demBang('bao_cao_khoa_hoc');
  const hopLe = { ly_do: 'Nội dung phản cảm' };

  const choLai = await baoCaoKhoa(hvA, K1, { ...hopLe, bai: [b4, b2] });
  assert.equal(choLai.status, 409);
  assert.equal(choLai.body.ma, 'DANG_CHO_XU_LY');
  assert.equal(choLai.body.loi, 'Bạn đã báo cáo, đang chờ xử lý');
  assert.equal((await baoCaoKhoa(hvA, K1, { ...hopLe, gioi_thieu: true })).status, 409);

  const khongMuc = await baoCaoKhoa(hvC, K1, { ...hopLe, gioi_thieu: false, bai: [] });
  assert.equal(khongMuc.status, 400);
  assert.equal(khongMuc.body.cac_o.muc, CHON_MUC);

  const khongLyDo = await baoCaoKhoa(hvC, K1, { bai: [b4] });
  assert.equal(khongLyDo.status, 400);
  assert.equal(khongLyDo.body.cac_o.ly_do, CHON_LY_DO);

  for (const ghiChu of [undefined, '', '   ']) {
    const res = await baoCaoKhoa(hvC, K1, { bai: [b4], ly_do: 'Lý do khác', ghi_chu: ghiChu });
    assert.equal(res.status, 400);
    assert.equal(res.body.cac_o.ghi_chu, GHI_CHU_LY_DO_KHAC);
  }
  assert.equal((await baoCaoKhoa(hvC, K1, { ...hopLe, bai: [b4], ghi_chu: 'a'.repeat(501) })).status, 400);
  assert.equal((await baoCaoKhoa(hvC, K1, { ...hopLe, bai: [b4, baiKhoaKhac] })).status, 404);
  assert.equal((await baoCaoKhoa(hvC, K1, { ...hopLe, bai: [b4, baiXoa] })).status, 404);
  assert.equal((await baoCaoKhoa(hvchua, K1, { ...hopLe, bai: [b4] })).status, 404);
  assert.equal((await baoCaoKhoa(ncc01, K1, { ...hopLe, bai: [b4] })).status, 403);

  // Khóa đang bị ẩn: phần giới thiệu bị từ chối (kể cả bài đi kèm), bài vẫn báo cáo được
  await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_AN, BI_AN_BOI.TU_AN);
  try {
    const anKhoa = await baoCaoKhoa(hvC, K1, { ...hopLe, gioi_thieu: true, bai: [b4] });
    assert.equal(anKhoa.status, 409);
    assert.equal(anKhoa.body.ma, 'KHOA_BI_AN');
    assert.equal(await demBang('bao_cao_khoa_hoc'), truoc);

    const chiBai = await baoCaoKhoa(hvC, K1, { ...hopLe, bai: [b4] });
    assert.equal(chiBai.status, 200);
    assert.deepEqual(chiBai.body.bao_cao_cho, { gioi_thieu: false, bai: [b4] });
    assert.equal(await demBang('bao_cao_khoa_hoc'), truoc + 1);
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
  }
});

test('P16-13 Báo cáo lại sau khi admin xử lý', async () => {
  await pool.query(
    "UPDATE bao_cao_khoa_hoc SET bien_phap_xu_ly = 'Không vi phạm', id_quan_tri_vien = ? WHERE id_hoc_vien = ? AND id_bai_hoc = ?",
    [admin.id_quan_tri_vien, hvA.id_hoc_vien, b2],
  );
  assert.deepEqual((await xem(K1, hvA)).body.bao_cao_cho, { gioi_thieu: true, bai: [b3] });

  const res = await baoCaoKhoa(hvA, K1, { bai: [b2], ly_do: 'Lý do khác', ghi_chu: 'Vẫn còn vi phạm' });
  assert.equal(res.status, 200);
  const [phieu] = await pool.query(
    'SELECT bien_phap_xu_ly, ghi_chu FROM bao_cao_khoa_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ? ORDER BY id',
    [hvA.id_hoc_vien, b2],
  );
  assert.deepEqual(phieu, [
    { bien_phap_xu_ly: 'Không vi phạm', ghi_chu: null },
    { bien_phap_xu_ly: null, ghi_chu: 'Vẫn còn vi phạm' },
  ]);
});

test('P16-17 Sửa đánh giá khi các bài đã học xong bị xóa hết', async () => {
  const K4 = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, idDanhMuc, { ten: 'P16 Khoa bon' });
  const baiDau = (await taoBaiTheoLoai(K4, 1, LOAI_BAI_HOC.TAI_LIEU)).id;
  await taoBaiTheoLoai(K4, 2, LOAI_BAI_HOC.TRAC_NGHIEM);
  const hvD = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên D P16' });
  const hvE = await taoNguoiDung(VAI_TRO.HOC_VIEN, { hoTen: 'Học viên E P16' });
  for (const hv of [hvD, hvE]) {
    await mua(hv, K4);
    await hocXong(hv, baiDau);
  }
  assert.equal((await vietDanhGia(hvD, K4, { so_sao: 5 })).status, 200);
  const truoc = (await dongDanhGia(hvD, K4))[0];

  // Người cung cấp xóa bài đã học xong duy nhất
  await pool.query('UPDATE bai_hoc SET da_xoa = 1 WHERE id = ?', [baiDau]);
  const d = (await xem(K4, hvD)).body;
  assert.equal(d.tien_do.so_bai_xong, 0);
  assert.equal(d.danh_gia.cua_toi.so_sao, 5);

  const sua = await vietDanhGia(hvD, K4, { so_sao: 3, nhan_xet: 'Sửa lại' });
  assert.equal(sua.status, 200);
  assert.equal(sua.body.moi, false);
  const rows = await dongDanhGia(hvD, K4);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].so_sao, 3);
  assert.equal(rows[0].ngay_tao.getTime(), truoc.ngay_tao.getTime());

  // Chưa có đánh giá mà bài đã học xong bị xóa: viết lần đầu vẫn bị từ chối
  const vietMoi = await vietDanhGia(hvE, K4, { so_sao: 4 });
  assert.equal(vietMoi.status, 409);
  assert.equal(vietMoi.body.ma, 'CHUA_HOC_XONG_BAI');
});
