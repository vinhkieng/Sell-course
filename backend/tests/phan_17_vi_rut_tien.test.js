// Kiểm thử Phần 17 theo docs/kiem_thu/phan_17_vi_rut_tien.md (các trường hợp tự động).
// Mỗi trường hợp dùng người cung cấp riêng để các con số ví không lẫn nhau. Hoàn tiền (Phần 22) và admin xử lý yêu cầu
// rút (Phần 23) chưa làm: đổi thẳng trong ava_test, đủ ràng buộc của file SQL (kế hoạch Phần 17 câu K7).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_DON_HANG, TRANG_THAI_RUT_TIEN, NGUON_BAN } from '../constants/trangThai.js';
import { guiYeuCauRut } from '../chuc_nang/vi_rut_tien/viRutTien.xuLy.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, cookieAdmin, taoDanhMuc, taoKhoaHoc, taoDonHang, khoaTaiKhoan } from './troGiup.js';

const SAI_CHUNG = 'Thông tin chưa hợp lệ, vui lòng kiểm tra lại.';
const THIEU_O = 'Vui lòng nhập đủ ngân hàng, số tài khoản và tên chủ tài khoản';
const SO_TK_SAI = 'Số tài khoản gồm 6 đến 20 chữ số';
const CHUA_CO_THONG_TIN = 'Vui lòng nhập thông tin nhận tiền trước khi rút';
const DANG_CO_YEU_CAU_CHO =
  'Bạn đang có một yêu cầu chờ duyệt. Hãy đợi quản trị viên xử lý trước khi gửi yêu cầu mới.';
const CHUA_DU_TIEN = 'Cần có ít nhất 100.000đ có thể rút để gửi yêu cầu.';
const CHUA_NHAP = 'Vui lòng nhập số tiền muốn rút';
const DUOI_TOI_THIEU = 'Số tiền rút tối thiểu là 100.000đ';
const QUA_SO_CO_THE_RUT = 'Số tiền rút không được lớn hơn số tiền có thể rút (1.250.000đ)';

const THONG_TIN = { ten_ngan_hang: 'Vietcombank', so_tai_khoan: '0123456789', chu_tai_khoan: 'TRAN THI BICH' };

let admin, hv, hvCho, idDanhMuc;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// ==========================================
const taoNcc = () => taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
const taoKhoa = (ncc, ten = 'P17 Khóa') => taoKhoaHoc(ncc.id_nguoi_cung_cap, idDanhMuc, { ten });

// Một lượt bán trong một đơn 'Đã thanh toán' riêng, thanh toán cách đây ngayTruoc ngày. Trả id đơn.
const ban = (idKhoa, gia, { nguonBan = NGUON_BAN.TU_NHIEN, ngayTruoc = 1, ten, hocVien = hv, ...them } = {}) =>
  taoDonHang(hocVien.id_hoc_vien, [{ id: idKhoa, gia, nguonBan, ten }], {
    ngayThanhToanTruoc: ngayTruoc,
    idQuanTriVien: admin.id_quan_tri_vien,
    ...them,
  });

// "Có thể rút" 1.250.000: 1.000.000 qua giới thiệu (900.000) và 583.334 tự nhiên (350.000,4 làm tròn xuống 350.000)
async function coTheRut1250000(ncc) {
  const idKhoa = await taoKhoa(ncc);
  await ban(idKhoa, 1000000, { nguonBan: NGUON_BAN.GIOI_THIEU, ngayTruoc: 8 });
  await ban(idKhoa, 583334, { ngayTruoc: 8 });
}

async function datThongTin(ncc, thongTin = THONG_TIN) {
  await pool.query('UPDATE nguoi_cung_cap SET ten_ngan_hang = ?, so_tai_khoan = ?, chu_tai_khoan = ? WHERE id = ?', [
    thongTin.ten_ngan_hang,
    thongTin.so_tai_khoan,
    thongTin.chu_tai_khoan,
    ncc.id_nguoi_cung_cap,
  ]);
}

