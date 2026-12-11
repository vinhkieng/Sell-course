// Kiểm thử Phần 21 theo docs/kiem_thu/phan_21_quan_tri_nguoi_dung.md (các trường hợp tự động).
// Database ava_test đã có người dùng của các phần chạy trước, nên số đếm so với câu đếm thẳng trong database và tên
// người dùng của file này có tiền tố p21. Phiếu báo cáo do file này tự tạo (Phần 20 xóa sạch hai bảng phiếu).
// Các ca chạy theo thứ tự: P21-04 dùng kết quả P21-03, P21-05 dùng kết quả P21-02.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import {
  TRANG_THAI_KHOA_HOC,
  BI_AN_BOI,
  LOAI_BAI_HOC,
  LOAI_THONG_BAO,
  TRANG_THAI_RUT_TIEN,
  BIEN_PHAP_BAO_CAO_KHOA_HOC,
  HANH_DONG_LICH_SU as HD,
} from '../constants/trangThai.js';
import { cauHeThongAnKhoa, cauGoKhoa, cauTuChoiRutTien } from '../chuc_nang/thong_bao/thongBao.xuLy.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import {
  taoNguoiDung,
  taoAdmin,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoBaiTheoLoai,
  taoDanhGia,
  taoDonHang,
  khoaTaiKhoan,
} from './troGiup.js';

const { DANG_BAN, BI_AN, BI_GO_VINH_VIEN } = TRANG_THAI_KHOA_HOC;
const SAI_LY_DO = 'Lý do từ 5 đến 255 ký tự.';
const TRANG_THAI_DOI = 'Trạng thái tài khoản vừa thay đổi, vui lòng tải lại trang.';
const LY_DO_AN_LAN_HAI = 'Khóa học bị ẩn lần thứ 2 nên bị gỡ vĩnh viễn';
const CHU_HE_THONG_AN = 'Bị ẩn (hệ thống - khóa tài khoản)';
const MAT_KHAU = '123456';

let admin, admin2, idDanhMuc;
let hv01, hv02, hvMuaK1, nccHoc, ncc01;
let KH, baiKH, K1, K2, K3, K4, idYeuCau;
const phieu = {};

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
const danhSach = (thamSo, nguoi = admin) => goi(nguoi, `/api/quan-tri/nguoi-dung?${new URLSearchParams(thamSo)}`);
const khoa = (nguoiDung, lyDo, nguoi = admin) => gui(nguoi, `/api/quan-tri/nguoi-dung/${nguoiDung.id}/khoa`, { ly_do: lyDo });
const moKhoa = (nguoiDung, nguoi = admin) => gui(nguoi, `/api/quan-tri/nguoi-dung/${nguoiDung.id}/mo-khoa`);
const dangNhap = (ten) =>
  request(app).post('/api/tai-khoan/dang-nhap').set('Origin', ORIGIN_HOP_LE).send({ ten_dang_nhap: ten, mat_khau: MAT_KHAU });

const mot = async (sql, thamSo) => (await pool.query(sql, thamSo))[0][0];
const docTaiKhoan = (nguoiDung) =>
  mot('SELECT khoa, ly_do_khoa, id_quan_tri_vien FROM nguoi_dung WHERE id = ?', [nguoiDung.id]);
const docKhoa = (id) => mot('SELECT trang_thai, bi_an_boi, ly_do_an FROM khoa_hoc WHERE id = ?', [id]);
const docLichSu = async (id) =>
  (await pool.query('SELECT * FROM lich_su_khoa_hoc WHERE id_khoa_hoc = ? ORDER BY ngay_tao DESC, id DESC', [id]))[0];
const docThongBao = async (ncc) =>
  (await pool.query('SELECT * FROM thong_bao WHERE id_nguoi_cung_cap = ? ORDER BY id', [ncc.id_nguoi_cung_cap]))[0];
const conPhieu = async (bang, id) => Boolean(await mot(`SELECT id FROM ${bang} WHERE id = ?`, [id]));

// Phiếu báo cáo khóa học chèn thẳng; bienPhap khác null là phiếu đã xử lý
async function taoPhieuKhoa(hv, { idKhoaHoc = null, idBaiHoc = null, bienPhap = null } = {}) {
  const [kq] = await pool.query(
    `INSERT INTO bao_cao_khoa_hoc (id_hoc_vien, id_khoa_hoc, id_bai_hoc, ly_do, bien_phap_xu_ly, id_quan_tri_vien)
     VALUES (?, ?, ?, 'Vi phạm bản quyền', ?, ?)`,
    [hv.id_hoc_vien, idKhoaHoc, idBaiHoc, bienPhap, bienPhap ? admin.id_quan_tri_vien : null],
  );
  return kq.insertId;
}

