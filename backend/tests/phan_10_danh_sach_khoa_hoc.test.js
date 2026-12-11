// Kiểm thử Phần 10 theo docs/kiem_thu/phan_10_danh_sach_khoa_hoc.md (các trường hợp tự động).
// Đơn hàng (Phần 13) và khóa tài khoản (Phần 21) chưa làm: chèn thẳng vào ava_test.
// Đầu file đánh dấu đã xóa mọi khóa đang có (chỉ trong ava_test) rồi tạo 12 khóa hợp lệ dùng chung cho mọi trường
// hợp; thứ tự mong đợi tính lại từ bảng dữ liệu bên dưới (kế hoạch Phần 10 câu K5).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI, TRANG_THAI_DON_HANG } from '../constants/trangThai.js';
import {
  taoNguoiDung,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoDonHang,
  taoBaiHoc,
  khoaTaiKhoan,
} from './troGiup.js';
import { moRongTuKhoa } from '../lib/mauTimKiem.js';
import { SO_BIEN_THE_TOI_DA } from '../constants/tuDongNghia.js';

// 12 khóa hợp lệ: tên, danh mục, giá, số ngày trước (nhỏ hơn là mới hơn), số học viên, số bài.
// Có hai khóa cùng số học viên (B, C), hai khóa cùng giá (C, F), hai khóa cùng số bài (B, D).
const BANG_KHOA = [
  ['A', 'Lập trình web từ con số 0', 'mk', 349000, 1, 5, 3],
  ['B', 'Python cơ bản', 'lt', 150000, 2, 4, 5],
  ['C', 'JavaScript nâng cao', 'lt', 200000, 3, 4, 2],
  ['D', 'Thiết kế web với Figma', 'dh', 500000, 4, 3, 5],
  ['E', 'Vẽ minh họa số', 'dh', 650000, 5, 2, 1],
  ['F', 'Quảng cáo Facebook', 'mk', 200000, 6, 2, 4],
  ['G', 'SEO web', 'mk', 450000, 7, 1, 3],
  ['H', 'Photoshop', 'dh', 199999, 8, 1, 6],
  ['I', 'Nhiếp ảnh', 'dh', 500001, 9, 0, 1],
  ['J', 'Email marketing', 'mk', 300000, 10, 0, 2],
  ['K', 'Java', 'lt', 800000, 11, 0, 7],
  ['L', 'Web API', 'lt', 250000, 12, 0, 1],
].map(([ma, ten, danhMuc, gia, ngayTruoc, soHocVien, soBai]) => ({
  ma,
  ten,
  danhMuc,
  gia,
  ngayTruoc,
  soHocVien,
  soBai,
}));

let admin;
const dm = {};
const id = {}; // mã khóa (A, B...) sang id
let idAn;
let idCuaNguoiBiKhoa;
let nccChinh; // người cung cấp của 12 khóa trong BANG_KHOA

// Danh mục tên không phân biệt dấu nên file kiểm thử trước có thể đã tạo; có rồi thì dùng lại
async function layHoacTaoDanhMuc(ten) {
  const [[co]] = await pool.query('SELECT id FROM danh_muc WHERE ten = ?', [ten]);
  return co?.id ?? taoDanhMuc(ten);
}

before(async () => {
  admin = await cookieAdmin();
  dm.lt = await layHoacTaoDanhMuc('Lập Trình');
  dm.dh = await layHoacTaoDanhMuc('Đồ Họa');
  dm.mk = await layHoacTaoDanhMuc('Marketing');
  await pool.query('UPDATE khoa_hoc SET da_xoa = 1 WHERE da_xoa = 0');

  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen: 'Người Cung Cấp P10' });
  nccChinh = ncc;
  for (const k of BANG_KHOA) {
    id[k.ma] = await taoKhoaHoc(ncc.id_nguoi_cung_cap, dm[k.danhMuc], {
      ten: k.ten,
      giaBan: k.gia,
      ngayTruoc: k.ngayTruoc,
    });
    await taoBaiHoc(id[k.ma], k.soBai);
    for (let i = 0; i < k.soHocVien; i += 1) {
      const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
      await taoDonHang(hv.id_hoc_vien, [{ id: id[k.ma], gia: k.gia }]);
    }
  }

  // Không được hiện: khóa bị ẩn, khóa đã xóa, khóa của người cung cấp bị khóa (đều có chữ "Lập trình" trong tên)
  idAn = await taoKhoaHoc(ncc.id_nguoi_cung_cap, dm.lt, {
    ten: 'Lập trình bị ẩn',
    trangThai: TRANG_THAI_KHOA_HOC.BI_AN,
    biAnBoi: BI_AN_BOI.TU_AN,
  });
  await taoKhoaHoc(ncc.id_nguoi_cung_cap, dm.lt, { ten: 'Lập trình đã xóa', daXoa: 1 });
  const nccBiKhoa = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  idCuaNguoiBiKhoa = await taoKhoaHoc(nccBiKhoa.id_nguoi_cung_cap, dm.lt, { ten: 'Lập trình của người bị khóa' });
  await khoaTaiKhoan(nccBiKhoa.id, admin.id_quan_tri_vien);
});

