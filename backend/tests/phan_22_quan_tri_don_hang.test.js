// Kiểm thử Phần 22 theo docs/kiem_thu/phan_22_quan_tri_don_hang.md (các trường hợp tự động).
// Database ava_test đã có đơn của các phần chạy trước, nên học viên của file này có tên đăng nhập chứa chuỗi riêng TIEN_TO
// và số đếm, danh sách được lọc bằng ô tìm theo chuỗi đó (số trên nút lọc tính theo từ khóa đang tìm, kế hoạch câu U2).
// Mỗi ca tự tạo dữ liệu của mình; P22-07 và P22-09 dùng lại đơn Đ1 sau khi P22-06 hoàn tiền K1.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_DON_HANG, NGUON_BAN, NGUON_DEN } from '../constants/trangThai.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import {
  taoNguoiDung,
  taoAdmin,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoBaiHoc,
  taoDanhGia,
  taoDonHang,
} from './troGiup.js';

const { DA_THANH_TOAN, CHO_THANH_TOAN, THAT_BAI, HET_HAN } = TRANG_THAI_DON_HANG;
const TIEN_TO = `p22x${Date.now() % 1e6}`;
const DA_HOAN = 'Khóa học này đã được hoàn tiền.';
const QUA_7_NGAY = 'Đã quá 7 ngày, không hoàn tiền được.';
const CHUA_THANH_TOAN = 'Đơn hàng chưa thanh toán, không hoàn tiền được.';

let admin, admin2, ncc, idDanhMuc;
let hv01, hv02, K1, K2, D1, D2, D3, D4;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// ==========================================
const goi = (nguoi, duong) => {
  const yc = request(app).get(duong);
  return nguoi ? yc.set('Cookie', nguoi.cookie) : yc;
};
const gui = (nguoi, duong, duLieu) => {
  const yc = request(app).post(duong).set('Origin', ORIGIN_HOP_LE);
  return (nguoi ? yc.set('Cookie', nguoi.cookie) : yc).send(duLieu);
};
const danhSach = (thamSo, nguoi = admin) => goi(nguoi, `/api/quan-tri/don-hang?${new URLSearchParams(thamSo)}`);
const chiTiet = (idDon, nguoi = admin) => goi(nguoi, `/api/quan-tri/don-hang/${idDon}`);
const hoanTien = (idChiTiet, nguoi = admin) => gui(nguoi, `/api/quan-tri/chi-tiet-don-hang/${idChiTiet}/hoan-tien`);

const taoHocVien = (ten, tuyChon = {}) =>
  taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: `${TIEN_TO}${ten}`, ...tuyChon });

async function taoKhoaCoBai(ten, soBai = 2) {
  const id = await taoKhoaHoc(ncc.id_nguoi_cung_cap, idDanhMuc, { ten });
  await taoBaiHoc(id, soBai);
  return id;
}

const cacBai = async (idKhoa) =>
  (await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ? AND da_xoa = 0 ORDER BY so_thu_tu', [idKhoa]))[0].map(
    (b) => b.id,
  );

async function idChiTiet(idDon, idKhoa) {
  const [[dong]] = await pool.query('SELECT id FROM chi_tiet_don_hang WHERE id_don_hang = ? AND id_khoa_hoc = ?', [
    idDon,
    idKhoa,
  ]);
  return dong.id;
}

async function maDonCua(idDon) {
  const [[dong]] = await pool.query("SELECT DATE_FORMAT(ngay_tao, '%y%m%d') AS ngay FROM don_hang WHERE id = ?", [idDon]);
  return `AVA-${dong.ngay}-${String(idDon).padStart(4, '0')}`;
}

// Thêm một dòng sổ kết quả thanh toán gắn đơn, lùi phutTruoc phút
async function themSo(idDon, { nguonDen, ma, chuKyHopLe = 1, soTien = null, duLieu = {}, phutTruoc = 0 }) {
  await pool.query(
    `INSERT INTO giao_dich_thanh_toan
       (id_cong_thanh_toan, id_don_hang, ma_don_cong_gui_ve, nguon_den, ma_ket_qua, so_tien, chu_ky_hop_le, du_lieu_goc,
        thoi_diem_nhan_ket_qua)
     VALUES (1, ?, 'kiemthu', ?, ?, ?, ?, ?, NOW() - INTERVAL ? MINUTE)`,
    [idDon, nguonDen, ma, soTien, chuKyHopLe, JSON.stringify(duLieu), phutTruoc],
  );
}

