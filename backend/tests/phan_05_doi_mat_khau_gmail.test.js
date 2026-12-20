// Kiểm thử trang đổi mật khẩu và trang đổi Gmail (Phần 5) theo docs/kiem_thu/phan_05_ho_so.md: P05-11, P05-12,
// P05-19 đến P05-28. Các lượt nằm trong bộ nhớ máy chủ nên tua giờ bằng đồng hồ giả của node:test, không chờ thật.
import { test, before, after, mock } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { hopThuGia } from '../lib/email.js';
import { TEN_COOKIE_PHIEN, taoMaPhien } from '../lib/token.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, taoAdmin } from './troGiup.js';

const GIAY = 1000;
const PHUT = 60 * GIAY;
const HET_LUOT_MK = 'Đã quá thời gian đổi mật khẩu, vui lòng nhập lại mật khẩu hiện tại.';
const HET_LUOT_GMAIL = 'Đã quá thời gian đổi Gmail, vui lòng làm lại từ đầu.';
const MA_HET_HAN = 'Mã đã hết hạn, vui lòng bấm Gửi lại mã.';
const MA_KHONG_DUNG = 'Mã xác nhận không đúng.';
const SAI_QUA_NHIEU = 'Bạn đã nhập sai quá nhiều lần, vui lòng bấm Gửi lại mã.';
const GUI_QUA_NHIEU = 'Bạn đã yêu cầu gửi mã quá nhiều lần. Vui lòng thử lại sau.';

before(() => mock.timers.enable({ apis: ['Date'], now: Date.now() }));
after(async () => {
  mock.timers.reset();
  await pool.end();
});

const tua = (ms) => mock.timers.tick(ms);
const goi = (cach, duong, cookie, duLieu) => {
  const yeuCau = request(app)[cach](duong).set('Origin', ORIGIN_HOP_LE);
  if (cookie) yeuCau.set('Cookie', cookie);
  return yeuCau.send(duLieu);
};

const kiemTra = (cookie, matKhau) => goi('post', '/api/ho-so/doi-mat-khau/kiem-tra', cookie, { mat_khau_hien_tai: matKhau });
const doiMatKhau = (cookie, moi, xacNhan = moi) =>
  goi('post', '/api/ho-so/doi-mat-khau', cookie, { mat_khau_moi: moi, xac_nhan: xacNhan });
const dangNhap = (ten, matKhau, ip = '127.0.0.1') =>
  goi('post', '/api/tai-khoan/dang-nhap', null, { ten_dang_nhap: ten, mat_khau: matKhau }).set('X-Forwarded-For', ip);

const xemGmail = async (cookie) => (await request(app).get('/api/ho-so/doi-gmail').set('Cookie', cookie)).body;
const guiMa = (cookie) => goi('post', '/api/ho-so/doi-gmail/gui-ma-gmail-cu', cookie);
const xacNhan = (cookie, ma) => goi('post', '/api/ho-so/doi-gmail/xac-nhan-gmail-cu', cookie, { ma });
const doiGmail = (cookie, gmail) => goi('post', '/api/ho-so/doi-gmail', cookie, { gmail });
const huy = (cookie) => goi('delete', '/api/ho-so/doi-gmail', cookie);

const maTrongThuCuoi = () => hopThuGia.at(-1).noiDung.match(/là: (\d{6})\./)[1];
const maKhac = (ma) => String((Number(ma) + 1) % 1000000).padStart(6, '0');

// Phiên thứ hai của cùng tài khoản. Mã phiên ghi giờ theo giây nên tua 2 giây cho khác phiên đầu.
function phienKhac(nd) {
  tua(2 * GIAY);
  return `${TEN_COOKIE_PHIEN}=${taoMaPhien(nd, '127.0.0.1')}`;
}
async function gmailDangLuu(id) {
  const [[nd]] = await pool.query('SELECT gmail FROM nguoi_dung WHERE id = ?', [id]);
  return nd.gmail;
}
async function matKhauDangLuuLa(id, matKhau) {
  const [[nd]] = await pool.query('SELECT mat_khau_da_bam FROM nguoi_dung WHERE id = ?', [id]);
  return bcrypt.compare(matKhau, nd.mat_khau_da_bam);
}
// Gửi mã rồi nhập đúng: đã ở bước 2 của đổi Gmail
async function quaBuoc1Gmail(cookie) {
  assert.equal((await guiMa(cookie)).status, 200);
  assert.equal((await xacNhan(cookie, maTrongThuCuoi())).status, 200);
}
const taoBaVaiTro = async (tienTo) => [
  await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: `${tienTo}hv`, matKhau: '123456' }),
  await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: `${tienTo}ncc`, matKhau: '123456' }),
  await taoAdmin({ tenDangNhap: `${tienTo}qtv`, matKhau: '123456' }),
];