after(async () => {
  await pool.end();
});

async function goi(thamSo = '', cookie) {
  const yeuCau = request(app).get(`/api/khoa-hoc${thamSo}`);
  if (cookie) yeuCau.set('Cookie', cookie);
  const res = await yeuCau;
  assert.equal(res.status, 200);
  return res.body;
}

// Lấy đủ các trang của một cách lọc, trả mã khóa (A, B...) theo đúng thứ tự máy chủ trả
async function layHet(thamSo) {
  const trang1 = await goi(`?${thamSo}`);
  const trang2 = await goi(`?${thamSo}&trang=2`);
  return { tong: trang1.tong, ma: [...trang1.khoa_hoc, ...trang2.khoa_hoc].map(maCua) };
}

const maCua = (khoa) => BANG_KHOA.find((k) => id[k.ma] === khoa.id)?.ma ?? `id ${khoa.id}`;

// Thứ tự mong đợi: theo hàm so sánh, bằng nhau thì khóa mới hơn (ngayTruoc nhỏ hơn) đứng trước
function mongDoi(loc, soSanh) {
  return BANG_KHOA.filter(loc)
    .sort((a, b) => soSanh(a, b) || a.ngayTruoc - b.ngayTruoc)
    .map((k) => k.ma);
}

const tatCa = () => true;
const nhieuHocVien = (a, b) => b.soHocVien - a.soHocVien;

test('P10-01 Mặc định và phân trang', async () => {
  const trang1 = await goi();
  const trang2 = await goi('?trang=2');
  const thuTu = mongDoi(tatCa, nhieuHocVien);

  assert.equal(trang1.tong, 12);
  assert.equal(trang2.tong, 12);
  assert.deepEqual(trang1.khoa_hoc.map(maCua), thuTu.slice(0, 9));
  assert.deepEqual(trang2.khoa_hoc.map(maCua), thuTu.slice(9));
  // B và C cùng 4 học viên, B mới hơn nên đứng trước
  assert.ok(thuTu.indexOf('B') < thuTu.indexOf('C'));

  const cacId = [...trang1.khoa_hoc, ...trang2.khoa_hoc].map((k) => k.id);
  assert.ok(!cacId.includes(idAn));
  assert.ok(!cacId.includes(idCuaNguoiBiKhoa));

  // Thẻ khóa đủ dữ liệu như Phần 9
  const a = trang1.khoa_hoc.find((k) => k.id === id.A);
  assert.equal(a.ten_khoa_hoc, 'Lập trình web từ con số 0');
  assert.equal(a.ten_danh_muc, 'Marketing');
  assert.equal(a.ho_ten_nguoi_cung_cap, 'Người Cung Cấp P10');
  assert.equal(a.so_bai, 3);
  assert.equal(a.so_hoc_vien, 5);
  assert.equal(a.gia_ban, 349000);
  assert.equal(a.so_danh_gia, 0);
  assert.equal(a.da_so_huu, false);

  // Trang vượt số trang: danh sách rỗng, tổng vẫn đúng
  const trang5 = await goi('?trang=5');
  assert.deepEqual(trang5.khoa_hoc, []);
  assert.equal(trang5.tong, 12);
});