// Yêu cầu chèn thẳng (Phần 23 chưa làm): 'Đã chuyển', 'Từ chối' cần admin và ngày xử lý, 'Từ chối' cần lý do
async function taoYeuCau(ncc, soTien, trangThai, { maGiaoDich = null, lyDo = null, gioTruoc = 0 } = {}) {
  const daXuLy = trangThai !== TRANG_THAI_RUT_TIEN.CHO_DUYET;
  await pool.query(
    `INSERT INTO yeu_cau_rut_tien (id_nguoi_cung_cap, so_tien, ten_ngan_hang, so_tai_khoan, chu_tai_khoan, trang_thai,
       ly_do_tu_choi, ma_giao_dich_ngan_hang, id_quan_tri_vien, ngay_tao, ngay_xu_ly)
     VALUES (?, ?, 'Vietcombank', '0123456789', 'TRAN THI BICH', ?, ?, ?, ?, NOW() - INTERVAL ? HOUR, ?)`,
    [
      ncc.id_nguoi_cung_cap,
      soTien,
      trangThai,
      lyDo,
      maGiaoDich,
      daXuLy ? admin.id_quan_tri_vien : null,
      gioTruoc,
      daXuLy ? new Date() : null,
    ],
  );
}

async function cacYeuCau(ncc) {
  const [rows] = await pool.query('SELECT * FROM yeu_cau_rut_tien WHERE id_nguoi_cung_cap = ? ORDER BY id', [
    ncc.id_nguoi_cung_cap,
  ]);
  return rows;
}

const voiCookie = (yc, nguoiDung) => (nguoiDung ? yc.set('Cookie', nguoiDung.cookie) : yc);
const xemVi = (nguoiDung, trang = 1) => voiCookie(request(app).get(`/api/nguoi-cung-cap/vi?trang=${trang}`), nguoiDung);
const xemRutTien = (nguoiDung, trang = 1) =>
  voiCookie(request(app).get(`/api/nguoi-cung-cap/rut-tien?trang=${trang}`), nguoiDung);
const luu = (nguoiDung, body) =>
  voiCookie(request(app).put('/api/nguoi-cung-cap/thong-tin-nhan-tien').set('Origin', ORIGIN_HOP_LE), nguoiDung).send(
    body,
  );
const rut = (nguoiDung, body) =>
  voiCookie(request(app).post('/api/nguoi-cung-cap/rut-tien').set('Origin', ORIGIN_HOP_LE), nguoiDung).send(body);

before(async () => {
  admin = await cookieAdmin();
  hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  hvCho = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  idDanhMuc = await taoDanhMuc('P17 Danh muc');
});

after(() => pool.end());

// ==========================================
// VÍ (mục 17.3)
// ==========================================
test('P17-01 Tiền nhận của một lượt và tạm giữ', async () => {
  const ncc = await taoNcc();
  await ban(await taoKhoa(ncc), 299000, { nguonBan: NGUON_BAN.GIOI_THIEU, ngayTruoc: 1 });
  const res = await xemVi(ncc);
  assert.equal(res.status, 200);
  assert.equal(res.body.doanh_thu[0].ban_nhan, 269100);
  assert.equal(res.body.doanh_thu[0].ti_le_chia, 90);
  assert.equal(res.body.dang_tam_giu, 269100);
  assert.equal(res.body.co_the_rut, 0);
  assert.equal(res.body.dang_cho_duyet_rut, 0);
  assert.equal(res.body.da_rut, 0);
});

test('P17-02 Qua 7 ngày thì có thể rút', async () => {
  const ncc = await taoNcc();
  const idDon = await ban(await taoKhoa(ncc), 299000, { nguonBan: NGUON_BAN.GIOI_THIEU, ngayTruoc: 1 });
  await pool.query(
    `UPDATE giao_dich_thanh_toan gd JOIN don_hang dh ON dh.id_giao_dich_thanh_toan = gd.id
        SET gd.thoi_diem_nhan_ket_qua = NOW() - INTERVAL 8 DAY WHERE dh.id = ?`,
    [idDon],
  );
  const res = await xemVi(ncc);
  assert.equal(res.body.dang_tam_giu, 0);
  assert.equal(res.body.co_the_rut, 269100);
});

test('P17-03 Làm tròn xuống và mức 60%', async () => {
  const ncc = await taoNcc();
  await ban(await taoKhoa(ncc), 333333, { ngayTruoc: 1 });
  const res = await xemVi(ncc);
  assert.equal(res.body.doanh_thu[0].ban_nhan, 199999);
  assert.equal(res.body.doanh_thu[0].ti_le_chia, 60);
  assert.equal(res.body.doanh_thu[0].nguon_ban, NGUON_BAN.TU_NHIEN);
  assert.equal(res.body.dang_tam_giu, 199999);
});

