// Kiểm thử Phần 14. Trang học, tiến độ, Khóa học của tôi (docs/kiem_thu/phan_14_trang_hoc.md).
// File video và PDF là file giả rất nhỏ do tests/troGiup.js ghi vào thư mục lưu trữ tạm của npm test.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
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
  taoBaiHoc,
  taoDonHang,
  khoaTaiKhoan,
  taoBaiTheoLoai,
} from './troGiup.js';

const { VIDEO, TAI_LIEU, TRAC_NGHIEM } = LOAI_BAI_HOC;
const CAN_MUA = 'Bạn cần mua khóa học này để vào học.';
let admin, ncc01, ncc02, hvmua, hvchua, hvkhac, dm;
let K1, K2;
const bai = {};
const duongDan = {};

// ==========================================
// DÙNG CHUNG: GỌI API VÀ ĐỌC DỮ LIỆU
// ==========================================

// nguoi null là khách
const goi = (nguoi, duong) => {
  const yeuCau = request(app).get(duong);
  return nguoi ? yeuCau.set('Cookie', nguoi.cookie) : yeuCau;
};
const moBai = (nguoi, idBai, idKhoa = K1) => goi(nguoi, `/api/khoa-hoc/${idKhoa}/hoc/${idBai}`);
const vaoHoc = (nguoi, idKhoa = K1) => goi(nguoi, `/api/khoa-hoc/${idKhoa}/vao-hoc`);
const guiViTri = (nguoi, idBai, giay) => {
  const yeuCau = request(app).post(`/api/bai-hoc/${idBai}/vi-tri`).set('Origin', ORIGIN_HOP_LE);
  return (nguoi ? yeuCau.set('Cookie', nguoi.cookie) : yeuCau).send({ giay });
};

// Đọc phản hồi file thành Buffer (video, PDF)
const nhiPhan = (yeuCau) =>
  yeuCau.buffer(true).parse((res, xong) => {
    const cacDoan = [];
    res.on('data', (doan) => cacDoan.push(doan));
    res.on('end', () => xong(null, Buffer.concat(cacDoan)));
  });
const layFile = (nguoi, duong) => nhiPhan(goi(nguoi, duong));

async function tienDo(hv, idBai) {
  const [[dong]] = await pool.query('SELECT * FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ?', [
    hv.id_hoc_vien,
    idBai,
  ]);
  return dong;
}

async function datTrangThai(idKhoaHoc, trangThai, biAnBoi = null) {
  await pool.query('UPDATE khoa_hoc SET trang_thai = ?, bi_an_boi = ?, ly_do_an = ? WHERE id = ?', [
    trangThai,
    biAnBoi,
    trangThai === TRANG_THAI_KHOA_HOC.DANG_BAN || biAnBoi === BI_AN_BOI.TU_AN ? null : 'Vi phạm kiểm thử',
    idKhoaHoc,
  ]);
}

async function moKhoaTaiKhoan(idNguoiDung) {
  await pool.query('UPDATE nguoi_dung SET khoa = 0, ly_do_khoa = NULL, id_quan_tri_vien = NULL WHERE id = ?', [
    idNguoiDung,
  ]);
}

// Lùi thời điểm thanh toán của đơn về trước soGio giờ (thứ tự "mua gần nhất ở trên")
async function luiThanhToan(idDon, soGio) {
  await pool.query(
    `UPDATE giao_dich_thanh_toan gd JOIN don_hang dh ON dh.id_giao_dich_thanh_toan = gd.id
        SET gd.thoi_diem_nhan_ket_qua = NOW() - INTERVAL ? HOUR WHERE dh.id = ?`,
    [soGio, idDon],
  );
}