test('P10-02 Các cách sắp xếp', async () => {
  const cacCach = {
    'moi-nhat': () => 0,
    'gia-tang': (a, b) => a.gia - b.gia,
    'gia-giam': (a, b) => b.gia - a.gia,
    'nhieu-bai': (a, b) => b.soBai - a.soBai,
  };
  for (const [cach, soSanh] of Object.entries(cacCach)) {
    const { tong, ma } = await layHet(`sap_xep=${cach}`);
    assert.equal(tong, 12, cach);
    assert.deepEqual(ma, mongDoi(tatCa, soSanh), cach);
  }
  // Bằng nhau thì khóa mới hơn trước: C và F cùng giá (C mới hơn), B và D cùng số bài (B mới hơn)
  const giaTang = (await layHet('sap_xep=gia-tang')).ma;
  assert.ok(giaTang.indexOf('C') < giaTang.indexOf('F'));
  const nhieuBai = (await layHet('sap_xep=nhieu-bai')).ma;
  assert.ok(nhieuBai.indexOf('B') < nhieuBai.indexOf('D'));
});

test('P10-03 Tìm không phân biệt hoa thường và dấu', async () => {
  const lapTrinh = mongDoi((k) => k.danhMuc === 'lt' || k.ma === 'A', nhieuHocVien);
  assert.deepEqual((await layHet(`tu_khoa=${encodeURIComponent('lap trinh')}`)).ma, lapTrinh);
  assert.deepEqual((await layHet(`tu_khoa=${encodeURIComponent('LẬP TRÌNH')}`)).ma, lapTrinh);
  assert.deepEqual(
    (await layHet(`tu_khoa=${encodeURIComponent('do hoa')}`)).ma,
    mongDoi((k) => k.danhMuc === 'dh', nhieuHocVien),
  );
  // Nhiều dấu cách liền nhau được gộp thành một
  assert.deepEqual((await layHet(`tu_khoa=${encodeURIComponent('  lap    trinh ')}`)).ma, lapTrinh);
});

test('P10-04 Lọc danh mục', async () => {
  const { tong, ma } = await layHet(`danh_muc=${dm.lt},${dm.mk}`);
  const thuTu = mongDoi((k) => k.danhMuc === 'lt' || k.danhMuc === 'mk', nhieuHocVien);
  assert.equal(tong, thuTu.length);
  assert.deepEqual(ma, thuTu);
  // Một danh mục; id không tồn tại thì không ra khóa nào
  assert.deepEqual((await layHet(`danh_muc=${dm.dh}`)).ma, mongDoi((k) => k.danhMuc === 'dh', nhieuHocVien));
  assert.equal((await goi('?danh_muc=999999')).tong, 0);
});

test('P10-05 Lọc giá theo các khoảng có sẵn', async () => {
  // "Dưới 200.000đ" là nhỏ hơn 200.000: trang gửi gia_den=199999
  const duoi = (await layHet('gia_den=199999')).ma;
  assert.deepEqual(duoi, mongDoi((k) => k.gia < 200000, nhieuHocVien));
  assert.ok(duoi.includes('H') && !duoi.includes('C') && !duoi.includes('F'));

  const giua = (await layHet('gia_tu=200000&gia_den=500000')).ma;
  assert.deepEqual(giua, mongDoi((k) => k.gia >= 200000 && k.gia <= 500000, nhieuHocVien));
  assert.ok(giua.includes('C') && giua.includes('D') && !giua.includes('H') && !giua.includes('I'));

  // "Trên 500.000đ" là lớn hơn 500.000: trang gửi gia_tu=500001
  const tren = (await layHet('gia_tu=500001')).ma;
  assert.deepEqual(tren, mongDoi((k) => k.gia > 500000, nhieuHocVien));
  assert.ok(tren.includes('I') && !tren.includes('D'));
});

test('P10-06 Lọc giá tự nhập', async () => {
  assert.deepEqual((await layHet('gia_tu=300000')).ma, mongDoi((k) => k.gia >= 300000, nhieuHocVien));
  assert.deepEqual((await layHet('gia_den=300000')).ma, mongDoi((k) => k.gia <= 300000, nhieuHocVien));
  // "Từ" lớn hơn "Đến": không lọc theo giá
  const nguoc = await layHet('gia_tu=500000&gia_den=200000');
  assert.equal(nguoc.tong, 12);
  assert.deepEqual(nguoc.ma, mongDoi(tatCa, nhieuHocVien));
  // Khoảng ngược vẫn lọc các điều kiện khác
  assert.equal((await goi(`?gia_tu=500000&gia_den=200000&danh_muc=${dm.dh}`)).tong, 4);
});