// Học viên học xong các bài (ghi thẳng tien_do_hoc; bài đã mở thì đánh dấu xong)
async function hocXong(hv, cacIdBai) {
  for (const idBai of cacIdBai) {
    await pool.query(
      'INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE da_hoc_xong = 1',
      [hv.id_hoc_vien, idBai],
    );
  }
}

const moBai = async (hv, idKhoa) => goi(hv, `/api/khoa-hoc/${idKhoa}/hoc/${(await cacBai(idKhoa))[0]}`);
const soDanhGia = async (idKhoa) => (await goi(null, `/api/khoa-hoc/${idKhoa}/danh-gia`)).body.so_danh_gia;
const xemVi = () => goi(ncc, '/api/nguoi-cung-cap/vi');

async function tenDangNhap(idNguoiDung) {
  const [[dong]] = await pool.query('SELECT ten_dang_nhap FROM nguoi_dung WHERE id = ?', [idNguoiDung]);
  return dong.ten_dang_nhap;
}

before(async () => {
  admin = await cookieAdmin();
  admin2 = await taoAdmin({ hoTen: 'Trần Quản Trị' });
  ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  idDanhMuc = await taoDanhMuc(`P22 Danh mục ${TIEN_TO}`);
  K1 = await taoKhoaCoBai('P22 Lập trình web');
  K2 = await taoKhoaCoBai('P22 Thiết kế poster');

  // Đơn chung (danh sách kiểm thử): Đ1 đã thanh toán 1 ngày trước, 2 khóa, 2 dòng sổ; Đ2 chờ; Đ3 thất bại; Đ4 hết hạn
  hv01 = await taoHocVien('hv01', { hoTen: 'Lê Hoàng Nam' });
  hv02 = await taoHocVien('hv02');
  D4 = await taoDonHang(hv01.id_hoc_vien, [{ id: K2, gia: 450000 }], { trangThai: HET_HAN, gioTruoc: 4 });
  D3 = await taoDonHang(hv01.id_hoc_vien, [{ id: K1, gia: 299000 }], { trangThai: THAT_BAI, gioTruoc: 3 });
  D1 = await taoDonHang(
    hv01.id_hoc_vien,
    [
      { id: K1, gia: 299000, nguonBan: NGUON_BAN.GIOI_THIEU, ten: 'P22 Lập trình web' },
      { id: K2, gia: 450000, ten: 'P22 Thiết kế poster' },
    ],
    { gioTruoc: 25, ngayThanhToanTruoc: 1 },
  );
  D2 = await taoDonHang(hv01.id_hoc_vien, [{ id: K2, gia: 450000 }], { trangThai: CHO_THANH_TOAN });
  await taoDonHang(hv02.id_hoc_vien, [{ id: K1, gia: 299000 }], { trangThai: HET_HAN, gioTruoc: 5 });
  await pool.query("UPDATE don_hang SET ghi_chu = 'Mình học buổi tối.' WHERE id = ?", [D1]);
  await pool.query(
    `UPDATE giao_dich_thanh_toan
        SET ma_ket_qua = '00', so_tien = 749000, ma_giao_dich_cong = 'VNP14782305',
            du_lieu_goc = JSON_OBJECT('vnp_ResponseCode', '00', 'vnp_BankCode', 'NCB')
      WHERE id_don_hang = ?`,
    [D1],
  );
  await themSo(D1, { nguonDen: NGUON_DEN.KIEM_TRA_LAI, ma: '91', phutTruoc: 24 * 60 + 5 });
  // Hồ sơ hiện tại khác lúc đặt: hộp chi tiết lấy bản mới
  await pool.query("UPDATE nguoi_dung SET so_dien_thoai = '0903456789', ho_ten = 'Lê Hoàng Nam Mới' WHERE id = ?", [
    hv01.id,
  ]);
});

after(async () => {
  await pool.end();
});

