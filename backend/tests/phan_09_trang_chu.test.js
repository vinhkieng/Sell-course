// Kiểm thử Phần 9 theo docs/kiem_thu/phan_09_trang_chu.md (các trường hợp tự động).
// Đơn hàng, đánh giá (Phần 13, 16) và khóa tài khoản (Phần 21) chưa làm: chèn thẳng vào ava_test.
// Database ava_test dùng chung cho mọi file kiểm thử, nên đầu mỗi trường hợp đánh dấu đã xóa mọi khóa đang có
// (chỉ trong ava_test) để danh sách khóa và chuyên gia chỉ còn dữ liệu của trường hợp đó; số học viên ở khối ba
// con số thì so theo phần tăng thêm (kế hoạch Phần 9 câu K5).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import config from '../config.js';
import { chepBannerMacDinh } from '../lib/khoiDong.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI, TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import {
  taoNguoiDung,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoDonHang,
  taoBaiHoc,
  taoDanhGia,
  khoaTaiKhoan,
} from './troGiup.js';

const { BI_AN, BI_GO_VINH_VIEN } = TRANG_THAI_KHOA_HOC;
let admin;
let idDanhMuc;

before(async () => {
  admin = await cookieAdmin();
  idDanhMuc = await taoDanhMuc('P9 Danh Mục');
  await fs.rm(config.duongDanBanner, { force: true });
  await chepBannerMacDinh();
});

after(async () => {
  await pool.end();
});

// Ẩn khỏi trang chủ mọi khóa do các trường hợp và các file kiểm thử trước tạo
async function donKhoaCu() {
  await pool.query('UPDATE khoa_hoc SET da_xoa = 1 WHERE da_xoa = 0');
}

const taoNcc = (hoTen) => taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen });
const taoHv = () => taoNguoiDung(VAI_TRO.HOC_VIEN);

// soHocVien học viên mới, mỗi người một đơn 'Đã thanh toán' mua khóa idKhoa
async function choMua(idKhoa, soHocVien) {
  const cacHv = [];
  for (let i = 0; i < soHocVien; i += 1) {
    const hv = await taoHv();
    await taoDonHang(hv.id_hoc_vien, [{ id: idKhoa, gia: 100000 }]);
    cacHv.push(hv);
  }
  return cacHv;
}

async function layTrangChu() {
  const res = await request(app).get('/api/trang-chu');
  assert.equal(res.status, 200);
  return res.body;
}

const ids = (cacKhoa) => cacKhoa.map((k) => k.id);

test('P09-01 Ba con số', async () => {
  await donKhoaCu();
  const truoc = (await layTrangChu()).so_lieu.hoc_vien;

  const a = await taoNcc('Người A');
  const b = await taoNcc('Người B');
  const c = await taoNcc('Người C');
  const a1 = await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc);
  await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc);
  await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { trangThai: BI_AN, biAnBoi: BI_AN_BOI.TU_AN });
  await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { daXoa: 1 });
  const b1 = await taoKhoaHoc(b.id_nguoi_cung_cap, idDanhMuc);
  await taoKhoaHoc(c.id_nguoi_cung_cap, idDanhMuc);
  await khoaTaiKhoan(c.id, admin.id_quan_tri_vien);

  // H1 mua một lần, H2 mua hai đơn: tính 2 người
  await choMua(a1, 1);
  const h2 = await taoHv();
  await taoDonHang(h2.id_hoc_vien, [{ id: a1, gia: 100000 }]);
  await taoDonHang(h2.id_hoc_vien, [{ id: b1, gia: 100000 }]);
  // Không tính: học viên bị khóa, học viên chỉ có lượt đã hoàn tiền (N1), học viên chỉ có đơn 'Hết hạn'
  const [h3] = await choMua(b1, 1);
  await khoaTaiKhoan(h3.id, admin.id_quan_tri_vien);
  const h4 = await taoHv();
  await taoDonHang(h4.id_hoc_vien, [{ id: b1, gia: 100000 }], {
    daHoanTien: 1,
    idQuanTriVien: admin.id_quan_tri_vien,
  });
  const h5 = await taoHv();
  await taoDonHang(h5.id_hoc_vien, [{ id: b1, gia: 100000 }], { trangThai: TRANG_THAI_DON_HANG.HET_HAN });

  const { so_lieu: soLieu } = await layTrangChu();
  assert.equal(soLieu.hoc_vien, truoc + 2);
  // A1, A2, B1; không tính khóa bị ẩn, đã xóa và khóa của C bị khóa tài khoản (N2)
  assert.equal(soLieu.khoa_hoc, 3);
  assert.equal(soLieu.nguoi_cung_cap, 2);
});