test('P10-07 Kết hợp tìm kiếm và bộ lọc', async () => {
  const { tong, ma } = await layHet(
    `tu_khoa=web&danh_muc=${dm.lt},${dm.mk}&gia_tu=200000&gia_den=500000&sap_xep=gia-tang`,
  );
  // Có chữ "web": A (Marketing, 349.000), D (Đồ Họa, loại), G (Marketing, 450.000), L (Lập Trình, 250.000)
  assert.equal(tong, 3);
  assert.deepEqual(ma, ['L', 'A', 'G']);
});

test('P10-08 Không có kết quả', async () => {
  const kq = await goi('?tu_khoa=khongcokhoanaoten');
  assert.deepEqual(kq.khoa_hoc, []);
  assert.equal(kq.tong, 0);
  // % và _ được tìm đúng như chữ, không thành ký tự đại diện
  assert.equal((await goi(`?tu_khoa=${encodeURIComponent('%')}`)).tong, 0);
  assert.equal((await goi('?tu_khoa=_')).tong, 0);
  assert.equal((await goi(`?tu_khoa=${encodeURIComponent('\\')}`)).tong, 0);
});

test('P10-10 Nhãn "Đã sở hữu" trên thẻ khóa học', async () => {
  // Học viên mua A (đã thanh toán), B đã được hoàn tiền, C đơn thất bại: chỉ A có cờ
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  await taoDonHang(hv.id_hoc_vien, [{ id: id.A, gia: 349000 }]);
  await taoDonHang(hv.id_hoc_vien, [{ id: id.B, gia: 150000 }], {
    daHoanTien: 1,
    idQuanTriVien: admin.id_quan_tri_vien,
  });
  await taoDonHang(hv.id_hoc_vien, [{ id: id.C, gia: 200000 }], { trangThai: TRANG_THAI_DON_HANG.THAT_BAI });

  const coCo = (cacKhoa) => cacKhoa.filter((k) => k.da_so_huu).map(maCua);
  assert.deepEqual(coCo((await goi('?sap_xep=moi-nhat', hv.cookie)).khoa_hoc), ['A']);

  const trangChu = await request(app).get('/api/trang-chu').set('Cookie', hv.cookie);
  assert.equal(trangChu.status, 200);
  assert.deepEqual(coCo(trangChu.body.khoa_moi_nhat), ['A']);
  assert.equal(trangChu.body.khoa_noi_bat.find((k) => k.id === id.A).da_so_huu, true);

  // Khách, người cung cấp, admin không có cờ
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  assert.deepEqual(coCo((await goi('?sap_xep=moi-nhat')).khoa_hoc), []);
  assert.deepEqual(coCo((await goi('?sap_xep=moi-nhat', ncc.cookie)).khoa_hoc), []);
  assert.deepEqual(coCo((await goi('?sap_xep=moi-nhat', admin.cookie)).khoa_hoc), []);
  const trangChuKhach = await request(app).get('/api/trang-chu');
  assert.deepEqual(coCo(trangChuKhach.body.khoa_moi_nhat), []);
});

test('P10-11 Tham số sai định dạng', async () => {
  for (const thamSo of [
    'trang=0',
    'trang=abc',
    'danh_muc=abc',
    'gia_tu=chu',
    'gia_den=-1',
    'sap_xep=la',
    `tu_khoa=${'a'.repeat(201)}`,
  ]) {
    const res = await request(app).get(`/api/khoa-hoc?${thamSo}`);
    assert.equal(res.status, 400, thamSo);
    assert.equal(res.body.loi, 'Thông tin chưa hợp lệ, vui lòng kiểm tra lại.');
  }
  // Tham số để trống coi như không gửi
  assert.equal((await goi('?tu_khoa=&danh_muc=&gia_tu=&gia_den=&sap_xep=&trang=')).tong, 12);
});