test('P22-01 Danh sách và số đếm', async () => {
  const res = await danhSach({ tu_khoa: TIEN_TO });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.so_dem, { tat_ca: 5, da_thanh_toan: 1, cho_thanh_toan: 1, that_bai: 1, het_han: 2 });
  assert.equal(res.body.tong, 5);
  // Mới nhất ở trên: Đ2 (vừa tạo), Đ3 (3 giờ), Đ4 (4 giờ), đơn của hv02 (5 giờ), Đ1 (25 giờ)
  assert.deepEqual(
    res.body.don_hang.map((d) => d.id),
    [D2, D3, D4, res.body.don_hang[3].id, D1],
  );
  const d1 = res.body.don_hang.find((d) => d.id === D1);
  assert.equal(d1.ma_don, await maDonCua(D1));
  assert.equal(d1.ten_dang_nhap, `${TIEN_TO}hv01`);
  assert.equal(d1.gmail, `${TIEN_TO}hv01@gmail.com`);
  assert.ok(d1.ngay_tao);
  assert.equal(d1.khoa_dau, 'P22 Lập trình web');
  assert.equal(d1.so_khoa_khac, 1);
  assert.equal(d1.tong_tien, 749000);
  assert.equal(d1.trang_thai, DA_THANH_TOAN);
  assert.equal(res.body.don_hang.find((d) => d.id === D2).so_khoa_khac, 0);

  // Từng lựa chọn lọc: chỉ đơn đúng trạng thái, tong bằng số trên nút
  for (const [loc, trangThai, so] of [
    ['da-thanh-toan', DA_THANH_TOAN, 1],
    ['cho-thanh-toan', CHO_THANH_TOAN, 1],
    ['that-bai', THAT_BAI, 1],
    ['het-han', HET_HAN, 2],
  ]) {
    const r = await danhSach({ tu_khoa: TIEN_TO, trang_thai: loc });
    assert.equal(r.body.tong, so);
    assert.equal(r.body.don_hang.length, so);
    assert.ok(r.body.don_hang.every((d) => d.trang_thai === trangThai));
  }

  // 20 dòng mỗi trang: 21 đơn của một học viên
  const hvNhieu = await taoHocVien('nhieu');
  for (let i = 1; i <= 21; i += 1) {
    await taoDonHang(hvNhieu.id_hoc_vien, [{ id: K1, gia: 299000 }], { trangThai: HET_HAN, gioTruoc: i });
  }
  const trang1 = await danhSach({ tu_khoa: `${TIEN_TO}nhieu` });
  const trang2 = await danhSach({ tu_khoa: `${TIEN_TO}nhieu`, trang: 2 });
  assert.equal(trang1.body.tong, 21);
  assert.equal(trang1.body.don_hang.length, 20);
  assert.equal(trang2.body.don_hang.length, 1);
  assert.equal(trang2.body.trang, 2);
  assert.ok(new Date(trang1.body.don_hang[19].ngay_tao) > new Date(trang2.body.don_hang[0].ngay_tao));

  // Tham số sai: 400
  assert.equal((await danhSach({ trang_thai: 'da_thanh_toan' })).status, 400);
  assert.equal((await danhSach({ trang: 0 })).status, 400);
  assert.equal((await danhSach({ tu_khoa: 'a'.repeat(101) })).status, 400);
});

test('P22-02 Tìm theo mã đơn, tên, Gmail', async () => {
  const ma = await maDonCua(D1);
  for (const tuKhoa of [ma, ma.toLowerCase(), `  ${ma}  `]) {
    const res = await danhSach({ tu_khoa: tuKhoa });
    assert.deepEqual(
      res.body.don_hang.map((d) => d.id),
      [D1],
    );
    assert.equal(res.body.so_dem.tat_ca, 1);
  }
  // Mã đúng dạng nhưng sai phần ngày, hoặc id không có: 0 đơn
  const saiNgay = ma.replace(/AVA-\d{6}/, 'AVA-000101');
  assert.equal((await danhSach({ tu_khoa: saiNgay })).body.tong, 0);
  assert.equal((await danhSach({ tu_khoa: 'AVA-261201-99999999' })).body.tong, 0);

  // Chứa chữ trong tên đăng nhập (không phân biệt hoa thường): đơn của hv01 và hv02
  const theoTen = await danhSach({ tu_khoa: `${TIEN_TO.toUpperCase()}HV0` });
  assert.equal(theoTen.body.tong, 5);
  assert.ok(theoTen.body.don_hang.every((d) => d.ten_dang_nhap.startsWith(`${TIEN_TO}hv0`)));
  // Chứa chữ trong Gmail: "gmail.com" ra mọi đơn
  const [[{ so }]] = await pool.query('SELECT COUNT(*) AS so FROM don_hang');
  assert.equal((await danhSach({ tu_khoa: 'gmail.com' })).body.tong, so);
  // Ký tự % không phải ký tự đại diện
  assert.equal((await danhSach({ tu_khoa: '%' })).body.tong, 0);
});