test('P09-02 Chỉ hiện khóa hợp lệ', async () => {
  await donKhoaCu();
  const a = await taoNcc('Người A');
  const c = await taoNcc('Người C');
  const hopLe = await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc);
  await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { trangThai: BI_AN, biAnBoi: BI_AN_BOI.TU_AN });
  await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, {
    trangThai: BI_AN,
    biAnBoi: BI_AN_BOI.ADMIN_AN,
    lyDoAn: 'Vi phạm',
  });
  await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { trangThai: BI_GO_VINH_VIEN, lyDoAn: 'Vi phạm' });
  await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { daXoa: 1 });
  await taoKhoaHoc(c.id_nguoi_cung_cap, idDanhMuc);
  await khoaTaiKhoan(c.id, admin.id_quan_tri_vien);

  const trang = await layTrangChu();
  assert.deepEqual(ids(trang.khoa_noi_bat), [hopLe]);
  assert.deepEqual(ids(trang.khoa_moi_nhat), [hopLe]);
});

test('P09-03 Khóa nổi bật theo số học viên', async () => {
  await donKhoaCu();
  const a = await taoNcc('Người A');
  const khoa = async (soHocVien, ngayTruoc) => {
    const id = await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { ngayTruoc });
    await choMua(id, soHocVien);
    return id;
  };
  const k5 = await khoa(5, 10);
  const k4 = await khoa(4, 10);
  const k3Cu = await khoa(3, 5);
  const k3Moi = await khoa(3, 1);
  await khoa(1, 0);
  await khoa(0, 0);

  const { khoa_noi_bat: noiBat } = await layTrangChu();
  assert.deepEqual(ids(noiBat), [k5, k4, k3Moi, k3Cu]);
  assert.deepEqual(
    noiBat.map((k) => k.so_hoc_vien),
    [5, 4, 3, 3],
  );
});

test('P09-04 Số học viên của khóa', async () => {
  await donKhoaCu();
  const a = await taoNcc('Người A');
  const x = await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc);
  const h1 = await taoHv();
  await taoDonHang(h1.id_hoc_vien, [{ id: x, gia: 100000 }]);
  await taoDonHang(h1.id_hoc_vien, [{ id: x, gia: 100000 }]);
  const h2 = await taoHv();
  await taoDonHang(h2.id_hoc_vien, [{ id: x, gia: 100000 }], {
    daHoanTien: 1,
    idQuanTriVien: admin.id_quan_tri_vien,
  });
  const h3 = await taoHv();
  await taoDonHang(h3.id_hoc_vien, [{ id: x, gia: 100000 }], { trangThai: TRANG_THAI_DON_HANG.HET_HAN });

  const { khoa_noi_bat: noiBat } = await layTrangChu();
  assert.equal(noiBat.find((k) => k.id === x).so_hoc_vien, 1);
});

test('P09-05 Khóa mới nhất và nhãn "MỚI"', async () => {
  await donKhoaCu();
  const a = await taoNcc('Người A');
  const cacKhoa = [];
  for (const ngayTruoc of [30, 20, 8, 3, 0]) {
    cacKhoa.push(await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { ngayTruoc }));
  }
  const [k30, k20, k8, k3, k0] = cacKhoa;

  const { khoa_moi_nhat: moiNhat } = await layTrangChu();
  assert.deepEqual(ids(moiNhat), [k0, k3, k8, k20]);
  assert.deepEqual(
    moiNhat.map((k) => k.la_moi),
    [true, true, false, false],
  );
  assert.ok(moiNhat.every((k) => k.ngay_tao));
  assert.ok(!ids(moiNhat).includes(k30));
});

