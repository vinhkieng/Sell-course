// Kiểm thử Phần 13 theo docs/kiem_thu/phan_13_dat_hang_thanh_toan.md (các trường hợp tự động).
// Database ava_test dùng chung cho mọi file kiểm thử nên tên tài khoản và mã giới thiệu ở đây có tiền tố "p13".
// Dùng VNPay giả: scripts/kiemThu.js đặt 4 dòng VNP_ giả, kiểm thử tự tính lại chữ ký bằng khóa giả đó.
// Đợt 1: xem trước đơn, tạo đơn, đường dẫn VNPay, đơn hết hạn, thiếu cấu hình, chặn vai trò.
// Đợt 2: trình duyệt quay về, IPN, kiểm tra lại (querydr giả qua vnpayGia), lịch sử và chi tiết đơn.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import config from '../config.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI, TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import { dungMaDon, maGuiVnpay } from '../lib/maDon.js';
import { chuyenDonQuaHan } from '../chuc_nang/don_hang/donHang.xuLy.js';
import { vnpayGia } from '../lib/vnpay.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, cookieAdmin, taoDanhMuc, taoKhoaHoc, taoDonHang, khoaTaiKhoan } from './troGiup.js';

const THIEU_HO_SO = 'Hồ sơ của bạn còn thiếu họ tên hoặc số điện thoại. Vui lòng cập nhật hồ sơ để thanh toán.';

let hv01, hv02, hv03, ncc01, admin;
let K1, K2, K3, K6, K9;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// hv01 đủ hồ sơ (mã P13HV001), hv02 thiếu số điện thoại, hv03 học viên khác (mã P13HV003).
// ncc01 (mã P13NCC01): K1 299.000, K2 450.000 đang bán; K3 tự ẩn; K6 đã xóa; K9 hv01 đã mua.
// ==========================================
before(async () => {
  admin = await cookieAdmin();
  hv01 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p13hv01', hoTen: 'Nguyễn Văn An' });
  hv02 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p13hv02', hoTen: 'Lê Thị Hai' });
  hv03 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p13hv03', hoTen: 'Phạm Ba' });
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p13ncc01', hoTen: 'Trần Thị Bích' });
  await pool.query("UPDATE nguoi_dung SET so_dien_thoai = '0901234567', ma_gioi_thieu = 'P13HV001' WHERE id = ?", [
    hv01.id,
  ]);
  await pool.query("UPDATE nguoi_dung SET so_dien_thoai = '0907654321', ma_gioi_thieu = 'P13HV003' WHERE id = ?", [
    hv03.id,
  ]);
  await pool.query("UPDATE nguoi_dung SET ma_gioi_thieu = 'P13NCC01' WHERE id = ?", [ncc01.id]);

  const dm = await taoDanhMuc('P13 Lập trình');
  const tao = (tuyChon) => taoKhoaHoc(ncc01.id_nguoi_cung_cap, dm, tuyChon);
  K1 = await tao({ ten: 'P13 K1', giaBan: 299000 });
  K2 = await tao({ ten: 'P13 K2', giaBan: 450000 });
  K3 = await tao({ ten: 'P13 K3', trangThai: TRANG_THAI_KHOA_HOC.BI_AN, biAnBoi: BI_AN_BOI.TU_AN });
  K6 = await tao({ ten: 'P13 K6', daXoa: 1 });
  K9 = await tao({ ten: 'P13 K9' });
  await taoDonHang(hv01.id_hoc_vien, [{ id: K9, gia: 100000 }]);

  // Dữ liệu đợt 2: hv04 cho lịch sử 12 đơn, K5 nằm thêm trong giỏ, K7 cho đơn có khóa vừa bị ẩn
  hv04 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p13hv04', hoTen: 'Võ Bốn' });
  await pool.query("UPDATE nguoi_dung SET so_dien_thoai = '0904444444' WHERE id = ?", [hv04.id]);
  K5 = await tao({ ten: 'P13 K5', giaBan: 150000 });
  K7 = await tao({ ten: 'P13 K7', giaBan: 200000 });
});

after(() => pool.end());

const gui = (phuongThuc, duongDan, nguoiDung, duLieu, cookieThem) => {
  let yc = request(app)[phuongThuc](`/api${duongDan}`);
  if (phuongThuc !== 'get') yc = yc.set('Origin', ORIGIN_HOP_LE);
  const cacCookie = [nguoiDung?.cookie, cookieThem].filter(Boolean);
  if (cacCookie.length) yc = yc.set('Cookie', cacCookie.join('; '));
  return duLieu === undefined ? yc : yc.send(duLieu);
};

// Luôn gửi phương thức (mặc định VNPay); ca thiếu hẳn trường này ở P13-31 gọi thẳng gui
const taoDon = (nguoiDung, khoa, { ghiChu, tu = 'gio', cookie, phuongThuc = 'vnpay' } = {}) =>
  gui('post', '/don-hang', nguoiDung, { khoa, ghi_chu: ghiChu, tu, phuong_thuc: phuongThuc }, cookie);

const demDon = async (idHocVien) => {
  const [[dong]] = await pool.query('SELECT COUNT(*) AS so FROM don_hang WHERE id_hoc_vien = ?', [idHocVien]);
  return dong.so;
};

// Đơn mới nhất của học viên kèm các mốc giờ dạng VNPay đọc thẳng từ MySQL
async function donMoiNhat(idHocVien) {
  const [[don]] = await pool.query(
    `SELECT id, tong_tien, trang_thai, ghi_chu, ngay_gui_cong_thanh_toan, DATE_FORMAT(ngay_tao, '%y%m%d') AS ngay_ma_don,
            DATE_FORMAT(ngay_gui_cong_thanh_toan, '%Y%m%d%H%i%s') AS ngay_gui,
            DATE_FORMAT(ngay_tao + INTERVAL 30 MINUTE, '%Y%m%d%H%i%s') AS het_han
       FROM don_hang WHERE id_hoc_vien = ? ORDER BY id DESC LIMIT 1`,
    [idHocVien],
  );
  return don;
}

const chiTietDon = async (idDon) =>
  (
    await pool.query(
      'SELECT id_khoa_hoc, ten_khoa_hoc, gia, nguon_ban, ti_le_chia FROM chi_tiet_don_hang WHERE id_don_hang = ? ORDER BY id_khoa_hoc',
      [idDon],
    )
  )[0];

// Cookie ava_gioi_thieu có chữ ký, ký giống cookie-parser như kiểm thử Phần 11 (kế hoạch Phần 11 câu K9).
// ghiNho: { id khóa: [mã, số giờ trước] }; "luc" lấy bằng giờ MySQL.
async function cookieGioiThieu(ghiNho) {
  const noiDung = {};
  for (const [idKhoa, [ma, gioTruoc]] of Object.entries(ghiNho)) {
    const [[dong]] = await pool.query("SELECT DATE_FORMAT(NOW() - INTERVAL ? HOUR, '%Y-%m-%d %H:%i:%s') AS luc", [
      gioTruoc,
    ]);
    noiDung[idKhoa] = { ma, luc: dong.luc };
  }
  const giaTri = `j:${JSON.stringify(noiDung)}`;
  const chuKy = createHmac('sha256', config.cookieSecret).update(giaTri).digest('base64').replace(/=+$/, '');
  return `ava_gioi_thieu=${encodeURIComponent(`s:${giaTri}.${chuKy}`)}`;
}