test('P22-03 Danh sách chạy câu chuyển hết hạn', async () => {
  const hv = await taoHocVien('hv03');
  const idDon = await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 299000 }], { trangThai: CHO_THANH_TOAN });
  await pool.query('UPDATE don_hang SET ngay_tao = NOW() - INTERVAL 31 MINUTE WHERE id = ?', [idDon]);
  const res = await danhSach({ tu_khoa: `${TIEN_TO}hv03` });
  assert.equal(res.body.don_hang[0].trang_thai, HET_HAN);
  assert.deepEqual(res.body.so_dem, { tat_ca: 1, da_thanh_toan: 0, cho_thanh_toan: 0, that_bai: 0, het_han: 1 });
});

test('P22-04 Chi tiết đơn đã thanh toán', async () => {
  const res = await chiTiet(D1);
  assert.equal(res.status, 200);
  const d = res.body;
  assert.equal(d.ma_don, await maDonCua(D1));
  assert.equal(d.trang_thai, DA_THANH_TOAN);
  assert.equal(d.ho_ten, 'Lê Hoàng Nam Mới');
  assert.equal(d.gmail, `${TIEN_TO}hv01@gmail.com`);
  assert.equal(d.so_dien_thoai, '0903456789');
  assert.equal(d.ghi_chu, 'Mình học buổi tối.');
  assert.equal(d.tong_tien, 749000);
  assert.ok(d.ngay_tao && d.ngay_thanh_toan);
  assert.equal(d.ma_giao_dich_cong, 'VNP14782305');
  assert.equal(d.ten_cong, 'VNPay');

  const [k1, k2] = d.khoa_hoc;
  assert.equal(k1.ten_khoa_hoc, 'P22 Lập trình web');
  assert.deepEqual(
    [k1.gia, k1.nguon_ban, k1.ti_le_chia, k1.nguoi_cung_cap_nhan, k1.ava_nhan],
    [299000, NGUON_BAN.GIOI_THIEU, 90, 269100, 29900],
  );
  assert.deepEqual(
    [k2.gia, k2.nguon_ban, k2.ti_le_chia, k2.nguoi_cung_cap_nhan, k2.ava_nhan],
    [450000, NGUON_BAN.TU_NHIEN, 60, 270000, 180000],
  );
  for (const k of d.khoa_hoc) {
    assert.equal(k.da_hoan_tien, false);
    assert.equal(k.nguoi_hoan_tien, null);
    assert.equal(k.hoan_duoc, true);
    assert.equal(k.qua_7_ngay, false);
    assert.deepEqual(k.tien_do, { so_bai_xong: 0, tong_so_bai: 2, phan_tram: 0, qua_30: false });
  }

  // Sổ: mới nhất ở trên, chỉ các ô cần, không có du_lieu_goc
  assert.deepEqual(d.giao_dich.map((g) => ({ nguon_den: g.nguon_den, ket_qua: g.ket_qua, so_tien: g.so_tien, ngan_hang: g.ngan_hang })), [
    { nguon_den: NGUON_DEN.TRINH_DUYET, ket_qua: '00 - Thành công', so_tien: 749000, ngan_hang: 'NCB' },
    { nguon_den: NGUON_DEN.KIEM_TRA_LAI, ket_qua: '91 - Không tìm thấy giao dịch', so_tien: null, ngan_hang: null },
  ]);

  // Đơn không có ghi chú: null (trang hiện "Không có ghi chú"); họ tên, số điện thoại trống: null (trang hiện "-")
  const d4 = (await chiTiet(D4)).body;
  assert.equal(d4.ghi_chu, null);
  const dHv02 = (await danhSach({ tu_khoa: `${TIEN_TO}hv02` })).body.don_hang[0];
  const chiTietHv02 = (await chiTiet(dHv02.id)).body;
  assert.equal(chiTietHv02.ho_ten, null);
  assert.equal(chiTietHv02.so_dien_thoai, null);
  // Đơn chưa có dòng sổ nào: mảng rỗng (trang ẩn khối, kế hoạch câu U9)
  assert.deepEqual(chiTietHv02.giao_dich, []);
  assert.equal((await chiTiet(999999999)).status, 404);
});