test('P05-11 Đổi mật khẩu thành công, cả ba vai trò', async () => {
  for (const nd of await taoBaVaiTro('mk11')) {
    const noiKhac = phienKhac(nd);
    assert.equal((await kiemTra(nd.cookie, '123456')).status, 200);
    assert.equal((await doiMatKhau(nd.cookie, '654321')).status, 200);
    assert.equal(await matKhauDangLuuLa(nd.id, '654321'), true);
    // Nơi khác không bị đăng xuất
    const toi = await request(app).get('/api/tai-khoan/toi').set('Cookie', noiKhac);
    assert.equal(toi.body.dang_nhap, true);
    // Qua bước 1 một lần chỉ đổi được một lần
    assert.equal((await doiMatKhau(nd.cookie, '111111')).status, 409);
  }
  assert.equal((await dangNhap('mk11hv', '654321')).status, 200);
  assert.equal((await dangNhap('mk11hv', '123456')).status, 400);
});

test('P05-12 Đổi mật khẩu sai', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'mk12', matKhau: '123456' });
  const trong = await kiemTra(hv.cookie, '');
  assert.equal(trong.status, 400);
  assert.equal(trong.body.cac_o.mat_khau_hien_tai, 'Vui lòng nhập mật khẩu');
  const sai = await kiemTra(hv.cookie, '000000');
  assert.equal(sai.status, 400);
  assert.equal(sai.body.cac_o.mat_khau_hien_tai, 'Mật khẩu hiện tại không đúng');

  assert.equal((await kiemTra(hv.cookie, '123456')).status, 200);
  assert.deepEqual((await doiMatKhau(hv.cookie, '', '')).body.cac_o, {
    mat_khau_moi: 'Vui lòng nhập mật khẩu',
    xac_nhan: 'Vui lòng nhập lại mật khẩu',
  });
  assert.equal((await doiMatKhau(hv.cookie, '12345')).body.cac_o.mat_khau_moi, 'Mật khẩu phải gồm đúng 6 chữ số');
  assert.equal((await doiMatKhau(hv.cookie, '654321', '654320')).body.cac_o.xac_nhan, 'Mật khẩu nhập lại không khớp');
  assert.equal(
    (await doiMatKhau(hv.cookie, '123456')).body.cac_o.mat_khau_moi,
    'Mật khẩu mới trùng với mật khẩu cũ, vui lòng nhập mật khẩu khác',
  );
  // Sai ở bước 2 không mất lượt: sửa lại là đổi được
  assert.equal((await doiMatKhau(hv.cookie, '654321')).status, 200);
});

test('P05-19 Đổi mật khẩu không bỏ qua được bước 1', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'mk19', matKhau: '123456' });
  const biTuChoi = async (cookie) => {
    const res = await doiMatKhau(cookie, '654321');
    assert.equal(res.status, 409);
    assert.equal(res.body.ma, 'HET_LUOT_DOI_MAT_KHAU');
    assert.equal(res.body.loi, HET_LUOT_MK);
  };
  await biTuChoi(hv.cookie);
  await kiemTra(hv.cookie, '000000');
  await biTuChoi(hv.cookie);

  // Qua bước 1 ở phiên này thì phiên khác vẫn phải tự làm bước 1
  await kiemTra(hv.cookie, '123456');
  await biTuChoi(phienKhac(hv));

  tua(10 * PHUT);
  await biTuChoi(hv.cookie);

  // Mật khẩu bị đổi ở nơi khác sau khi qua bước 1
  await kiemTra(hv.cookie, '123456');
  await pool.query('UPDATE nguoi_dung SET mat_khau_da_bam = ? WHERE id = ?', [await bcrypt.hash('222222', 4), hv.id]);
  await biTuChoi(hv.cookie);
  assert.equal(await matKhauDangLuuLa(hv.id, '222222'), true);
});