// Trang gửi vị trí khi vị trí trong video đã cách lần gửi trước từ 10 giây (mục 14.5, kế hoạch câu N1).
// Mô phỏng trình duyệt báo vị trí 4 lần mỗi giây đồng hồ ở tốc độ tocDo, từ tu tới den; trả các vị trí được gửi.
function viTriGuiKhiXem(tu, den, tocDo, daGui = tu) {
  const cacViTri = [];
  for (let t = tu + tocDo / 4; t <= den; t += tocDo / 4) {
    const giay = Math.floor(t);
    if (Math.abs(giay - daGui) >= 10) {
      cacViTri.push(giay);
      daGui = giay;
    }
  }
  return cacViTri;
}

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU
// K1 của ncc01 có 5 bài: 1 video 600 giây, 2 tài liệu "Bai giang CSS.pdf", 3 video 300 giây, 4 trắc nghiệm, 5 video;
// thêm một bài tài liệu đã xóa. hvmua và hvkhac đã mua K1; hvchua chưa mua.
// ==========================================
before(async () => {
  admin = await cookieAdmin();
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p14ncc01' });
  ncc02 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p14ncc02' });
  hvmua = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p14hvmua' });
  hvchua = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p14hvchua' });
  hvkhac = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p14hvkhac' });

  dm = await taoDanhMuc('P14 Lập trình');
  K1 = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, dm, { ten: 'P14 Lập trình web' });
  const cacBai = [
    [1, VIDEO, { thoiLuong: 600 }],
    [2, TAI_LIEU, { tenFile: 'Bai giang CSS.pdf' }],
    [3, VIDEO, { thoiLuong: 300 }],
    [4, TRAC_NGHIEM, {}],
    [5, VIDEO, {}],
  ];
  for (const [so, loai, tuyChon] of cacBai) {
    ({ id: bai[so], duongDan: duongDan[so] } = await taoBaiTheoLoai(K1, so, loai, tuyChon));
  }
  bai.xoa = (await taoBaiTheoLoai(K1, 6, TAI_LIEU, { daXoa: 1 })).id;
  K2 = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: 'P14 Khóa khác' });
  bai.khac = (await taoBaiTheoLoai(K2, 1, VIDEO)).id;

  for (const hv of [hvmua, hvkhac]) await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 100000 }]);
});

after(async () => {
  await pool.end();
});

test('P14-01 Vào học lần đầu và lần sau', async () => {
  const kv = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, dm, { ten: 'P14 Vào học' });
  const b1 = (await taoBaiTheoLoai(kv, 1, VIDEO)).id;
  const b2 = (await taoBaiTheoLoai(kv, 2, TAI_LIEU)).id;
  const b3 = (await taoBaiTheoLoai(kv, 3, VIDEO)).id;
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  await taoDonHang(hv.id_hoc_vien, [{ id: kv, gia: 100000 }]);

  assert.deepEqual((await vaoHoc(hv, kv)).body, { id_bai_hoc: b1 });

  // Mở bài 3 rồi bài 2; đặt giờ mở bằng SQL để không trùng giây
  assert.equal((await moBai(hv, b3, kv)).status, 200);
  assert.equal((await moBai(hv, b2, kv)).status, 200);
  const datGioMo = (idBai, phut) =>
    pool.query(
      'UPDATE tien_do_hoc SET lan_mo_gan_nhat = NOW() - INTERVAL ? MINUTE WHERE id_hoc_vien = ? AND id_bai_hoc = ?',
      [phut, hv.id_hoc_vien, idBai],
    );
  await datGioMo(b3, 2);
  await datGioMo(b2, 1);
  assert.deepEqual((await vaoHoc(hv, kv)).body, { id_bai_hoc: b2 });

  await pool.query('UPDATE bai_hoc SET da_xoa = 1 WHERE id = ?', [b2]);
  assert.deepEqual((await vaoHoc(hv, kv)).body, { id_bai_hoc: b3 });

  // Chỉ học viên đã mua: khách 401, người cung cấp 403, học viên chưa mua 404
  assert.equal((await vaoHoc(null, kv)).status, 401);
  assert.equal((await vaoHoc(ncc01, kv)).status, 403);
  assert.equal((await vaoHoc(hvchua, kv)).status, 404);
});