test('P22-05 Chi tiết đơn chưa thanh toán và dòng chữ ký sai', async () => {
  await themSo(D3, { nguonDen: NGUON_DEN.KIEM_TRA_LAI, ma: '99', chuKyHopLe: 0, phutTruoc: 1 });
  await themSo(D3, { nguonDen: NGUON_DEN.MAY_CHU_CONG_THANH_TOAN, ma: '24', soTien: 299000, phutTruoc: 2 });
  await themSo(D3, {
    nguonDen: NGUON_DEN.KIEM_TRA_LAI,
    ma: '00',
    duLieu: { vnp_ResponseCode: '00', vnp_TransactionStatus: '02', vnp_BankCode: 'VNPAY' },
    phutTruoc: 3,
  });
  await themSo(D3, { nguonDen: NGUON_DEN.TRINH_DUYET, ma: '42', phutTruoc: 4 });

  const d = (await chiTiet(D3)).body;
  assert.equal(d.trang_thai, THAT_BAI);
  assert.equal(d.ngay_thanh_toan, null);
  assert.equal(d.ma_giao_dich_cong, null);
  const [k] = d.khoa_hoc;
  assert.deepEqual(
    [k.nguon_ban, k.ti_le_chia, k.nguoi_cung_cap_nhan, k.ava_nhan, k.tien_do, k.hoan_duoc, k.qua_7_ngay],
    [null, null, null, null, null, false, false],
  );
  assert.equal(k.gia, 299000);
  assert.deepEqual(
    d.giao_dich.map((g) => [g.nguon_den, g.ket_qua, g.ngan_hang]),
    [
      [NGUON_DEN.KIEM_TRA_LAI, '99 - Lỗi khác (chữ ký không hợp lệ)', null],
      [NGUON_DEN.MAY_CHU_CONG_THANH_TOAN, '24 - Học viên hủy', null],
      [NGUON_DEN.KIEM_TRA_LAI, '02 - Giao dịch bị lỗi', 'VNPAY'],
      [NGUON_DEN.TRINH_DUYET, '42', null],
    ],
  );
});

test('P22-06 Hoàn tiền một khóa', async () => {
  await taoDanhGia(hv01.id_hoc_vien, K1, 5);
  assert.equal(await soDanhGia(K1), 1);
  assert.equal((await xemVi()).body.dang_tam_giu, 269100 + 270000);
  assert.equal((await moBai(hv01, K1)).status, 200);

  const idCt = await idChiTiet(D1, K1);
  const res = await hoanTien(idCt, admin2);
  assert.equal(res.status, 200);
  const [k1, k2] = res.body.khoa_hoc;
  assert.equal(k1.da_hoan_tien, true);
  assert.equal(k1.nguoi_cung_cap_nhan, 0);
  assert.equal(k1.ava_nhan, 0);
  assert.equal(k1.nguoi_hoan_tien, `Trần Quản Trị (${await tenDangNhap(admin2.id)})`);
  assert.equal(k1.tien_do, null);
  assert.equal(k1.hoan_duoc, false);
  assert.equal(k1.qua_7_ngay, false);
  assert.equal(k1.nguon_ban, NGUON_BAN.GIOI_THIEU);
  assert.equal(k1.ti_le_chia, 90);
  // Khóa kia không đổi
  assert.equal(k2.da_hoan_tien, false);
  assert.equal(k2.nguoi_cung_cap_nhan, 270000);
  assert.equal(k2.hoan_duoc, true);
  assert.ok(k2.tien_do);

  const [[dong]] = await pool.query('SELECT da_hoan_tien, id_quan_tri_vien FROM chi_tiet_don_hang WHERE id = ?', [idCt]);
  assert.deepEqual(dong, { da_hoan_tien: 1, id_quan_tri_vien: admin2.id_quan_tri_vien });

  // Hệ quả tự có: mất quyền học K1, còn học K2, đánh giá K1 không hiện, ví tính lượt này 0
  const moK1 = await moBai(hv01, K1);
  assert.equal(moK1.status, 404);
  assert.equal(moK1.body.ma, 'CAN_MUA_KHOA_HOC');
  assert.equal((await moBai(hv01, K2)).status, 200);
  assert.equal(await soDanhGia(K1), 0);
  const vi = (await xemVi()).body;
  assert.equal(vi.dang_tam_giu, 270000);
  assert.equal(vi.doanh_thu.find((l) => l.id === idCt).ban_nhan, 0);
});

