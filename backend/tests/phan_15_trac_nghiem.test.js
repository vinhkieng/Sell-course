// Kiểm thử Phần 15. Bài trắc nghiệm (docs/kiem_thu/phan_15_trac_nghiem.md).
// Giả thời gian trôi bằng cách lùi luot_lam_bai.thoi_diem_bat_dau trong database, không phải chờ thật.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, LOAI_BAI_HOC } from '../constants/trangThai.js';
import { tinhDiem } from '../chuc_nang/trac_nghiem/tracNghiem.xuLy.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, cookieAdmin, taoDanhMuc, taoKhoaHoc, taoDonHang, taoBaiTheoLoai } from './troGiup.js';

const { VIDEO, TAI_LIEU, TRAC_NGHIEM } = LOAI_BAI_HOC;
const LUOT_DA_HUY = 'Bài trắc nghiệm vừa được người cung cấp cập nhật, lượt làm này đã bị hủy. Vui lòng làm lại.';
let admin, ncc01, hvmua, hvhai, hvchua, hvhoan, hvgo, dm;
let K1, T, baiVideo, baiBay;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI ĐƯỜNG
// ==========================================

// Bài trắc nghiệm số soThuTu với các đáp án đúng cho trước (mỗi phần tử là đáp án đúng của một câu), thời gian phut
async function taoBaiTracNghiem(idKhoa, soThuTu, dapAn = ['A', 'B', 'C', 'D', 'A'], phut = 10) {
  const { id } = await taoBaiTheoLoai(idKhoa, soThuTu, TRAC_NGHIEM, { ten: 'Bài tập trắc nghiệm HTML và CSS' });
  await pool.query('UPDATE bai_hoc SET thoi_gian_lam_bai = ? WHERE id = ?', [phut, id]);
  for (const [i, dung] of dapAn.entries()) {
    await pool.query(
      `INSERT INTO cau_hoi_bai_tap (id_bai_hoc, so_thu_tu, noi_dung, lua_chon_a, lua_chon_b, lua_chon_c, lua_chon_d, dap_an_dung)
       VALUES (?, ?, ?, 'Lựa chọn A', 'Lựa chọn B', 'Lựa chọn C', 'Lựa chọn D', ?)`,
      [id, i + 1, `Câu hỏi số ${i + 1}?`, dung],
    );
  }
  return id;
}

// Khóa đủ 3 bài: 1 video, 2 tài liệu, 3 trắc nghiệm (đáp án A, B, C, D, A). Trả { id, T }.
async function taoKhoaCoBaiTracNghiem(ten) {
  const id = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, dm, { ten });
  await taoBaiTheoLoai(id, 1, VIDEO);
  await taoBaiTheoLoai(id, 2, TAI_LIEU);
  return { id, T: await taoBaiTracNghiem(id, 3) };
}

const goi = (nd, phuongThuc, duong) => {
  let yeuCau = request(app)[phuongThuc](`/api/bai-hoc/${duong}`);
  if (nd) yeuCau = yeuCau.set('Cookie', nd.cookie);
  return phuongThuc === 'get' ? yeuCau : yeuCau.set('Origin', ORIGIN_HOP_LE);
};
const xemTracNghiem = (nd, idBai = T) => goi(nd, 'get', `${idBai}/trac-nghiem`);
const batDau = (nd, idBai = T) => goi(nd, 'post', `${idBai}/lam-bai`);
const luu = (nd, idLuot, soThuTu, luaChon, idBai = T) =>
  goi(nd, 'put', `${idBai}/lam-bai/cau-tra-loi`).send({ id_luot: idLuot, so_thu_tu: soThuTu, lua_chon: luaChon });
const nop = (nd, idLuot, idBai = T) => goi(nd, 'post', `${idBai}/lam-bai/nop`).send({ id_luot: idLuot });

const cacLuot = async (idBai = T) => (await pool.query('SELECT * FROM luot_lam_bai WHERE id_bai_hoc = ?', [idBai]))[0];
const luotCua = async (hv, idBai = T) =>
  (await pool.query('SELECT * FROM luot_lam_bai WHERE id_hoc_vien = ? AND id_bai_hoc = ?', [hv.id_hoc_vien, idBai]))[0][0];
const tienDo = async (hv, idBai = T) =>
  (
    await pool.query('SELECT da_hoc_xong, diem_cao_nhat FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ?', [
      hv.id_hoc_vien,
      idBai,
    ])
  )[0][0];