test('P17-04 Lượt đã hoàn tiền tính 0', async () => {
  const ncc = await taoNcc();
  const idDon = await ban(await taoKhoa(ncc), 299000, { nguonBan: NGUON_BAN.GIOI_THIEU, ngayTruoc: 1 });
  assert.equal((await xemVi(ncc)).body.dang_tam_giu, 269100);
  await pool.query('UPDATE chi_tiet_don_hang SET da_hoan_tien = 1, id_quan_tri_vien = ? WHERE id_don_hang = ?', [
    admin.id_quan_tri_vien,
    idDon,
  ]);
  const res = await xemVi(ncc);
  const dong = res.body.doanh_thu[0];
  assert.equal(dong.gia, 299000);
  assert.equal(dong.ban_nhan, 0);
  assert.equal(dong.da_hoan_tien, true);
  assert.equal(res.body.dang_tam_giu, 0);
});

test('P17-05 Bảng doanh thu gần đây', async () => {
  const ncc = await taoNcc();
  const idKhoa = await taoKhoa(ncc);
  for (let i = 1; i <= 7; i += 1) {
    await ban(idKhoa, 100000 + i, { ngayTruoc: i, ten: `P17 Bán ${i}` });
  }
  await ban(idKhoa, 100000, { hocVien: hvCho, trangThai: TRANG_THAI_DON_HANG.CHO_THANH_TOAN });
  const nccKhac = await taoNcc();
  await ban(await taoKhoa(nccKhac), 100000, { ngayTruoc: 0 });

  const trang1 = await xemVi(ncc, 1);
  assert.equal(trang1.status, 200);
  assert.equal(trang1.body.tong, 7);
  assert.equal(trang1.body.doanh_thu.length, 5);
  assert.deepEqual(
    trang1.body.doanh_thu.map((d) => d.ten_khoa_hoc),
    ['P17 Bán 1', 'P17 Bán 2', 'P17 Bán 3', 'P17 Bán 4', 'P17 Bán 5'],
  );
  // Đủ ngày thanh toán, tên khóa đã chụp, giá, nguồn, mức chia, phần nhận; không có tên học viên
  assert.deepEqual(Object.keys(trang1.body.doanh_thu[0]).sort(), [
    'ban_nhan',
    'da_hoan_tien',
    'gia',
    'id',
    'ngay_thanh_toan',
    'nguon_ban',
    'ten_khoa_hoc',
    'ti_le_chia',
  ]);
  assert.equal(trang1.body.doanh_thu[0].gia, 100001);

  const trang2 = await xemVi(ncc, 2);
  assert.equal(trang2.body.trang, 2);
  assert.deepEqual(
    trang2.body.doanh_thu.map((d) => d.ten_khoa_hoc),
    ['P17 Bán 6', 'P17 Bán 7'],
  );
});

// ==========================================
// THÔNG TIN NHẬN TIỀN (mục 17.4)
// ==========================================
test('P17-06 Lưu thông tin nhận tiền', async () => {
  const ncc = await taoNcc();
  const docDong = async () =>
    (
      await pool.query('SELECT ten_ngan_hang, so_tai_khoan, chu_tai_khoan FROM nguoi_cung_cap WHERE id = ?', [
        ncc.id_nguoi_cung_cap,
      ])
    )[0][0];

  const lan1 = await luu(ncc, { ten_ngan_hang: 'Vietcombank', so_tai_khoan: '0123456789', chu_tai_khoan: 'Đỗ Văn Đức' });
  assert.equal(lan1.status, 200);
  assert.equal(lan1.body.thong_tin_nhan_tien.chu_tai_khoan, 'DO VAN DUC');
  assert.deepEqual(await docDong(), { ten_ngan_hang: 'Vietcombank', so_tai_khoan: '0123456789', chu_tai_khoan: 'DO VAN DUC' });

  // Gõ kiểu tổ hợp (NFD), nhiều dấu cách thừa vẫn ra đúng
  await luu(ncc, { ten_ngan_hang: 'MB Bank', so_tai_khoan: ' 123456 ', chu_tai_khoan: '  Trần   Thị Bích '.normalize('NFD') });
  assert.deepEqual(await docDong(), { ten_ngan_hang: 'MB Bank', so_tai_khoan: '123456', chu_tai_khoan: 'TRAN THI BICH' });

  const lan2 = await luu(ncc, { ten_ngan_hang: null, so_tai_khoan: null, chu_tai_khoan: null });
  assert.equal(lan2.status, 200);
  assert.equal(lan2.body.thong_tin_nhan_tien, null);
  assert.deepEqual(await docDong(), { ten_ngan_hang: null, so_tai_khoan: null, chu_tai_khoan: null });
});