test('P14-02 Quyền mở bài theo người xem', async () => {
  const coDuongDanFile = (body) => {
    const chu = JSON.stringify(body);
    return chu.includes('duong_dan_file') || Object.values(duongDan).some((d) => d && chu.includes(path.basename(d)));
  };

  for (const [nguoi, cheDo] of [
    [hvmua, 'day_du'],
    [admin, 'chu_khoa_admin'],
    [ncc01, 'chu_khoa_admin'],
  ]) {
    for (const idBai of [bai[1], bai[2], bai[3]]) {
      const res = await moBai(nguoi, idBai);
      assert.equal(res.status, 200, `${nguoi.vai_tro} bài ${idBai}`);
      assert.equal(res.body.che_do, cheDo);
      assert.equal(res.body.bai.id, idBai);
      assert.equal(coDuongDanFile(res.body), false);
    }
  }

  // Khối dữ liệu của chế độ đầy đủ: danh sách bài chưa xóa, bài trước, bài kế, tiến độ
  const day = (await moBai(hvmua, bai[1])).body;
  assert.deepEqual(
    day.bai_hoc.map((b) => b.id),
    [bai[1], bai[2], bai[3], bai[4], bai[5]],
  );
  assert.equal(day.bai_truoc, null);
  assert.equal(day.bai_ke.id, bai[2]);
  assert.equal(day.bai_hoc[3].so_cau, 0);
  // Vòng trên đã mở bài 2 (tài liệu) nên bài đó xong ngay: 1/5 bài
  assert.equal(day.tien_do.phan_tram, 20);
  assert.equal(day.co_phieu_cho, false);
  const tl = (await moBai(hvmua, bai[2])).body.bai;
  assert.equal(tl.ten_file, 'Bai giang CSS.pdf');
  assert.equal(tl.dung_luong, 1000);
  const chu = (await moBai(ncc01, bai[5])).body;
  assert.equal(chu.bai_ke, null);
  assert.equal(chu.tien_do, null);
  assert.equal(chu.vi_tri_xem_cu, null);

  for (const nguoi of [null, hvchua, ncc02]) {
    const thu = await moBai(nguoi, bai[1]);
    assert.equal(thu.status, 200);
    assert.equal(thu.body.che_do, 'hoc_thu');
    assert.equal(thu.body.tien_do, null);
    assert.equal(coDuongDanFile(thu.body), false);
    const tuChoi = await moBai(nguoi, bai[3]);
    assert.equal(tuChoi.status, 404);
    assert.equal(tuChoi.body.ma, 'CAN_MUA_KHOA_HOC');
    assert.equal(tuChoi.body.loi, CAN_MUA);
  }
  // Vai trò để trang chọn dải học thử (người cung cấp khác không có nút mua)
  assert.equal((await moBai(ncc02, bai[1])).body.vai_tro_nguoi_xem, 'nguoi_cung_cap_khac');
  assert.equal((await moBai(hvchua, bai[1])).body.vai_tro_nguoi_xem, 'hoc_vien_chua_mua');
});

test('P14-03 Khóa bị ẩn, bị gỡ, người cung cấp bị khóa', async () => {
  try {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_AN, BI_AN_BOI.ADMIN_AN);
    assert.equal((await moBai(hvmua, bai[3])).body.che_do, 'day_du');

    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);
    assert.deepEqual((await moBai(hvmua, bai[3])).body, { khong_kha_dung: true });
    assert.deepEqual((await vaoHoc(hvmua)).body, { khong_kha_dung: true });
    assert.equal((await moBai(ncc01, bai[3])).status, 404);
    assert.equal((await moBai(admin, bai[3])).body.che_do, 'chu_khoa_admin');

    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
    await khoaTaiKhoan(ncc01.id, admin.id_quan_tri_vien);
    assert.deepEqual((await moBai(hvmua, bai[3])).body, { khong_kha_dung: true });
    assert.equal((await moBai(admin, bai[3])).body.che_do, 'chu_khoa_admin');
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
    await moKhoaTaiKhoan(ncc01.id);
  }
});

test('P14-04 Bài đã xóa hoặc không thuộc khóa', async () => {
  for (const idBai of [bai.xoa, bai.khac]) {
    const res = await moBai(hvmua, idBai);
    assert.equal(res.status, 404);
    assert.equal(res.body.ma, undefined);
  }
});

test('P14-05 Phát video theo từng đoạn', async () => {
  const res = await nhiPhan(goi(hvmua, `/api/bai-hoc/${bai[1]}/video`).set('Range', 'bytes=0-99'));
  assert.equal(res.status, 206);
  assert.equal(res.headers['content-range'], 'bytes 0-99/1000');
  assert.equal(res.body.length, 100);
  assert.equal(res.body.subarray(4, 8).toString(), 'ftyp');
  assert.equal(res.headers['cache-control'], 'private');
  assert.equal(JSON.stringify(res.headers).includes(path.basename(duongDan[1])), false);

  // Đoạn giữa file: byte thứ i mang số i chia 256 (file giả của troGiup.js)
  const giua = await nhiPhan(goi(hvmua, `/api/bai-hoc/${bai[1]}/video`).set('Range', 'bytes=500-509'));
  assert.equal(giua.status, 206);
  assert.deepEqual([...giua.body], [244, 245, 246, 247, 248, 249, 250, 251, 252, 253]);
});