// Giả thời gian đã trôi: lùi giờ bắt đầu của lượt
const lui = (idLuot, giay) =>
  pool.query('UPDATE luot_lam_bai SET thoi_diem_bat_dau = thoi_diem_bat_dau - INTERVAL ? SECOND WHERE id = ?', [
    giay,
    idLuot,
  ]);

// Dữ liệu trả về có trường đáp án ở bất kỳ tầng nào không
function coDapAn(giaTri) {
  if (Array.isArray(giaTri)) return giaTri.some(coDapAn);
  if (giaTri && typeof giaTri === 'object') {
    return Object.entries(giaTri).some(([khoa, con]) => khoa === 'dap_an_dung' || khoa === 'dap_an' || coDapAn(con));
  }
  return false;
}

// Bắt đầu một lượt, lưu các câu cho trước ({ 1: 'A', 2: 'B' }), trả id lượt
async function lamBai(hv, cacCau, idBai = T) {
  const kq = await batDau(hv, idBai);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  for (const [so, chon] of Object.entries(cacCau)) {
    assert.equal((await luu(hv, kq.body.id_luot, Number(so), chon, idBai)).status, 200);
  }
  return kq.body.id_luot;
}

// K1 của ncc01: bài 1 video, bài 2 tài liệu, bài 3 là bài T (5 câu, 10 phút, đáp án A, B, C, D, A), bài 4 trắc nghiệm
// 7 câu (P15-07). hvmua, hvhai đã mua K1; hvchua chưa mua.
before(async () => {
  admin = await cookieAdmin();
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p15ncc01', hoTen: 'Người cung cấp P15' });
  // Đủ họ tên, số điện thoại để "Đăng thay đổi" ở P15-10 (Phần 8 câu N4)
  await pool.query("UPDATE nguoi_dung SET so_dien_thoai = '0902000015' WHERE id = ?", [ncc01.id]);
  hvmua = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p15hvmua' });
  hvhai = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p15hvhai' });
  hvchua = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p15hvchua' });
  hvhoan = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p15hvhoan' });
  hvgo = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p15hvgo' });

  dm = await taoDanhMuc('P15 Lập trình');
  ({ id: K1, T } = await taoKhoaCoBaiTracNghiem('P15 Lập trình web'));
  baiVideo = (await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ? AND so_thu_tu = 1', [K1]))[0][0].id;
  baiBay = await taoBaiTracNghiem(K1, 4, ['A', 'A', 'A', 'A', 'A', 'A', 'A']);
  for (const hv of [hvmua, hvhai]) await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 100000 }]);
});

after(async () => {
  await pool.end();
});

test('P15-01 Trang giới thiệu khi chưa làm', async () => {
  const kq = await xemTracNghiem(hvmua);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  assert.deepEqual(kq.body, {
    so_thu_tu: 3,
    ten_bai_hoc: 'Bài tập trắc nghiệm HTML và CSS',
    so_cau: 5,
    thoi_gian_lam_bai: 10,
    diem_cao_nhat: null,
    luot: null,
    ket_qua: null,
  });
});

test('P15-02 Bắt đầu làm bài', async () => {
  const kq = await batDau(hvmua);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  const dong = await cacLuot();
  assert.equal(dong.length, 1);
  assert.equal(kq.body.id_luot, dong[0].id);
  assert.deepEqual(
    kq.body.cau_hoi.map((c) => c.so_thu_tu),
    [1, 2, 3, 4, 5],
  );
  for (const cau of kq.body.cau_hoi) {
    assert.deepEqual(Object.keys(cau.cac_lua_chon), ['A', 'B', 'C', 'D']);
    assert.equal(cau.cac_lua_chon.A, 'Lựa chọn A');
  }
  assert.equal(coDapAn(kq.body), false);
  assert.deepEqual(kq.body.cau_tra_loi, {});
  assert.ok(kq.body.giay_con_lai >= 598 && kq.body.giay_con_lai <= 600, String(kq.body.giay_con_lai));
});