// Phiếu báo cáo đánh giá chờ chèn thẳng, chụp số sao của đánh giá
async function taoPhieuDanhGia(hv, idDanhGia) {
  const [kq] = await pool.query(
    `INSERT INTO bao_cao_danh_gia (id_danh_gia, id_hoc_vien, ly_do, so_sao_luc_bao_cao)
     SELECT id, ?, 'Quảng cáo hoặc spam', so_sao FROM danh_gia WHERE id = ?`,
    [hv.id_hoc_vien, idDanhGia],
  );
  return kq.insertId;
}

const idDanhGia = async (hv, idKhoa) =>
  (await mot('SELECT id FROM danh_gia WHERE id_hoc_vien = ? AND id_khoa_hoc = ?', [hv.id_hoc_vien, idKhoa])).id;

// Yêu cầu rút 'Chờ duyệt' 500.000đ chèn thẳng (Phần 17 đã có kiểm thử đường gửi)
async function taoYeuCauRut(ncc) {
  const [kq] = await pool.query(
    `INSERT INTO yeu_cau_rut_tien (id_nguoi_cung_cap, so_tien, ten_ngan_hang, so_tai_khoan, chu_tai_khoan)
     VALUES (?, 500000, 'Vietcombank', '0123456789', 'TRAN THI BICH')`,
    [ncc.id_nguoi_cung_cap],
  );
  return kq.insertId;
}

before(async () => {
  admin = await cookieAdmin();
  admin2 = await taoAdmin({ tenDangNhap: 'p21admin2', hoTen: 'Quản Trị Hai' });
  idDanhMuc = await taoDanhMuc('P21 Danh Mục');

  // Khóa học viên hv01 đã mua (của người cung cấp khác, để P21-03, P21-04 không đụng tới)
  nccHoc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p21ncchoc' });
  hv01 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p21hv01', hoTen: 'Nguyễn Văn An', matKhau: MAT_KHAU });
  hv02 = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p21hv02' });
  KH = await taoKhoaHoc(nccHoc.id_nguoi_cung_cap, idDanhMuc, { ten: 'P21 Khóa học viên học' });
  baiKH = (await taoBaiTheoLoai(KH, 1, LOAI_BAI_HOC.VIDEO)).id;
  for (const hv of [hv01, hv02]) {
    await taoDonHang(hv.id_hoc_vien, [{ id: KH, gia: 100000 }]);
    await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, 1)', [
      hv.id_hoc_vien,
      baiKH,
    ]);
  }
  await taoDanhGia(hv01.id_hoc_vien, KH, 5);
  await taoDanhGia(hv02.id_hoc_vien, KH, 3);

  // Người cung cấp ncc01: K1 đang bán chưa từng bị ẩn, K2 đang bán đã bị admin ẩn một lần rồi đăng lại, K3 tự ẩn,
  // K4 bị gỡ vĩnh viễn; một yêu cầu rút chờ 500.000đ; hvMuaK1 đã mua K1 và K2
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p21ncc01', hoTen: 'Trần Thị Bích' });
  hvMuaK1 = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const ncc = ncc01.id_nguoi_cung_cap;
  K1 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P21 K1' });
  K2 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P21 K2' });
  K3 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P21 K3', trangThai: BI_AN, biAnBoi: BI_AN_BOI.TU_AN });
  K4 = await taoKhoaHoc(ncc, idDanhMuc, { ten: 'P21 K4', trangThai: BI_GO_VINH_VIEN, lyDoAn: 'Nội dung lừa đảo.' });
  for (const k of [K1, K2]) {
    await taoBaiTheoLoai(k, 1, LOAI_BAI_HOC.VIDEO);
    await taoBaiTheoLoai(k, 2, LOAI_BAI_HOC.TAI_LIEU);
  }
  await pool.query(
    `INSERT INTO lich_su_khoa_hoc (id_khoa_hoc, id_nguoi_dung, hanh_dong, ngay_tao)
     VALUES (?, ?, ?, NOW() - INTERVAL 2 DAY), (?, ?, ?, NOW() - INTERVAL 1 DAY)`,
    [K2, admin.id, HD.QUAN_TRI_VIEN_AN_KHOA, K2, ncc01.id, HD.NGUOI_CUNG_CAP_DANG_LAI],
  );
  await taoDonHang(hvMuaK1.id_hoc_vien, [
    { id: K1, gia: 100000 },
    { id: K2, gia: 100000 },
  ]);
  idYeuCau = await taoYeuCauRut(ncc01);
});

after(() => pool.end());