test('P22-07 Hoàn tiền bị từ chối', async () => {
  // K1 của Đ1 đã hoàn ở P22-06
  const daHoan = await hoanTien(await idChiTiet(D1, K1));
  assert.equal(daHoan.status, 409);
  assert.equal(daHoan.body.loi, DA_HOAN);

  // Thời điểm thanh toán lùi 8 ngày: hộp có cờ quá 7 ngày, API 409
  const hv = await taoHocVien('hv07');
  const D5 = await taoDonHang(hv.id_hoc_vien, [{ id: K2, gia: 450000 }], { gioTruoc: 200, ngayThanhToanTruoc: 8 });
  const k = (await chiTiet(D5)).body.khoa_hoc[0];
  assert.equal(k.qua_7_ngay, true);
  assert.equal(k.hoan_duoc, false);
  assert.ok(k.tien_do);
  const qua7 = await hoanTien(await idChiTiet(D5, K2));
  assert.equal(qua7.status, 409);
  assert.equal(qua7.body.loi, QUA_7_NGAY);

  // Dòng của đơn chưa thanh toán (Thất bại, Chờ thanh toán): 409 (kế hoạch câu K1)
  for (const idDon of [D3, D2]) {
    const r = await hoanTien((await pool.query('SELECT id FROM chi_tiet_don_hang WHERE id_don_hang = ?', [idDon]))[0][0].id);
    assert.equal(r.status, 409);
    assert.equal(r.body.loi, CHUA_THANH_TOAN);
  }
  // Dòng không có: 404
  assert.equal((await hoanTien(999999999)).status, 404);

  // Không đổi gì: chỉ K1 của Đ1 đã hoàn
  const [cacDong] = await pool.query('SELECT id_don_hang, da_hoan_tien FROM chi_tiet_don_hang WHERE id_don_hang IN (?)', [
    [D2, D3, D5],
  ]);
  assert.ok(cacDong.every((d) => d.da_hoan_tien === 0));
});

test('P22-08 Hai admin hoàn tiền cùng lúc', async () => {
  for (let lan = 1; lan <= 5; lan += 1) {
    const hv = await taoHocVien(`hv08${lan}`);
    const idDon = await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 299000 }], { ngayThanhToanTruoc: 1 });
    const idCt = await idChiTiet(idDon, K1);
    const ketQua = await Promise.all([hoanTien(idCt, admin), hoanTien(idCt, admin2)]);
    assert.deepEqual(ketQua.map((r) => r.status).sort(), [200, 409]);
    assert.equal(ketQua.find((r) => r.status === 409).body.loi, DA_HOAN);
    const [[dong]] = await pool.query('SELECT da_hoan_tien FROM chi_tiet_don_hang WHERE id = ?', [idCt]);
    assert.equal(dong.da_hoan_tien, 1);
  }
});

test('P22-09 Mua lại sau khi hoàn tiền', async () => {
  // hv01 đã được hoàn K1 ở P22-06, nay mua lại trong đơn mới
  await taoDonHang(hv01.id_hoc_vien, [{ id: K1, gia: 299000 }]);
  assert.equal((await moBai(hv01, K1)).status, 200);
  assert.equal(await soDanhGia(K1), 1);
  // Đơn cũ vẫn ghi khóa đó đã hoàn
  assert.equal((await chiTiet(D1)).body.khoa_hoc[0].da_hoan_tien, true);
});

