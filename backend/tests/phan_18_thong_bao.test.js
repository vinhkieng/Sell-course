// Kiểm thử Phần 18 theo docs/kiem_thu/phan_18_thong_bao.md (các trường hợp tự động).
// Thông báo mẫu chèn thẳng vào ava_test đủ ràng buộc file SQL; nội dung bốn loại kiểm bằng cách gọi thẳng các hàm dựng
// câu (Phần 19, 21 kiểm thông báo thật ở file của phần đó). P18-07 có thêm bước mở khóa tài khoản qua đường Phần 21.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import request from 'supertest';
import app from '../app.js';
import pool, { withTransaction } from '../database/db.js';
import config from '../config.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { LOAI_THONG_BAO, TRANG_THAI_DON_HANG, TRANG_THAI_KHOA_HOC } from '../constants/trangThai.js';
import { dungMaDon, maGuiVnpay } from '../lib/maDon.js';
import {
  taoThongBao,
  cauAdminAnKhoa,
  cauHeThongAnKhoa,
  cauGoKhoa,
  cauDaChuyenTien,
  cauTuChoiRutTien,
} from '../chuc_nang/thong_bao/thongBao.xuLy.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, cookieAdmin, taoDanhMuc, taoKhoaHoc, taoBaiHoc, taoDonHang } from './troGiup.js';

let admin, hv, idDanhMuc;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU VÀ GỌI API
// ==========================================
const taoNcc = () => taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
const taoKhoa = (ncc, ten = 'P18 Khóa') => taoKhoaHoc(ncc.id_nguoi_cung_cap, idDanhMuc, { ten });

// Yêu cầu rút tiền 'Chờ duyệt' chèn thẳng (Phần 17 đã có API nhưng cần ví đủ tiền)
async function taoYeuCau(ncc) {
  const [kq] = await pool.query(
    `INSERT INTO yeu_cau_rut_tien (id_nguoi_cung_cap, so_tien, ten_ngan_hang, so_tai_khoan, chu_tai_khoan)
     VALUES (?, 500000, 'Vietcombank', '0123456789', 'TRAN THI BICH')`,
    [ncc.id_nguoi_cung_cap],
  );
  return kq.insertId;
}

// Thông báo chèn thẳng, tạo cách đây phutTruoc phút. doiTuong: { idKhoa } hoặc { idYeuCau }. Trả id.
async function taoTb(ncc, { idKhoa = null, idYeuCau = null }, { daDoc = 0, phutTruoc = 0, noiDung = 'Nội dung' } = {}) {
  const loai = idKhoa ? LOAI_THONG_BAO.KHOA_HOC_BI_AN : LOAI_THONG_BAO.DA_CHUYEN_TIEN;
  const [kq] = await pool.query(
    `INSERT INTO thong_bao (id_nguoi_cung_cap, loai, id_khoa_hoc, id_yeu_cau_rut_tien, noi_dung, da_doc, ngay_tao)
     VALUES (?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? MINUTE)`,
    [ncc.id_nguoi_cung_cap, loai, idKhoa, idYeuCau, noiDung, daDoc, phutTruoc],
  );
  return kq.insertId;
}

// soLuong thông báo khóa học, cái thứ i tạo cách đây i phút; soChuaDoc cái mới nhất chưa đọc. Trả id, mới nhất trước.
async function taoNhieuTb(ncc, soLuong, soChuaDoc) {
  const idKhoa = await taoKhoa(ncc);
  const cacId = [];
  for (let i = 1; i <= soLuong; i += 1) {
    cacId.push(await taoTb(ncc, { idKhoa }, { daDoc: i <= soChuaDoc ? 0 : 1, phutTruoc: i }));
  }
  return cacId;
}

const cacDong = async (ncc) =>
  (await pool.query('SELECT * FROM thong_bao WHERE id_nguoi_cung_cap = ? ORDER BY id', [ncc.id_nguoi_cung_cap]))[0];
const demTatCa = async () => (await pool.query('SELECT COUNT(*) AS so FROM thong_bao'))[0][0].so;

const voiCookie = (yc, nguoiDung) => (nguoiDung ? yc.set('Cookie', nguoiDung.cookie) : yc);
const xemChuong = (nguoiDung) => voiCookie(request(app).get('/api/thong-bao'), nguoiDung);
const xemTatCa = (nguoiDung, trang = 1) =>
  voiCookie(request(app).get(`/api/thong-bao/tat-ca?trang=${trang}`), nguoiDung);
const daDoc = (nguoiDung, id) =>
  voiCookie(request(app).post(`/api/thong-bao/${id}/da-doc`).set('Origin', ORIGIN_HOP_LE), nguoiDung);