// ==========================================
// DANH SÁCH (mục 21.3, 21.6)
// ==========================================
test('P21-01 Danh sách, tìm kiếm, lọc', async () => {
  const hvBiKhoa = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p21hvkhoa' });
  await khoaTaiKhoan(hvBiKhoa.id, admin.id_quan_tri_vien);

  // Tên đăng nhập, không phân biệt hoa thường; mới tạo ở trên
  const theoTen = await danhSach({ tu_khoa: 'P21HV0' });
  assert.equal(theoTen.status, 200);
  assert.deepEqual(
    theoTen.body.nguoi_dung.map((nd) => nd.ten_dang_nhap),
    ['p21hv02', 'p21hv01'],
  );
  const dongHv01 = theoTen.body.nguoi_dung[1];
  assert.deepEqual(dongHv01, {
    id: hv01.id,
    ten_dang_nhap: 'p21hv01',
    ho_ten: 'Nguyễn Văn An',
    gmail: 'p21hv01@gmail.com',
    vai_tro: VAI_TRO.HOC_VIEN,
    khoa: false,
    ly_do_khoa: null,
    ten_kem_dang_nhap: 'Nguyễn Văn An (p21hv01)',
    nguoi_khoa: null,
  });
  assert.equal(theoTen.body.nguoi_dung[0].ten_kem_dang_nhap, 'p21hv02'); // họ tên trống thì chỉ tên đăng nhập

  // Một phần họ tên, có dấu hay không dấu đều ra (kế hoạch câu U6); dấu cách thừa bị bỏ
  for (const tuKhoa of ['văn an', '  VAN   AN ']) {
    const theoHoTen = await danhSach({ tu_khoa: tuKhoa });
    assert.ok(theoHoTen.body.nguoi_dung.some((nd) => nd.id === hv01.id), tuKhoa);
  }
  // Gmail
  assert.deepEqual(
    (await danhSach({ tu_khoa: 'p21ncc01@gmail' })).body.nguoi_dung.map((nd) => nd.id),
    [ncc01.id],
  );
  const [[{ so: tatCa }]] = await pool.query('SELECT COUNT(*) AS so FROM nguoi_dung');
  const theoGmail = await danhSach({ tu_khoa: 'gmail.com' });
  assert.equal(theoGmail.body.tong, tatCa);
  // Ký tự đại diện của LIKE được tìm đúng như chữ
  assert.equal((await danhSach({ tu_khoa: '%' })).body.tong, 0);

  // Tài khoản bị khóa có lý do
  const dongKhoa = (await danhSach({ tu_khoa: 'p21hvkhoa' })).body.nguoi_dung[0];
  assert.equal(dongKhoa.khoa, true);
  assert.equal(dongKhoa.ly_do_khoa, 'Vi phạm kiểm thử');

  // Lọc ba vai trò
  for (const [loc, vaiTro] of [
    ['hoc-vien', VAI_TRO.HOC_VIEN],
    ['nguoi-cung-cap', VAI_TRO.NGUOI_CUNG_CAP],
    ['admin', VAI_TRO.ADMIN],
  ]) {
    const kq = await danhSach({ vai_tro: loc });
    const [[{ so }]] = await pool.query('SELECT COUNT(*) AS so FROM nguoi_dung WHERE vai_tro = ?', [vaiTro]);
    assert.equal(kq.body.tong, so, loc);
    assert.ok(kq.body.nguoi_dung.every((nd) => nd.vai_tro === vaiTro), loc);
  }
  assert.ok((await danhSach({ vai_tro: 'admin' })).body.nguoi_dung.some((nd) => nd.id === admin2.id));
  assert.ok(!(await danhSach({ vai_tro: 'admin', tu_khoa: 'p21hv' })).body.nguoi_dung.length);

  // 20 dòng mỗi trang, mới tạo ở trên, trang 2 nối tiếp trang 1
  const trang1 = (await danhSach({})).body;
  assert.equal(trang1.tong, tatCa);
  assert.equal(trang1.trang, 1);
  assert.equal(trang1.nguoi_dung.length, Math.min(20, tatCa));
  const cacId = trang1.nguoi_dung.map((nd) => nd.id);
  assert.deepEqual(cacId, [...cacId].sort((a, b) => b - a));
  assert.equal(cacId[0], (await mot('SELECT MAX(id) AS id FROM nguoi_dung')).id);
  if (tatCa > 20) {
    const trang2 = (await danhSach({ trang: 2 })).body;
    assert.ok(trang2.nguoi_dung[0].id < cacId.at(-1));
  }
  // Trang vượt quá: danh sách rỗng, tong vẫn đúng
  const quaTrang = (await danhSach({ tu_khoa: 'p21hv0', trang: 5 })).body;
  assert.equal(quaTrang.tong, 2);
  assert.deepEqual(quaTrang.nguoi_dung, []);

  // Tham số sai
  assert.equal((await danhSach({ vai_tro: 'khach' })).status, 400);
  assert.equal((await danhSach({ trang: 0 })).status, 400);
  assert.equal((await danhSach({ tu_khoa: 'a'.repeat(101) })).status, 400);
});