test('P05-20 Sai mật khẩu hiện tại 5 lần thì chặn 5 phút', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'mk20', matKhau: '123456' });
  // Đúng một lần thì đếm lại từ đầu
  for (let i = 0; i < 4; i += 1) await kiemTra(hv.cookie, '000000');
  assert.equal((await kiemTra(hv.cookie, '123456')).status, 200);

  for (let i = 0; i < 5; i += 1) assert.equal((await kiemTra(hv.cookie, '000000')).status, 400);
  const biChan = await kiemTra(hv.cookie, '123456');
  assert.equal(biChan.status, 429);
  assert.equal(biChan.body.loi, 'Bạn đã nhập sai nhiều lần, vui lòng thử lại sau 5 phút');
  assert.equal((await dangNhap('mk20', '123456')).status, 200, 'đăng nhập không bị chặn theo');

  tua(5 * PHUT);
  assert.equal((await kiemTra(hv.cookie, '123456')).status, 200);

  // Gửi 8 yêu cầu sai cùng lúc: chỉ 5 yêu cầu được so mật khẩu
  const cungLuc = await Promise.all(Array.from({ length: 8 }, () => kiemTra(hv.cookie, '000000')));
  assert.equal(cungLuc.filter((r) => r.status === 429).length, 3);
});

test('P05-21 Khách không gọi được', async () => {
  for (const res of [
    await kiemTra(null, '123456'),
    await doiMatKhau(null, '654321'),
    await goi('get', '/api/ho-so/doi-gmail', null),
    await guiMa(null),
    await xacNhan(null, '123456'),
    await doiGmail(null, 'ai@gmail.com'),
    await huy(null),
  ]) {
    assert.equal(res.status, 401);
  }
});

test('P05-22 Gửi mã tới Gmail hiện tại', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'gm22' });
  assert.deepEqual(await xemGmail(hv.cookie), {
    buoc: 1,
    da_gui_ma: false,
    gmail_che: 'g***@gmail.com',
    giay_cho_gui_lai: 0,
  });

  const soThu = hopThuGia.length;
  const res = await guiMa(hv.cookie);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { buoc: 1, da_gui_ma: true, gmail_che: 'g***@gmail.com', giay_cho_gui_lai: 60 });
  assert.equal(hopThuGia.length, soThu + 1);
  const thu = hopThuGia.at(-1);
  assert.equal(thu.den, 'gm22@gmail.com');
  assert.equal(thu.tieuDe, 'Mã xác nhận đổi Gmail AVA');
  assert.equal(
    thu.noiDung,
    `Có yêu cầu đổi Gmail của tài khoản AVA của bạn. Mã xác nhận của bạn là: ${maTrongThuCuoi()}. Mã có hiệu lực trong 10 phút. Nếu không phải bạn, hãy đổi mật khẩu ngay.`,
  );

  // Chưa đủ 60 giây; tải lại trang (gọi lại đường xem) vẫn giữ lượt
  tua(20 * GIAY);
  const som = await guiMa(hv.cookie);
  assert.equal(som.status, 429);
  assert.equal(som.body.giay_cho_gui_lai, 40);
  assert.equal(som.body.loi, 'Gửi lại mã sau 40 giây');
  assert.equal((await xemGmail(hv.cookie)).da_gui_ma, true);
  assert.equal(hopThuGia.length, soThu + 1);

  // Bấm hai lần cùng lúc chỉ gửi một thư
  tua(40 * GIAY);
  const haiLan = await Promise.all([guiMa(hv.cookie), guiMa(hv.cookie)]);
  assert.deepEqual(haiLan.map((r) => r.status).sort(), [200, 429]);
  assert.equal(hopThuGia.length, soThu + 2);
});

