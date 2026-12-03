// Kiểm thử Phần 11 theo docs/kiem_thu/phan_11_chi_tiet_khoa_hoc.md (các trường hợp tự động).
// Database ava_test dùng chung cho mọi file kiểm thử nên tên tài khoản ở đây có tiền tố "p11".
// Đơn hàng, tiến độ, đánh giá (Phần 13, 14, 15, 16), admin ẩn, gỡ khóa (Phần 19) và khóa tài khoản (Phần 21)
// chưa làm: chèn hoặc đổi thẳng trong ava_test. Mỗi trường hợp đổi trạng thái K1 thì trả lại 'Đang bán' ở cuối.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import request from 'supertest';
import app from '../app.js';
import pool from '../database/db.js';
import config from '../config.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI, LOAI_BAI_HOC } from '../constants/trangThai.js';
import { ORIGIN_HOP_LE } from './duLieuKiemThu.js';
import {
  taoNguoiDung,
  cookieAdmin,
  taoDanhMuc,
  taoKhoaHoc,
  taoDonHang,
  taoDanhGia,
  khoaTaiKhoan,
} from './troGiup.js';

const TEN_COOKIE = 'ava_gioi_thieu';
let ncc01, ncc02, hvmua, hvchua, hvA, hvB, admin;
let K1, K2, idBai, cungDanhMuc;

// ==========================================
// DÙNG CHUNG: TẠO DỮ LIỆU
// ==========================================