// ==========================================
// KHÓA HỌC VIÊN (mục 21.4)
// ==========================================
test('P21-02 Khóa học viên', async () => {
  const dgHv01 = await idDanhGia(hv01, KH);
  const dgHv02 = await idDanhGia(hv02, KH);
  phieu.choKhoa = await taoPhieuKhoa(hv01, { idKhoaHoc: KH });
  phieu.choDanhGia = await taoPhieuDanhGia(hv01, dgHv02);
  phieu.daXuLy = await taoPhieuKhoa(hv01, { idBaiHoc: baiKH, bienPhap: BIEN_PHAP_BAO_CAO_KHOA_HOC.KHONG_VI_PHAM });
  phieu.nguoiKhacBaoCaoHv01 = await taoPhieuDanhGia(hv02, dgHv01);
  phieu.khongLienQuan = await taoPhieuKhoa(hv02, { idKhoaHoc: KH });

  assert.equal((await goi(hv01, '/api/tai-khoan/toi')).status, 200);
  assert.equal((await goi(null, `/api/khoa-hoc/${KH}`)).body.danh_gia.so_danh_gia, 2);

  const res = await khoa(hv01, 'Dùng chung tài khoản');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { khoa: true, ly_do_khoa: 'Dùng chung tài khoản' });
  assert.deepEqual(await docTaiKhoan(hv01), {
    khoa: 1,
    ly_do_khoa: 'Dùng chung tài khoản',
    id_quan_tri_vien: admin.id_quan_tri_vien,
  });

  // Phiên cũ bị đẩy ra (Phần chung C4); không vào học được và không đăng nhập lại được nên mất quyền học
  const toi = await goi(hv01, '/api/tai-khoan/toi');
  assert.equal(toi.status, 401);
  assert.equal(toi.body.ma, 'TAI_KHOAN_BI_KHOA');
  assert.equal(
    toi.body.loi,
    'Tài khoản đã bị khóa. Lý do: Dùng chung tài khoản. Liên hệ hỗ trợ nếu bạn cho rằng có nhầm lẫn.',
  );
  assert.equal((await goi(hv01, `/api/khoa-hoc/${KH}/vao-hoc`)).status, 401);
  assert.equal((await dangNhap('p21hv01')).body.ma, 'TAI_KHOAN_BI_KHOA');

  // Đánh giá không còn hiện, không tính điểm; cột bi_an vẫn 0
  const chiTiet = (await goi(null, `/api/khoa-hoc/${KH}`)).body.danh_gia;
  assert.equal(chiTiet.so_danh_gia, 1);
  assert.ok(chiTiet.danh_sach.every((dg) => dg.id !== dgHv01));
  assert.equal((await mot('SELECT bi_an FROM danh_gia WHERE id = ?', [dgHv01])).bi_an, 0);

  // Phiếu: 3 phiếu chờ liên quan hv01 bị xóa, phiếu đã xử lý và phiếu không liên quan còn
  assert.equal(await conPhieu('bao_cao_khoa_hoc', phieu.choKhoa), false);
  assert.equal(await conPhieu('bao_cao_danh_gia', phieu.choDanhGia), false);
  assert.equal(await conPhieu('bao_cao_danh_gia', phieu.nguoiKhacBaoCaoHv01), false);
  assert.equal(await conPhieu('bao_cao_khoa_hoc', phieu.daXuLy), true);
  assert.equal(await conPhieu('bao_cao_khoa_hoc', phieu.khongLienQuan), true);
});