test('P14-06 Phát file khi không có quyền', async () => {
  for (const nguoi of [null, hvchua]) {
    assert.equal((await layFile(nguoi, `/api/bai-hoc/${bai[3]}/video`)).status, 404);
    assert.equal((await layFile(nguoi, `/api/bai-hoc/${bai[2]}/tai-lieu`)).status, 404);
  }
  // Sai loại bài, bài đã xóa: 404
  assert.equal((await layFile(hvmua, `/api/bai-hoc/${bai[2]}/video`)).status, 404);
  assert.equal((await layFile(hvmua, `/api/bai-hoc/${bai[1]}/tai-lieu`)).status, 404);
  assert.equal((await layFile(admin, `/api/bai-hoc/${bai.xoa}/tai-lieu`)).status, 404);
  try {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);
    assert.equal((await layFile(ncc01, `/api/bai-hoc/${bai[1]}/video`)).status, 404);
    assert.equal((await layFile(hvmua, `/api/bai-hoc/${bai[1]}/video`)).status, 404);
    assert.equal((await layFile(admin, `/api/bai-hoc/${bai[1]}/video`)).status, 200);
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
  }
  const hocThu = await layFile(null, `/api/bai-hoc/${bai[1]}/video`);
  assert.equal(hocThu.status, 200);
  assert.equal(hocThu.body.length, 1000);
});

test('P14-07 Tải tài liệu với tên file gốc', async () => {
  const xem = await layFile(hvmua, `/api/bai-hoc/${bai[2]}/tai-lieu`);
  assert.equal(xem.status, 200);
  assert.match(xem.headers['content-type'], /^application\/pdf/);
  assert.equal(xem.body.subarray(0, 5).toString(), '%PDF-');
  assert.equal(xem.headers['content-disposition'], undefined);

  const taiVe = await layFile(hvmua, `/api/bai-hoc/${bai[2]}/tai-lieu?tai_ve=1`);
  assert.equal(taiVe.status, 200);
  assert.match(taiVe.headers['content-disposition'], /^attachment; filename="Bai giang CSS\.pdf"/);
  assert.equal(taiVe.body.length, 1000);

  assert.equal((await goi(hvmua, `/api/bai-hoc/${bai[2]}/tai-lieu?tai_ve=2`)).status, 400);
});

test('P14-08 Mở bài ghi tiến độ', async () => {
  await pool.query('DELETE FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc IN (?)', [
    hvmua.id_hoc_vien,
    [bai[1], bai[2]],
  ]);
  const moTaiLieu = await moBai(hvmua, bai[2]);
  assert.deepEqual(moTaiLieu.body.tien_do.bai_da_xong, [bai[2]]);
  assert.equal(moTaiLieu.body.tien_do.phan_tram, 20);
  const moVideo = await moBai(hvmua, bai[1]);
  // "Học đến đây": bài mở gần nhất trong các bài còn lại, tải lại trang không đổi (kế hoạch câu U1)
  assert.equal(moVideo.body.id_bai_hoc_den_day, bai[2]);
  assert.equal((await moBai(hvmua, bai[1])).body.id_bai_hoc_den_day, bai[2]);

  const td2 = await tienDo(hvmua, bai[2]);
  const td1 = await tienDo(hvmua, bai[1]);
  assert.ok(td2.lan_mo_gan_nhat);
  assert.ok(td1.lan_mo_gan_nhat);
  assert.equal(td2.da_hoc_xong, 1);
  assert.equal(td1.da_hoc_xong, 0);
});

test('P14-09 Chủ khóa, admin, học thử không tạo tiến độ', async () => {
  const demTatCa = async () => (await pool.query('SELECT COUNT(*) AS so FROM tien_do_hoc'))[0][0].so;
  const truoc = await demTatCa();
  assert.equal((await moBai(ncc01, bai[2])).status, 200);
  assert.equal((await moBai(admin, bai[2])).status, 200);
  assert.equal((await moBai(hvchua, bai[1])).status, 200);
  assert.equal(await demTatCa(), truoc);

  assert.equal((await guiViTri(hvchua, bai[1], 20)).status, 404);
  assert.equal((await guiViTri(ncc01, bai[1], 20)).status, 403);
  assert.equal((await guiViTri(admin, bai[1], 20)).status, 403);
  assert.equal((await guiViTri(null, bai[1], 20)).status, 401);
  assert.equal(await demTatCa(), truoc);
  const [[dem]] = await pool.query('SELECT COUNT(*) AS so FROM tien_do_hoc WHERE id_hoc_vien = ?', [
    hvchua.id_hoc_vien,
  ]);
  assert.equal(dem.so, 0);
});