test('P22-10 Phân quyền', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const idCt = await idChiTiet(D1, K2);
  for (const [nguoi, ma] of [
    [null, 401],
    [hv, 403],
    [ncc, 403],
  ]) {
    assert.equal((await danhSach({}, nguoi)).status, ma);
    assert.equal((await chiTiet(D1, nguoi)).status, ma);
    assert.equal((await hoanTien(idCt, nguoi)).status, ma);
  }
  const [[dong]] = await pool.query('SELECT da_hoan_tien FROM chi_tiet_don_hang WHERE id = ?', [idCt]);
  assert.equal(dong.da_hoan_tien, 0);
});

// Khóa 23 bài chưa xóa và 1 bài đã xóa (P22-12, P22-13)
async function taoKhoa23Bai(ten) {
  const id = await taoKhoaCoBai(ten, 23);
  await taoBaiHoc(id, 1, { daXoa: 1 });
  const [[baiXoa]] = await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ? AND da_xoa = 1', [id]);
  return { id, cacBai: await cacBai(id), baiXoa: baiXoa.id };
}

test('P22-12 Tiến độ học trong hộp chi tiết: 7/23 và 6/23 bài', async () => {
  const k = await taoKhoa23Bai('P22 Khóa 23 bài');
  const hvMot = await taoHocVien('hv12a');
  const hvHai = await taoHocVien('hv12b');
  const donMot = await taoDonHang(hvMot.id_hoc_vien, [{ id: k.id, gia: 100000 }], { ngayThanhToanTruoc: 1 });
  const donHai = await taoDonHang(hvHai.id_hoc_vien, [{ id: k.id, gia: 100000 }], { ngayThanhToanTruoc: 1 });
  await hocXong(hvMot, [...k.cacBai.slice(0, 7), k.baiXoa]);
  await hocXong(hvHai, k.cacBai.slice(0, 6));

  assert.deepEqual((await chiTiet(donMot)).body.khoa_hoc[0].tien_do, {
    so_bai_xong: 7,
    tong_so_bai: 23,
    phan_tram: 30,
    qua_30: true,
  });
  assert.deepEqual((await chiTiet(donHai)).body.khoa_hoc[0].tien_do, {
    so_bai_xong: 6,
    tong_so_bai: 23,
    phan_tram: 26,
    qua_30: false,
  });
  // Nhãn chỉ để tham khảo, không chặn hoàn tiền
  assert.equal((await hoanTien(await idChiTiet(donMot, k.id))).status, 200);
});

test('P22-13 Lượt trắc nghiệm hết giờ chưa chấm tính là đã học xong', async () => {
  const k = await taoKhoa23Bai('P22 Khóa trắc nghiệm');
  const hv = await taoHocVien('hv13');
  const idDon = await taoDonHang(hv.id_hoc_vien, [{ id: k.id, gia: 100000 }], { ngayThanhToanTruoc: 1 });
  await hocXong(hv, k.cacBai.slice(0, 6));
  const baiTracNghiem = k.cacBai[10]; // bài trắc nghiệm 10 phút, chưa có dòng tiến độ
  await pool.query('INSERT INTO luot_lam_bai (id_hoc_vien, id_bai_hoc) VALUES (?, ?)', [hv.id_hoc_vien, baiTracNghiem]);
  const tienDo = async () => (await chiTiet(idDon)).body.khoa_hoc[0].tien_do;

  // Lượt còn giờ: chưa tính
  assert.deepEqual(await tienDo(), { so_bai_xong: 6, tong_so_bai: 23, phan_tram: 26, qua_30: false });
  // Lượt đã hết giờ (lùi 11 phút): tính là xong
  await pool.query('UPDATE luot_lam_bai SET thoi_diem_bat_dau = NOW() - INTERVAL 11 MINUTE WHERE id_hoc_vien = ?', [
    hv.id_hoc_vien,
  ]);
  assert.deepEqual(await tienDo(), { so_bai_xong: 7, tong_so_bai: 23, phan_tram: 30, qua_30: true });
  // Bài vừa có dòng học xong vừa có lượt hết giờ: chỉ tính một lần
  await hocXong(hv, [baiTracNghiem]);
  assert.deepEqual(await tienDo(), { so_bai_xong: 7, tong_so_bai: 23, phan_tram: 30, qua_30: true });

  // Admin xem hộp không chấm, không xóa lượt
  const [[luot]] = await pool.query('SELECT COUNT(*) AS so FROM luot_lam_bai WHERE id_hoc_vien = ?', [hv.id_hoc_vien]);
  assert.equal(luot.so, 1);
  const [[td]] = await pool.query(
    'SELECT COUNT(*) AS so, SUM(diem_cao_nhat IS NOT NULL) AS co_diem FROM tien_do_hoc WHERE id_hoc_vien = ?',
    [hv.id_hoc_vien],
  );
  assert.equal(td.so, 7);
  assert.equal(Number(td.co_diem), 0);
});