// ==========================================
// KHÓA NGƯỜI CUNG CẤP (mục 21.4, 21.9)
// ==========================================
test('P21-03 Khóa người cung cấp', async () => {
  const phieuK1 = await taoPhieuKhoa(hvMuaK1, { idKhoaHoc: K1 });
  const [[baiK2]] = await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ? ORDER BY id LIMIT 1', [K2]);
  const phieuK2 = await taoPhieuKhoa(hvMuaK1, { idBaiHoc: baiK2.id });
  const truocK3 = await docKhoa(K3);
  const truocK4 = await docKhoa(K4);
  const soLichSuK3K4 = (await docLichSu(K3)).length + (await docLichSu(K4)).length;
  assert.equal((await docThongBao(ncc01)).length, 0);

  const res = await khoa(ncc01, 'Vi phạm bản quyền');
  assert.equal(res.status, 200);
  assert.deepEqual(await docTaiKhoan(ncc01), {
    khoa: 1,
    ly_do_khoa: 'Vi phạm bản quyền',
    id_quan_tri_vien: admin.id_quan_tri_vien,
  });

  // K1: hệ thống ẩn, phiếu chờ giữ nguyên
  assert.deepEqual(await docKhoa(K1), {
    trang_thai: BI_AN,
    bi_an_boi: BI_AN_BOI.HE_THONG_KHOA_TAI_KHOAN,
    ly_do_an: 'Tài khoản bị khóa',
  });
  const [lsK1] = await docLichSu(K1);
  assert.equal(lsK1.hanh_dong, HD.HE_THONG_AN_DO_KHOA_TAI_KHOAN);
  assert.equal(lsK1.id_nguoi_dung, admin.id);
  assert.equal(lsK1.gia_tri_cu, DANG_BAN);
  assert.equal(lsK1.gia_tri_moi, CHU_HE_THONG_AN);
  assert.equal(lsK1.ghi_chu, 'Tài khoản bị khóa');
  assert.equal((await mot('SELECT bien_phap_xu_ly FROM bao_cao_khoa_hoc WHERE id = ?', [phieuK1])).bien_phap_xu_ly, null);

  // K2: lần ẩn thứ hai nên gỡ vĩnh viễn, mọi bài không còn chặn mã băm, phiếu chờ thành 'Gỡ vĩnh viễn'
  assert.deepEqual(await docKhoa(K2), { trang_thai: BI_GO_VINH_VIEN, bi_an_boi: null, ly_do_an: LY_DO_AN_LAN_HAI });
  const [lsGo, lsAn] = await docLichSu(K2);
  assert.equal(lsAn.hanh_dong, HD.HE_THONG_AN_DO_KHOA_TAI_KHOAN);
  assert.equal(lsAn.gia_tri_moi, CHU_HE_THONG_AN);
  assert.equal(lsGo.hanh_dong, HD.HE_THONG_GO_VINH_VIEN);
  assert.equal(lsGo.gia_tri_cu, CHU_HE_THONG_AN);
  assert.equal(lsGo.gia_tri_moi, BI_GO_VINH_VIEN);
  assert.equal(lsGo.ghi_chu, LY_DO_AN_LAN_HAI);
  assert.ok([lsAn, lsGo].every((ls) => ls.id_nguoi_dung === admin.id));
  const [baiCuaK2] = await pool.query('SELECT khong_chan_ma_bam FROM bai_hoc WHERE id_khoa_hoc = ?', [K2]);
  assert.ok(baiCuaK2.every((b) => b.khong_chan_ma_bam === 1));
  assert.deepEqual(await mot('SELECT bien_phap_xu_ly, id_quan_tri_vien FROM bao_cao_khoa_hoc WHERE id = ?', [phieuK2]), {
    bien_phap_xu_ly: BIEN_PHAP_BAO_CAO_KHOA_HOC.GO_VINH_VIEN,
    id_quan_tri_vien: admin.id_quan_tri_vien,
  });

  // K3, K4 giữ nguyên, không thêm dòng lịch sử
  assert.deepEqual(await docKhoa(K3), truocK3);
  assert.deepEqual(await docKhoa(K4), truocK4);
  assert.equal((await docLichSu(K3)).length + (await docLichSu(K4)).length, soLichSuK3K4);

  // Yêu cầu rút bị từ chối
  const yeuCau = await mot('SELECT * FROM yeu_cau_rut_tien WHERE id = ?', [idYeuCau]);
  assert.equal(yeuCau.trang_thai, TRANG_THAI_RUT_TIEN.TU_CHOI);
  assert.equal(yeuCau.ly_do_tu_choi, 'Tài khoản bị khóa');
  assert.equal(yeuCau.id_quan_tri_vien, admin.id_quan_tri_vien);
  assert.ok(yeuCau.ngay_xu_ly);

  // Đúng 3 thông báo
  const cacThongBao = await docThongBao(ncc01);
  assert.deepEqual(
    cacThongBao.map((tb) => [tb.loai, tb.id_khoa_hoc, tb.id_yeu_cau_rut_tien, tb.noi_dung]).sort(),
    [
      [LOAI_THONG_BAO.TU_CHOI_RUT_TIEN, null, idYeuCau, cauTuChoiRutTien(500000, 'Tài khoản bị khóa')],
      [LOAI_THONG_BAO.KHOA_HOC_BI_AN, K1, null, cauHeThongAnKhoa('P21 K1')],
      [LOAI_THONG_BAO.KHOA_HOC_BI_GO_VINH_VIEN, K2, null, cauGoKhoa('P21 K2', LY_DO_AN_LAN_HAI)],
    ].sort(),
  );

  // Học viên đã mua thấy "Khóa học không khả dụng"
  assert.deepEqual((await goi(hvMuaK1, `/api/khoa-hoc/${K1}`)).body, { khong_kha_dung: true });
  assert.deepEqual((await goi(hvMuaK1, `/api/khoa-hoc/${K1}/vao-hoc`)).body, { khong_kha_dung: true });
});