test('P17-07 Thông tin nhận tiền sai', async () => {
  const ncc = await taoNcc();
  await datThongTin(ncc);

  const thieu = await luu(ncc, { ten_ngan_hang: 'ACB', so_tai_khoan: '0123456789', chu_tai_khoan: null });
  assert.equal(thieu.status, 400);
  assert.equal(thieu.body.loi, THIEU_O);
  assert.deepEqual(thieu.body.cac_o, { chu_tai_khoan: THIEU_O });

  for (const so of ['12345', '123456789012345678901', '12a456']) {
    const res = await luu(ncc, { ...THONG_TIN, so_tai_khoan: so });
    assert.equal(res.status, 400, so);
    assert.equal(res.body.cac_o.so_tai_khoan, SO_TK_SAI, so);
  }

  for (const sai of [
    { ten_ngan_hang: 'Ngân hàng X' },
    { chu_tai_khoan: 'A'.repeat(101) },
    { chu_tai_khoan: 'TRAN 2' },
  ]) {
    const res = await luu(ncc, { ...THONG_TIN, ...sai });
    assert.equal(res.status, 400, JSON.stringify(sai));
    assert.equal(res.body.loi, SAI_CHUNG);
  }

  const [[dong]] = await pool.query('SELECT ten_ngan_hang, so_tai_khoan, chu_tai_khoan FROM nguoi_cung_cap WHERE id = ?', [
    ncc.id_nguoi_cung_cap,
  ]);
  assert.deepEqual(dong, THONG_TIN);
});

// ==========================================
// GỬI YÊU CẦU RÚT (mục 17.5)
// ==========================================
test('P17-08 Gửi yêu cầu rút tiền hợp lệ', async () => {
  const ncc = await taoNcc();
  await coTheRut1250000(ncc);
  await datThongTin(ncc);

  const res = await rut(ncc, { so_tien: 500000 });
  assert.equal(res.status, 201);
  await luu(ncc, { ten_ngan_hang: 'ACB', so_tai_khoan: '999999999', chu_tai_khoan: 'Nguyen Van A' });

  const [yc] = await cacYeuCau(ncc);
  assert.equal(yc.trang_thai, TRANG_THAI_RUT_TIEN.CHO_DUYET);
  assert.equal(yc.so_tien, 500000);
  assert.equal(yc.ten_ngan_hang, THONG_TIN.ten_ngan_hang);
  assert.equal(yc.so_tai_khoan, THONG_TIN.so_tai_khoan);
  assert.equal(yc.chu_tai_khoan, THONG_TIN.chu_tai_khoan);

  const vi = await xemVi(ncc);
  assert.equal(vi.body.co_the_rut, 750000);
  assert.equal(vi.body.dang_cho_duyet_rut, 500000);
});