test('P05-23 Đổi Gmail thành công, cả ba vai trò', async () => {
  for (const nd of await taoBaVaiTro('gm23')) {
    const cu = await gmailDangLuu(nd.id);
    const moi = cu.replace('gm23', 'gm23moi');
    await quaBuoc1Gmail(nd.cookie);
    const soThu = hopThuGia.length;
    assert.equal((await xemGmail(nd.cookie)).buoc, 2);
    assert.equal((await doiGmail(nd.cookie, ` ${moi.toUpperCase()} `)).status, 200);
    assert.equal(await gmailDangLuu(nd.id), moi);
    assert.equal(hopThuGia.length, soThu, 'không gửi thư tới Gmail mới');
    // Qua bước 1 một lần chỉ đổi được một lần
    assert.equal((await doiGmail(nd.cookie, 'gm23nua@gmail.com')).status, 409);
    assert.equal((await xemGmail(nd.cookie)).buoc, 1);
  }
});

test('P05-24 Mã sai, sai 5 lần, hết hạn, mã cũ', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'gm24' });
  const cauLoi = async (ma) => {
    const res = await xacNhan(hv.cookie, ma);
    assert.equal(res.status, 400);
    return res.body.cac_o.ma;
  };
  assert.equal(await cauLoi('123456'), MA_HET_HAN, 'chưa gửi mã, hoặc máy chủ vừa khởi động lại');

  await guiMa(hv.cookie);
  const ma1 = maTrongThuCuoi();
  for (let i = 0; i < 4; i += 1) assert.equal(await cauLoi(maKhac(ma1)), MA_KHONG_DUNG);
  assert.equal(await cauLoi(maKhac(ma1)), SAI_QUA_NHIEU);
  assert.equal(await cauLoi(ma1), SAI_QUA_NHIEU, 'sai đủ 5 lần thì mã đúng cũng không nhận');

  tua(60 * GIAY);
  await guiMa(hv.cookie);
  const ma2 = maTrongThuCuoi();
  if (ma1 !== ma2) assert.equal(await cauLoi(ma1), MA_KHONG_DUNG, 'gửi mã mới thì mã cũ hết hiệu lực');
  tua(10 * PHUT);
  assert.equal(await cauLoi(ma2), MA_HET_HAN);

  await guiMa(hv.cookie);
  const ma3 = maTrongThuCuoi();
  assert.equal((await xacNhan(hv.cookie, ma3)).status, 200);
  assert.equal(await cauLoi(ma3), MA_HET_HAN, 'mã chỉ dùng một lần');
});

test('P05-25 Gmail mới sai, trùng hoặc giống Gmail hiện tại', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'gm25' });
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'gm25b' });
  await quaBuoc1Gmail(hv.cookie);
  for (const [gmail, maTrangThai, cau] of [
    ['', 400, 'Vui lòng nhập Gmail'],
    ['gm25moi@yahoo.com', 400, 'Gmail phải có đuôi @gmail.com'],
    ['gm..25@gmail.com', 400, 'Gmail không đúng định dạng. Ví dụ: ten@gmail.com'],
    ['GM25@gmail.com', 400, 'Gmail mới phải khác Gmail hiện tại'],
    ['GM25B@GMAIL.COM', 409, 'Gmail này đã được sử dụng'],
  ]) {
    const res = await doiGmail(hv.cookie, gmail);
    assert.equal(res.status, maTrangThai, gmail);
    assert.equal(res.body.cac_o.gmail, cau, gmail);
  }
  assert.equal(await gmailDangLuu(hv.id), 'gm25@gmail.com');

  // Sai không mất lượt. Hai người cùng đổi sang một Gmail: chỉ một người được.
  await quaBuoc1Gmail(ncc.cookie);
  const haiNguoi = await Promise.all([hv, ncc].map((nd) => doiGmail(nd.cookie, 'gm25chung@gmail.com')));
  assert.deepEqual(haiNguoi.map((r) => r.status).sort(), [200, 409]);
});