const daDocTatCa = (nguoiDung) =>
  voiCookie(request(app).post('/api/thong-bao/da-doc-tat-ca').set('Origin', ORIGIN_HOP_LE), nguoiDung);
const gui = (phuongThuc, duongDan, nguoiDung, body) =>
  voiCookie(request(app)[phuongThuc](`/api${duongDan}`).set('Origin', ORIGIN_HOP_LE), nguoiDung).send(body);

// Ký tham số kết quả VNPay giả như kiểm thử Phần 13 (xếp tên tăng dần, HMAC SHA512)
function kyKetQua(thamSo) {
  const chuoi = new URLSearchParams(Object.entries(thamSo).sort(([a], [b]) => (a < b ? -1 : 1))).toString();
  const chuKy = createHmac('sha512', config.vnpay.hashSecret).update(chuoi).digest('hex');
  return { ...thamSo, vnp_SecureHashType: 'SHA512', vnp_SecureHash: chuKy };
}

// Học viên mua khóa qua luồng thật: đơn 'Chờ thanh toán' rồi máy chủ VNPay (giả) báo thành công qua IPN
async function muaQuaIpn(hocVien, idKhoa, gia = 100000) {
  const [kq] = await pool.query(
    `INSERT INTO don_hang (id_hoc_vien, id_cong_thanh_toan, tong_tien, trang_thai, ngay_gui_cong_thanh_toan)
     VALUES (?, 1, ?, ?, NOW())`,
    [hocVien.id_hoc_vien, gia, TRANG_THAI_DON_HANG.CHO_THANH_TOAN],
  );
  await pool.query('INSERT INTO chi_tiet_don_hang (id_don_hang, id_khoa_hoc, ten_khoa_hoc, gia, ti_le_chia) VALUES (?, ?, ?, ?, 60)', [
    kq.insertId,
    idKhoa,
    'P18 Khóa',
    gia,
  ]);
  const [[d]] = await pool.query("SELECT DATE_FORMAT(ngay_tao, '%y%m%d') AS ngay FROM don_hang WHERE id = ?", [kq.insertId]);
  const maGui = maGuiVnpay(dungMaDon(kq.insertId, d.ngay));
  const thamSo = kyKetQua({
    vnp_Amount: String(gia * 100),
    vnp_BankCode: 'NCB',
    vnp_BankTranNo: `VNP${kq.insertId}`,
    vnp_CardType: 'ATM',
    vnp_OrderInfo: `Thanh toan don hang ${maGui}`,
    vnp_PayDate: '20261201101500',
    vnp_ResponseCode: '00',
    vnp_TmnCode: config.vnpay.tmnCode,
    vnp_TransactionNo: String(90000 + kq.insertId),
    vnp_TransactionStatus: '00',
    vnp_TxnRef: maGui,
  });
  const res = await request(app).get(`/api/thanh-toan/vnpay-ipn?${new URLSearchParams(thamSo)}`);
  assert.equal(res.body.RspCode, '00');
  const [[don]] = await pool.query('SELECT trang_thai FROM don_hang WHERE id = ?', [kq.insertId]);
  assert.equal(don.trang_thai, TRANG_THAI_DON_HANG.DA_THANH_TOAN);
}

before(async () => {
  admin = await cookieAdmin();
  hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  idDanhMuc = await taoDanhMuc('P18 Danh muc');
});

after(() => pool.end());