// ==========================================
// MỞ KHÓA (mục 21.5)
// ==========================================
test('P21-04 Mở khóa người cung cấp', async () => {
  const soThongBao = (await pool.query('SELECT COUNT(*) AS so FROM thong_bao'))[0][0].so;

  // Admin thứ hai mở khóa: dòng lịch sử ghi đúng admin mở khóa
  const res = await moKhoa(ncc01, admin2);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { khoa: false, ly_do_khoa: null });
  assert.deepEqual(await docTaiKhoan(ncc01), { khoa: 0, ly_do_khoa: null, id_quan_tri_vien: null });

  assert.deepEqual(await docKhoa(K1), { trang_thai: DANG_BAN, bi_an_boi: null, ly_do_an: null });
  const [lsK1] = await docLichSu(K1);
  assert.equal(lsK1.hanh_dong, HD.HE_THONG_BAN_LAI_DO_MO_KHOA_TAI_KHOAN);
  assert.equal(lsK1.id_nguoi_dung, admin2.id);
  assert.equal(lsK1.gia_tri_cu, CHU_HE_THONG_AN);
  assert.equal(lsK1.gia_tri_moi, DANG_BAN);
  assert.equal((await docKhoa(K2)).trang_thai, BI_GO_VINH_VIEN);
  assert.equal((await docKhoa(K3)).bi_an_boi, BI_AN_BOI.TU_AN);
  assert.equal((await mot('SELECT trang_thai FROM yeu_cau_rut_tien WHERE id = ?', [idYeuCau])).trang_thai, TRANG_THAI_RUT_TIEN.TU_CHOI);
  assert.equal((await pool.query('SELECT COUNT(*) AS so FROM thong_bao'))[0][0].so, soThongBao);
  assert.equal((await goi(hvMuaK1, `/api/khoa-hoc/${K1}`)).body.khong_kha_dung, undefined);

  // Lần ẩn do hệ thống vẫn tính: admin ẩn K1 là lần thứ hai, gỡ ngay
  const an = await gui(admin, `/api/quan-tri/khoa-hoc/${K1}/an`, {
    ly_do: 'Vi phạm lần nữa',
    trang_thai_luc_mo: { trang_thai: DANG_BAN, bi_an_boi: null },
  });
  assert.equal(an.status, 200);
  assert.equal(an.body.trang_thai, BI_GO_VINH_VIEN);
  assert.equal((await docKhoa(K1)).trang_thai, BI_GO_VINH_VIEN);
});

test('P21-05 Mở khóa học viên', async () => {
  const dgHv01 = await idDanhGia(hv01, KH);
  const res = await moKhoa(hv01);
  assert.equal(res.status, 200);
  assert.equal((await dangNhap('p21hv01')).status, 200);

  // Học được, tiến độ còn
  assert.deepEqual((await goi(hv01, `/api/khoa-hoc/${KH}/vao-hoc`)).body, { id_bai_hoc: baiKH });
  const tienDo = await mot('SELECT da_hoc_xong FROM tien_do_hoc WHERE id_hoc_vien = ? AND id_bai_hoc = ?', [
    hv01.id_hoc_vien,
    baiKH,
  ]);
  assert.equal(tienDo.da_hoc_xong, 1);

  // Đánh giá hiện lại; phiếu đã xóa không quay lại
  const chiTiet = (await goi(null, `/api/khoa-hoc/${KH}`)).body.danh_gia;
  assert.equal(chiTiet.so_danh_gia, 2);
  assert.ok(chiTiet.danh_sach.some((dg) => dg.id === dgHv01));
  assert.equal(await conPhieu('bao_cao_khoa_hoc', phieu.choKhoa), false);
  assert.equal(await conPhieu('bao_cao_danh_gia', phieu.choDanhGia), false);
  assert.equal(await conPhieu('bao_cao_danh_gia', phieu.nguoiKhacBaoCaoHv01), false);
});

// ==========================================
// TRƯỜNG HỢP SAI (mục 21.4, 21.6)
// ==========================================
test('P21-06 Không khóa được admin', async () => {
  for (const nguoiDich of [admin2, admin]) {
    const res = await khoa(nguoiDich, 'Thử khóa admin');
    assert.equal(res.status, 403);
    assert.equal(res.body.ma, 'KHONG_KHOA_ADMIN');
    assert.equal((await moKhoa(nguoiDich)).status, 403);
    assert.deepEqual(await docTaiKhoan(nguoiDich), { khoa: 0, ly_do_khoa: null, id_quan_tri_vien: null });
  }
});

