// Kiểm thử Phần 23 theo docs/kiem_thu/phan_23_quan_tri_rut_tien.md (các trường hợp tự động).
// Database ava_test đã có yêu cầu rút của Phần 17, 21, 22 chạy trước, nên số đếm so theo hiệu trước và sau. Mỗi ca tự
// tạo người cung cấp, lượt bán và yêu cầu của riêng mình (troGiup.taoYeuCauRutCho, gửi bằng đường thật của Phần 17).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_RUT_TIEN, LOAI_THONG_BAO } from '../constants/trangThai.js';
import { guiYeuCauRut } from '../chuc_nang/vi_rut_tien/viRutTien.xuLy.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import { taoNguoiDung, taoAdmin, cookieAdmin, taoDanhMuc, taoYeuCauRutCho } from './troGiup.js';

const { CHO_DUYET, DA_CHUYEN, TU_CHOI } = TRANG_THAI_RUT_TIEN;
const DA_XU_LY = 'Yêu cầu này đã được xử lý.';
const THIEU_LY_DO = 'Vui lòng nhập lý do';
const QUA_DAI = 'Nội dung quá dài.';

let admin, admin2, tenAdmin, tenAdmin2, idDanhMuc;

// ==========================================
// DÙNG CHUNG: GỌI API VÀ ĐỌC DỮ LIỆU
// ==========================================
const goi = (nguoi, duong) => {
  const yc = request(app).get(duong);
  return nguoi ? yc.set('Cookie', nguoi.cookie) : yc;
};
const gui = (nguoi, duong, duLieu, origin = ORIGIN_HOP_LE) => {
  const yc = request(app).post(duong).set('Origin', origin);
  return (nguoi ? yc.set('Cookie', nguoi.cookie) : yc).send(duLieu);
};
const danhSach = (thamSo = {}, nguoi = admin) => goi(nguoi, `/api/quan-tri/rut-tien?${new URLSearchParams(thamSo)}`);
const daChuyen = (id, duLieu = {}, nguoi = admin) => gui(nguoi, `/api/quan-tri/rut-tien/${id}/da-chuyen`, duLieu);
const tuChoi = (id, duLieu = {}, nguoi = admin) => gui(nguoi, `/api/quan-tri/rut-tien/${id}/tu-choi`, duLieu);

const taoYeuCau = (soTien, tuyChon) => taoYeuCauRutCho(idDanhMuc, soTien, tuyChon);
const docYeuCau = async (id) => (await pool.query('SELECT * FROM yeu_cau_rut_tien WHERE id = ?', [id]))[0][0];
const thongBaoCua = async (idYeuCau) =>
  (await pool.query('SELECT loai, noi_dung FROM thong_bao WHERE id_yeu_cau_rut_tien = ?', [idYeuCau]))[0];
const xemVi = async (ncc) => (await goi(ncc, '/api/nguoi-cung-cap/vi')).body;
const soDem = async () => (await danhSach()).body.so_dem;
const soTronRutTien = async () => (await goi(admin, '/api/quan-tri/so-cho-xu-ly')).body.yeu_cau_rut_tien;

// "Họ tên (tên đăng nhập)", họ tên trống thì tên đăng nhập (Phần chung C10)
async function tenKemDangNhap(idNguoiDung) {
  const [[nd]] = await pool.query('SELECT ho_ten, ten_dang_nhap FROM nguoi_dung WHERE id = ?', [idNguoiDung]);
  return nd.ho_ten?.trim() ? `${nd.ho_ten.trim()} (${nd.ten_dang_nhap})` : nd.ten_dang_nhap;
}

before(async () => {
  admin = await cookieAdmin();
  admin2 = await taoAdmin({ hoTen: 'Nguyễn Văn An' });
  tenAdmin = await tenKemDangNhap(admin.id);
  tenAdmin2 = await tenKemDangNhap(admin2.id);
  idDanhMuc = await taoDanhMuc(`P23 ${Date.now()}`);
});

after(async () => {
  await pool.end();
});