test('P15-03 Bắt đầu lại khi đang có lượt còn giờ', async () => {
  const idLuot = (await luotCua(hvmua)).id;
  assert.equal((await luu(hvmua, idLuot, 1, 'A')).status, 200);
  assert.equal((await luu(hvmua, idLuot, 3, 'C')).status, 200);
  await lui(idLuot, 30);

  const lai = await batDau(hvmua);
  assert.equal(lai.status, 200);
  assert.equal(lai.body.id_luot, idLuot);
  assert.deepEqual(lai.body.cau_tra_loi, { 1: 'A', 3: 'C' });
  assert.ok(lai.body.giay_con_lai >= 568 && lai.body.giay_con_lai <= 570, String(lai.body.giay_con_lai));
  assert.equal(coDapAn(lai.body), false);

  const xem = await xemTracNghiem(hvmua);
  assert.equal(xem.body.luot.id_luot, idLuot);
  assert.deepEqual(xem.body.luot.cau_tra_loi, { 1: 'A', 3: 'C' });
  assert.ok(xem.body.luot.giay_con_lai <= 570);
  assert.equal(xem.body.ket_qua, null);
  assert.equal(coDapAn(xem.body), false);
  assert.equal((await cacLuot()).length, 1);
});

test('P15-04 Lưu câu trả lời', async () => {
  const idLuot = (await luotCua(hvmua)).id;
  assert.equal((await luu(hvmua, idLuot, 2, 'A')).status, 200);
  assert.equal((await luotCua(hvmua)).cau_tra_loi['2'], 'A');
  assert.equal((await luu(hvmua, idLuot, 2, 'B')).status, 200);
  assert.equal((await luotCua(hvmua)).cau_tra_loi['2'], 'B');

  assert.equal((await luu(hvmua, idLuot, 2, 'E')).status, 400);
  assert.equal((await luu(hvmua, idLuot, 9, 'A')).status, 400);
  assert.equal((await luu(hvmua, idLuot, 0, 'A')).status, 400);
  assert.deepEqual((await luotCua(hvmua)).cau_tra_loi, { 1: 'A', 2: 'B', 3: 'C' });
});

test('P15-05 Nộp bài và chấm điểm', async () => {
  const idLuot = (await luotCua(hvmua)).id;
  assert.equal((await luu(hvmua, idLuot, 4, 'A')).status, 200);
  const kq = await nop(hvmua, idLuot);
  assert.equal(kq.status, 200, JSON.stringify(kq.body));
  const { dap_an: dapAn, thoi_gian_lam_giay: thoiGian, ...conLai } = kq.body;
  assert.deepEqual(conLai, { diem: 6, so_cau_dung: 3, tong_so_cau: 5, diem_cao_nhat: 6, het_gio: false });
  assert.ok(thoiGian >= 30 && thoiGian <= 40, String(thoiGian));
  assert.equal(dapAn.length, 5);
  assert.deepEqual(dapAn[0], {
    so_thu_tu: 1,
    noi_dung: 'Câu hỏi số 1?',
    cac_lua_chon: { A: 'Lựa chọn A', B: 'Lựa chọn B', C: 'Lựa chọn C', D: 'Lựa chọn D' },
    dap_an_dung: 'A',
    lua_chon_cua_ban: 'A',
  });
  assert.deepEqual(
    dapAn.map((c) => [c.dap_an_dung, c.lua_chon_cua_ban]),
    [
      ['A', 'A'],
      ['B', 'B'],
      ['C', 'C'],
      ['D', 'A'],
      ['A', null],
    ],
  );
  assert.deepEqual(await tienDo(hvmua), { da_hoc_xong: 1, diem_cao_nhat: 6 });
  assert.equal(await luotCua(hvmua), undefined);
});

test('P15-06 Làm lại điểm thấp hơn', async () => {
  const idLuot = await lamBai(hvmua, { 1: 'A', 2: 'B' });
  const kq = await nop(hvmua, idLuot);
  assert.equal(kq.body.diem, 4);
  assert.equal(kq.body.diem_cao_nhat, 6);
  assert.deepEqual(await tienDo(hvmua), { da_hoc_xong: 1, diem_cao_nhat: 6 });
});

test('P15-07 Cách làm tròn điểm', async () => {
  assert.equal(tinhDiem(1, 6), 1.67);
  assert.equal(tinhDiem(5, 6), 8.33);
  assert.equal(tinhDiem(5, 7), 7.14);
  // Qua đường thật: bài 7 câu đáp án đều A, chọn đúng 5 câu
  const idLuot = await lamBai(hvhai, { 1: 'A', 2: 'A', 3: 'A', 4: 'A', 5: 'A', 6: 'B' }, baiBay);
  const kq = await nop(hvhai, idLuot, baiBay);
  assert.equal(kq.body.diem, 7.14);
  assert.equal((await tienDo(hvhai, baiBay)).diem_cao_nhat, 7.14);
});