test('P21-07 Lý do khóa và trạng thái sai', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const hvChuaKhoa = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  for (const lyDo of ['abc', '   abcd   ', 'a'.repeat(256), undefined]) {
    const res = await gui(admin, `/api/quan-tri/nguoi-dung/${hv.id}/khoa`, lyDo === undefined ? {} : { ly_do: lyDo });
    assert.equal(res.status, 400);
    assert.equal(res.body.cac_o.ly_do, SAI_LY_DO);
  }
  assert.equal((await docTaiKhoan(hv)).khoa, 0);

  // Đúng 5 và 255 ký tự (sau khi bỏ dấu cách hai đầu) là hợp lệ
  assert.equal((await khoa(hv, '  abcde  ')).status, 200);
  assert.equal((await docTaiKhoan(hv)).ly_do_khoa, 'abcde');
  assert.equal((await khoa(hvChuaKhoa, 'đ'.repeat(255))).status, 200);
  assert.equal((await moKhoa(hvChuaKhoa)).status, 200);

  const lanHai = await khoa(hv, 'Khóa lần nữa');
  assert.equal(lanHai.status, 409);
  assert.equal(lanHai.body.loi, TRANG_THAI_DOI);
  assert.equal(lanHai.body.ma, 'TRANG_THAI_TAI_KHOAN_DA_DOI');
  assert.equal((await docTaiKhoan(hv)).ly_do_khoa, 'abcde');
  const moChuaKhoa = await moKhoa(hvChuaKhoa);
  assert.equal(moChuaKhoa.status, 409);
  assert.equal(moChuaKhoa.body.loi, TRANG_THAI_DOI);

  assert.equal((await khoa({ id: 999999999 }, 'Không có người này')).status, 404);
  assert.equal((await moKhoa({ id: 999999999 })).status, 404);
});

test('P21-08 Phân quyền', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const dich = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  assert.equal((await danhSach({}, null)).status, 401);
  assert.equal((await khoa(dich, 'Khách thử khóa', null)).status, 401);
  for (const nguoi of [hv, ncc]) {
    assert.equal((await danhSach({}, nguoi)).status, 403);
    assert.equal((await khoa(dich, 'Thử khóa người khác', nguoi)).status, 403);
    assert.equal((await moKhoa(dich, nguoi)).status, 403);
  }
  // Thiếu tiêu đề Origin thì không khóa được (Phần chung C6)
  const khongOrigin = await request(app)
    .post(`/api/quan-tri/nguoi-dung/${dich.id}/khoa`)
    .set('Cookie', admin.cookie)
    .send({ ly_do: 'Không có Origin' });
  assert.equal(khongOrigin.status, 403);
  assert.equal((await docTaiKhoan(dich)).khoa, 0);
});

// ==========================================
// CÙNG LÚC (kế hoạch câu K2, K7)
// ==========================================
test('P21-11 Hai admin khóa cùng một người cùng lúc', async () => {
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const ketQua = await Promise.all([khoa(hv, 'Admin một khóa', admin), khoa(hv, 'Admin hai khóa', admin2)]);
  assert.deepEqual(ketQua.map((r) => r.status).sort(), [200, 409]);
  const thang = ketQua.find((r) => r.status === 200);
  assert.equal((await docTaiKhoan(hv)).ly_do_khoa, thang.body.ly_do_khoa);
});