test('P14-10 Mốc xem liền mạch', async () => {
  const buoc = [
    [10, 10, 10],
    [20, 20, 20],
    [35, 35, 35],
    [60, 35, 60],
    [30, 35, 30],
  ];
  assert.equal((await tienDo(hvmua, bai[1])).moc_luu_video, null);
  for (const [giay, moc, viTri] of buoc) {
    const res = await guiViTri(hvmua, bai[1], giay);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { da_hoc_xong: false });
    const td = await tienDo(hvmua, bai[1]);
    assert.equal(td.moc_luu_video, moc, `sau ${giay}`);
    assert.equal(td.vi_tri_xem_cu, viTri, `sau ${giay}`);
    assert.equal(td.da_hoc_xong, 0);
  }
  // Mở lại bài: trả vị trí cũ để phát tiếp
  assert.equal((await moBai(hvmua, bai[1])).body.vi_tri_xem_cu, 30);

  // Chỉ bài video; dữ liệu sai: 400
  assert.equal((await guiViTri(hvmua, bai[2], 10)).status, 404);
  assert.equal((await guiViTri(hvmua, bai[4], 10)).status, 404);
  for (const sai of [-1, 1.5, '10', 21601, null]) assert.equal((await guiViTri(hvmua, bai[1], sai)).status, 400);
});

test('P14-11 Học xong video khi mốc đạt 90%', async () => {
  // Lời đáp cho biết bài đã học xong chưa để trang đổi ngay dấu đã học và tiến độ (kế hoạch câu S1)
  for (let giay = 10; giay <= 270; giay += 10) {
    const res = await guiViTri(hvmua, bai[3], giay);
    assert.deepEqual(res.body, { da_hoc_xong: giay === 270 }, `sau ${giay}`);
    assert.equal((await tienDo(hvmua, bai[3])).da_hoc_xong, giay === 270 ? 1 : 0, `sau ${giay}`);
  }
  assert.deepEqual((await guiViTri(hvmua, bai[3], 100)).body, { da_hoc_xong: true });
  assert.equal((await tienDo(hvmua, bai[3])).da_hoc_xong, 1);

  await guiViTri(hvkhac, bai[3], 10);
  assert.deepEqual((await guiViTri(hvkhac, bai[3], 295)).body, { da_hoc_xong: false });
  const td = await tienDo(hvkhac, bai[3]);
  assert.equal(td.da_hoc_xong, 0);
  assert.equal(td.moc_luu_video, 10);
  assert.equal(td.vi_tri_xem_cu, 295);
});

test('P14-12 Tính tiến độ khóa', async () => {
  const k = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: 'P14 Khóa 24 bài' });
  await taoBaiHoc(k, 24);
  const [cacBai] = await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ? ORDER BY so_thu_tu', [k]);
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  await taoDonHang(hv.id_hoc_vien, [{ id: k, gia: 100000 }]);
  for (const { id } of cacBai.slice(0, 5)) {
    await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, 1)', [
      hv.id_hoc_vien,
      id,
    ]);
  }
  const tienDoKhoa = async () =>
    (await goi(hv, '/api/hoc-vien/khoa-hoc-cua-toi')).body.tien_do_hoc.find((t) => t.id === k);
  assert.deepEqual(await tienDoKhoa(), { id: k, ten_khoa_hoc: 'P14 Khóa 24 bài', so_bai: 24, so_bai_xong: 5, phan_tram: 20 });

  await pool.query('UPDATE bai_hoc SET da_xoa = 1 WHERE id IN (?)', [[cacBai[0].id, cacBai[10].id]]);
  const sau = await tienDoKhoa();
  assert.equal(sau.so_bai, 22);
  assert.equal(sau.so_bai_xong, 4);
  assert.equal(sau.phan_tram, 18);
  // Trang chi tiết (Phần 11) tính cùng cách
  assert.equal((await goi(hv, `/api/khoa-hoc/${k}`)).body.tien_do.phan_tram, 18);
});