test('P09-06 Dữ liệu thẻ khóa học', async () => {
  await donKhoaCu();
  const a = await taoNcc('Trần Thị Bích');
  const idDm = await taoDanhMuc('P9 Lập Trình');
  const x = await taoKhoaHoc(a.id_nguoi_cung_cap, idDm, { ten: 'Lập trình web', giaBan: 299000, ngayTruoc: 1 });
  const y = await taoKhoaHoc(a.id_nguoi_cung_cap, idDm, { ten: 'Khóa Y', ngayTruoc: 2 });
  await taoBaiHoc(x, 4);
  await taoBaiHoc(x, 1, { daXoa: 1 });

  // Hai đánh giá hợp lệ 5 và 4 sao
  const [h1, h2, h3, h5] = await choMua(x, 4);
  await taoDanhGia(h1.id_hoc_vien, x, 5);
  await taoDanhGia(h2.id_hoc_vien, x, 4);
  // Không tính (Phần 16 mục 16.4): bị admin ẩn, lượt đã hoàn tiền, người viết bị khóa, người viết chưa mua
  await taoDanhGia(h3.id_hoc_vien, x, 1, { biAn: true, idQuanTriVien: admin.id_quan_tri_vien });
  const h4 = await taoHv();
  await taoDonHang(h4.id_hoc_vien, [{ id: x, gia: 299000 }], {
    daHoanTien: 1,
    idQuanTriVien: admin.id_quan_tri_vien,
  });
  await taoDanhGia(h4.id_hoc_vien, x, 1);
  await taoDanhGia(h5.id_hoc_vien, x, 1);
  await khoaTaiKhoan(h5.id, admin.id_quan_tri_vien);
  const h6 = await taoHv();
  await taoDanhGia(h6.id_hoc_vien, x, 1);

  const { khoa_moi_nhat: moiNhat } = await layTrangChu();
  const theX = moiNhat.find((k) => k.id === x);
  assert.equal(theX.ten_danh_muc, 'P9 Lập Trình');
  assert.equal(theX.ten_khoa_hoc, 'Lập trình web');
  assert.equal(theX.ho_ten_nguoi_cung_cap, 'Trần Thị Bích');
  assert.equal(theX.so_bai, 4);
  // h1, h2, h3, h5 (học viên bị khóa vẫn tính trong số học viên của khóa, mục 9.4); h4 đã hoàn tiền
  assert.equal(theX.so_hoc_vien, 4);
  assert.equal(theX.diem_trung_binh, 4.5);
  assert.equal(theX.so_danh_gia, 2);
  assert.equal(theX.gia_ban, 299000);
  assert.equal(theX.anh_bia, null);

  const theY = moiNhat.find((k) => k.id === y);
  assert.equal(theY.diem_trung_binh, null);
  assert.equal(theY.so_danh_gia, 0);
});

test('P09-07 Chuyên gia đủ điều kiện', async () => {
  await donKhoaCu();
  // A: 5 học viên ở khóa đang bán + 4 ở khóa bị ẩn = 9; khóa bị gỡ 10 học viên không tính (N3)
  const a = await taoNcc('Người A');
  await choMua(await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc), 5);
  await choMua(await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { trangThai: BI_AN, biAnBoi: BI_AN_BOI.TU_AN }), 4);
  await choMua(
    await taoKhoaHoc(a.id_nguoi_cung_cap, idDanhMuc, { trangThai: BI_GO_VINH_VIEN, lyDoAn: 'Vi phạm' }),
    10,
  );
  const b = await taoNcc('Người B');
  await choMua(await taoKhoaHoc(b.id_nguoi_cung_cap, idDanhMuc), 7);
  // C bị khóa tài khoản, D không có khóa đang bán
  const c = await taoNcc('Người C');
  await choMua(await taoKhoaHoc(c.id_nguoi_cung_cap, idDanhMuc), 20);
  await khoaTaiKhoan(c.id, admin.id_quan_tri_vien);
  const d = await taoNcc('Người D');
  await choMua(await taoKhoaHoc(d.id_nguoi_cung_cap, idDanhMuc, { trangThai: BI_AN, biAnBoi: BI_AN_BOI.TU_AN }), 15);
  // E 12 học viên: đứng trên A (9) vì khóa bị gỡ của A không tính; A đứng trên B (7) vì khóa bị ẩn của A có tính
  const e = await taoNcc('Người E');
  await choMua(await taoKhoaHoc(e.id_nguoi_cung_cap, idDanhMuc), 12);

  const { chuyen_gia: chuyenGia } = await layTrangChu();
  assert.deepEqual(chuyenGia, [
    { id: e.id, ho_ten: 'Người E', anh_dai_dien: null },
    { id: a.id, ho_ten: 'Người A', anh_dai_dien: null },
    { id: b.id, ho_ten: 'Người B', anh_dai_dien: null },
  ]);
});