// ==========================================
// P13-01 XEM TRƯỚC ĐƠN
// ==========================================
test('P13-01 Xem trước đơn', async () => {
  const soDonTruoc = await demDon(hv01.id_hoc_vien);
  const res = await gui('get', `/dat-hang/xem-truoc?khoa=${K1},${K2},${K3},${K9},${K6},999999`, hv01);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.nguoi_dat, { ho_ten: 'Nguyễn Văn An', gmail: 'p13hv01@gmail.com', so_dien_thoai: '0901234567' });
  assert.equal(res.body.ho_so_du, true);
  assert.deepEqual(
    res.body.khoa_hoc.map((k) => [k.id, k.ten_khoa_hoc, k.gia_ban]),
    [
      [K1, 'P13 K1', 299000],
      [K2, 'P13 K2', 450000],
    ],
  );
  assert.ok(!('ma_nguoi_cung_cap' in res.body.khoa_hoc[0]), 'không trả mã giới thiệu của người cung cấp');
  // K3 bị ẩn, K6 đã xóa: không còn bán; K9 đã sở hữu; id 999999 không có thì bỏ, không báo
  assert.deepEqual(res.body.khoa_bi_bo, [
    { id: K3, ten_khoa_hoc: 'P13 K3', ly_do: 'khong_con_ban' },
    { id: K9, ten_khoa_hoc: 'P13 K9', ly_do: 'da_so_huu' },
    { id: K6, ten_khoa_hoc: 'P13 K6', ly_do: 'khong_con_ban' },
  ]);
  assert.equal(res.body.ten_cong, 'VNPay');
  assert.equal(await demDon(hv01.id_hoc_vien), soDonTruoc, 'không ghi gì vào database');

  // Đi từ "Mua ngay"; hồ sơ thiếu số điện thoại thì ho_so_du = false
  const muaNgay = await gui('get', `/dat-hang/xem-truoc?mua_ngay=${K1}`, hv02);
  assert.equal(muaNgay.status, 200);
  assert.deepEqual(muaNgay.body.khoa_hoc.map((k) => k.id), [K1]);
  assert.equal(muaNgay.body.ho_so_du, false);
  assert.equal(muaNgay.body.nguoi_dat.so_dien_thoai, null);

  // Sai dạng: không có tham số, có cả hai, chữ lạ
  for (const q of ['', `?khoa=${K1}&mua_ngay=${K1}`, '?khoa=abc', '?mua_ngay=0']) {
    assert.equal((await gui('get', `/dat-hang/xem-truoc${q}`, hv01)).status, 400, q);
  }
});

// ==========================================
// P13-02 TẠO ĐƠN HỢP LỆ
// ==========================================
test('P13-02 Tạo đơn hợp lệ', async () => {
  const res = await taoDon(
    hv01,
    [
      { id: K1, gia: 299000 },
      { id: K2, gia: 450000 },
    ],
    { ghiChu: '  ' },
  );
  assert.equal(res.status, 201);
  assert.ok(res.body.duong_dan_thanh_toan.startsWith(`${config.vnpay.url}?`));
  const don = await donMoiNhat(hv01.id_hoc_vien);
  assert.equal(don.tong_tien, 749000);
  assert.equal(don.trang_thai, TRANG_THAI_DON_HANG.CHO_THANH_TOAN);
  assert.equal(don.ghi_chu, null);
  assert.ok(don.ngay_gui_cong_thanh_toan);
  const [[cong]] = await pool.query('SELECT id_cong_thanh_toan FROM don_hang WHERE id = ?', [don.id]);
  assert.equal(cong.id_cong_thanh_toan, 1);
  assert.deepEqual(await chiTietDon(don.id), [
    { id_khoa_hoc: K1, ten_khoa_hoc: 'P13 K1', gia: 299000, nguon_ban: 'Tự nhiên', ti_le_chia: 60 },
    { id_khoa_hoc: K2, ten_khoa_hoc: 'P13 K2', gia: 450000, nguon_ban: 'Tự nhiên', ti_le_chia: 60 },
  ]);
});

// ==========================================
// P13-03 THAM SỐ VÀ CHỮ KÝ ĐƯỜNG DẪN VNPAY
// Tự tính lại chữ ký bằng URLSearchParams (mã hóa dấu cách thành "+"), độc lập với lib/vnpay.js.
// ==========================================
test('P13-03 Tham số và chữ ký đường dẫn VNPay', async () => {
  const res = await taoDon(
    hv01,
    [
      { id: K1, gia: 299000 },
      { id: K2, gia: 450000 },
    ],
    { ghiChu: 'Nhắn riêng cho AVA' },
  );
  assert.equal(res.status, 201);
  const don = await donMoiNhat(hv01.id_hoc_vien);
  const maDon = dungMaDon(don.id, don.ngay_ma_don);
  const duongDan = new URL(res.body.duong_dan_thanh_toan);
  const thamSo = Object.fromEntries(duongDan.searchParams);

  assert.deepEqual(
    { ...thamSo, vnp_SecureHash: undefined },
    {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: config.vnpay.tmnCode,
      vnp_Amount: '74900000',
      vnp_CurrCode: 'VND',
      vnp_TxnRef: maGuiVnpay(maDon),
      vnp_OrderInfo: `Thanh toan don hang ${maGuiVnpay(maDon)}`,
      vnp_OrderType: 'other',
      vnp_Locale: 'vn',
      vnp_ReturnUrl: `${config.clientOrigin}/thanh-toan/ket-qua`,
      vnp_IpAddr: '127.0.0.1',
      vnp_CreateDate: don.ngay_gui,
      vnp_ExpireDate: don.het_han,
      vnp_SecureHash: undefined,
    },
  );
  assert.match(maDon, /^AVA-\d{6}-\d{4,}$/);

  const conLai = Object.entries(thamSo)
    .filter(([ten]) => ten !== 'vnp_SecureHash')
    .sort(([a], [b]) => (a < b ? -1 : 1));
  const chuKy = createHmac('sha512', config.vnpay.hashSecret)
    .update(new URLSearchParams(conLai).toString())
    .digest('hex');
  assert.equal(thamSo.vnp_SecureHash, chuKy);
  assert.ok(duongDan.search.includes('vnp_OrderInfo=Thanh+toan+don+hang+'), 'dấu cách thành +');

  // Không gửi họ tên, Gmail, số điện thoại, ghi chú
  const toanBo = decodeURIComponent(res.body.duong_dan_thanh_toan.replace(/\+/g, ' '));
  for (const chu of ['Nguyễn Văn An', 'p13hv01@gmail.com', '0901234567', 'Nhắn riêng']) {
    assert.ok(!toanBo.includes(chu), chu);
  }
});

// ==========================================
// P13-04 ĐƠN CHỜ CŨ THÀNH HẾT HẠN KHI TẠO ĐƠN MỚI
// ==========================================
test('P13-04 Đơn chờ cũ thành hết hạn khi tạo đơn mới', async () => {
  assert.equal((await taoDon(hv01, [{ id: K1, gia: 299000 }])).status, 201);
  const donCu = await donMoiNhat(hv01.id_hoc_vien);
  assert.equal(donCu.trang_thai, TRANG_THAI_DON_HANG.CHO_THANH_TOAN);
  assert.equal((await taoDon(hv01, [{ id: K2, gia: 450000 }])).status, 201);
  const donMoi = await donMoiNhat(hv01.id_hoc_vien);
  assert.notEqual(donMoi.id, donCu.id);
  assert.equal(donMoi.trang_thai, TRANG_THAI_DON_HANG.CHO_THANH_TOAN);
  const [[cu]] = await pool.query('SELECT trang_thai FROM don_hang WHERE id = ?', [donCu.id]);
  assert.equal(cu.trang_thai, TRANG_THAI_DON_HANG.HET_HAN);
  const [[cho]] = await pool.query('SELECT COUNT(*) AS so FROM don_hang WHERE id_hoc_vien = ? AND trang_thai = ?', [
    hv01.id_hoc_vien,
    TRANG_THAI_DON_HANG.CHO_THANH_TOAN,
  ]);
  assert.equal(cho.so, 1);
});

// ==========================================
// P13-05 ĐƠN CÓ THAY ĐỔI
// ==========================================
test('P13-05 Đơn có thay đổi', async () => {
  await pool.query('UPDATE khoa_hoc SET gia_ban = 349000 WHERE id = ?', [K1]);
  try {
    const soDonTruoc = await demDon(hv01.id_hoc_vien);
    const res = await taoDon(hv01, [
      { id: K1, gia: 299000 },
      { id: K3, gia: 100000 },
      { id: K9, gia: 100000 },
    ]);
    assert.equal(res.status, 409);
    assert.equal(res.body.ma, 'DON_THAY_DOI');
    assert.equal(res.body.loi, 'Đơn hàng có thay đổi, vui lòng xem lại trước khi thanh toán.');
    assert.deepEqual(
      res.body.khoa_hoc.map((k) => [k.id, k.gia_ban]),
      [[K1, 349000]],
    );
    assert.deepEqual(res.body.doi_gia, [{ id: K1, gia_cu: 299000, gia_moi: 349000 }]);
    assert.deepEqual(res.body.khoa_bi_bo, [
      { id: K3, ten_khoa_hoc: 'P13 K3', ly_do: 'khong_con_ban' },
      { id: K9, ten_khoa_hoc: 'P13 K9', ly_do: 'da_so_huu' },
    ]);
    assert.equal(await demDon(hv01.id_hoc_vien), soDonTruoc, 'không có đơn nào được tạo');

    // Chỉ đổi giá cũng là thay đổi; gửi đúng giá mới thì tạo được
    assert.equal((await taoDon(hv01, [{ id: K1, gia: 299000 }])).status, 409);
    // id không có: cũng chưa tạo đơn
    const khongCo = await taoDon(hv01, [{ id: 999999, gia: 100000 }]);
    assert.equal(khongCo.status, 409);
    assert.deepEqual(khongCo.body.khoa_hoc, []);
    assert.equal(await demDon(hv01.id_hoc_vien), soDonTruoc);
    assert.equal((await taoDon(hv01, [{ id: K1, gia: 349000 }])).status, 201);
  } finally {
    await pool.query('UPDATE khoa_hoc SET gia_ban = 299000 WHERE id = ?', [K1]);
  }
});