test('P14-13 Khóa học của tôi và tiến độ học', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const k2 = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: 'P14 K2' });
  const k3 = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: 'P14 K3' });
  const k4 = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: 'P14 K4' });
  for (const k of [k2, k3, k4]) await taoBaiTheoLoai(k, 1, VIDEO);
  await luiThanhToan(await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 100000 }]), 48);
  await luiThanhToan(await taoDonHang(hv.id_hoc_vien, [{ id: k2, gia: 100000 }]), 1);
  await luiThanhToan(await taoDonHang(hv.id_hoc_vien, [{ id: k3, gia: 100000 }]), 72);
  await taoDonHang(hv.id_hoc_vien, [{ id: k4, gia: 100000 }], { daHoanTien: 1, idQuanTriVien: admin.id_quan_tri_vien });
  await datTrangThai(k3, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);

  const res = await goi(hv, '/api/hoc-vien/khoa-hoc-cua-toi');
  assert.equal(res.status, 200);
  assert.deepEqual(
    res.body.khoa_hoc_cua_toi.map((k) => [k.id, k.khong_kha_dung]),
    [
      [k2, false],
      [K1, false],
      [k3, true],
    ],
  );
  assert.deepEqual(
    res.body.tien_do_hoc.map((t) => [t.id, t.so_bai_xong, t.so_bai, t.phan_tram]),
    [
      [k2, 0, 1, 0],
      [K1, 0, 5, 0],
    ],
  );

  const chuaMua = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  assert.deepEqual((await goi(chuaMua, '/api/hoc-vien/khoa-hoc-cua-toi')).body, {
    khoa_hoc_cua_toi: [],
    tien_do_hoc: [],
  });
  assert.equal((await goi(null, '/api/hoc-vien/khoa-hoc-cua-toi')).status, 401);
  assert.equal((await goi(ncc01, '/api/hoc-vien/khoa-hoc-cua-toi')).status, 403);
});

test('P14-14 Người cung cấp được mở khóa, tiến độ còn', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 100000 }]);
  for (const idBai of [bai[2], bai[3]]) {
    await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, 1)', [
      hv.id_hoc_vien,
      idBai,
    ]);
  }
  try {
    await khoaTaiKhoan(ncc01.id, admin.id_quan_tri_vien);
    assert.deepEqual((await vaoHoc(hv)).body, { khong_kha_dung: true });
  } finally {
    await moKhoaTaiKhoan(ncc01.id);
  }
  const vao = await vaoHoc(hv);
  assert.equal(vao.status, 200);
  const res = await moBai(hv, vao.body.id_bai_hoc);
  assert.equal(res.body.che_do, 'day_du');
  assert.equal(res.body.tien_do.so_bai_xong, 2);
});

test('P14-19 Xem video tốc độ 2x', async () => {
  // Xem 2x từ đầu tới hết: vị trí gửi cách nhau đúng 10 giây video
  const cacViTri = viTriGuiKhiXem(0, 300, 2);
  assert.deepEqual(
    cacViTri,
    Array.from({ length: 30 }, (_, i) => (i + 1) * 10),
  );
  const hvNhanh = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  await taoDonHang(hvNhanh.id_hoc_vien, [{ id: K1, gia: 100000 }]);
  for (const giay of cacViTri) {
    await guiViTri(hvNhanh, bai[3], giay);
    assert.equal((await tienDo(hvNhanh, bai[3])).da_hoc_xong, giay >= 270 ? 1 : 0, `sau ${giay}`);
  }

  // Xem 2x tới 10 rồi tua thẳng tới 295: gửi ngay 295, chưa xong
  const hvTua = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  await taoDonHang(hvTua.id_hoc_vien, [{ id: K1, gia: 100000 }]);
  const truocTua = viTriGuiKhiXem(0, 10, 2);
  const sauTua = viTriGuiKhiXem(295, 296, 2, truocTua.at(-1));
  assert.deepEqual([...truocTua, ...sauTua], [10, 295]);
  for (const giay of [...truocTua, ...sauTua]) await guiViTri(hvTua, bai[3], giay);
  assert.equal((await tienDo(hvTua, bai[3])).da_hoc_xong, 0);
});