test('P05-26 Đổi Gmail không bỏ qua được bước 1', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'gm26' });
  const biTuChoi = async (cookie) => {
    const res = await doiGmail(cookie, 'gm26moi@gmail.com');
    assert.equal(res.status, 409);
    assert.equal(res.body.ma, 'HET_LUOT_DOI_GMAIL');
    assert.equal(res.body.loi, HET_LUOT_GMAIL);
  };
  await biTuChoi(hv.cookie);
  await guiMa(hv.cookie);
  await biTuChoi(hv.cookie);

  // Phiên khác không dùng được mã và bước 1 của phiên này
  const noiKhac = phienKhac(hv);
  const ma = maTrongThuCuoi();
  assert.equal((await xacNhan(noiKhac, ma)).body.cac_o.ma, MA_HET_HAN);
  assert.equal((await xacNhan(hv.cookie, ma)).status, 200);
  await biTuChoi(noiKhac);
  assert.equal((await xemGmail(noiKhac)).buoc, 1);

  tua(10 * PHUT);
  await biTuChoi(hv.cookie);
  assert.equal((await xemGmail(hv.cookie)).buoc, 1);
  assert.equal(await gmailDangLuu(hv.id), 'gm26@gmail.com');
});

test('P05-27 Tối đa 5 lần gửi mã mỗi giờ, đếm riêng với mã đăng nhập; hủy giữa chừng', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'gm27', matKhau: '123456' });
  await quaBuoc1Gmail(hv.cookie);
  // Hủy: về bước 1 nhưng vẫn phải chờ đủ 60 giây và vẫn tính lần gửi
  assert.equal((await huy(hv.cookie)).status, 200);
  assert.deepEqual(await xemGmail(hv.cookie), {
    buoc: 1,
    da_gui_ma: false,
    gmail_che: 'g***@gmail.com',
    giay_cho_gui_lai: 60,
  });
  assert.equal((await doiGmail(hv.cookie, 'gm27moi@gmail.com')).status, 409);
  assert.equal((await guiMa(hv.cookie)).status, 429);

  for (let i = 0; i < 4; i += 1) {
    tua(60 * GIAY);
    assert.equal((await guiMa(hv.cookie)).status, 200);
  }
  tua(60 * GIAY);
  const qua = await guiMa(hv.cookie);
  assert.equal(qua.status, 429);
  assert.equal(qua.body.loi, GUI_QUA_NHIEU);

  const noiMoi = await dangNhap('gm27', '123456', '10.0.0.27');
  assert.equal(noiMoi.body.can_xac_nhan, true, 'mã đăng nhập vẫn gửi được');

  tua(60 * PHUT);
  assert.equal((await guiMa(hv.cookie)).status, 200);
});

test('P05-28 Đổi Gmail thì hủy các mã đã gửi tới Gmail cũ', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'gm28', matKhau: '123456' });
  assert.equal((await goi('post', '/api/tai-khoan/quen-mat-khau', null, { gmail: 'gm28@gmail.com' })).status, 200);
  const maDatLai = maTrongThuCuoi();
  const choMa = await dangNhap('gm28', '123456', '10.0.0.28');
  assert.equal(choMa.body.can_xac_nhan, true);
  const cookieCho = choMa.headers['set-cookie'].find((c) => c.startsWith('ava_cho_xac_nhan=')).split(';')[0];
  const maDangNhap = maTrongThuCuoi();

  await quaBuoc1Gmail(hv.cookie);
  assert.equal((await doiGmail(hv.cookie, 'gm28moi@gmail.com')).status, 200);

  const datLai = await goi('post', '/api/tai-khoan/dat-lai-mat-khau', null, {
    gmail: 'gm28moi@gmail.com',
    ma: maDatLai,
    mat_khau_moi: '654321',
    nhap_lai: '654321',
  });
  assert.equal(datLai.body.cac_o.ma, 'Mã xác nhận không đúng hoặc đã hết hạn');
  const xacNhanIp = await goi('post', '/api/tai-khoan/xac-nhan-dang-nhap', cookieCho, { ma: maDangNhap });
  assert.equal(xacNhanIp.body.cac_o.ma, MA_HET_HAN);
  const [[{ con }]] = await pool.query('SELECT COUNT(*) AS con FROM xac_minh_ip WHERE id_hoc_vien = ?', [hv.id_hoc_vien]);
  assert.equal(con, 0);
});