// ==========================================
// P13-06 HỒ SƠ THIẾU THÔNG TIN
// ==========================================
test('P13-06 Hồ sơ thiếu thông tin', async () => {
  const res = await taoDon(hv02, [{ id: K1, gia: 299000 }]);
  assert.equal(res.status, 400);
  assert.equal(res.body.loi, THIEU_HO_SO);
  assert.equal(await demDon(hv02.id_hoc_vien), 0);

  // Dữ liệu sai dạng: không khóa nào, trùng id, "Mua ngay" hai khóa, ghi chú quá 500 ký tự.
  // Bộ nào cũng có phương thức đúng để 400 là do đúng chỗ sai đang thử.
  const sai = [
    { khoa: [], tu: 'gio' },
    { khoa: [{ id: K1, gia: 1 }, { id: K1, gia: 1 }], tu: 'gio' },
    { khoa: [{ id: K1, gia: 299000 }, { id: K2, gia: 450000 }], tu: 'mua_ngay' },
    { khoa: [{ id: K1, gia: 299000 }], tu: 'gio', ghi_chu: 'a'.repeat(501) },
    { khoa: [{ id: K1, gia: 299000 }], tu: 'khac' },
  ];
  for (const duLieu of sai) {
    const res = await gui('post', '/don-hang', hv01, { ...duLieu, phuong_thuc: 'vnpay' });
    assert.equal(res.status, 400);
    assert.equal(res.body.cac_o?.phuong_thuc, undefined);
  }
});

// ==========================================
// P13-07 NGUỒN BÁN VÀ MỨC CHIA
// ==========================================
test('P13-07 Nguồn bán và mức chia', async () => {
  const hai = [
    { id: K1, gia: 299000 },
    { id: K2, gia: 450000 },
  ];
  // Lần một: K1 link chủ khóa 1 giờ trước, K2 link học viên khác 1 giờ trước
  let cookie = await cookieGioiThieu({ [K1]: ['P13NCC01', 1], [K2]: ['P13HV003', 1] });
  assert.equal((await taoDon(hv01, hai, { cookie })).status, 201);
  let ct = await chiTietDon((await donMoiNhat(hv01.id_hoc_vien)).id);
  assert.deepEqual(
    ct.map((d) => [d.id_khoa_hoc, d.nguon_ban, d.ti_le_chia]),
    [
      [K1, 'Giới thiệu', 90],
      [K2, 'Học viên giới thiệu', 60],
    ],
  );

  // Lần hai: link của chính người mua
  cookie = await cookieGioiThieu({ [K1]: ['P13HV001', 1] });
  assert.equal((await taoDon(hv01, [hai[0]], { cookie })).status, 201);
  ct = await chiTietDon((await donMoiNhat(hv01.id_hoc_vien)).id);
  assert.deepEqual([ct[0].nguon_ban, ct[0].ti_le_chia], ['Tự nhiên', 60]);

  // Lần ba: link chủ khóa đã quá 24 giờ
  cookie = await cookieGioiThieu({ [K1]: ['P13NCC01', 25] });
  assert.equal((await taoDon(hv01, [hai[0]], { cookie })).status, 201);
  ct = await chiTietDon((await donMoiNhat(hv01.id_hoc_vien)).id);
  assert.deepEqual([ct[0].nguon_ban, ct[0].ti_le_chia], ['Tự nhiên', 60]);
});

// ==========================================
// P13-18 THIẾU CẤU HÌNH VNPAY
// ==========================================
test('P13-18 Thiếu cấu hình VNPay', async () => {
  const maCu = config.vnpay.tmnCode;
  config.vnpay.tmnCode = '';
  try {
    const soDonTruoc = await demDon(hv01.id_hoc_vien);
    const res = await taoDon(hv01, [{ id: K1, gia: 299000 }]);
    assert.equal(res.status, 500);
    assert.equal(res.body.loi, 'Máy chủ chưa cấu hình VNPay: thiếu dòng VNP_TMN_CODE trong file backend/.env.');
    assert.equal(await demDon(hv01.id_hoc_vien), soDonTruoc, 'không ghi đơn dở');
  } finally {
    config.vnpay.tmnCode = maCu;
  }
});

// ==========================================
// P13-31 PHƯƠNG THỨC THANH TOÁN
// ==========================================
test('P13-31 Phương thức thanh toán', async () => {
  // hv01 có sẵn một đơn đang chờ để thấy gửi sai không chuyển đơn này sang "Hết hạn"
  assert.equal((await taoDon(hv01, [{ id: K1, gia: 299000 }])).status, 201);
  const donCho = await donMoiNhat(hv01.id_hoc_vien);
  const soDonTruoc = await demDon(hv01.id_hoc_vien);
  const demChiTiet = async () => {
    const [[dong]] = await pool.query('SELECT COUNT(*) AS so FROM chi_tiet_don_hang');
    return dong.so;
  };
  const soChiTietTruoc = await demChiTiet();

  const CHUA_CHON = 'Vui lòng chọn phương thức thanh toán';
  const CHUA_HO_TRO = 'Phương thức này chưa được hỗ trợ.';
  const khoa = [{ id: K1, gia: 299000 }];
  const cacBo = [
    [{ khoa, tu: 'gio' }, CHUA_CHON],
    [{ khoa, tu: 'gio', phuong_thuc: null }, CHUA_CHON],
    [{ khoa, tu: 'gio', phuong_thuc: 'momo' }, CHUA_HO_TRO],
    [{ khoa, tu: 'gio', phuong_thuc: 'chuyen_khoan' }, CHUA_HO_TRO],
    [{ khoa, tu: 'gio', phuong_thuc: 'VNPAY' }, CHUA_HO_TRO],
    [{ khoa, tu: 'gio', phuong_thuc: 1 }, CHUA_HO_TRO],
  ];
  for (const [duLieu, cau] of cacBo) {
    const res = await gui('post', '/don-hang', hv01, duLieu);
    assert.equal(res.status, 400, JSON.stringify(duLieu.phuong_thuc));
    assert.equal(res.body.cac_o.phuong_thuc, cau);
  }
  assert.equal(await demDon(hv01.id_hoc_vien), soDonTruoc, 'không có đơn mới');
  assert.equal(await demChiTiet(), soChiTietTruoc, 'không có dòng chi tiết đơn mới');
  const [[don]] = await pool.query('SELECT trang_thai FROM don_hang WHERE id = ?', [donCho.id]);
  assert.equal(don.trang_thai, TRANG_THAI_DON_HANG.CHO_THANH_TOAN, 'đơn chờ cũ giữ nguyên');

  // Hồ sơ thiếu mà không gửi phương thức: báo phương thức trước, chưa tới bước kiểm hồ sơ
  const thieu = await gui('post', '/don-hang', hv02, { khoa, tu: 'gio' });
  assert.equal(thieu.status, 400);
  assert.equal(thieu.body.cac_o.phuong_thuc, CHUA_CHON);
  assert.notEqual(thieu.body.loi, THIEU_HO_SO);

  assert.equal((await taoDon(hv01, khoa)).status, 201);
});