// ==========================================
// HÀM TẠO THÔNG BÁO VÀ NỘI DUNG (mục 18.4)
// ==========================================
test('P18-01 Hàm tạo thông báo dùng chung', async () => {
  const ncc = await taoNcc();
  const idKhoa = await taoKhoa(ncc);
  const idYeuCau = await taoYeuCau(ncc);

  // Giao dịch bị hoàn tác thì không còn dòng nào
  await assert.rejects(
    withTransaction(async (conn) => {
      await taoThongBao(conn, ncc.id_nguoi_cung_cap, LOAI_THONG_BAO.KHOA_HOC_BI_AN, { idKhoaHoc: idKhoa }, 'Câu A');
      throw new Error('hoàn tác');
    }),
    /hoàn tác/,
  );
  assert.equal((await cacDong(ncc)).length, 0);

  // Giao dịch được lưu: đúng các cột, da_doc 0
  await withTransaction(async (conn) => {
    await taoThongBao(conn, ncc.id_nguoi_cung_cap, LOAI_THONG_BAO.KHOA_HOC_BI_AN, { idKhoaHoc: idKhoa }, 'Câu A');
    await taoThongBao(conn, ncc.id_nguoi_cung_cap, LOAI_THONG_BAO.DA_CHUYEN_TIEN, { idYeuCauRutTien: idYeuCau }, 'Câu B');
  });
  const [khoa, rutTien] = await cacDong(ncc);
  assert.deepEqual(
    { loai: khoa.loai, id_khoa_hoc: khoa.id_khoa_hoc, id_yeu_cau_rut_tien: khoa.id_yeu_cau_rut_tien, noi_dung: khoa.noi_dung, da_doc: khoa.da_doc },
    { loai: LOAI_THONG_BAO.KHOA_HOC_BI_AN, id_khoa_hoc: idKhoa, id_yeu_cau_rut_tien: null, noi_dung: 'Câu A', da_doc: 0 },
  );
  assert.deepEqual(
    { loai: rutTien.loai, id_khoa_hoc: rutTien.id_khoa_hoc, id_yeu_cau_rut_tien: rutTien.id_yeu_cau_rut_tien, da_doc: rutTien.da_doc },
    { loai: LOAI_THONG_BAO.DA_CHUYEN_TIEN, id_khoa_hoc: null, id_yeu_cau_rut_tien: idYeuCau, da_doc: 0 },
  );

  // Mỗi yêu cầu rút tiền chỉ một thông báo: lần thứ hai lỗi và cả giao dịch hoàn tác
  await assert.rejects(
    withTransaction((conn) =>
      taoThongBao(conn, ncc.id_nguoi_cung_cap, LOAI_THONG_BAO.TU_CHOI_RUT_TIEN, { idYeuCauRutTien: idYeuCau }, 'Câu C'),
    ),
  );
  assert.equal((await cacDong(ncc)).length, 2);
});

test('P18-02 Nội dung bốn loại thông báo', () => {
  const ten = 'Lập trình web từ con số 0';
  const an = `Khóa học "${ten}" đã bị quản trị viên ẩn. Lý do: Sai bản quyền. Nếu bị ẩn thêm 1 lần nữa, khóa học sẽ bị gỡ vĩnh viễn.`;
  assert.equal(cauAdminAnKhoa(ten, 'Sai bản quyền'), an);
  assert.equal(cauAdminAnKhoa(ten, 'Sai bản quyền.'), an);
  assert.equal(
    cauHeThongAnKhoa(ten),
    `Khóa học "${ten}" đã bị ẩn do tài khoản bị khóa. Lý do: Tài khoản bị khóa. Nếu bị ẩn thêm 1 lần nữa, khóa học sẽ bị gỡ vĩnh viễn.`,
  );
  assert.equal(cauGoKhoa(ten, 'Lừa đảo'), `Khóa học "${ten}" đã bị gỡ vĩnh viễn. Lý do: Lừa đảo.`);
  assert.equal(cauDaChuyenTien(500000, 'FT123'), 'Yêu cầu rút tiền 500.000đ đã được chuyển. Mã giao dịch: FT123.');
  assert.equal(cauDaChuyenTien(500000, null), 'Yêu cầu rút tiền 500.000đ đã được chuyển.');
  assert.equal(
    cauTuChoiRutTien(500000, 'Sai tên chủ tài khoản'),
    'Yêu cầu rút tiền 500.000đ bị từ chối. Lý do: Sai tên chủ tài khoản.',
  );
  assert.equal(cauTuChoiRutTien(500000, 'Sai số tài khoản?'), 'Yêu cầu rút tiền 500.000đ bị từ chối. Lý do: Sai số tài khoản?');
  assert.equal(cauGoKhoa(ten, 'Tái phạm!'), `Khóa học "${ten}" đã bị gỡ vĩnh viễn. Lý do: Tái phạm!`);
});

// ==========================================
// XEM VÀ ĐÁNH DẤU (mục 18.3, 18.5)
// ==========================================
test('P18-03 Đọc thông báo', async () => {
  const ncc = await taoNcc();
  const cacId = await taoNhieuTb(ncc, 7, 4);
  const res = await xemChuong(ncc);
  assert.equal(res.status, 200);
  assert.equal(res.body.so_chua_doc, 4);
  assert.deepEqual(
    res.body.thong_bao.map((tb) => tb.id),
    cacId.slice(0, 5),
  );
  assert.deepEqual(
    res.body.thong_bao.map((tb) => tb.da_doc),
    [false, false, false, false, true],
  );
  assert.deepEqual(Object.keys(res.body.thong_bao[0]).sort(), ['da_doc', 'id', 'loai', 'ngay_tao', 'noi_dung']);
  // Giờ máy chủ để trang tính thời điểm tương đối, không sớm hơn thông báo mới nhất
  assert.ok(new Date(res.body.bay_gio) >= new Date(res.body.thong_bao[0].ngay_tao));

  // Người chưa có thông báo
  const moi = await xemChuong(await taoNcc());
  assert.equal(moi.body.so_chua_doc, 0);
  assert.deepEqual(moi.body.thong_bao, []);
});