test('P22-14 Ô tiến độ ở đơn chưa thanh toán và khóa đã hoàn tiền', async () => {
  // hv01 đã học vài bài của K1, K2 (tiến độ có thật) nhưng Đ2 chờ thanh toán, Đ3 thất bại: không có tiến độ
  await hocXong(hv01, (await cacBai(K2)).slice(0, 1));
  for (const idDon of [D2, D3]) {
    for (const k of (await chiTiet(idDon)).body.khoa_hoc) {
      assert.equal(k.tien_do, null);
      assert.equal(k.hoan_duoc, false);
    }
  }
  // Đơn 2 khóa đã thanh toán: hoàn khóa thứ hai thì khóa đó không còn tiến độ, khóa còn lại vẫn có
  const hv = await taoHocVien('hv14');
  const idDon = await taoDonHang(
    hv.id_hoc_vien,
    [
      { id: K1, gia: 299000 },
      { id: K2, gia: 450000 },
    ],
    { ngayThanhToanTruoc: 1 },
  );
  await hocXong(hv, (await cacBai(K1)).slice(0, 1));
  const sau = (await hoanTien(await idChiTiet(idDon, K2))).body;
  assert.deepEqual(sau.khoa_hoc[0].tien_do, { so_bai_xong: 1, tong_so_bai: 2, phan_tram: 50, qua_30: true });
  assert.equal(sau.khoa_hoc[1].tien_do, null);
});

test('P22-16 Hoàn tiền đúng lúc người cung cấp chủ khóa gửi yêu cầu rút', async () => {
  const nccRut = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  await pool.query(
    "UPDATE nguoi_cung_cap SET ten_ngan_hang = 'Vietcombank', so_tai_khoan = '0123456789', chu_tai_khoan = 'NGUYEN VAN A' WHERE id = ?",
    [nccRut.id_nguoi_cung_cap],
  );
  const kCu = await taoKhoaHoc(nccRut.id_nguoi_cung_cap, idDanhMuc, { ten: 'P22 Khóa đã qua 7 ngày', giaBan: 500000 });
  const kMoi = await taoKhoaHoc(nccRut.id_nguoi_cung_cap, idDanhMuc, { ten: 'P22 Khóa còn tạm giữ', giaBan: 500000 });
  const hv = await taoHocVien('hv16');
  await taoDonHang(hv.id_hoc_vien, [{ id: kCu, gia: 500000 }], { gioTruoc: 300, ngayThanhToanTruoc: 8 });
  const donMoi = await taoDonHang(hv.id_hoc_vien, [{ id: kMoi, gia: 500000 }], { ngayThanhToanTruoc: 6 });

  const [rut, hoan] = await Promise.all([
    gui(nccRut, '/api/nguoi-cung-cap/rut-tien', { so_tien: 300000 }),
    hoanTien(await idChiTiet(donMoi, kMoi)),
  ]);
  assert.equal(rut.status, 201);
  assert.equal(hoan.status, 200);
  const vi = (await goi(nccRut, '/api/nguoi-cung-cap/vi')).body;
  assert.equal(vi.dang_tam_giu, 0);
  assert.equal(vi.co_the_rut, 0);
});