// ==========================================
// P13-22 ĐƠN HẾT HẠN (phần việc chạy mỗi phút; phần GET /api/don-hang làm ở đợt 2)
// ==========================================
test('P13-22 Đơn hết hạn: việc chạy mỗi phút', async () => {
  const quaHan = await taoDonHang(hv02.id_hoc_vien, [{ id: K1, gia: 299000 }], {
    trangThai: TRANG_THAI_DON_HANG.CHO_THANH_TOAN,
  });
  await pool.query('UPDATE don_hang SET ngay_tao = NOW() - INTERVAL 31 MINUTE WHERE id = ?', [quaHan]);
  const conHan = await taoDonHang(hv03.id_hoc_vien, [{ id: K1, gia: 299000 }], {
    trangThai: TRANG_THAI_DON_HANG.CHO_THANH_TOAN,
  });
  await pool.query('UPDATE don_hang SET ngay_tao = NOW() - INTERVAL 29 MINUTE WHERE id = ?', [conHan]);

  assert.ok((await chuyenDonQuaHan()) >= 1);
  const [rows] = await pool.query('SELECT id, trang_thai FROM don_hang WHERE id IN (?) ORDER BY id', [
    [quaHan, conHan],
  ]);
  assert.deepEqual(
    rows.map((r) => r.trang_thai),
    [TRANG_THAI_DON_HANG.HET_HAN, TRANG_THAI_DON_HANG.CHO_THANH_TOAN],
  );
});

// ==========================================
// P13-24 NGƯỜI CUNG CẤP VÀ ADMIN
// ==========================================
test('P13-24 Người cung cấp và admin', async () => {
  for (const nguoiDung of [ncc01, admin]) {
    assert.equal((await gui('get', `/dat-hang/xem-truoc?khoa=${K1}`, nguoiDung)).status, 403);
    assert.equal((await taoDon(nguoiDung, [{ id: K1, gia: 299000 }])).status, 403);
    assert.equal((await gui('get', '/don-hang', nguoiDung)).status, 403);
  }
  // Khách: phải đăng nhập
  assert.equal((await gui('get', `/dat-hang/xem-truoc?khoa=${K1}`)).status, 401);
  assert.equal((await taoDon(null, [{ id: K1, gia: 299000 }])).status, 401);
});

// ==========================================
// P13-29 MÃ GỬI VNPAY BỎ GẠCH NỐI (phần dựng mã; phần nhận kết quả làm ở đợt 2)
// ==========================================
test('P13-29 Mã gửi VNPay bỏ gạch nối: dựng mã', async () => {
  assert.equal(dungMaDon(12, '261201'), 'AVA-261201-0012');
  assert.equal(maGuiVnpay(dungMaDon(12, '261201')), 'AVA2612010012');
  assert.equal(dungMaDon(12345, '261201'), 'AVA-261201-12345');
  assert.equal(maGuiVnpay(dungMaDon(12345, '261201')), 'AVA26120112345');

  assert.equal((await taoDon(hv01, [{ id: K2, gia: 450000 }])).status, 201);
  const don = await donMoiNhat(hv01.id_hoc_vien);
  const res = await taoDon(hv01, [{ id: K2, gia: 450000 }]);
  const moi = await donMoiNhat(hv01.id_hoc_vien);
  assert.notEqual(moi.id, don.id);
  const txnRef = new URL(res.body.duong_dan_thanh_toan).searchParams.get('vnp_TxnRef');
  assert.match(txnRef, /^AVA\d{10,}$/);
  assert.equal(txnRef, dungMaDon(moi.id, moi.ngay_ma_don).replaceAll('-', ''));
});

// ==========================================
// ĐỢT 2: NHẬN KẾT QUẢ, IPN, KIỂM TRA LẠI, LỊCH SỬ VÀ CHI TIẾT
// hv04 dùng cho lịch sử 12 đơn; K5 nằm thêm trong giỏ; K7 dùng cho đơn có khóa vừa bị ẩn.
// ==========================================
// Tạo trong hook before ở đầu file (gộp một hook để chạy đúng thứ tự).
let hv04, K5, K7;

const CHO = TRANG_THAI_DON_HANG.CHO_THANH_TOAN;

// Đơn chèn thẳng (đủ ràng buộc), ngay_gui_cong_thanh_toan = ngay_tao, lùi phutTruoc phút. Đơn 'Chờ thanh toán' cũ
// của học viên chuyển 'Hết hạn' trước để không đụng ràng buộc một đơn chờ. cacKhoa: [{ id, gia }].
async function taoDonThu(hocVien, cacKhoa, { trangThai = CHO, phutTruoc = 0 } = {}) {
  await pool.query('UPDATE don_hang SET trang_thai = ? WHERE id_hoc_vien = ? AND trang_thai = ?', [
    TRANG_THAI_DON_HANG.HET_HAN,
    hocVien.id_hoc_vien,
    CHO,
  ]);
  const [kq] = await pool.query(
    `INSERT INTO don_hang (id_hoc_vien, id_cong_thanh_toan, tong_tien, trang_thai, ngay_tao, ngay_gui_cong_thanh_toan)
     VALUES (?, 1, ?, ?, NOW() - INTERVAL ? MINUTE, NOW() - INTERVAL ? MINUTE)`,
    [hocVien.id_hoc_vien, cacKhoa.reduce((t, k) => t + k.gia, 0), trangThai, phutTruoc, phutTruoc],
  );
  await pool.query('INSERT INTO chi_tiet_don_hang (id_don_hang, id_khoa_hoc, ten_khoa_hoc, gia, ti_le_chia) VALUES ?', [
    cacKhoa.map((k) => [kq.insertId, k.id, `Tên lúc mua ${k.id}`, k.gia, 60]),
  ]);
  return kq.insertId;
}

const docDon = async (id) =>
  (await pool.query('SELECT trang_thai, id_giao_dich_thanh_toan FROM don_hang WHERE id = ?', [id]))[0][0];

async function maGuiCuaDon(id) {
  const [[d]] = await pool.query("SELECT DATE_FORMAT(ngay_tao, '%y%m%d') AS ngay FROM don_hang WHERE id = ?", [id]);
  return maGuiVnpay(dungMaDon(id, d.ngay));
}

const soDongSo = async () => (await pool.query('SELECT COUNT(*) AS so FROM giao_dich_thanh_toan'))[0][0].so;
const dongSoCuoi = async () => (await pool.query('SELECT * FROM giao_dich_thanh_toan ORDER BY id DESC LIMIT 1'))[0][0];

// Ký tham số kết quả độc lập với lib/vnpay.js: xếp tên tăng dần, URLSearchParams (dấu cách thành "+"), HMAC SHA512
function kyKetQua(thamSo) {
  const chuoi = new URLSearchParams(Object.entries(thamSo).sort(([a], [b]) => (a < b ? -1 : 1))).toString();
  const chuKy = createHmac('sha512', config.vnpay.hashSecret).update(chuoi).digest('hex');
  return { ...thamSo, vnp_SecureHashType: 'SHA512', vnp_SecureHash: chuKy };
}

// Bỏ các tham số có giá trị undefined
const boTrong = (doiTuong) => Object.fromEntries(Object.entries(doiTuong).filter(([, giaTri]) => giaTri !== undefined));

// Tham số kết quả hợp lệ của một đơn (đã ký). sua: đổi giá trị; giá trị undefined là bỏ tham số đó.
async function ketQuaCuaDon(idDon, sua = {}) {
  const [[d]] = await pool.query('SELECT tong_tien FROM don_hang WHERE id = ?', [idDon]);
  const maGui = await maGuiCuaDon(idDon);
  return kyKetQua(
    boTrong({
      vnp_Amount: String(d.tong_tien * 100),
      vnp_BankCode: 'NCB',
      vnp_BankTranNo: 'VNP14598732',
      vnp_CardType: 'ATM',
      vnp_OrderInfo: `Thanh toan don hang ${maGui}`,
      vnp_PayDate: '20261201101500',
      vnp_ResponseCode: '00',
      vnp_TmnCode: config.vnpay.tmnCode,
      vnp_TransactionNo: '14598732',
      vnp_TransactionStatus: '00',
      vnp_TxnRef: maGui,
      ...sua,
    }),
  );
}

const goiTraVe = (thamSo, nguoiDung) => gui('get', `/thanh-toan/vnpay-tra-ve?${new URLSearchParams(thamSo)}`, nguoiDung);
// IPN: không cookie, không Origin
const goiIpn = (thamSo) => request(app).get(`/api/thanh-toan/vnpay-ipn?${new URLSearchParams(thamSo)}`);