test('P18-04 Đánh dấu một thông báo đã đọc', async () => {
  const ncc = await taoNcc();
  const idKhoa = await taoKhoa(ncc);
  const tbKhoa = await taoTb(ncc, { idKhoa });
  const tbRut = await taoTb(ncc, { idYeuCau: await taoYeuCau(ncc) });

  let res = await daDoc(ncc, tbKhoa);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { duong_dan: `/nguoi-cung-cap/khoa-hoc/${idKhoa}`, so_chua_doc: 1 });
  res = await daDoc(ncc, tbRut);
  assert.deepEqual(res.body, { duong_dan: '/ho-so#rut-tien', so_chua_doc: 0 });
  assert.deepEqual(
    (await cacDong(ncc)).map((d) => d.da_doc),
    [1, 1],
  );

  // Đã đọc rồi bấm lại vẫn trả đường dẫn; id sai dạng 400
  assert.equal((await daDoc(ncc, tbKhoa)).status, 200);
  assert.equal((await daDoc(ncc, 'abc')).status, 400);
});

test('P18-05 Đánh dấu tất cả đã đọc', async () => {
  const nccA = await taoNcc();
  const nccB = await taoNcc();
  await taoNhieuTb(nccA, 3, 3);
  await taoNhieuTb(nccB, 2, 2);
  const res = await daDocTatCa(nccA);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { so_chua_doc: 0 });
  assert.deepEqual(
    (await cacDong(nccA)).map((d) => d.da_doc),
    [1, 1, 1],
  );
  assert.deepEqual(
    (await cacDong(nccB)).map((d) => d.da_doc),
    [0, 0],
  );
  assert.equal((await xemChuong(nccA)).body.so_chua_doc, 0);
});

test('P18-06 Thông báo của người khác và phân quyền', async () => {
  const nccA = await taoNcc();
  const nccB = await taoNcc();
  const [idCuaB] = await taoNhieuTb(nccB, 1, 1);

  const res = await daDoc(nccA, idCuaB);
  assert.equal(res.status, 404);
  assert.equal((await cacDong(nccB))[0].da_doc, 0);
  assert.equal((await daDoc(nccA, 999999999)).status, 404);

  assert.equal((await xemChuong(hv)).status, 403);
  assert.equal((await xemChuong(admin)).status, 403);
  assert.equal((await xemChuong(null)).status, 401);
  assert.equal((await daDoc(hv, idCuaB)).status, 403);
  assert.equal((await daDocTatCa(admin)).status, 403);
  // Thiếu tiêu đề Origin thì không đánh dấu được (Phần chung C6)
  const khongOrigin = await request(app).post(`/api/thong-bao/${idCuaB}/da-doc`).set('Cookie', nccB.cookie);
  assert.equal(khongOrigin.status, 403);
  assert.equal((await cacDong(nccB))[0].da_doc, 0);
});