test('P10-14 Gõ liền không dấu cách', async () => {
  // Danh mục riêng có tên không chứa chữ được tìm, để chỉ tên khóa quyết định khóa nào khớp
  const dmLien = await taoDanhMuc('P10 Viết Liền');
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const python = await taoKhoaHoc(ncc.id_nguoi_cung_cap, dmLien, { ten: 'Lập trình Python cơ bản' });
  const haiDauCach = await taoKhoaHoc(ncc.id_nguoi_cung_cap, dmLien, { ten: 'Lập  trình hai dấu cách' });
  const cacId = async (tuKhoa) =>
    (await goi(`?tu_khoa=${encodeURIComponent(tuKhoa)}`)).khoa_hoc.map((k) => k.id).sort((a, b) => a - b);

  try {
    // Cùng một kết quả: 5 khóa có chữ "Lập trình" (A và danh mục Lập Trình) cùng hai khóa vừa tạo
    const lapTrinh = await cacId('lập trình');
    assert.equal(lapTrinh.length, 7);
    assert.ok(lapTrinh.includes(python) && lapTrinh.includes(haiDauCach));
    for (const tuKhoa of ['lap trinh', 'laptrinh', 'LapTrinh', 'laptrình', 'lap  trinh']) {
      assert.deepEqual(await cacId(tuKhoa), lapTrinh, tuKhoa);
    }
    for (const tuKhoa of ['lập trìnhpython', 'laptrinhpython coban']) {
      assert.deepEqual(await cacId(tuKhoa), [python], tuKhoa);
    }
    // Tên danh mục gõ liền
    assert.deepEqual(
      (await layHet('tu_khoa=dohoa')).ma,
      mongDoi((k) => k.danhMuc === 'dh', nhieuHocVien),
    );
  } finally {
    await pool.query('UPDATE khoa_hoc SET da_xoa = 1 WHERE id IN (?)', [[python, haiDauCach]]);
  }
});

test('P10-17 Mở rộng từ khóa theo từ đồng nghĩa', () => {
  // Không chứa cụm nào: chỉ còn từ khóa gốc
  assert.deepEqual(moRongTuKhoa('python'), ['python']);
  // Từ khóa gốc đứng đầu, rồi các cụm cùng nhóm (bỏ cách viết trùng từ khóa gốc)
  assert.deepEqual(moRongTuKhoa('chụp hình'), ['chụp hình', 'nhiepanh', 'chupanh', 'photography']);
  assert.deepEqual(moRongTuKhoa('Đồ Họa'), ['Đồ Họa', 'thietke', 'design']);
  // Thay đúng phần khớp, giữ phần còn lại
  assert.deepEqual(moRongTuKhoa('khóa chụp hình cơ bản').slice(1), [
    'khoanhiepanhcoban',
    'khoachupanhcoban',
    'khoaphotographycoban',
  ]);
  // Viết liền, hoa thường, thiếu dấu vẫn nhận ra cụm
  assert.ok(moRongTuKhoa('ChupHinh').includes('nhiepanh'));
  // Chọn cụm dài nhất: "công nghệ thông tin" là một cụm, không thành "congnghe" + "thongtin"
  assert.deepEqual(moRongTuKhoa('công nghệ thông tin').slice(1), ['congnghe', 'tinhoc']);
  // Khớp hai nhóm: 3 x 3 cách ghép
  const haiNhom = moRongTuKhoa('giao tiếp tiếng anh');
  assert.equal(haiNhom.length, 9);
  assert.ok(haiNhom.includes('thuyettrinhenglish') && haiNhom.includes('noichuyenanhvan'));
  // Quá 20 cách viết thì chỗ khớp phía sau giữ nguyên: 4 x 4 = 16, nhóm thứ ba (4 cụm) không mở rộng nữa
  const baNhom = moRongTuKhoa('chụp hình lập trình nấu ăn');
  assert.equal(baNhom.length, 16);
  assert.ok(baNhom.length <= SO_BIEN_THE_TOI_DA);
  assert.ok(baNhom.slice(1).every((cach) => cach.endsWith('nauan')));
  // Cụm ngắn nằm trong chữ khác chỉ sinh cách viết không có thật
  assert.deepEqual(moRongTuKhoa('decoder').slice(1), ['delaptrinhr', 'decodingr', 'devietphanmemr']);
});