// Câu trả lời tra cứu giả (querydr) đã ký theo thứ tự trường của tài liệu VNPay, độc lập với lib/vnpay.js
const TRUONG_TRA_LOI = [
  'vnp_ResponseId',
  'vnp_Command',
  'vnp_ResponseCode',
  'vnp_Message',
  'vnp_TmnCode',
  'vnp_TxnRef',
  'vnp_Amount',
  'vnp_BankCode',
  'vnp_PayDate',
  'vnp_TransactionNo',
  'vnp_TransactionType',
  'vnp_TransactionStatus',
  'vnp_OrderInfo',
  'vnp_PromotionCode',
  'vnp_PromotionAmount',
];
const TRUONG_YEU_CAU = [
  'vnp_RequestId',
  'vnp_Version',
  'vnp_Command',
  'vnp_TmnCode',
  'vnp_TxnRef',
  'vnp_TransactionDate',
  'vnp_CreateDate',
  'vnp_IpAddr',
  'vnp_OrderInfo',
];
const kyNoi = (duLieu, cacTruong) =>
  createHmac('sha512', config.vnpay.hashSecret)
    .update(cacTruong.map((ten) => duLieu[ten] ?? '').join('|'))
    .digest('hex');

async function traLoiTraCuu(yeuCau, idDon, sua = {}) {
  const [[d]] = await pool.query('SELECT tong_tien FROM don_hang WHERE id = ?', [idDon]);
  const traLoi = boTrong({
    vnp_ResponseId: 'phanhoi01',
    vnp_Command: 'querydr',
    vnp_ResponseCode: '00',
    vnp_Message: 'QueryDR Success',
    vnp_TmnCode: config.vnpay.tmnCode,
    vnp_TxnRef: yeuCau.vnp_TxnRef,
    vnp_Amount: String(d.tong_tien * 100),
    vnp_BankCode: 'NCB',
    vnp_PayDate: '20261201101500',
    vnp_TransactionNo: '14600001',
    vnp_TransactionType: '01',
    vnp_TransactionStatus: '00',
    vnp_OrderInfo: yeuCau.vnp_OrderInfo,
    ...sua,
  });
  return { ...traLoi, vnp_SecureHash: kyNoi(traLoi, TRUONG_TRA_LOI) };
}

const kiemTraLai = (nguoiDung, idDon) => gui('post', `/don-hang/${idDon}/kiem-tra-lai`, nguoiDung);
const CHUA_GHI_NHAN =
  'VNPay chưa ghi nhận thanh toán cho đơn này. Nếu bạn đã bị trừ tiền, vui lòng liên hệ hỗ trợ ở cuối trang.';
const KHONG_KET_NOI = 'Không kết nối được với VNPay. Vui lòng thử lại sau ít phút.';
const KET_QUA_THAT_BAI = { vnp_ResponseCode: '24', vnp_TransactionStatus: '02' };

let thamSoP1308;
let idDonP1308;

// ==========================================
// P13-08 TRÌNH DUYỆT QUAY VỀ, THÀNH CÔNG
// ==========================================
test('P13-08 Trình duyệt quay về, thành công', async () => {
  await pool.query('DELETE FROM gio_hang WHERE id_hoc_vien = ?', [hv01.id_hoc_vien]);
  await pool.query('INSERT INTO gio_hang (id_hoc_vien, id_khoa_hoc) VALUES ?', [
    [K1, K2, K5].map((id) => [hv01.id_hoc_vien, id]),
  ]);
  idDonP1308 = await taoDonThu(hv01, [
    { id: K1, gia: 299000 },
    { id: K2, gia: 450000 },
  ]);
  thamSoP1308 = await ketQuaCuaDon(idDonP1308);

  const res = await goiTraVe(thamSoP1308, hv01);
  assert.equal(res.status, 200);
  const so = await dongSoCuoi();
  assert.equal(so.nguon_den, 'Trình duyệt');
  assert.equal(so.chu_ky_hop_le, 1);
  assert.equal(so.id_don_hang, idDonP1308);
  assert.equal(so.ma_don_cong_gui_ve, thamSoP1308.vnp_TxnRef);
  assert.equal(so.ma_ket_qua, '00');
  assert.equal(Number(so.so_tien), 749000);
  assert.equal(so.ma_giao_dich_cong, '14598732');
  assert.deepEqual(so.du_lieu_goc, thamSoP1308);
  assert.deepEqual(await docDon(idDonP1308), { trang_thai: 'Đã thanh toán', id_giao_dich_thanh_toan: so.id });
  const [gio] = await pool.query('SELECT id_khoa_hoc FROM gio_hang WHERE id_hoc_vien = ?', [hv01.id_hoc_vien]);
  assert.deepEqual(
    gio.map((g) => g.id_khoa_hoc),
    [K5],
  );

  assert.equal(res.body.ket_qua, 'thanh_cong');
  const don = res.body.don_hang;
  assert.equal(don.ma_don, dungMaDon(idDonP1308, thamSoP1308.vnp_TxnRef.slice(3, 9)));
  assert.equal(don.trang_thai, 'Đã thanh toán');
  assert.equal(don.ten_cong, 'VNPay');
  assert.equal(new Date(don.ngay_thanh_toan).getTime(), so.thoi_diem_nhan_ket_qua.getTime());
  assert.deepEqual(don.nguoi_dat, { ho_ten: 'Nguyễn Văn An', gmail: 'p13hv01@gmail.com', so_dien_thoai: '0901234567' });
  assert.deepEqual(
    don.khoa_hoc.map((k) => [k.id, k.gia]),
    [
      [K1, 299000],
      [K2, 450000],
    ],
  );
  assert.equal(don.tong_tien, 749000);
});

// ==========================================
// P13-09 KẾT QUẢ KHÔNG THÀNH CÔNG
// ==========================================
test('P13-09 Kết quả không thành công', async () => {
  const idDon = await taoDonThu(hv01, [{ id: K5, gia: 150000 }]);
  const soTruoc = await soDongSo();
  const res = await goiTraVe(await ketQuaCuaDon(idDon, KET_QUA_THAT_BAI), hv01);
  assert.equal(res.status, 200);
  assert.equal(res.body.ket_qua, 'that_bai');
  assert.equal(await soDongSo(), soTruoc + 1);
  assert.equal((await docDon(idDon)).trang_thai, 'Thất bại');
  const [gio] = await pool.query('SELECT id_khoa_hoc FROM gio_hang WHERE id_hoc_vien = ?', [hv01.id_hoc_vien]);
  assert.deepEqual(
    gio.map((g) => g.id_khoa_hoc),
    [K5],
    'giỏ giữ nguyên',
  );
});

// ==========================================
// P13-10 CHỮ KÝ SAI
// ==========================================
test('P13-10 Chữ ký sai', async () => {
  const idDon = await taoDonThu(hv01, [{ id: K5, gia: 150000 }]);
  const thamSo = { ...(await ketQuaCuaDon(idDon)), vnp_Amount: '100' };
  const res = await goiTraVe(thamSo, hv01);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ket_qua: 'khong_xac_nhan', don_hang: null });
  const so = await dongSoCuoi();
  assert.equal(so.chu_ky_hop_le, 0);
  assert.equal(so.id_don_hang, null);
  assert.equal(so.ma_don_cong_gui_ve, thamSo.vnp_TxnRef);
  assert.equal(Number(so.so_tien), 1);
  assert.deepEqual(so.du_lieu_goc, thamSo);
  assert.equal((await docDon(idDon)).trang_thai, CHO);
});