test('P17-09 Thứ tự kiểm khi gửi yêu cầu', async () => {
  const guiVaSo = async (ncc, body, status, cau, coLoiO) => {
    const res = await rut(ncc, body);
    assert.equal(res.status, status, cau);
    assert.equal(res.body.loi, cau);
    if (coLoiO) assert.equal(res.body.cac_o.so_tien, cau);
  };

  // (a) chưa có thông tin nhận tiền: báo trước cả khi chưa nhập số tiền
  const a = await taoNcc();
  await coTheRut1250000(a);
  await guiVaSo(a, { so_tien: 500000 }, 400, CHUA_CO_THONG_TIN, true);
  await guiVaSo(a, {}, 400, CHUA_CO_THONG_TIN, true);

  // (b) đang có yêu cầu chờ
  const b = await taoNcc();
  await coTheRut1250000(b);
  await datThongTin(b);
  await taoYeuCau(b, 100000, TRANG_THAI_RUT_TIEN.CHO_DUYET);
  await guiVaSo(b, { so_tien: 100000 }, 409, DANG_CO_YEU_CAU_CHO);

  // (c) có thể rút 90.000 (150.000 tự nhiên): báo trước cả khi chưa nhập số tiền
  const c = await taoNcc();
  await ban(await taoKhoa(c), 150000, { ngayTruoc: 8 });
  await datThongTin(c);
  await guiVaSo(c, { so_tien: 100000 }, 400, CHUA_DU_TIEN);
  await guiVaSo(c, {}, 400, CHUA_DU_TIEN);

  // (d) đến (g): có thể rút 1.250.000
  const d = await taoNcc();
  await coTheRut1250000(d);
  await datThongTin(d);
  await guiVaSo(d, {}, 400, CHUA_NHAP, true);
  await guiVaSo(d, { so_tien: null }, 400, CHUA_NHAP, true);
  await guiVaSo(d, { so_tien: 99999 }, 400, DUOI_TOI_THIEU, true);
  await guiVaSo(d, { so_tien: 1250001 }, 400, QUA_SO_CO_THE_RUT, true);
  await guiVaSo(d, { so_tien: 0 }, 400, DUOI_TOI_THIEU, true);
  await guiVaSo(d, { so_tien: -5 }, 400, DUOI_TOI_THIEU, true);
  // Số lẻ hoặc chữ (chỉ gặp khi gọi thẳng API) báo câu chung
  for (const so_tien of [150000.5, '150000', 1e12]) {
    const res = await rut(d, { so_tien });
    assert.equal(res.status, 400, String(so_tien));
    assert.equal(res.body.loi, SAI_CHUNG);
  }

  assert.equal((await cacYeuCau(a)).length, 0);
  assert.equal((await cacYeuCau(b)).length, 1);
  assert.equal((await cacYeuCau(c)).length, 0);
  assert.equal((await cacYeuCau(d)).length, 0);
});

test('P17-10 Hai yêu cầu gửi cùng lúc', async () => {
  const ncc = await taoNcc();
  await ban(await taoKhoa(ncc), 1000000, { ngayTruoc: 8 }); // 600.000 có thể rút
  await datThongTin(ncc);
  assert.equal((await xemVi(ncc)).body.co_the_rut, 600000);

  const [mot, hai] = await Promise.all([rut(ncc, { so_tien: 500000 }), rut(ncc, { so_tien: 500000 })]);
  assert.deepEqual([mot.status, hai.status].sort(), [201, 409]);
  assert.equal((mot.status === 409 ? mot : hai).body.loi, DANG_CO_YEU_CAU_CHO);
  assert.equal((await cacYeuCau(ncc)).length, 1);
});

test('P17-11 Yêu cầu bị từ chối thì tiền quay lại', async () => {
  const ncc = await taoNcc();
  await coTheRut1250000(ncc);
  await datThongTin(ncc);
  assert.equal((await rut(ncc, { so_tien: 500000 })).status, 201);
  // Admin từ chối (Phần 23) và một yêu cầu cũ đã chuyển 200.000
  await pool.query(
    `UPDATE yeu_cau_rut_tien SET trang_thai = ?, ly_do_tu_choi = 'Sai tên chủ tài khoản', id_quan_tri_vien = ?,
            ngay_xu_ly = NOW() WHERE id_nguoi_cung_cap = ?`,
    [TRANG_THAI_RUT_TIEN.TU_CHOI, admin.id_quan_tri_vien, ncc.id_nguoi_cung_cap],
  );
  await taoYeuCau(ncc, 200000, TRANG_THAI_RUT_TIEN.DA_CHUYEN, { maGiaoDich: 'FT26101400123' });

  const res = await xemVi(ncc);
  assert.equal(res.body.dang_cho_duyet_rut, 0);
  assert.equal(res.body.da_rut, 200000);
  assert.equal(res.body.co_the_rut, 1250000 - 200000);
});