test('P21-12 Khóa người cung cấp đúng lúc người đó gửi yêu cầu rút', async () => {
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  await pool.query(
    "UPDATE nguoi_cung_cap SET ten_ngan_hang = 'Vietcombank', so_tai_khoan = '0123456789', chu_tai_khoan = 'NGUYEN VAN A' WHERE id = ?",
    [ncc.id_nguoi_cung_cap],
  );
  const k = await taoKhoaHoc(ncc.id_nguoi_cung_cap, idDanhMuc, { ten: 'P21 Khóa rút tiền', giaBan: 500000 });
  await taoDonHang(hv.id_hoc_vien, [{ id: k, gia: 500000 }], { ngayThanhToanTruoc: 8 });

  const [rut, khoaNcc] = await Promise.all([
    gui(ncc, '/api/nguoi-cung-cap/rut-tien', { so_tien: 100000 }),
    khoa(ncc, 'Khóa đúng lúc rút tiền'),
  ]);
  assert.equal(khoaNcc.status, 200);
  const [cacYeuCau] = await pool.query('SELECT * FROM yeu_cau_rut_tien WHERE id_nguoi_cung_cap = ?', [
    ncc.id_nguoi_cung_cap,
  ]);
  // Hai thứ tự đều đúng: rút xong trước thì yêu cầu bị từ chối kèm thông báo; khóa xong trước thì rút bị 401
  assert.ok(cacYeuCau.every((yc) => yc.trang_thai !== TRANG_THAI_RUT_TIEN.CHO_DUYET));
  if (rut.status === 201) {
    assert.equal(cacYeuCau.length, 1);
    assert.equal(cacYeuCau[0].ly_do_tu_choi, 'Tài khoản bị khóa');
    const thongBao = await docThongBao(ncc);
    assert.ok(thongBao.some((tb) => tb.loai === LOAI_THONG_BAO.TU_CHOI_RUT_TIEN));
  } else {
    assert.equal(rut.status, 401);
    assert.equal(rut.body.ma, 'TAI_KHOAN_BI_KHOA');
    assert.equal(cacYeuCau.length, 0);
  }
});

test('P21-13 Khóa tài khoản đúng lúc admin khác ẩn một khóa của người đó', async () => {
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const k = await taoKhoaHoc(ncc.id_nguoi_cung_cap, idDanhMuc, { ten: 'P21 Khóa ẩn cùng lúc' });
  const [khoaNcc, an] = await Promise.all([
    khoa(ncc, 'Khóa đúng lúc ẩn khóa học', admin),
    gui(admin2, `/api/quan-tri/khoa-hoc/${k}/an`, {
      ly_do: 'Ẩn cùng lúc',
      trang_thai_luc_mo: { trang_thai: DANG_BAN, bi_an_boi: null },
    }),
  ]);
  // Không kẹt chéo (không có lỗi 500): ẩn xong trước thì khóa giữ "admin ẩn"; khóa tài khoản xong trước thì việc ẩn
  // thấy trạng thái đã đổi (409)
  assert.equal(khoaNcc.status, 200);
  const sau = await docKhoa(k);
  if (an.status === 200) assert.equal(sau.bi_an_boi, BI_AN_BOI.ADMIN_AN);
  else {
    assert.equal(an.status, 409);
    assert.equal(sau.bi_an_boi, BI_AN_BOI.HE_THONG_KHOA_TAI_KHOAN);
  }
});

test('P21-14 Người khóa ở danh sách', async () => {
  const adminKhongTen = await taoAdmin({ tenDangNhap: 'p21adminkhongten' });
  const hvX = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p21nguoikhoa1' });
  const hvY = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p21nguoikhoa2' });
  const dong = async (nd) => (await danhSach({ tu_khoa: 'p21nguoikhoa' })).body.nguoi_dung.find((d) => d.id === nd.id);

  // Tài khoản đang hoạt động: không có người khóa
  assert.equal((await dong(hvX)).nguoi_khoa, null);

  // Admin có họ tên khóa: "Họ tên (tên đăng nhập)"; admin chưa có họ tên khóa: chỉ tên đăng nhập
  assert.equal((await khoa(hvX, 'Lừa đảo thử', admin2)).status, 200);
  assert.equal((await dong(hvX)).nguoi_khoa, 'Quản Trị Hai (p21admin2)');
  assert.equal((await khoa(hvY, 'Dùng chung tài khoản', adminKhongTen)).status, 200);
  assert.equal((await dong(hvY)).nguoi_khoa, 'p21adminkhongten');

  // Admin khác người đã khóa vẫn mở khóa được (mục 21.5); mở khóa xong không còn người khóa
  assert.equal((await moKhoa(hvX, adminKhongTen)).status, 200);
  assert.equal((await dong(hvX)).nguoi_khoa, null);
  assert.equal((await docTaiKhoan(hvX)).id_quan_tri_vien, null);
});

// ==========================================
// TÌM HỌ TÊN VIẾT LIỀN (mục 21.3)
// ==========================================
test('P21-16 Tìm họ tên viết liền, không dấu', async () => {
  const duc = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p21duc', hoTen: 'Đặng Văn Đức' });
  for (const tuKhoa of ['dangvanduc', 'dang van duc', 'ĐặngVănĐức', 'VanDuc', 'đức']) {
    const kq = (await danhSach({ tu_khoa: tuKhoa })).body.nguoi_dung;
    assert.ok(kq.some((nd) => nd.id === duc.id), tuKhoa);
  }
  // Tên đăng nhập gõ thừa dấu cách vẫn ra
  assert.ok((await danhSach({ tu_khoa: 'p21 duc' })).body.nguoi_dung.some((nd) => nd.id === duc.id));
});