// ==========================================
// P13-11 KHÔNG TÌM THẤY ĐƠN VÀ LỆCH SỐ TIỀN
// ==========================================
test('P13-11 Không tìm thấy đơn và lệch số tiền', async () => {
  const idDon = await taoDonThu(hv01, [{ id: K5, gia: 150000 }]);
  const maGui = await maGuiCuaDon(idDon);
  const cacMaSai = [
    `${maGui.slice(0, 9)}2000000000`, // id không có
    `AVA000101${maGui.slice(9)}`, // đúng id, sai phần ngày
    dungMaDon(idDon, maGui.slice(3, 9)), // dạng có gạch nối
  ];
  for (const ma of cacMaSai) {
    const res = await goiTraVe(await ketQuaCuaDon(idDon, { vnp_TxnRef: ma }), hv01);
    assert.deepEqual(res.body, { ket_qua: 'khong_xac_nhan', don_hang: null }, ma);
    const so = await dongSoCuoi();
    assert.equal(so.id_don_hang, null, ma);
    assert.equal(so.chu_ky_hop_le, 1);
    assert.equal(so.ma_don_cong_gui_ve, ma);
  }
  const lech = await goiTraVe(await ketQuaCuaDon(idDon, { vnp_Amount: '10000000' }), hv01);
  assert.equal(lech.status, 200);
  assert.equal(lech.body.ket_qua, 'khong_xac_nhan');
  assert.equal(lech.body.don_hang.id, idDon, 'lệch tiền vẫn hiện khối đơn hàng');
  assert.equal((await dongSoCuoi()).id_don_hang, idDon);
  assert.equal((await docDon(idDon)).trang_thai, CHO);
});

// ==========================================
// P13-12 LÀM SẠCH TRƯỚC KHI GHI SỔ
// ==========================================
test('P13-12 Làm sạch trước khi ghi sổ', async () => {
  const idDon = await taoDonThu(hv01, [{ id: K5, gia: 150000 }]);

  let res = await goiTraVe(await ketQuaCuaDon(idDon, { vnp_TxnRef: undefined }), hv01);
  assert.equal(res.status, 200);
  let so = await dongSoCuoi();
  assert.equal(so.ma_don_cong_gui_ve, '');
  assert.equal(so.id_don_hang, null);

  res = await goiTraVe(await ketQuaCuaDon(idDon, { vnp_Amount: 'abc' }), hv01);
  assert.equal(res.status, 200);
  so = await dongSoCuoi();
  assert.equal(so.so_tien, null);
  assert.equal(so.id_don_hang, idDon);

  const dai = '9'.repeat(500);
  res = await goiTraVe(await ketQuaCuaDon(idDon, { vnp_TransactionNo: dai, vnp_ResponseCode: '2'.repeat(30) }), hv01);
  assert.equal(res.status, 200);
  so = await dongSoCuoi();
  assert.equal(so.ma_giao_dich_cong, dai.slice(0, 50));
  assert.equal(so.ma_ket_qua.length, 20);
  assert.equal(so.du_lieu_goc.vnp_TransactionNo, dai, 'bản đầy đủ trong du_lieu_goc');
});

// ==========================================
// P13-13 KẾT QUẢ ĐẾN LẦN HAI
// ==========================================
test('P13-13 Kết quả đến lần hai', async () => {
  const truoc = await docDon(idDonP1308);
  const soTruoc = await soDongSo();
  const res = await goiTraVe(thamSoP1308, hv01);
  assert.equal(res.status, 200);
  assert.equal(res.body.ket_qua, 'thanh_cong');
  assert.equal(await soDongSo(), soTruoc + 1);
  assert.deepEqual(await docDon(idDonP1308), truoc, 'id_giao_dich_thanh_toan vẫn trỏ dòng cũ');
});

// ==========================================
// P13-14 THÀNH CÔNG ĐẾN MUỘN CHO ĐƠN HẾT HẠN HOẶC THẤT BẠI
// ==========================================
test('P13-14 Thành công đến muộn cho đơn hết hạn hoặc thất bại', async () => {
  const hetHan = await taoDonThu(hv03, [{ id: K5, gia: 150000 }], {
    trangThai: TRANG_THAI_DON_HANG.HET_HAN,
    phutTruoc: 45,
  });
  const thatBai = await taoDonThu(hv03, [{ id: K5, gia: 150000 }], { trangThai: TRANG_THAI_DON_HANG.THAT_BAI });
  const coKhoaAn = await taoDonThu(hv03, [{ id: K7, gia: 200000 }]);
  await pool.query(
    'UPDATE khoa_hoc SET trang_thai = ?, bi_an_boi = ?, ly_do_an = ? WHERE id = ?',
    [TRANG_THAI_KHOA_HOC.BI_AN, BI_AN_BOI.ADMIN_AN, 'Vi phạm kiểm thử', K7],
  );
  for (const idDon of [hetHan, thatBai, coKhoaAn]) {
    const res = await goiTraVe(await ketQuaCuaDon(idDon), hv03);
    assert.equal(res.body.ket_qua, 'thanh_cong');
    assert.equal((await docDon(idDon)).trang_thai, 'Đã thanh toán');
  }
});

// ==========================================
// P13-15 ĐƠN QUÁ 30 PHÚT CHUYỂN HẾT HẠN TRƯỚC KHI XÉT
// ==========================================
test('P13-15 Đơn quá 30 phút chuyển hết hạn trước khi xét', async () => {
  const idDon = await taoDonThu(hv03, [{ id: K5, gia: 150000 }], { phutTruoc: 31 });
  const res = await goiTraVe(await ketQuaCuaDon(idDon, KET_QUA_THAT_BAI), hv03);
  assert.equal(res.body.ket_qua, 'het_han');
  assert.equal(res.body.don_hang.trang_thai, 'Hết hạn');
  assert.equal((await docDon(idDon)).trang_thai, 'Hết hạn');
});

// ==========================================
// P13-16 NGƯỜI XEM KHÔNG PHẢI CHỦ ĐƠN (kế hoạch câu N1)
// Khách 401, người cung cấp và admin 403, học viên khác 404; đơn luôn được xử lý trước.
// ==========================================
test('P13-16 Người xem không phải chủ đơn', async () => {
  for (const [nguoiXem, maTrangThai] of [
    [null, 401],
    [ncc01, 403],
    [admin, 403],
    [hv03, 404],
  ]) {
    const idDon = await taoDonThu(hv01, [{ id: K5, gia: 150000 }]);
    const soTruoc = await soDongSo();
    const res = await goiTraVe(await ketQuaCuaDon(idDon), nguoiXem);
    assert.equal(res.status, maTrangThai, `người xem ${nguoiXem?.vai_tro ?? 'khách'}`);
    assert.equal(res.body.don_hang, undefined, 'không lộ thông tin đơn');
    assert.equal(await soDongSo(), soTruoc + 1);
    assert.equal((await docDon(idDon)).trang_thai, 'Đã thanh toán', 'đơn vẫn được xử lý');
  }

  // Chữ ký sai (không gắn đơn): khách vẫn 401, người cung cấp 403, học viên khác nhận câu không xác nhận
  const idDon = await taoDonThu(hv01, [{ id: K5, gia: 150000 }]);
  const kySai = { ...(await ketQuaCuaDon(idDon)), vnp_Amount: '1' };
  assert.equal((await goiTraVe(kySai, null)).status, 401);
  assert.equal((await goiTraVe(kySai, ncc01)).status, 403);
  assert.deepEqual((await goiTraVe(kySai, hv03)).body, { ket_qua: 'khong_xac_nhan', don_hang: null });
});

// ==========================================
// P13-30 PHIÊN HỎNG KHI QUAY VỀ TỪ VNPAY
// Tài khoản bị khóa hoặc đã xác nhận đăng nhập nơi khác: đường trả về xóa cookie, coi là khách, xử lý đơn rồi 401.
// Các đường khác giữ nguyên luật C4.
// ==========================================
test('P13-30 Phiên hỏng khi quay về từ VNPay', async () => {
  const xoaCookiePhien = (res) =>
    (res.headers['set-cookie'] ?? []).some((c) => c.startsWith('ava_phien=;') || /ava_phien=.*Expires=Thu, 01 Jan 1970/.test(c));

  // Đã xác nhận đăng nhập ở nơi khác: địa chỉ IP lưu khác địa chỉ trong phiên
  const hvNoiKhac = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p13hv06' });
  await pool.query("UPDATE hoc_vien SET dia_chi_ip = '10.0.0.9' WHERE id = ?", [hvNoiKhac.id_hoc_vien]);
  // Tài khoản bị khóa
  const hvBiKhoa = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p13hv07' });
  await khoaTaiKhoan(hvBiKhoa.id, admin.id_quan_tri_vien);

  for (const hocVien of [hvNoiKhac, hvBiKhoa]) {
    const idDon = await taoDonThu(hocVien, [{ id: K5, gia: 150000 }]);
    const res = await goiTraVe(await ketQuaCuaDon(idDon), hocVien);
    assert.equal(res.status, 401);
    assert.equal(res.body.ma, undefined, 'coi là khách, không phải mã bị đẩy ra');
    assert.ok(xoaCookiePhien(res), 'xóa cookie ava_phien');
    assert.equal((await docDon(idDon)).trang_thai, 'Đã thanh toán', 'đơn vẫn được xử lý');
  }

  // Đường khác giữ luật C4
  const lichSuNoiKhac = await gui('get', '/don-hang', hvNoiKhac);
  assert.equal(lichSuNoiKhac.status, 401);
  assert.equal(lichSuNoiKhac.body.ma, 'DANG_NHAP_NOI_KHAC');
  const lichSuBiKhoa = await gui('get', '/don-hang', hvBiKhoa);
  assert.equal(lichSuBiKhoa.status, 401);
  assert.equal(lichSuBiKhoa.body.ma, 'TAI_KHOAN_BI_KHOA');
});