// Một bài của khóa, đủ ràng buộc của file SQL theo loại; trả id bài
async function taoBai(idKhoaHoc, soThuTu, loai, { ten = `Bài ${soThuTu}`, thoiLuong = 340, thoiGian = 15 } = {}) {
  const coFile = loai !== LOAI_BAI_HOC.TRAC_NGHIEM;
  const [kq] = await pool.query(
    `INSERT INTO bai_hoc
       (id_khoa_hoc, ten_bai_hoc, so_thu_tu, loai, duong_dan_file, ten_file, dung_luong, thoi_luong, ma_bam_file, thoi_gian_lam_bai)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      idKhoaHoc,
      ten,
      soThuTu,
      loai,
      coFile ? `video/${randomBytes(16).toString('hex')}.mp4` : null,
      coFile ? 'bai.mp4' : null,
      coFile ? 1000 : null,
      loai === LOAI_BAI_HOC.VIDEO ? thoiLuong : null,
      coFile ? randomBytes(32).toString('hex') : null,
      coFile ? null : thoiGian,
    ],
  );
  return kq.insertId;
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

async function maCua(nguoiDung) {
  const [[dong]] = await pool.query('SELECT ma_gioi_thieu FROM nguoi_dung WHERE id = ?', [nguoiDung.id]);
  return dong.ma_gioi_thieu;
}

const xem = (idKhoa, nguoiDung) => {
  const yc = request(app).get(`/api/khoa-hoc/${idKhoa}`);
  return nguoiDung ? yc.set('Cookie', nguoiDung.cookie) : yc;
};

// ==========================================
// DÙNG CHUNG: COOKIE GHI NHỚ
// Ký giống cookie-parser: "s:" + giá trị + "." + HMAC SHA256 base64 bỏ dấu "=" (kế hoạch Phần 11 câu K9).
// ==========================================
const kyCookie = (giaTri) =>
  `s:${giaTri}.${createHmac('sha256', config.cookieSecret).update(giaTri).digest('base64').replace(/=+$/, '')}`;

// Chuỗi gửi kèm tiêu đề Cookie từ đối tượng ghi nhớ
const cookieTu = (ghiNho) => `${TEN_COOKIE}=${encodeURIComponent(kyCookie(`j:${JSON.stringify(ghiNho)}`))}`;

// Đọc cookie ava_gioi_thieu trong phản hồi: { ghiNho, thuocTinh } hoặc null khi phản hồi không ghi cookie.
// Kiểm luôn chữ ký.
function docCookie(phanHoi) {
  const dong = (phanHoi.headers['set-cookie'] ?? []).find((c) => c.startsWith(`${TEN_COOKIE}=`));
  if (!dong) return null;
  const [cap, ...thuocTinh] = dong.split('; ');
  const giaTri = decodeURIComponent(cap.slice(TEN_COOKIE.length + 1));
  const noiDung = giaTri.slice(2, giaTri.lastIndexOf('.'));
  assert.equal(giaTri, kyCookie(noiDung), 'chữ ký cookie đúng');
  return { ghiNho: JSON.parse(noiDung.slice(2)), thuocTinh };
}

const ghiNho = (idKhoa, ma, cookie) => {
  const yc = request(app).post('/api/gioi-thieu').set('Origin', ORIGIN_HOP_LE);
  if (cookie) yc.set('Cookie', cookie);
  return yc.send({ id_khoa_hoc: idKhoa, ma });
};

// Ghi lần lượt nhiều mã cho cùng một khóa, mỗi lần gửi lại cookie mới nhất; trả ghi nhớ cuối cùng
async function ghiLanLuot(idKhoa, cacMa, cookieDau = null) {
  let cookie = cookieDau;
  let cuoi = null;
  for (const ma of cacMa) {
    const ph = await ghiNho(idKhoa, ma, cookie);
    assert.equal(ph.status, 200);
    const doc = docCookie(ph);
    if (doc) {
      cuoi = doc.ghiNho;
      cookie = cookieTu(cuoi);
    }
  }
  return cuoi;
}

before(async () => {
  admin = await cookieAdmin();
  ncc01 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p11ncc01', hoTen: 'Nguyễn Văn Chủ' });
  ncc02 = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { tenDangNhap: 'p11ncc02' });
  hvmua = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p11hvmua' });
  hvchua = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p11hvchua' });
  hvA = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p11hva' });
  hvB = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: 'p11hvb' });
  await pool.query("UPDATE nguoi_dung SET ma_gioi_thieu = 'MAINCC01' WHERE id = ?", [ncc01.id]);

  // K1: 4 bài (bài 4 trắc nghiệm 5 câu, 15 phút), thêm một bài đã xóa không được hiện
  const dm = await taoDanhMuc('P11 Lập trình');
  K1 = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, dm, { ten: 'Lập trình web từ con số 0', giaBan: 299000, ngayTruoc: 10 });
  await taoBai(K1, 1, LOAI_BAI_HOC.VIDEO);
  await taoBai(K1, 2, LOAI_BAI_HOC.TAI_LIEU);
  await taoBai(K1, 3, LOAI_BAI_HOC.VIDEO);
  idBai = { 1: null, 4: await taoBai(K1, 4, LOAI_BAI_HOC.TRAC_NGHIEM) };
  [[{ id: idBai[1] }]] = await pool.query('SELECT id FROM bai_hoc WHERE id_khoa_hoc = ? AND so_thu_tu = 1', [K1]);
  const idBaiXoa = await taoBai(K1, 5, LOAI_BAI_HOC.TAI_LIEU);
  await pool.query('UPDATE bai_hoc SET da_xoa = 1 WHERE id = ?', [idBaiXoa]);
  for (let i = 1; i <= 5; i += 1) {
    await pool.query(
      `INSERT INTO cau_hoi_bai_tap (id_bai_hoc, so_thu_tu, noi_dung, lua_chon_a, lua_chon_b, lua_chon_c, lua_chon_d, dap_an_dung)
       VALUES (?, ?, ?, 'A1', 'B1', 'C1', 'D1', 'C')`,
      [idBai[4], i, `Câu ${i}`],
    );
  }

  // hvmua đã mua K1, học xong bài 1, điểm bài 4 là 8; hvchua có K1 trong giỏ
  await taoDonHang(hvmua.id_hoc_vien, [{ id: K1, gia: 299000 }]);
  await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong) VALUES (?, ?, 1)', [
    hvmua.id_hoc_vien,
    idBai[1],
  ]);
  await pool.query('INSERT INTO tien_do_hoc (id_hoc_vien, id_bai_hoc, da_hoc_xong, diem_cao_nhat) VALUES (?, ?, 1, 8)', [
    hvmua.id_hoc_vien,
    idBai[4],
  ]);
  await pool.query('INSERT INTO gio_hang (id_hoc_vien, id_khoa_hoc) VALUES (?, ?)', [hvchua.id_hoc_vien, K1]);

  // Đánh giá: 4 hợp lệ (5, 4, 5, 3 sao), 1 bị admin ẩn; ngày viết khác nhau để biết thứ tự
  const nguoiViet = [hvmua];
  for (let i = 1; i <= 4; i += 1) {
    const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN, { tenDangNhap: `p11hvdg${i}`, hoTen: i === 1 ? `Người viết ${i}` : null });
    await taoDonHang(hv.id_hoc_vien, [{ id: K1, gia: 299000 }]);
    nguoiViet.push(hv);
  }
  const soSao = [5, 4, 5, 3, 1];
  for (let i = 0; i < 5; i += 1) {
    await taoDanhGia(nguoiViet[i].id_hoc_vien, K1, soSao[i], {
      biAn: i === 4,
      idQuanTriVien: admin.id_quan_tri_vien,
    });
    await pool.query('UPDATE danh_gia SET ngay_tao = NOW() - INTERVAL ? DAY WHERE id_hoc_vien = ? AND id_khoa_hoc = ?', [
      10 - i,
      nguoiViet[i].id_hoc_vien,
      K1,
    ]);
  }

  // Cùng danh mục: C1 3 học viên, C2 2, C3 1, C4 và C5 0 (C5 mới hơn), một khóa bị ẩn không được tính
  const muaC = [nguoiViet[1], nguoiViet[2], nguoiViet[3]];
  cungDanhMuc = [];
  for (let i = 1; i <= 5; i += 1) {
    const idC = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: `P11 C${i}`, ngayTruoc: 7 - i });
    for (const hv of muaC.slice(0, Math.max(0, 4 - i))) await taoDonHang(hv.id_hoc_vien, [{ id: idC, gia: 100000 }]);
    cungDanhMuc.push(idC);
  }
  const idAn = await taoKhoaHoc(ncc02.id_nguoi_cung_cap, dm, { ten: 'P11 Ẩn' });
  await datTrangThai(idAn, TRANG_THAI_KHOA_HOC.BI_AN, BI_AN_BOI.TU_AN);
  K2 = cungDanhMuc[0];
});

after(async () => {
  await pool.end();
});

test('P11-01 Xem khóa đang bán theo từng người xem', async () => {
  const mongDoi = [
    [null, 'khach'],
    [hvchua, 'hoc_vien_chua_mua'],
    [hvmua, 'hoc_vien_co_quyen_hoc'],
    [ncc02, 'nguoi_cung_cap_khac'],
    [ncc01, 'chu_khoa'],
    [admin, 'admin'],
  ];
  for (const [nguoi, vaiTro] of mongDoi) {
    const ph = await xem(K1, nguoi);
    assert.equal(ph.status, 200, vaiTro);
    const d = ph.body;
    assert.equal(d.vai_tro_nguoi_xem, vaiTro);

    // Thông tin khóa, không lộ mã giới thiệu chủ khóa
    assert.equal(d.khoa_hoc.ten_khoa_hoc, 'Lập trình web từ con số 0');
    assert.equal(d.khoa_hoc.ten_danh_muc, 'P11 Lập trình');
    assert.equal(d.khoa_hoc.ho_ten_nguoi_cung_cap, 'Nguyễn Văn Chủ');
    assert.equal(d.khoa_hoc.so_bai, 4);
    assert.equal(d.khoa_hoc.so_hoc_vien, 5);
    assert.equal(d.khoa_hoc.gia_ban, 299000);
    assert.ok(!JSON.stringify(d).includes('MAINCC01'));

    // 4 bài chưa xóa theo thứ tự, không có đường dẫn file; bài trắc nghiệm có số câu, số phút
    assert.deepEqual(
      d.bai_hoc.map((b) => [b.so_thu_tu, b.loai]),
      [
        [1, 'Video'],
        [2, 'Tài liệu'],
        [3, 'Video'],
        [4, 'Trắc nghiệm'],
      ],
    );
    for (const b of d.bai_hoc) {
      assert.equal(b.duong_dan_file, undefined);
      assert.equal(b.ten_file, undefined);
      assert.equal(b.ma_bam_file, undefined);
    }
    assert.equal(d.bai_hoc[0].thoi_luong, 340);
    assert.equal(d.bai_hoc[3].so_cau, 5);
    assert.equal(d.bai_hoc[3].thoi_gian_lam_bai, 15);

    // Tiến độ chỉ với học viên có quyền học
    if (vaiTro === 'hoc_vien_co_quyen_hoc') {
      assert.deepEqual(d.tien_do, {
        bai_da_xong: [idBai[1], idBai[4]].sort((a, b) => a - b),
        diem_cao_nhat: { [idBai[4]]: 8 },
        so_bai_xong: 2,
        phan_tram: 50,
      });
    } else {
      assert.equal(d.tien_do, null);
    }
    assert.equal(d.co_trong_gio, vaiTro === 'hoc_vien_chua_mua');

    // Điểm, phân bố sao, 3 đánh giá đầu (mới nhất ở trên), không tính đánh giá bị ẩn
    assert.equal(d.danh_gia.diem_trung_binh, 4.3);
    assert.equal(d.danh_gia.so_danh_gia, 4);
    assert.deepEqual(d.danh_gia.so_luot_sao, { 5: 2, 4: 1, 3: 1, 2: 0, 1: 0 });
    assert.deepEqual(
      d.danh_gia.danh_sach.map((dg) => dg.so_sao),
      [3, 5, 4],
    );
    // Phần 16 thêm hai cờ da_bao_cao, la_cua_toi; không lộ id học viên viết
    assert.deepEqual(Object.keys(d.danh_gia.danh_sach[0]).sort(), [
      'da_bao_cao',
      'ho_ten',
      'id',
      'la_cua_toi',
      'ngay_tao',
      'nhan_xet',
      'so_sao',
    ]);

    // 4 khóa cùng danh mục, trừ K1 và khóa bị ẩn, nhiều học viên nhất
    assert.deepEqual(
      d.khoa_cung_danh_muc.map((k) => k.id),
      [cungDanhMuc[0], cungDanhMuc[1], cungDanhMuc[2], cungDanhMuc[4]],
    );
  }
  // Tiến độ của học viên tính lại theo bài chưa xóa: bài đã xóa không có trong danh sách bài
  const ph = await xem(K1, hvmua);
  assert.equal(ph.body.bai_hoc.length, ph.body.khoa_hoc.so_bai);
});

test('P11-02 Link chia sẻ theo người xem', async () => {
  const goc = `${config.clientOrigin}/khoa-hoc/${K1}`;
  assert.equal((await xem(K1)).body.link_chia_se, goc);
  assert.equal((await xem(K1, hvchua)).body.link_chia_se, `${goc}?ref=${await maCua(hvchua)}`);
  assert.equal((await xem(K1, ncc02)).body.link_chia_se, `${goc}?ref=${await maCua(ncc02)}`);
  assert.equal((await xem(K1, ncc01)).body.link_chia_se, null);
  assert.equal((await xem(K1, admin)).body.link_chia_se, null);

  await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_AN, BI_AN_BOI.ADMIN_AN);
  try {
    const ph = await xem(K1, hvmua);
    assert.equal(ph.status, 200);
    assert.equal(ph.body.link_chia_se, null);
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
  }
});

test('P11-03 Ai xem được khóa bị ẩn', async () => {
  await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_AN, BI_AN_BOI.ADMIN_AN);
  try {
    for (const nguoi of [null, hvchua, ncc02]) assert.equal((await xem(K1, nguoi)).status, 404);
    const muaRoi = await xem(K1, hvmua);
    assert.equal(muaRoi.status, 200);
    assert.equal(muaRoi.body.vai_tro_nguoi_xem, 'hoc_vien_co_quyen_hoc');
    assert.equal(muaRoi.body.tien_do.so_bai_xong, 2);
    assert.equal((await xem(K1, ncc01)).status, 200);
    assert.equal((await xem(K1, admin)).status, 200);
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
  }
});

test('P11-04 Khóa bị gỡ vĩnh viễn', async () => {
  await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);
  try {
    const muaRoi = await xem(K1, hvmua);
    assert.equal(muaRoi.status, 200);
    assert.deepEqual(muaRoi.body, { khong_kha_dung: true });
    for (const nguoi of [admin, ncc01]) {
      const ph = await xem(K1, nguoi);
      assert.equal(ph.status, 200);
      assert.equal(ph.body.khoa_hoc.trang_thai, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);
    }
    assert.equal((await xem(K1, hvchua)).status, 404);
    assert.equal((await xem(K1)).status, 404);
    assert.equal((await xem(K1, ncc02)).status, 404);
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
  }
});

test('P11-05 Khóa của người cung cấp bị khóa tài khoản', async () => {
  await khoaTaiKhoan(ncc01.id, admin.id_quan_tri_vien);
  try {
    assert.deepEqual((await xem(K1, hvmua)).body, { khong_kha_dung: true });
    assert.equal((await xem(K1, admin)).status, 200);
    assert.equal((await xem(K1, hvchua)).status, 404);
    assert.equal((await xem(K1)).status, 404);
  } finally {
    await moKhoaTaiKhoan(ncc01.id);
  }
});

test('P11-06 Khóa đã xóa', async () => {
  const dm = await taoDanhMuc('P11 Đã xóa');
  const idXoa = await taoKhoaHoc(ncc01.id_nguoi_cung_cap, dm);
  await taoDonHang(hvmua.id_hoc_vien, [{ id: idXoa, gia: 100000 }]);
  await pool.query('UPDATE khoa_hoc SET da_xoa = 1 WHERE id = ?', [idXoa]);
  for (const nguoi of [hvmua, ncc01, admin, null]) assert.equal((await xem(idXoa, nguoi)).status, 404);
  // Khóa không tồn tại cũng 404
  assert.equal((await xem(2000000000)).status, 404);
});

test('P11-07 Ghi nhớ link giới thiệu', async () => {
  const ph = await ghiNho(K1, 'MAINCC01');
  assert.equal(ph.status, 200);
  const doc = docCookie(ph);
  assert.ok(doc.thuocTinh.includes('HttpOnly'));
  assert.ok(doc.thuocTinh.includes('Max-Age=86400'));
  assert.ok(doc.thuocTinh.includes('SameSite=Lax'));
  const muc = doc.ghiNho[K1];
  assert.equal(muc.ma, 'MAINCC01');
  assert.match(muc.luc, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  const [[lech]] = await pool.query('SELECT ABS(TIMESTAMPDIFF(SECOND, ?, NOW())) AS giay', [muc.luc]);
  assert.ok(lech.giay < 60, 'thời điểm bấm là giờ MySQL lúc ghi');

  // Mã không thuộc tài khoản nào: 200, không ghi lại cookie
  const khongCo = await ghiNho(K1, 'KHONGCO1', cookieTu(doc.ghiNho));
  assert.equal(khongCo.status, 200);
  assert.equal(docCookie(khongCo), null);
});

test('P11-08 Luật ghi đè ghi nhớ', async () => {
  const maA = await maCua(hvA);
  const maB = await maCua(hvB);
  assert.equal((await ghiLanLuot(K1, [maA, maB]))[K1].ma, maB);
  assert.equal((await ghiLanLuot(K1, ['MAINCC01', maA]))[K1].ma, 'MAINCC01');
  assert.equal((await ghiLanLuot(K1, [maA, 'MAINCC01']))[K1].ma, 'MAINCC01');

  const [[{ luc }]] = await pool.query("SELECT DATE_FORMAT(NOW() - INTERVAL 25 HOUR, '%Y-%m-%d %H:%i:%s') AS luc");
  const cu = cookieTu({ [K1]: { ma: 'MAINCC01', luc } });
  const ketQua = await ghiLanLuot(K1, [maA], cu);
  assert.equal(ketQua[K1].ma, maA);

  // Link chủ khóa luôn ghi đè, kể cả khi ghi nhớ đang có là của chủ khóa còn hạn
  assert.equal((await ghiLanLuot(K1, ['MAINCC01', 'MAINCC01']))[K1].ma, 'MAINCC01');
});

test('P11-09 Ghi nhớ riêng từng khóa', async () => {
  const maA = await maCua(hvA);
  const maB = await maCua(hvB);
  const dau = docCookie(await ghiNho(K1, maA));
  const sau = docCookie(await ghiNho(K2, maB, cookieTu(dau.ghiNho)));
  assert.deepEqual(Object.keys(sau.ghiNho).sort(), [String(K1), String(K2)].sort());
  assert.equal(sau.ghiNho[K1].ma, maA);
  assert.equal(sau.ghiNho[K2].ma, maB);

  // Giữ tối đa 40 mục, bỏ mục quá 24 giờ (kế hoạch câu K2)
  const [[moc]] = await pool.query(
    `SELECT DATE_FORMAT(NOW() - INTERVAL 1 HOUR, '%Y-%m-%d %H:%i:%s') AS moi,
            DATE_FORMAT(NOW() - INTERVAL 25 HOUR, '%Y-%m-%d %H:%i:%s') AS cu`,
  );
  const nhieu = { 999999: { ma: maA, luc: moc.cu } };
  for (let i = 1; i <= 45; i += 1) nhieu[1000000 + i] = { ma: maA, luc: moc.moi };
  const gon = docCookie(await ghiNho(K1, maB, cookieTu(nhieu))).ghiNho;
  assert.equal(Object.keys(gon).length, 40);
  assert.equal(gon[999999], undefined);
  assert.equal(gon[K1].ma, maB);
});

test('P11-10 Xem câu hỏi trắc nghiệm kèm đáp án', async () => {
  const duong = `/api/khoa-hoc/${K1}/bai/${idBai[4]}/trac-nghiem-xem`;
  const goi = (nguoi) => {
    const yc = request(app).get(duong);
    return nguoi ? yc.set('Cookie', nguoi.cookie) : yc;
  };
  for (const nguoi of [ncc01, admin]) {
    const ph = await goi(nguoi);
    assert.equal(ph.status, 200);
    assert.equal(ph.body.so_thu_tu, 4);
    assert.equal(ph.body.thoi_gian_lam_bai, 15);
    assert.equal(ph.body.cau_hoi.length, 5);
    assert.deepEqual(ph.body.cau_hoi[0], {
      so_thu_tu: 1,
      noi_dung: 'Câu 1',
      lua_chon_a: 'A1',
      lua_chon_b: 'B1',
      lua_chon_c: 'C1',
      lua_chon_d: 'D1',
      dap_an_dung: 'C',
    });
  }
  assert.equal((await goi(hvmua)).status, 403);
  assert.equal((await goi(ncc02)).status, 404);
  assert.equal((await goi(null)).status, 401);

  // Bài không phải trắc nghiệm: 404
  const baiVideo = await request(app).get(`/api/khoa-hoc/${K1}/bai/${idBai[1]}/trac-nghiem-xem`).set('Cookie', ncc01.cookie);
  assert.equal(baiVideo.status, 404);

  // Khóa bị gỡ vĩnh viễn: chủ khóa 404, admin vẫn xem (kế hoạch câu N1)
  await datTrangThai(K1, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);
  try {
    assert.equal((await goi(ncc01)).status, 404);
    assert.equal((await goi(admin)).status, 200);
  } finally {
    await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
  }
});

test('P11-15 Ghi nhớ bị bỏ qua khi khóa không mua được hoặc dữ liệu sai dạng', async () => {
  // Khóa bị ẩn, bị gỡ, người cung cấp bị khóa tài khoản: 200, không ghi (kế hoạch câu N2)
  for (const trangThai of [TRANG_THAI_KHOA_HOC.BI_AN, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN]) {
    await datTrangThai(K1, trangThai, trangThai === TRANG_THAI_KHOA_HOC.BI_AN ? BI_AN_BOI.TU_AN : null);
    try {
      const ph = await ghiNho(K1, 'MAINCC01');
      assert.equal(ph.status, 200);
      assert.equal(docCookie(ph), null);
    } finally {
      await datTrangThai(K1, TRANG_THAI_KHOA_HOC.DANG_BAN);
    }
  }
  await khoaTaiKhoan(ncc01.id, admin.id_quan_tri_vien);
  try {
    assert.equal(docCookie(await ghiNho(K1, 'MAINCC01')), null);
  } finally {
    await moKhoaTaiKhoan(ncc01.id);
  }

  // Dữ liệu sai dạng hoặc khóa không tồn tại: vẫn 200, không ghi (kế hoạch câu K4)
  for (const duLieu of [{}, { id_khoa_hoc: 'abc', ma: 'MAINCC01' }, { id_khoa_hoc: K1, ma: 'ngan' }, { id_khoa_hoc: 2000000000, ma: 'MAINCC01' }]) {
    const ph = await request(app).post('/api/gioi-thieu').set('Origin', ORIGIN_HOP_LE).send(duLieu);
    assert.equal(ph.status, 200);
    assert.equal(docCookie(ph), null);
  }

  // Mã gõ chữ thường vẫn tìm được, lưu đúng mã trong cơ sở dữ liệu
  assert.equal(docCookie(await ghiNho(K1, 'maincc01')).ghiNho[K1].ma, 'MAINCC01');

  // Mã của tài khoản đang bị khóa vẫn ghi như thường (kế hoạch câu N3)
  await khoaTaiKhoan(hvA.id, admin.id_quan_tri_vien);
  try {
    assert.equal(docCookie(await ghiNho(K1, await maCua(hvA))).ghiNho[K1].ma, await maCua(hvA));
  } finally {
    await moKhoaTaiKhoan(hvA.id);
  }

  // Thiếu tiêu đề Origin: bị chặn như mọi đường ghi
  assert.equal((await request(app).post('/api/gioi-thieu').send({ id_khoa_hoc: K1, ma: 'MAINCC01' })).status, 403);
});