test('P15-08 Hết giờ', async () => {
  const idLuot = await lamBai(hvhai, { 1: 'A', 2: 'B' });
  await lui(idLuot, 11 * 60);

  const luuMuon = await luu(hvhai, idLuot, 3, 'C');
  assert.equal(luuMuon.status, 409);
  assert.equal(luuMuon.body.ma, 'HET_GIO');
  assert.equal(luuMuon.body.loi, 'Đã hết giờ, bài được tự nộp.');

  const xem = await xemTracNghiem(hvhai);
  assert.equal(xem.status, 200);
  assert.equal(xem.body.luot, null);
  const kq = xem.body.ket_qua;
  assert.equal(kq.diem, 4);
  assert.equal(kq.so_cau_dung, 2);
  assert.equal(kq.het_gio, true);
  assert.equal(kq.thoi_gian_lam_giay, 600);
  assert.equal(kq.diem_cao_nhat, 4);
  assert.equal(kq.dap_an[2].lua_chon_cua_ban, null);
  assert.equal(xem.body.diem_cao_nhat, 4);
  assert.deepEqual(await tienDo(hvhai), { da_hoc_xong: 1, diem_cao_nhat: 4 });
  assert.equal(await luotCua(hvhai), undefined);
});

test('P15-09 Bắt đầu khi có lượt đã hết giờ', async () => {
  const idCu = await lamBai(hvmua, { 1: 'A', 2: 'B', 3: 'C', 4: 'D' });
  await lui(idCu, 11 * 60);

  const kq = await batDau(hvmua);
  assert.equal(kq.status, 200);
  assert.deepEqual(await tienDo(hvmua), { da_hoc_xong: 1, diem_cao_nhat: 8 });
  assert.notEqual(kq.body.id_luot, idCu);
  assert.deepEqual(kq.body.cau_tra_loi, {});
  assert.ok(kq.body.giay_con_lai >= 598 && kq.body.giay_con_lai <= 600);
  const dong = await luotCua(hvmua);
  assert.equal(dong.id, kq.body.id_luot);
});

test('P15-10 Lượt bị hủy do người cung cấp sửa bài', async () => {
  // Khóa riêng để sửa bài không ảnh hưởng các trường hợp khác
  const { id: K3, T: T3 } = await taoKhoaCoBaiTracNghiem('P15 Khóa sửa bài');
  await taoDonHang(hvhai.id_hoc_vien, [{ id: K3, gia: 100000 }]);
  const idLuot = await lamBai(hvhai, { 1: 'A' }, T3);

  // Người cung cấp "Đăng thay đổi" (Phần 8) với thời gian làm bài mới: lượt còn giờ bị xóa
  const quanLy = (phuongThuc) =>
    request(app)[phuongThuc](`/api/nguoi-cung-cap/khoa-hoc/${K3}`).set('Cookie', ncc01.cookie).set('Origin', ORIGIN_HOP_LE);
  const ct = (await quanLy('get')).body;
  const sua = await quanLy('put').send({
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
      ...(b.loai === TRAC_NGHIEM ? { thoi_gian_lam_bai: 15, cau_hoi: b.cau_hoi } : {}),
    })),
    bai_xoa: [],
    trang_thai_luc_mo: { trang_thai: ct.trang_thai, bi_an_boi: ct.bi_an_boi },
    cam_ket: true,
  });
  assert.equal(sua.status, 200, JSON.stringify(sua.body));
  assert.equal(await luotCua(hvhai, T3), undefined);

  for (const kq of [await luu(hvhai, idLuot, 2, 'B', T3), await nop(hvhai, idLuot, T3)]) {
    assert.equal(kq.status, 409);
    assert.equal(kq.body.ma, 'LUOT_DA_HUY');
    assert.equal(kq.body.loi, LUOT_DA_HUY);
  }
  assert.equal(await tienDo(hvhai, T3), undefined);
});