// ==========================================
// P13-17 IPN
// ==========================================
test('P13-17 IPN', async () => {
  const kiemIpn = async (thamSo, rspCode, message) => {
    const soTruoc = await soDongSo();
    const res = await goiIpn(thamSo);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { RspCode: rspCode, Message: message });
    assert.equal(await soDongSo(), soTruoc + 1);
    assert.equal((await dongSoCuoi()).nguon_den, 'Máy chủ cổng thanh toán');
  };

  let idDon = await taoDonThu(hv03, [{ id: K5, gia: 150000 }]);
  await kiemIpn({ ...(await ketQuaCuaDon(idDon)), vnp_Amount: '1' }, '97', 'Invalid signature');
  await kiemIpn(await ketQuaCuaDon(idDon, { vnp_TxnRef: 'AVA0001012000000000' }), '01', 'Order not found');
  await kiemIpn(await ketQuaCuaDon(idDon, { vnp_Amount: '100' }), '04', 'Invalid amount');
  await kiemIpn(await ketQuaCuaDon(idDon), '00', 'Confirm Success');
  assert.equal((await docDon(idDon)).trang_thai, 'Đã thanh toán');
  await kiemIpn(await ketQuaCuaDon(idDon), '02', 'Order already confirmed');

  idDon = await taoDonThu(hv03, [{ id: K5, gia: 150000 }]);
  await kiemIpn(await ketQuaCuaDon(idDon, KET_QUA_THAT_BAI), '00', 'Confirm Success');
  assert.equal((await docDon(idDon)).trang_thai, 'Thất bại');
});

// ==========================================
// P13-19 KIỂM TRA LẠI THANH TOÁN: THÀNH CÔNG
// ==========================================
test('P13-19 Kiểm tra lại thanh toán: thành công', async () => {
  const idDon = await taoDonThu(hv03, [{ id: K5, gia: 150000 }], {
    trangThai: TRANG_THAI_DON_HANG.HET_HAN,
    phutTruoc: 120,
  });
  vnpayGia.traLoi = (yeuCau) => traLoiTraCuu(yeuCau, idDon);
  const res = await kiemTraLai(hv03, idDon);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ket_qua: 'thanh_cong', id_don_hang: idDon });

  const yc = vnpayGia.yeuCauCuoi;
  const [[d]] = await pool.query(
    "SELECT DATE_FORMAT(ngay_gui_cong_thanh_toan, '%Y%m%d%H%i%s') AS ngay_gui FROM don_hang WHERE id = ?",
    [idDon],
  );
  assert.equal(yc.vnp_Command, 'querydr');
  assert.equal(yc.vnp_Version, '2.1.0');
  assert.equal(yc.vnp_TmnCode, config.vnpay.tmnCode);
  assert.equal(yc.vnp_TxnRef, await maGuiCuaDon(idDon));
  assert.equal(yc.vnp_TransactionDate, d.ngay_gui);
  assert.match(yc.vnp_CreateDate, /^\d{14}$/);
  assert.equal(yc.vnp_IpAddr, '127.0.0.1');
  assert.match(yc.vnp_RequestId, /^[0-9a-f]{32}$/);
  assert.equal(yc.vnp_SecureHash, kyNoi(yc, TRUONG_YEU_CAU));

  const so = await dongSoCuoi();
  assert.equal(so.nguon_den, 'Kiểm tra lại');
  assert.equal(so.id_don_hang, idDon);
  assert.equal(so.chu_ky_hop_le, 1);
  assert.deepEqual(await docDon(idDon), { trang_thai: 'Đã thanh toán', id_giao_dich_thanh_toan: so.id });
});

// ==========================================
// P13-20 KIỂM TRA LẠI THANH TOÁN: CÁC CÂU TRẢ LỜI KHÁC (kèm kế hoạch câu N2)
// ==========================================
test('P13-20 Kiểm tra lại thanh toán: các câu trả lời khác', async () => {
  const thu = async ({ traLoi, cau, ghiSo = true, chuKy = 1, trangThai = CHO }) => {
    const idDon = await taoDonThu(hv03, [{ id: K5, gia: 150000 }]);
    vnpayGia.traLoi = (yc) => traLoi(yc, idDon);
    const soTruoc = await soDongSo();
    const res = await kiemTraLai(hv03, idDon);
    assert.equal(res.status, 200);
    assert.equal(res.body.thong_bao, cau);
    assert.equal(await soDongSo(), soTruoc + (ghiSo ? 1 : 0));
    if (ghiSo) {
      const so = await dongSoCuoi();
      assert.equal(so.nguon_den, 'Kiểm tra lại');
      assert.equal(so.id_don_hang, idDon, 'dòng sổ luôn gắn đơn đang kiểm tra');
      assert.equal(so.chu_ky_hop_le, chuKy);
    }
    assert.equal((await docDon(idDon)).trang_thai, trangThai);
  };

  const khongCoGiaoDich = { vnp_TxnRef: undefined, vnp_Amount: undefined, vnp_TransactionStatus: undefined };
  await thu({ traLoi: (yc, id) => traLoiTraCuu(yc, id, { vnp_ResponseCode: '91', ...khongCoGiaoDich }), cau: CHUA_GHI_NHAN });
  await thu({ traLoi: (yc, id) => traLoiTraCuu(yc, id, { vnp_TransactionStatus: '01' }), cau: CHUA_GHI_NHAN });
  await thu({
    traLoi: (yc, id) => traLoiTraCuu(yc, id, { vnp_TransactionStatus: '02' }),
    cau: CHUA_GHI_NHAN,
    trangThai: 'Thất bại',
  });
  // Chữ ký sai hoặc không có chữ ký: câu lỗi kết nối, vẫn ghi sổ gắn đơn (bảng 13.8)
  await thu({
    traLoi: async (yc, id) => ({ ...(await traLoiTraCuu(yc, id)), vnp_SecureHash: 'a'.repeat(128) }),
    cau: KHONG_KET_NOI,
    chuKy: 0,
  });
  // Như VNPay sandbox đang trả: chỉ có mã 99 và câu báo, không có chữ ký
  await thu({
    traLoi: () => ({ vnp_ResponseCode: '99', vnp_Message: 'Unexpected error' }),
    cau: KHONG_KET_NOI,
    chuKy: 0,
  });
  await thu({
    traLoi: () => {
      throw new Error('Quá 10 giây');
    },
    cau: KHONG_KET_NOI,
    ghiSo: false,
  });
  // Kế hoạch câu N2: mã khác 00 và 91 thì câu lỗi kết nối; 00 với trạng thái 00 mà lệch tiền thì câu chưa ghi nhận
  await thu({ traLoi: (yc, id) => traLoiTraCuu(yc, id, { vnp_ResponseCode: '94', ...khongCoGiaoDich }), cau: KHONG_KET_NOI });
  await thu({ traLoi: (yc, id) => traLoiTraCuu(yc, id, { vnp_Amount: '100' }), cau: CHUA_GHI_NHAN });
});