// ==========================================
// LỊCH SỬ YÊU CẦU (mục 17.6, 17.7)
// ==========================================
test('P17-12 Lịch sử yêu cầu', async () => {
  const ncc = await taoNcc();
  await coTheRut1250000(ncc);
  await datThongTin(ncc);
  // 12 yêu cầu, yêu cầu thứ i gửi cách đây i giờ: mới nhất là yêu cầu chờ
  await taoYeuCau(ncc, 300000, TRANG_THAI_RUT_TIEN.CHO_DUYET, { gioTruoc: 1 });
  await taoYeuCau(ncc, 200000, TRANG_THAI_RUT_TIEN.DA_CHUYEN, { gioTruoc: 2, maGiaoDich: 'FT26101400123' });
  await taoYeuCau(ncc, 150000, TRANG_THAI_RUT_TIEN.TU_CHOI, { gioTruoc: 3, lyDo: 'Sai số tài khoản' });
  for (let i = 4; i <= 12; i += 1) {
    await taoYeuCau(ncc, 100000, TRANG_THAI_RUT_TIEN.TU_CHOI, { gioTruoc: i, lyDo: `Lý do ${i}` });
  }

  const trang1 = await xemRutTien(ncc, 1);
  assert.equal(trang1.status, 200);
  assert.equal(trang1.body.tong, 12);
  assert.equal(trang1.body.lich_su.length, 10);
  assert.deepEqual(trang1.body.thong_tin_nhan_tien, THONG_TIN);
  assert.equal(trang1.body.co_yeu_cau_cho, true);
  assert.equal(trang1.body.co_the_rut, 1250000 - 300000 - 200000);
  const [dau, hai, ba] = trang1.body.lich_su;
  assert.equal(dau.trang_thai, TRANG_THAI_RUT_TIEN.CHO_DUYET);
  assert.equal(dau.so_tien, 300000);
  assert.equal(hai.ma_giao_dich_ngan_hang, 'FT26101400123');
  assert.equal(hai.ly_do_tu_choi, null);
  assert.equal(ba.ly_do_tu_choi, 'Sai số tài khoản');
  assert.equal(ba.ma_giao_dich_ngan_hang, null);

  const trang2 = await xemRutTien(ncc, 2);
  assert.deepEqual(
    trang2.body.lich_su.map((y) => y.ly_do_tu_choi),
    ['Lý do 11', 'Lý do 12'],
  );

  // Người chưa có thông tin, chưa có yêu cầu
  const moi = await taoNcc();
  const res = await xemRutTien(moi);
  assert.equal(res.body.thong_tin_nhan_tien, null);
  assert.equal(res.body.co_yeu_cau_cho, false);
  assert.equal(res.body.co_the_rut, 0);
  assert.equal(res.body.tong, 0);
});

// ==========================================
// PHÂN QUYỀN, TÀI KHOẢN BỊ KHÓA (mục 17.5, 17.7)
// ==========================================
test('P17-13 Phân quyền', async () => {
  for (const [nguoiDung, status] of [
    [hv, 403],
    [admin, 403],
    [null, 401],
  ]) {
    assert.equal((await xemVi(nguoiDung)).status, status);
    assert.equal((await xemRutTien(nguoiDung)).status, status);
    assert.equal((await rut(nguoiDung, { so_tien: 100000 })).status, status);
    assert.equal((await luu(nguoiDung, THONG_TIN)).status, status);
  }
});

test('P17-16 Tài khoản bị khóa thì ví đóng băng', async () => {
  const ncc = await taoNcc();
  await coTheRut1250000(ncc);
  await datThongTin(ncc);
  await khoaTaiKhoan(ncc.id, admin.id_quan_tri_vien);

  const vi = await xemVi(ncc);
  assert.equal(vi.status, 401);
  assert.equal(vi.body.ma, 'TAI_KHOAN_BI_KHOA');
  const res = await rut(ncc, { so_tien: 100000 });
  assert.equal(res.status, 401);
  assert.equal(res.body.ma, 'TAI_KHOAN_BI_KHOA');
  // Bị khóa đúng lúc đang gửi (sau bước đọc phiên): giao dịch kiểm lại sau khi khóa dòng
  await assert.rejects(guiYeuCauRut(ncc.id_nguoi_cung_cap, 100000), (loi) => {
    assert.equal(loi.status, 401);
    assert.equal(loi.ma, 'TAI_KHOAN_BI_KHOA');
    return true;
  });
  assert.equal((await cacYeuCau(ncc)).length, 0);
});