test('P15-11 Mất quyền học giữa chừng', async () => {
  const { id: K4, T: T4 } = await taoKhoaCoBaiTracNghiem('P15 Khóa mất quyền');
  for (const hv of [hvhoan, hvgo]) await taoDonHang(hv.id_hoc_vien, [{ id: K4, gia: 100000 }]);
  const luotHoan = await lamBai(hvhoan, { 1: 'A' }, T4);
  const luotGo = await lamBai(hvgo, { 1: 'A' }, T4);

  // Lượt mua được hoàn tiền
  await pool.query(
    `UPDATE chi_tiet_don_hang cd JOIN don_hang dh ON dh.id = cd.id_don_hang
        SET cd.da_hoan_tien = 1, cd.id_quan_tri_vien = ?
      WHERE dh.id_hoc_vien = ? AND cd.id_khoa_hoc = ?`,
    [admin.id_quan_tri_vien, hvhoan.id_hoc_vien, K4],
  );
  assert.equal((await luu(hvhoan, luotHoan, 2, 'B', T4)).status, 404);
  assert.equal((await nop(hvhoan, luotHoan, T4)).status, 404);
  assert.equal(await tienDo(hvhoan, T4), undefined);

  // Khóa bị gỡ vĩnh viễn
  await pool.query("UPDATE khoa_hoc SET trang_thai = ?, ly_do_an = 'Vi phạm kiểm thử' WHERE id = ?", [
    TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN,
    K4,
  ]);
  assert.equal((await luu(hvgo, luotGo, 2, 'B', T4)).status, 404);
  assert.equal((await nop(hvgo, luotGo, T4)).status, 404);
  assert.equal((await xemTracNghiem(hvgo, T4)).status, 404);
  assert.equal(await tienDo(hvgo, T4), undefined);
  assert.deepEqual((await luotCua(hvgo, T4)).cau_tra_loi, { 1: 'A' });
});

test('P15-12 Người không có quyền học', async () => {
  const soLuotTruoc = (await cacLuot()).length;
  assert.equal((await batDau(hvchua)).status, 404);
  assert.equal((await batDau(ncc01)).status, 403);
  assert.equal((await batDau(admin)).status, 403);
  assert.equal((await batDau(null)).status, 401);
  assert.equal((await xemTracNghiem(ncc01)).status, 403);
  assert.equal((await xemTracNghiem(hvchua)).status, 404);
  // Bài không phải trắc nghiệm
  assert.equal((await batDau(hvmua, baiVideo)).status, 404);
  assert.equal((await xemTracNghiem(hvmua, baiVideo)).status, 404);
  assert.equal((await cacLuot()).length, soLuotTruoc);
  assert.equal(await luotCua(hvchua), undefined);
  assert.equal((await cacLuot(baiVideo)).length, 0);
});

test('P15-17 Lượt đã kết thúc ở thẻ khác', async () => {
  const idCu = (await batDau(hvmua)).body.id_luot;
  assert.equal((await nop(hvmua, idCu)).status, 200);
  const kiem409 = (kq) => {
    assert.equal(kq.status, 409);
    assert.equal(kq.body.ma, 'LUOT_DA_HUY');
  };
  kiem409(await luu(hvmua, idCu, 1, 'A'));

  const idMoi = (await batDau(hvmua)).body.id_luot;
  assert.notEqual(idMoi, idCu);
  kiem409(await luu(hvmua, idCu, 1, 'A'));
  kiem409(await nop(hvmua, idCu));
  const dong = await luotCua(hvmua);
  assert.equal(dong.id, idMoi);
  assert.deepEqual(dong.cau_tra_loi, {});
});

test('P15-14 Mở lại lượt đã hết giờ (bài 1 phút), trang gửi hai yêu cầu cùng lúc', async () => {
  // Bài 1 phút, đáp án đều A; chọn 2 câu đúng rồi "đóng trang" và để quá giờ 30 giây
  const baiMotPhut = await taoBaiTracNghiem(K1, 5, ['A', 'A', 'A', 'A', 'A'], 1);
  const idLuot = await lamBai(hvhai, { 1: 'A', 2: 'A' }, baiMotPhut);
  await lui(idLuot, 90);

  // Chế độ phát triển của React gửi GET hai lần gần như cùng lúc: đúng một lần nhận kết quả chấm, lần kia không có gì
  const cacLan = await Promise.all([xemTracNghiem(hvhai, baiMotPhut), xemTracNghiem(hvhai, baiMotPhut)]);
  const coKetQua = cacLan.filter((kq) => kq.body.ket_qua);
  assert.equal(coKetQua.length, 1);
  const { dap_an: dapAn, ...ketQua } = coKetQua[0].body.ket_qua;
  assert.deepEqual(ketQua, {
    diem: 4,
    so_cau_dung: 2,
    tong_so_cau: 5,
    diem_cao_nhat: 4,
    thoi_gian_lam_giay: 60,
    het_gio: true,
  });
  assert.equal(dapAn.length, 5);
  for (const kq of cacLan) {
    assert.equal(kq.status, 200);
    assert.equal(kq.body.luot, null);
  }
  assert.deepEqual(await tienDo(hvhai, baiMotPhut), { da_hoc_xong: 1, diem_cao_nhat: 4 });
  assert.equal(await luotCua(hvhai, baiMotPhut), undefined);
});