test('P23-01 Danh sách và số đếm', async () => {
  const truoc = await soDem();

  // Y2 đã chuyển (người cung cấp chưa có họ tên), Y3 admin thứ hai từ chối, Y4 tự từ chối do khóa tài khoản, Y1 chờ
  const y2 = await taoYeuCau(200000, { hoTen: null });
  assert.equal((await daChuyen(y2.idYeuCau, { ma_giao_dich: 'FT26100900451' })).status, 200);
  const y3 = await taoYeuCau(150000);
  assert.equal((await tuChoi(y3.idYeuCau, { ly_do: 'Số tài khoản không tồn tại' }, admin2)).status, 200);
  const y4 = await taoYeuCau(120000);
  const khoa = await gui(admin2, `/api/quan-tri/nguoi-dung/${y4.ncc.id}/khoa`, { ly_do: 'Vi phạm điều khoản' });
  assert.equal(khoa.status, 200);
  const y1 = await taoYeuCau(500000);

  const sau = await soDem();
  assert.deepEqual(
    Object.fromEntries(Object.keys(sau).map((k) => [k, sau[k] - truoc[k]])),
    { tat_ca: 4, cho_duyet: 1, da_chuyen: 1, tu_choi: 2 },
  );

  // Tất cả: mới nhất ở trên, bốn dòng vừa tạo đứng đầu
  const tatCa = await danhSach({ trang_thai: 'tat-ca' });
  assert.equal(tatCa.status, 200);
  assert.equal(tatCa.body.tong, sau.tat_ca);
  assert.equal(tatCa.body.trang, 1);
  const [d1, d4, d3, d2] = tatCa.body.yeu_cau;
  assert.deepEqual(
    [d1, d4, d3, d2].map((d) => d.id),
    [y1.idYeuCau, y4.idYeuCau, y3.idYeuCau, y2.idYeuCau],
  );

  // Y1 chờ duyệt: họ tên kèm tên đăng nhập, bản chép ngân hàng, chưa có người xử lý
  assert.equal(d1.nguoi_cung_cap, await tenKemDangNhap(y1.ncc.id));
  assert.ok(d1.nguoi_cung_cap.startsWith('Trần Thị Bích ('));
  assert.equal(d1.so_tien, 500000);
  assert.equal(d1.ten_ngan_hang, 'Vietcombank');
  assert.equal(d1.so_tai_khoan, '0123456789');
  assert.equal(d1.chu_tai_khoan, 'TRAN THI BICH');
  assert.equal(d1.trang_thai, CHO_DUYET);
  assert.ok(d1.ngay_tao);
  assert.equal(d1.ma_giao_dich_ngan_hang, null);
  assert.equal(d1.ly_do_tu_choi, null);
  assert.equal(d1.nguoi_xu_ly, null);
  assert.equal(d1.ngay_xu_ly, null);

  // Y2 đã chuyển: họ tên trống thì chỉ tên đăng nhập; mã giao dịch, người xử lý, ngày xử lý
  assert.equal(d2.nguoi_cung_cap, await tenKemDangNhap(y2.ncc.id));
  assert.ok(!d2.nguoi_cung_cap.includes('('));
  assert.equal(d2.trang_thai, DA_CHUYEN);
  assert.equal(d2.ma_giao_dich_ngan_hang, 'FT26100900451');
  assert.equal(d2.nguoi_xu_ly, tenAdmin);
  assert.ok(d2.ngay_xu_ly);

  // Y3 admin thứ hai từ chối
  assert.equal(d3.trang_thai, TU_CHOI);
  assert.equal(d3.ly_do_tu_choi, 'Số tài khoản không tồn tại');
  assert.equal(d3.nguoi_xu_ly, tenAdmin2);
  assert.ok(tenAdmin2.startsWith('Nguyễn Văn An ('));

  // Y4 tự từ chối khi khóa tài khoản: người xử lý là admin đã khóa
  assert.equal(d4.trang_thai, TU_CHOI);
  assert.equal(d4.ly_do_tu_choi, 'Tài khoản bị khóa');
  assert.equal(d4.nguoi_xu_ly, tenAdmin2);
  assert.ok(d4.ngay_xu_ly);

  // Ba lựa chọn còn lại: chỉ dòng đúng trạng thái, tong bằng số trên nút
  for (const [loc, trangThai, khoa] of [
    ['cho-duyet', CHO_DUYET, 'cho_duyet'],
    ['da-chuyen', DA_CHUYEN, 'da_chuyen'],
    ['tu-choi', TU_CHOI, 'tu_choi'],
  ]) {
    const res = await danhSach({ trang_thai: loc });
    assert.equal(res.status, 200);
    assert.equal(res.body.tong, sau[khoa]);
    assert.deepEqual(res.body.so_dem, sau);
    assert.ok(res.body.yeu_cau.every((d) => d.trang_thai === trangThai));
  }
  assert.equal((await danhSach({ trang_thai: 'cho-duyet' })).body.yeu_cau[0].id, y1.idYeuCau);
  assert.equal((await danhSach({ trang_thai: 'da-chuyen' })).body.yeu_cau[0].id, y2.idYeuCau);
  assert.deepEqual(
    (await danhSach({ trang_thai: 'tu-choi' })).body.yeu_cau.slice(0, 2).map((d) => d.id),
    [y4.idYeuCau, y3.idYeuCau],
  );

  // Tham số sai: 400 câu chung
  assert.equal((await danhSach({ trang_thai: 'abc' })).status, 400);
  assert.equal((await danhSach({ trang: '0' })).status, 400);
});