// ==========================================
// P13-21 ĐIỀU KIỆN NÚT KIỂM TRA LẠI
// ==========================================
test('P13-21 Điều kiện nút kiểm tra lại', async () => {
  const thatBai = await taoDonThu(hv03, [{ id: K5, gia: 150000 }], { trangThai: TRANG_THAI_DON_HANG.THAT_BAI });
  const hetHanLau = await taoDonThu(hv03, [{ id: K5, gia: 150000 }], {
    trangThai: TRANG_THAI_DON_HANG.HET_HAN,
    phutTruoc: 25 * 60,
  });
  const daThanhToan = await taoDonHang(hv03.id_hoc_vien, [{ id: K5, gia: 150000 }]);
  vnpayGia.yeuCauCuoi = null;
  vnpayGia.traLoi = (yc) => traLoiTraCuu(yc, thatBai);
  for (const idDon of [thatBai, hetHanLau, daThanhToan]) {
    const res = await kiemTraLai(hv03, idDon);
    assert.equal(res.status, 409);
    assert.equal(res.body.ma, 'KHONG_KIEM_TRA_LAI');
  }
  const cuaNguoiKhac = await taoDonThu(hv01, [{ id: K5, gia: 150000 }]);
  assert.equal((await kiemTraLai(hv03, cuaNguoiKhac)).status, 404);
  assert.equal(vnpayGia.yeuCauCuoi, null, 'không gọi VNPay');
});

// ==========================================
// P13-22 ĐƠN HẾT HẠN KHI ĐỌC LỊCH SỬ (không chạy việc định kỳ)
// ==========================================
test('P13-22 Đơn hết hạn: đọc lịch sử', async () => {
  const idDon = await taoDonThu(hv02, [{ id: K5, gia: 150000 }], { phutTruoc: 31 });
  const res = await gui('get', '/don-hang', hv02);
  assert.equal(res.status, 200);
  assert.equal(res.body.don_hang.find((d) => d.id === idDon).trang_thai, 'Hết hạn');
  assert.equal((await docDon(idDon)).trang_thai, 'Hết hạn');
});

// ==========================================
// P13-23 LỊCH SỬ ĐƠN VÀ CHI TIẾT ĐƠN
// ==========================================
test('P13-23 Lịch sử đơn và chi tiết đơn', async () => {
  // 12 đơn: 11 đơn thất bại cũ dần, đơn mới nhất là đơn đã thanh toán có K2 đã hoàn tiền
  const cacDon = [];
  for (let i = 11; i >= 1; i -= 1) {
    cacDon.push(
      await taoDonThu(hv04, [{ id: K5, gia: 150000 }], { trangThai: TRANG_THAI_DON_HANG.THAT_BAI, phutTruoc: i * 60 }),
    );
  }
  const daThanhToan = await taoDonHang(hv04.id_hoc_vien, [
    { id: K1, gia: 299000 },
    { id: K2, gia: 450000 },
  ]);
  await pool.query(
    'UPDATE chi_tiet_don_hang SET da_hoan_tien = 1, id_quan_tri_vien = ? WHERE id_don_hang = ? AND id_khoa_hoc = ?',
    [admin.id_quan_tri_vien, daThanhToan, K2],
  );
  await pool.query("UPDATE don_hang SET ghi_chu = 'Học buổi tối' WHERE id = ?", [daThanhToan]);
  await pool.query(
    `UPDATE giao_dich_thanh_toan gd JOIN don_hang dh ON dh.id_giao_dich_thanh_toan = gd.id
        SET gd.ma_giao_dich_cong = '14598732' WHERE dh.id = ?`,
    [daThanhToan],
  );

  const trang1 = await gui('get', '/don-hang?trang=1', hv04);
  assert.equal(trang1.status, 200);
  assert.equal(trang1.body.tong, 12);
  assert.deepEqual(
    trang1.body.don_hang.map((d) => d.id),
    [daThanhToan, ...cacDon.slice().reverse().slice(0, 9)],
  );
  const dau = trang1.body.don_hang[0];
  assert.deepEqual(Object.keys(dau).sort(), [
    'co_kiem_tra_lai',
    'id',
    'khoa_hoc',
    'ma_don',
    'ngay_tao',
    'tong_tien',
    'trang_thai',
  ]);
  assert.match(dau.ma_don, /^AVA-\d{6}-\d{4,}$/);
  assert.deepEqual(dau.khoa_hoc, ['Khóa kiểm thử', 'Khóa kiểm thử']);
  assert.equal(dau.tong_tien, 749000);
  assert.equal(dau.trang_thai, 'Đã thanh toán');
  assert.equal(dau.co_kiem_tra_lai, false);
  assert.deepEqual(trang1.body.don_hang[1].khoa_hoc, [`Tên lúc mua ${K5}`]);
  const trang2 = await gui('get', '/don-hang?trang=2', hv04);
  assert.deepEqual(
    trang2.body.don_hang.map((d) => d.id),
    cacDon.slice(0, 2).reverse(),
  );
  assert.equal((await gui('get', '/don-hang?trang=abc', hv04)).status, 400);
  const hv05 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p13hv05' });
  assert.deepEqual((await gui('get', '/don-hang', hv05)).body, { ten_cong: 'VNPay', don_hang: [], tong: 0, trang: 1 });

  const chiTiet = await gui('get', `/don-hang/${daThanhToan}`, hv04);
  assert.equal(chiTiet.status, 200);
  const [[gd]] = await pool.query(
    `SELECT gd.thoi_diem_nhan_ket_qua FROM giao_dich_thanh_toan gd
       JOIN don_hang dh ON dh.id_giao_dich_thanh_toan = gd.id WHERE dh.id = ?`,
    [daThanhToan],
  );
  assert.equal(new Date(chiTiet.body.ngay_thanh_toan).getTime(), gd.thoi_diem_nhan_ket_qua.getTime());
  assert.equal(chiTiet.body.ten_cong, 'VNPay');
  assert.equal(chiTiet.body.ma_giao_dich_cong, '14598732');
  assert.deepEqual(chiTiet.body.nguoi_dat, { ho_ten: 'Võ Bốn', gmail: 'p13hv04@gmail.com', so_dien_thoai: '0904444444' });
  assert.equal(chiTiet.body.ghi_chu, 'Học buổi tối');
  assert.deepEqual(
    chiTiet.body.khoa_hoc.map((k) => [k.id, k.gia, k.da_hoan_tien]),
    [
      [K1, 299000, false],
      [K2, 450000, true],
    ],
  );
  const toanBo = JSON.stringify(chiTiet.body) + JSON.stringify(trang1.body);
  assert.ok(!toanBo.includes('nguon_ban') && !toanBo.includes('ti_le_chia'), 'không có nguồn bán và mức chia');

  const chuaThanhToan = await gui('get', `/don-hang/${cacDon[10]}`, hv04);
  assert.equal(chuaThanhToan.body.ngay_thanh_toan, null);
  assert.equal(chuaThanhToan.body.ma_giao_dich_cong, null);
  assert.equal(chuaThanhToan.body.ghi_chu, null);

  assert.equal((await gui('get', `/don-hang/${daThanhToan}`, hv01)).status, 404, 'đơn người khác');
  assert.equal((await gui('get', '/don-hang/999999', hv04)).status, 404);
});

// ==========================================
// P13-24 NGƯỜI CUNG CẤP VÀ ADMIN: CHI TIẾT VÀ KIỂM TRA LẠI
// ==========================================
test('P13-24 Người cung cấp và admin: chi tiết và kiểm tra lại', async () => {
  for (const nguoiDung of [ncc01, admin]) {
    assert.equal((await gui('get', `/don-hang/${idDonP1308}`, nguoiDung)).status, 403);
    assert.equal((await kiemTraLai(nguoiDung, idDonP1308)).status, 403);
  }
});

// ==========================================
// P13-29 MÃ GỬI VNPAY BỎ GẠCH NỐI: NHẬN KẾT QUẢ
// ==========================================
test('P13-29 Mã gửi VNPay bỏ gạch nối: nhận kết quả', async () => {
  const idDon = await taoDonThu(hv03, [{ id: K5, gia: 150000 }]);
  const thamSo = await ketQuaCuaDon(idDon);
  assert.match(thamSo.vnp_TxnRef, /^AVA\d{10,}$/);
  const res = await goiTraVe(thamSo, hv03);
  assert.equal(res.body.ket_qua, 'thanh_cong');
  assert.match(res.body.don_hang.ma_don, /^AVA-\d{6}-\d{4,}$/);
  assert.equal(res.body.don_hang.ma_don.replaceAll('-', ''), thamSo.vnp_TxnRef);
  const so = await dongSoCuoi();
  assert.equal(so.ma_don_cong_gui_ve, thamSo.vnp_TxnRef);
  assert.equal(so.id_don_hang, idDon);
});