test('P18-07 Những việc không tạo thông báo', async () => {
  const ncc = await taoNcc();
  const k1 = await taoKhoa(ncc, 'P18 Khóa tự ẩn');
  const k2 = await taoKhoa(ncc, 'P18 Khóa có người mua');
  await taoBaiHoc(k2, 1);
  const [[bai]] = await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ?', [k2]);
  const hv1 = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const hv2 = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const truoc = await demTatCa();

  // Người cung cấp tự ẩn khóa
  assert.equal((await gui('post', `/nguoi-cung-cap/khoa-hoc/${k1}/an`, ncc)).status, 200);
  const [[khoa]] = await pool.query('SELECT trang_thai FROM khoa_hoc WHERE id = ?', [k1]);
  assert.equal(khoa.trang_thai, TRANG_THAI_KHOA_HOC.BI_AN);

  // Có người mua (luồng IPN thật) và một lượt mua chèn thẳng cho học viên thứ hai
  await muaQuaIpn(hv1, k2);
  await taoDonHang(hv2.id_hoc_vien, [{ id: k2, gia: 100000 }]);

  // Đánh giá mới
  await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, 1)', [hv1.id_hoc_vien, bai.id]);
  assert.equal((await gui('put', `/khoa-hoc/${k2}/danh-gia-cua-toi`, hv1, { so_sao: 4 })).status, 200);
  const [[danhGia]] = await pool.query('SELECT id FROM danh_gia WHERE id_hoc_vien = ? AND id_khoa_hoc = ?', [
    hv1.id_hoc_vien,
    k2,
  ]);

  // Báo cáo đánh giá và báo cáo khóa học mới
  assert.equal((await gui('post', `/danh-gia/${danhGia.id}/bao-cao`, hv2, { ly_do: 'Quảng cáo hoặc spam' })).status, 200);
  assert.equal(
    (await gui('post', `/khoa-hoc/${k2}/bao-cao`, hv2, { gioi_thieu: true, ly_do: 'Vi phạm bản quyền' })).status,
    200,
  );

  assert.equal(await demTatCa(), truoc);

  // Admin mở khóa tài khoản người cung cấp (Phần 21 mục 21.5): khóa trước (việc khóa có tạo thông báo), rồi mở khóa
  // thì không thêm thông báo nào dù khóa bị hệ thống ẩn được bán lại
  const khoaTk = await gui('post', `/quan-tri/nguoi-dung/${ncc.id}/khoa`, admin, { ly_do: 'Vi phạm bản quyền' });
  assert.equal(khoaTk.status, 200);
  const truocMoKhoa = await demTatCa();
  assert.equal((await gui('post', `/quan-tri/nguoi-dung/${ncc.id}/mo-khoa`, admin)).status, 200);
  const [[k2SauMo]] = await pool.query('SELECT trang_thai FROM khoa_hoc WHERE id = ?', [k2]);
  assert.equal(k2SauMo.trang_thai, TRANG_THAI_KHOA_HOC.DANG_BAN);
  assert.equal(await demTatCa(), truocMoKhoa);
});

// ==========================================
// TRANG XEM TẤT CẢ (mục 18.3, 18.5)
// ==========================================
test('P18-10 Xem tất cả thông báo', async () => {
  const nccA = await taoNcc();
  const nccB = await taoNcc();
  const cacId = await taoNhieuTb(nccA, 12, 3);
  await taoNhieuTb(nccB, 2, 2);

  const trang1 = await xemTatCa(nccA, 1);
  assert.equal(trang1.status, 200);
  assert.equal(trang1.body.tong, 12);
  assert.equal(trang1.body.so_chua_doc, 3);
  assert.equal(trang1.body.trang, 1);
  assert.ok(trang1.body.bay_gio);
  assert.deepEqual(
    trang1.body.thong_bao.map((tb) => tb.id),
    cacId.slice(0, 10),
  );
  const trang2 = await xemTatCa(nccA, 2);
  assert.deepEqual(
    trang2.body.thong_bao.map((tb) => tb.id),
    cacId.slice(10),
  );

  // Không ghi trang thì trang 1; trang vượt quá thì danh sách rỗng, vẫn có tổng để trang tự về trang cuối
  assert.equal((await voiCookie(request(app).get('/api/thong-bao/tat-ca'), nccA)).body.thong_bao.length, 10);
  const vuot = await xemTatCa(nccA, 99);
  assert.equal(vuot.status, 200);
  assert.deepEqual(vuot.body.thong_bao, []);
  assert.equal(vuot.body.tong, 12);
  assert.equal((await xemTatCa(nccA, 0)).status, 400);

  // Hai thông báo cùng thời điểm: id lớn hơn ở trên
  const nccC = await taoNcc();
  const idKhoa = await taoKhoa(nccC);
  const [[{ luc }]] = await pool.query('SELECT NOW() - INTERVAL 1 MINUTE AS luc');
  const cacIdCungLuc = [];
  for (let i = 0; i < 2; i += 1) {
    const [kq] = await pool.query(
      `INSERT INTO thong_bao (id_nguoi_cung_cap, loai, id_khoa_hoc, noi_dung, ngay_tao) VALUES (?, ?, ?, 'Cùng lúc', ?)`,
      [nccC.id_nguoi_cung_cap, LOAI_THONG_BAO.KHOA_HOC_BI_AN, idKhoa, luc],
    );
    cacIdCungLuc.push(kq.insertId);
  }
  assert.deepEqual(
    (await xemTatCa(nccC)).body.thong_bao.map((tb) => tb.id),
    cacIdCungLuc.reverse(),
  );
});

test('P18-11 Phân quyền trang xem tất cả', async () => {
  assert.equal((await xemTatCa(hv)).status, 403);
  assert.equal((await xemTatCa(admin)).status, 403);
  assert.equal((await xemTatCa(null)).status, 401);
});