test('P23-01 Danh sách: 20 dòng mỗi trang, thứ tự, trang vượt quá', async () => {
  // Đủ 21 yêu cầu trở lên: một người cung cấp gửi rồi bị từ chối nhiều lần (tiền quay lại sau mỗi lần từ chối)
  const { ncc, idYeuCau } = await taoYeuCau(100000);
  assert.equal((await tuChoi(idYeuCau, { ly_do: 'Lần 0' })).status, 200);
  for (let lan = 1; lan <= 20; lan += 1) {
    const { id } = await guiYeuCauRut(ncc.id_nguoi_cung_cap, 100000);
    assert.equal((await tuChoi(id, { ly_do: `Lần ${lan}` })).status, 200);
  }

  const trang1 = (await danhSach({ trang: 1 })).body;
  const trang2 = (await danhSach({ trang: 2 })).body;
  assert.ok(trang1.tong > 20);
  assert.equal(trang1.yeu_cau.length, 20);
  assert.equal(trang2.trang, 2);
  assert.equal(trang2.yeu_cau.length, Math.min(20, trang1.tong - 20));
  assert.ok(trang2.yeu_cau.every((d) => !trang1.yeu_cau.some((t) => t.id === d.id)));

  // Mới nhất ở trên: ngày gửi giảm dần, cùng lúc thì id giảm dần
  const cacDong = [...trang1.yeu_cau, ...trang2.yeu_cau];
  for (let i = 1; i < cacDong.length; i += 1) {
    const [a, b] = [cacDong[i - 1], cacDong[i]];
    const ta = new Date(a.ngay_tao).getTime();
    const tb = new Date(b.ngay_tao).getTime();
    assert.ok(ta > tb || (ta === tb && a.id > b.id));
  }

  // Trang vượt quá: danh sách rỗng, vẫn có tong để trang tự về trang cuối
  const vuot = (await danhSach({ trang: 999 })).body;
  assert.deepEqual(vuot.yeu_cau, []);
  assert.equal(vuot.tong, trang1.tong);
});