test('P10-18 Tìm theo từ đồng nghĩa', async () => {
  const dmNhom = await taoDanhMuc('P10 Nhóm Từ');
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const tao = (ten, giaBan) => taoKhoaHoc(ncc.id_nguoi_cung_cap, dmNhom, { ten, giaBan });
  const coBan = await tao('Nhiếp ảnh cơ bản', 300000);
  const nangCao = await tao('Nhiếp ảnh nâng cao', 600000);
  const duongPho = await tao('Chụp hình đường phố', 150000);
  const thuyetTrinh = await tao('Thuyết trình tiếng Anh', 200000);
  const noiChuyen = await tao('Nói chuyện English', 250000);
  const cacId = async (thamSo) => {
    const kq = await goi(`?${thamSo}`);
    assert.equal(kq.tong, kq.khoa_hoc.length, thamSo); // ít hơn 9 khóa: một trang đủ
    return kq.khoa_hoc.map((k) => k.id).sort((a, b) => a - b);
  };
  const tim = (tuKhoa) => cacId(`tu_khoa=${encodeURIComponent(tuKhoa)}`);
  const xep = (ds) => [...ds].sort((a, b) => a - b);

  try {
    // Khóa I "Nhiếp ảnh" của dữ liệu chung cũng ra; khóa H "Photoshop" không ra
    const chupHinh = xep([id.I, coBan, nangCao, duongPho]);
    for (const tuKhoa of ['chụp hình', 'chup hinh', 'CHỤPHÌNH', 'nhiếp ảnh', 'photography']) {
      assert.deepEqual(await tim(tuKhoa), chupHinh, tuKhoa);
    }
    // Thay đúng phần khớp: "chụp hình cơ bản" không ra khóa nâng cao
    assert.deepEqual(await tim('chụp hình cơ bản'), [coBan]);
    // Cụm ngắn không khớp nhầm
    assert.deepEqual(await tim('photoshop'), [id.H]);
    // Khớp hai nhóm cùng lúc
    assert.deepEqual(await tim('giao tiếp tiếng anh'), xep([thuyetTrinh, noiChuyen]));
    // Ký tự đại diện của LIKE vẫn được tìm đúng như chữ khi có từ đồng nghĩa
    assert.deepEqual(await tim('chụp hình%'), []);
  } finally {
    await pool.query('UPDATE khoa_hoc SET da_xoa = 1 WHERE id IN (?)', [[coBan, nangCao, duongPho, thuyetTrinh, noiChuyen]]);
  }
});

test('P10-19 Từ đồng nghĩa kèm bộ lọc, sắp xếp, phân trang', async () => {
  // 11 khóa "Chụp ảnh ..." trong một danh mục riêng để có 2 trang; giá 100.000 đến 600.000
  const dmAnh = await taoDanhMuc('P10 Ảnh Đẹp');
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const cacKhoa = [];
  for (let so = 1; so <= 11; so += 1) {
    const gia = 50000 * (so + 1);
    cacKhoa.push({ id: await taoKhoaHoc(ncc.id_nguoi_cung_cap, dmAnh, { ten: `Chụp ảnh số ${so}`, giaBan: gia }), gia });
  }

  try {
    const loc = `tu_khoa=${encodeURIComponent('nhiếp ảnh')}&danh_muc=${dmAnh}&sap_xep=gia-giam`;
    const trang1 = await goi(`?${loc}`);
    const trang2 = await goi(`?${loc}&trang=2`);
    assert.equal(trang1.tong, 11);
    assert.equal(trang2.tong, 11);
    assert.deepEqual(
      [...trang1.khoa_hoc, ...trang2.khoa_hoc].map((k) => k.id),
      [...cacKhoa].sort((a, b) => b.gia - a.gia).map((k) => k.id),
    );
    // Thêm khoảng giá: chỉ còn khóa từ 200.000 đến 400.000, giá thấp đến cao
    const theoGia = await goi(`?tu_khoa=${encodeURIComponent('chụp hình')}&danh_muc=${dmAnh}&gia_tu=200000&gia_den=400000&sap_xep=gia-tang`);
    assert.equal(theoGia.tong, 5);
    assert.deepEqual(
      theoGia.khoa_hoc.map((k) => Number(k.gia_ban)),
      [200000, 250000, 300000, 350000, 400000],
    );
  } finally {
    await pool.query('UPDATE khoa_hoc SET da_xoa = 1 WHERE id IN (?)', [cacKhoa.map((k) => k.id)]);
  }
});