test('P09-14 Nhiều hơn 6 chuyên gia thì trả đủ, đúng thứ tự', async () => {
  await donKhoaCu();
  // Số học viên của 8 người theo thứ tự tham gia; bằng nhau thì người tham gia trước đứng trước
  const cacNguoi = [];
  for (const [i, soHocVien] of [1, 3, 0, 2, 3, 0, 1, 4].entries()) {
    const ncc = await taoNcc(`Chuyên gia ${i + 1}`);
    await choMua(await taoKhoaHoc(ncc.id_nguoi_cung_cap, idDanhMuc), soHocVien);
    cacNguoi.push(ncc);
  }

  const { chuyen_gia: chuyenGia } = await layTrangChu();
  assert.deepEqual(
    chuyenGia.map((ng) => ng.id),
    [7, 1, 4, 3, 0, 6, 2, 5].map((i) => cacNguoi[i].id),
  );
});

test('P09-08 Danh mục ở trang chủ', async () => {
  const trang = await layTrangChu();
  const menu = await request(app).get('/api/danh-muc/menu');
  assert.equal(menu.status, 200);
  assert.ok(trang.danh_muc.length > 0);
  assert.deepEqual(trang.danh_muc, menu.body);
});

const MAU_DUONG_ANH_BANNER =
  /^\/api\/anh\/anh_banner\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.png$/;

test('P09-10 Danh sách banner', async () => {
  const macDinh = JSON.parse(await fs.readFile(path.join(config.thuMucMacDinh, 'banner.json'), 'utf8'));
  const res = await request(app).get('/api/trang-chu/banner');
  assert.equal(res.status, 200);
  assert.equal(res.body.cac_banner.length, 3);
  for (const [i, banner] of res.body.cac_banner.entries()) {
    assert.match(banner.anh, MAU_DUONG_ANH_BANNER);
    assert.equal(banner.duong_dan, '/khoa-hoc');
    assert.equal(banner.chu_thay_the, macDinh.cac_banner[i].chu_thay_the);
    const anh = await request(app).get(banner.anh);
    assert.equal(anh.status, 200);
    assert.match(anh.headers['content-type'], /^image\/png/);
    const goc = await fs.stat(path.join(config.thuMucMacDinh, 'anh_banner', macDinh.cac_banner[i].anh));
    assert.equal(anh.body.length, goc.size);
  }

  const banDau = await fs.readFile(config.duongDanBanner, 'utf8');
  const [dau, giua] = JSON.parse(banDau).cac_banner;
  // Sắp theo thu_tu; bỏ qua mục có địa chỉ ra trang khác hoặc ảnh sai mẫu tên
  await fs.writeFile(
    config.duongDanBanner,
    JSON.stringify({
      cac_banner: [
        { ...dau, thu_tu: 5 },
        { ...giua, thu_tu: 2 },
        { ...dau, duong_dan: 'https://trang-la.com', thu_tu: 1 },
        { ...dau, duong_dan: '//trang-la.com', thu_tu: 1 },
        { ...dau, anh: 'anh_banner/../chinh_sach.json', thu_tu: 1 },
      ],
    }),
  );
  const sap = await request(app).get('/api/trang-chu/banner');
  assert.deepEqual(
    sap.body.cac_banner.map((b) => b.anh),
    [`/api/anh/${giua.anh}`, `/api/anh/${dau.anh}`],
  );

  // Danh sách rỗng thì trả rỗng; file hỏng thì báo lỗi 500 (trang ẩn khối banner)
  await fs.writeFile(config.duongDanBanner, '{"cac_banner":[]}');
  assert.deepEqual((await request(app).get('/api/trang-chu/banner')).body, { cac_banner: [] });
  await fs.writeFile(config.duongDanBanner, 'không phải JSON');
  assert.equal((await request(app).get('/api/trang-chu/banner')).status, 500);

  await fs.writeFile(config.duongDanBanner, banDau);
});

test('P09-11 Máy chủ chép banner mặc định khi chưa có', async () => {
  await fs.rm(config.duongDanBanner, { force: true });
  assert.equal(await chepBannerMacDinh(), true);
  const daChep = JSON.parse(await fs.readFile(config.duongDanBanner, 'utf8')).cac_banner;
  assert.deepEqual(
    daChep.map((b) => b.thu_tu),
    [1, 2, 3],
  );
  for (const banner of daChep) {
    assert.match(`/api/anh/${banner.anh}`, MAU_DUONG_ANH_BANNER);
    await fs.access(path.join(config.thuMucLuuTru, banner.anh));
  }

  // Đã có thì giữ nguyên, không ghi đè banner admin đã thay
  await fs.writeFile(config.duongDanBanner, '{"da_sua":true}');
  assert.equal(await chepBannerMacDinh(), false);
  assert.equal(await fs.readFile(config.duongDanBanner, 'utf8'), '{"da_sua":true}');

  await fs.writeFile(config.duongDanBanner, JSON.stringify({ cac_banner: daChep }));
});