test('P23-02 Đã chuyển có mã giao dịch', async () => {
  const { ncc, idYeuCau } = await taoYeuCau(500000);
  const viTruoc = await xemVi(ncc);
  assert.equal(viTruoc.dang_cho_duyet_rut, 500000);
  assert.equal(viTruoc.da_rut, 0);
  assert.equal(viTruoc.co_the_rut, 100000);
  const soTronTruoc = await soTronRutTien();

  const res = await daChuyen(idYeuCau, { ma_giao_dich: 'FT26101400123' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { id: idYeuCau, trang_thai: DA_CHUYEN });

  const dong = await docYeuCau(idYeuCau);
  assert.equal(dong.trang_thai, DA_CHUYEN);
  assert.equal(dong.ma_giao_dich_ngan_hang, 'FT26101400123');
  assert.equal(dong.id_quan_tri_vien, admin.id_quan_tri_vien);
  assert.ok(dong.ngay_xu_ly);
  assert.equal(dong.ly_do_tu_choi, null);

  assert.deepEqual(await thongBaoCua(idYeuCau), [
    {
      loai: LOAI_THONG_BAO.DA_CHUYEN_TIEN,
      noi_dung: 'Yêu cầu rút tiền 500.000đ đã được chuyển. Mã giao dịch: FT26101400123.',
    },
  ]);

  const viSau = await xemVi(ncc);
  assert.equal(viSau.da_rut, 500000);
  assert.equal(viSau.dang_cho_duyet_rut, 0);
  assert.equal(viSau.co_the_rut, 100000);

  const lichSu = (await goi(ncc, '/api/nguoi-cung-cap/rut-tien')).body;
  assert.equal(lichSu.co_yeu_cau_cho, false);
  assert.equal(lichSu.lich_su[0].trang_thai, DA_CHUYEN);
  assert.equal(lichSu.lich_su[0].ma_giao_dich_ngan_hang, 'FT26101400123');

  // Số tròn ở menu quản trị giảm 1
  assert.equal(await soTronRutTien(), soTronTruoc - 1);
});

test('P23-03 Đã chuyển không có mã', async () => {
  // Mã 51 ký tự, mã không phải chữ: 400, yêu cầu không đổi
  const ya = await taoYeuCau(300000);
  const quaDai = await daChuyen(ya.idYeuCau, { ma_giao_dich: 'A'.repeat(51) });
  assert.equal(quaDai.status, 400);
  assert.equal(quaDai.body.cac_o.ma_giao_dich, QUA_DAI);
  assert.equal((await daChuyen(ya.idYeuCau, { ma_giao_dich: 123 })).status, 400);
  assert.equal((await docYeuCau(ya.idYeuCau)).trang_thai, CHO_DUYET);
  assert.deepEqual(await thongBaoCua(ya.idYeuCau), []);

  // Mã chỉ có dấu cách: NULL, câu dừng ở "đã được chuyển."
  assert.equal((await daChuyen(ya.idYeuCau, { ma_giao_dich: '   ' })).status, 200);
  assert.equal((await docYeuCau(ya.idYeuCau)).ma_giao_dich_ngan_hang, null);
  assert.deepEqual(await thongBaoCua(ya.idYeuCau), [
    { loai: LOAI_THONG_BAO.DA_CHUYEN_TIEN, noi_dung: 'Yêu cầu rút tiền 300.000đ đã được chuyển.' },
  ]);

  // Mã rỗng và không gửi ô mã: NULL
  const yb = await taoYeuCau(100000);
  assert.equal((await daChuyen(yb.idYeuCau, { ma_giao_dich: '' })).status, 200);
  assert.equal((await docYeuCau(yb.idYeuCau)).ma_giao_dich_ngan_hang, null);
  const yc = await taoYeuCau(100000);
  assert.equal((await daChuyen(yc.idYeuCau)).status, 200);
  assert.equal((await docYeuCau(yc.idYeuCau)).ma_giao_dich_ngan_hang, null);

  // Mã đúng 50 ký tự, có dấu cách hai đầu: lưu sau khi bỏ dấu cách
  const yd = await taoYeuCau(100000);
  assert.equal((await daChuyen(yd.idYeuCau, { ma_giao_dich: `  ${'B'.repeat(50)}  ` })).status, 200);
  assert.equal((await docYeuCau(yd.idYeuCau)).ma_giao_dich_ngan_hang, 'B'.repeat(50));
});

test('P23-04 Từ chối', async () => {
  const { ncc, idYeuCau } = await taoYeuCau(300000);
  assert.equal((await xemVi(ncc)).co_the_rut, 300000);

  // Lý do trống, chỉ có dấu cách, không gửi: "Vui lòng nhập lý do"; 256 ký tự: quá dài; yêu cầu không đổi
  for (const duLieu of [{ ly_do: '' }, { ly_do: '   ' }, {}]) {
    const res = await tuChoi(idYeuCau, duLieu);
    assert.equal(res.status, 400);
    assert.equal(res.body.cac_o.ly_do, THIEU_LY_DO);
  }
  const quaDai = await tuChoi(idYeuCau, { ly_do: 'x'.repeat(256) });
  assert.equal(quaDai.status, 400);
  assert.equal(quaDai.body.cac_o.ly_do, QUA_DAI);
  assert.equal((await docYeuCau(idYeuCau)).trang_thai, CHO_DUYET);

  const res = await tuChoi(idYeuCau, { ly_do: '  Tên chủ tài khoản không khớp  ' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { id: idYeuCau, trang_thai: TU_CHOI });

  const dong = await docYeuCau(idYeuCau);
  assert.equal(dong.trang_thai, TU_CHOI);
  assert.equal(dong.ly_do_tu_choi, 'Tên chủ tài khoản không khớp');
  assert.equal(dong.id_quan_tri_vien, admin.id_quan_tri_vien);
  assert.ok(dong.ngay_xu_ly);
  assert.equal(dong.ma_giao_dich_ngan_hang, null);
  assert.deepEqual(await thongBaoCua(idYeuCau), [
    {
      loai: LOAI_THONG_BAO.TU_CHOI_RUT_TIEN,
      noi_dung: 'Yêu cầu rút tiền 300.000đ bị từ chối. Lý do: Tên chủ tài khoản không khớp.',
    },
  ]);

  // Tiền quay lại "Có thể rút", người cung cấp gửi được yêu cầu mới
  const vi = await xemVi(ncc);
  assert.equal(vi.co_the_rut, 600000);
  assert.equal(vi.dang_cho_duyet_rut, 0);
  const guiMoi = await gui(ncc, '/api/nguoi-cung-cap/rut-tien', { so_tien: 200000 });
  assert.equal(guiMoi.status, 201);
});

test('P23-05 Xử lý một lần', async () => {
  // Hai admin cùng bấm "Đã chuyển", rồi một "Đã chuyển" một "Từ chối"; chạy nhiều lần để gặp nhiều thứ tự
  for (let lan = 1; lan <= 10; lan += 1) {
    const { idYeuCau } = await taoYeuCau(100000);
    const haiTuChoi = lan % 2 === 0;
    const ketQua = await Promise.all([
      daChuyen(idYeuCau, { ma_giao_dich: 'FT-ADMIN-1' }, admin),
      haiTuChoi
        ? tuChoi(idYeuCau, { ly_do: 'Admin hai từ chối' }, admin2)
        : daChuyen(idYeuCau, { ma_giao_dich: 'FT-ADMIN-2' }, admin2),
    ]);
    assert.deepEqual(ketQua.map((r) => r.status).sort(), [200, 409]);
    const thua = ketQua.find((r) => r.status === 409).body;
    assert.equal(thua.loi, DA_XU_LY);
    assert.equal(thua.ma, 'YEU_CAU_DA_XU_LY');

    const thang = ketQua.findIndex((r) => r.status === 200);
    const dong = await docYeuCau(idYeuCau);
    assert.equal(dong.trang_thai, ketQua[thang].body.trang_thai);
    assert.equal(dong.id_quan_tri_vien, thang === 0 ? admin.id_quan_tri_vien : admin2.id_quan_tri_vien);
    const cacThongBao = await thongBaoCua(idYeuCau);
    assert.equal(cacThongBao.length, 1);
    assert.equal(
      cacThongBao[0].loai,
      dong.trang_thai === DA_CHUYEN ? LOAI_THONG_BAO.DA_CHUYEN_TIEN : LOAI_THONG_BAO.TU_CHOI_RUT_TIEN,
    );
  }

  // Bấm lại yêu cầu đã xử lý: 409, không thêm thông báo, dữ liệu không đổi
  const { idYeuCau } = await taoYeuCau(100000);
  assert.equal((await daChuyen(idYeuCau, { ma_giao_dich: 'FT1' })).status, 200);
  const lan2 = await daChuyen(idYeuCau, { ma_giao_dich: 'FT2' });
  assert.equal(lan2.status, 409);
  assert.equal(lan2.body.loi, DA_XU_LY);
  assert.equal((await tuChoi(idYeuCau, { ly_do: 'Muộn' })).status, 409);
  assert.equal((await docYeuCau(idYeuCau)).ma_giao_dich_ngan_hang, 'FT1');
  assert.equal((await thongBaoCua(idYeuCau)).length, 1);

  // Yêu cầu không có: 404; id sai dạng: 400
  assert.equal((await daChuyen(999999999)).status, 404);
  assert.equal((await tuChoi(999999999, { ly_do: 'Không có' })).status, 404);
  assert.equal((await daChuyen('abc')).status, 400);
});

test('P23-06 Phân quyền', async () => {
  const { idYeuCau } = await taoYeuCau(100000);
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);

  for (const [nguoi, ma] of [
    [null, 401],
    [hv, 403],
    [ncc, 403],
  ]) {
    assert.equal((await danhSach({}, nguoi)).status, ma);
    assert.equal((await daChuyen(idYeuCau, { ma_giao_dich: 'FT' }, nguoi)).status, ma);
    assert.equal((await tuChoi(idYeuCau, { ly_do: 'Không được' }, nguoi)).status, ma);
  }

  // Admin gửi từ trang lạ (Origin sai): 403
  const sai = 'http://trang-la.vn';
  assert.equal((await gui(admin, `/api/quan-tri/rut-tien/${idYeuCau}/da-chuyen`, {}, sai)).status, 403);
  assert.equal((await gui(admin, `/api/quan-tri/rut-tien/${idYeuCau}/tu-choi`, { ly_do: 'x' }, sai)).status, 403);

  assert.equal((await docYeuCau(idYeuCau)).trang_thai, CHO_DUYET);
  assert.deepEqual(await thongBaoCua(idYeuCau), []);
});

test('P23-08 Đã chuyển đúng lúc admin khác khóa tài khoản người cung cấp', async () => {
  for (let lan = 1; lan <= 5; lan += 1) {
    const { ncc, idYeuCau } = await taoYeuCau(100000);
    const [chuyen, khoa] = await Promise.all([
      daChuyen(idYeuCau, { ma_giao_dich: 'FT-CUNG-LUC' }, admin),
      gui(admin2, `/api/quan-tri/nguoi-dung/${ncc.id}/khoa`, { ly_do: 'Khóa đúng lúc chuyển tiền' }),
    ]);
    assert.equal(khoa.status, 200);
    assert.ok([200, 409].includes(chuyen.status));

    // Hai thứ tự đều đúng: chuyển xong trước thì giữ "Đã chuyển"; khóa xong trước thì tự từ chối, admin nhận 409
    const dong = await docYeuCau(idYeuCau);
    const cacThongBao = await thongBaoCua(idYeuCau);
    assert.equal(cacThongBao.length, 1);
    if (chuyen.status === 200) {
      assert.equal(dong.trang_thai, DA_CHUYEN);
      assert.equal(cacThongBao[0].loai, LOAI_THONG_BAO.DA_CHUYEN_TIEN);
    } else {
      assert.equal(chuyen.body.loi, DA_XU_LY);
      assert.equal(dong.trang_thai, TU_CHOI);
      assert.equal(dong.ly_do_tu_choi, 'Tài khoản bị khóa');
      assert.equal(cacThongBao[0].loai, LOAI_THONG_BAO.TU_CHOI_RUT_TIEN);
    }
  }
});