test('P10-12 Nhãn "Khóa học của tôi" trên thẻ khóa học', async () => {
  // Ba khóa mới cùng một danh mục riêng: hai của người cung cấp chủ, một của người cung cấp khác
  const dmNhan = await taoDanhMuc('Nhãn P10');
  const chu = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const khac = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP);
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const cua1 = await taoKhoaHoc(chu.id_nguoi_cung_cap, dmNhan, { ten: 'Nhãn P10 một' });
  const cua2 = await taoKhoaHoc(chu.id_nguoi_cung_cap, dmNhan, { ten: 'Nhãn P10 hai' });
  const cuaKhac = await taoKhoaHoc(khac.id_nguoi_cung_cap, dmNhan, { ten: 'Nhãn P10 ba' });
  const coNhan = (cacKhoa) =>
    cacKhoa
      .filter((k) => k.la_khoa_cua_toi)
      .map((k) => k.id)
      .sort((a, b) => a - b);

  try {
    // Trang danh sách
    const cuaChu = (await goi('?tu_khoa=Nhãn P10', chu.cookie)).khoa_hoc;
    assert.equal(cuaChu.length, 3);
    assert.deepEqual(coNhan(cuaChu), [cua1, cua2]);
    assert.ok(cuaChu.every((k) => k.da_so_huu === false));
    assert.deepEqual(coNhan((await goi('?tu_khoa=Nhãn P10', khac.cookie)).khoa_hoc), [cuaKhac]);
    for (const cookie of [undefined, hv.cookie, admin.cookie]) {
      assert.deepEqual(coNhan((await goi('?tu_khoa=Nhãn P10', cookie)).khoa_hoc), []);
    }

    // Trang chủ: khối nổi bật toàn khóa của người cung cấp chính
    const tcChu = (await request(app).get('/api/trang-chu').set('Cookie', chu.cookie)).body;
    assert.deepEqual(coNhan(tcChu.khoa_moi_nhat), [cua1, cua2]);
    const tcChinh = (await request(app).get('/api/trang-chu').set('Cookie', nccChinh.cookie)).body;
    assert.ok(tcChinh.khoa_noi_bat.length > 0 && tcChinh.khoa_noi_bat.every((k) => k.la_khoa_cua_toi));
    // Khối mới nhất có 4 khóa: ba khóa vừa tạo và khóa A mới nhất của người cung cấp chính
    assert.deepEqual(coNhan(tcChinh.khoa_moi_nhat), [id.A]);
    for (const nguoiXem of [null, hv, admin]) {
      const yc = request(app).get('/api/trang-chu');
      const tc = (await (nguoiXem ? yc.set('Cookie', nguoiXem.cookie) : yc)).body;
      assert.deepEqual(coNhan([...tc.khoa_moi_nhat, ...tc.khoa_noi_bat]), []);
    }

    // Khối "Khóa học cùng danh mục" ở trang chi tiết
    const cungDanhMuc = (await request(app).get(`/api/khoa-hoc/${cua1}`).set('Cookie', chu.cookie)).body
      .khoa_cung_danh_muc;
    assert.deepEqual(cungDanhMuc.map((k) => k.id).sort((a, b) => a - b), [cua2, cuaKhac]);
    assert.deepEqual(coNhan(cungDanhMuc), [cua2]);
    const cungDanhMucHv = (await request(app).get(`/api/khoa-hoc/${cua1}`).set('Cookie', hv.cookie)).body
      .khoa_cung_danh_muc;
    assert.deepEqual(coNhan(cungDanhMucHv), []);
  } finally {
    // Không để ba khóa này làm lệch số liệu của các file kiểm thử sau
    await pool.query('UPDATE khoa_hoc SET da_xoa = 1 WHERE id IN (?)', [[cua1, cua2, cuaKhac]]);
  }
});
