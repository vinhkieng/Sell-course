// Hàm tạo dữ liệu nhanh cho kiểm thử, các phần sau dùng lại.
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import config from '../config.js';
import pool from '../database/db.js';
import { TEN_COOKIE_PHIEN, taoMaPhien } from '../lib/token.js';
import { sinhMaGioiThieu } from '../lib/maGioiThieu.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, TRANG_THAI_DON_HANG, LOAI_BAI_HOC, NGUON_BAN } from '../constants/trangThai.js';
import { MUC_CHIA_GIOI_THIEU, MUC_CHIA_MAC_DINH } from '../constants/nghiepVu.js';
import { guiYeuCauRut } from '../chuc_nang/vi_rut_tien/viRutTien.xuLy.js';

let dem = 0;

// Tạo nguoi_dung kèm dòng bảng con. Trả { id, vai_tro, id_hoc_vien | id_nguoi_cung_cap, cookie }.
// matKhau: mật khẩu thật (băm bcrypt) khi cần đăng nhập bằng API; Gmail mặc định là <tên viết thường>@gmail.com.
// Học viên có địa chỉ IP đã xác nhận diaChiIp (mặc định 127.0.0.1, null là chưa đăng nhập lần nào); phiên mang 127.0.0.1.
export async function taoNguoiDung(
  vaiTro,
  { hoTen = null, tenDangNhap, matKhau, diaChiIp = '127.0.0.1' } = {},
) {
  dem += 1;
  const ten = tenDangNhap ?? `kiemthu${Date.now() % 1e6}${dem}`;
  const matKhauDaBam = matKhau ? await bcrypt.hash(matKhau, 4) : 'khongdung';
  const [kq] = await pool.query(
    `INSERT INTO nguoi_dung (ten_dang_nhap, ho_ten, gmail, mat_khau_da_bam, vai_tro, ma_gioi_thieu)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [ten, hoTen, `${ten.toLowerCase()}@gmail.com`, matKhauDaBam, vaiTro, sinhMaGioiThieu()],
  );
  const nguoiDung = { id: kq.insertId, vai_tro: vaiTro };
  if (vaiTro === VAI_TRO.HOC_VIEN) {
    const [hv] = await pool.query('INSERT INTO hoc_vien (id_nguoi_dung, dia_chi_ip) VALUES (?, ?)', [
      nguoiDung.id,
      diaChiIp,
    ]);
    nguoiDung.id_hoc_vien = hv.insertId;
  } else if (vaiTro === VAI_TRO.NGUOI_CUNG_CAP) {
    const [ncc] = await pool.query('INSERT INTO nguoi_cung_cap (id_nguoi_dung) VALUES (?)', [
      nguoiDung.id,
    ]);
    nguoiDung.id_nguoi_cung_cap = ncc.insertId;
  }
  nguoiDung.cookie = `${TEN_COOKIE_PHIEN}=${taoMaPhien(nguoiDung, '127.0.0.1')}`;
  return nguoiDung;
}

// Admin thêm (ngoài admin kiểm thử do npm test tạo): dòng nguoi_dung vai trò admin và dòng quan_tri_vien với số CCCD,
// số hợp đồng không trùng (đầu 9999 và HD-KT, khác mẫu của lệnh seed). Trả như taoNguoiDung, thêm id_quan_tri_vien.
export async function taoAdmin(tuyChon = {}) {
  const nguoiDung = await taoNguoiDung(VAI_TRO.ADMIN, tuyChon);
  const so = String(nguoiDung.id).padStart(8, '0');
  const [qtv] = await pool.query(
    `INSERT INTO quan_tri_vien (id_nguoi_dung, so_cccd, ngay_cap_cccd, noi_cap_cccd, so_hop_dong, ngay_bat_dau_lam)
     VALUES (?, ?, '2021-05-01', 'Cục Cảnh sát quản lý hành chính về trật tự xã hội', ?, '2026-01-02')`,
    [nguoiDung.id, `9999${so}`, `HD-KT-${so}`],
  );
  return { ...nguoiDung, id_quan_tri_vien: qtv.insertId };
}

// Cookie phiên của admin kiểm thử do npm test tạo sẵn
export async function cookieAdmin() {
  const [[admin]] = await pool.query(
    'SELECT nd.id, nd.vai_tro, qtv.id AS id_quan_tri_vien FROM nguoi_dung nd JOIN quan_tri_vien qtv ON qtv.id_nguoi_dung = nd.id WHERE nd.vai_tro = ? LIMIT 1',
    [VAI_TRO.ADMIN],
  );
  return { ...admin, cookie: `${TEN_COOKIE_PHIEN}=${taoMaPhien(admin)}` };
}

export async function taoDanhMuc(ten) {
  const [kq] = await pool.query('INSERT INTO danh_muc (ten) VALUES (?)', [ten]);
  return kq.insertId;
}

// Khóa học tối thiểu đủ ràng buộc trong file SQL. Mặc định "Đang bán", chưa xóa.
// ngayTruoc: lùi ngay_tao về trước bấy nhiêu ngày (tính bằng NOW() của MySQL).
export async function taoKhoaHoc(
  idNguoiCungCap,
  idDanhMuc,
  {
    trangThai = TRANG_THAI_KHOA_HOC.DANG_BAN,
    biAnBoi = null,
    lyDoAn = null,
    daXoa = 0,
    ten = 'Khóa kiểm thử',
    giaBan = 100000,
    ngayTruoc = 0,
  } = {},
) {
  const [kq] = await pool.query(
    `INSERT INTO khoa_hoc (id_nguoi_cung_cap, id_danh_muc, ten_khoa_hoc, mo_ta, gia_ban, trang_thai, bi_an_boi, ly_do_an, da_xoa, ngay_tao)
     VALUES (?, ?, ?, 'Mô tả', ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY)`,
    [idNguoiCungCap, idDanhMuc, ten, giaBan, trangThai, biAnBoi, lyDoAn, daXoa, ngayTruoc],
  );
  return kq.insertId;
}

// Thêm soBai bài trắc nghiệm (loại không cần file) vào khóa, số thứ tự từ 2 (bài số 1 không được là trắc nghiệm).
// daXoa = 1 thì các bài này là bài đã xóa.
export async function taoBaiHoc(idKhoaHoc, soBai, { daXoa = 0 } = {}) {
  const [[dong]] = await pool.query(
    'SELECT COALESCE(MAX(so_thu_tu), 1) AS lon_nhat FROM bai_hoc WHERE id_khoa_hoc = ?',
    [idKhoaHoc],
  );
  for (let i = 1; i <= soBai; i += 1) {
    await pool.query(
      `INSERT INTO bai_hoc (id_khoa_hoc, ten_bai_hoc, so_thu_tu, loai, thoi_gian_lam_bai, da_xoa)
       VALUES (?, 'Bài kiểm thử', ?, ?, 10, ?)`,
      [idKhoaHoc, dong.lon_nhat + i, LOAI_BAI_HOC.TRAC_NGHIEM, daXoa],
    );
  }
}

// Đánh giá chèn thẳng vào database (nhanh hơn gọi API, dựng được cả đánh giá bị admin ẩn). biAn = true thì cần id quản trị viên ẩn.
export async function taoDanhGia(idHocVien, idKhoaHoc, soSao, { biAn = false, idQuanTriVien = null } = {}) {
  await pool.query(
    `INSERT INTO danh_gia (id_hoc_vien, id_khoa_hoc, so_sao, bi_an, ly_do_an, id_quan_tri_vien)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [idHocVien, idKhoaHoc, soSao, biAn ? 1 : 0, biAn ? 'Vi phạm' : null, biAn ? idQuanTriVien : null],
  );
}

// Khóa tài khoản thẳng trong database (nhanh hơn gọi đường khóa của Phần 21, không kéo theo ẩn khóa học, từ chối rút
// tiền), đủ ràng buộc của file SQL
export async function khoaTaiKhoan(idNguoiDung, idQuanTriVien) {
  await pool.query('UPDATE nguoi_dung SET khoa = 1, ly_do_khoa = ?, id_quan_tri_vien = ? WHERE id = ?', [
    'Vi phạm kiểm thử',
    idQuanTriVien,
    idNguoiDung,
  ]);
}

// Đơn hàng chèn thẳng vào database (Phần 13 chưa làm), đủ ràng buộc của file SQL.
// cacKhoa: [{ id, gia, nguonBan?, ten? }]; nguồn mặc định 'Tự nhiên' (60%), 'Giới thiệu' thì 90%.
// Đơn 'Đã thanh toán' cần thêm một dòng giao_dich_thanh_toan. Đã hoàn tiền thì cần id quản trị viên.
// gioTruoc: lùi ngay_tao về trước bấy nhiêu giờ; ngayThanhToanTruoc: lùi thời điểm thanh toán (Phần 17). Trả id đơn.
export async function taoDonHang(
  idHocVien,
  cacKhoa,
  {
    trangThai = TRANG_THAI_DON_HANG.DA_THANH_TOAN,
    gioTruoc = 0,
    daHoanTien = 0,
    idQuanTriVien = null,
    ngayThanhToanTruoc = 0,
  } = {},
) {
  const daThanhToan = trangThai === TRANG_THAI_DON_HANG.DA_THANH_TOAN;
  const [don] = await pool.query(
    `INSERT INTO don_hang (id_hoc_vien, id_cong_thanh_toan, tong_tien, trang_thai, ngay_tao)
     VALUES (?, 1, ?, ?, NOW() - INTERVAL ? HOUR)`,
    [
      idHocVien,
      cacKhoa.reduce((tong, k) => tong + k.gia, 0),
      daThanhToan ? TRANG_THAI_DON_HANG.THAT_BAI : trangThai,
      gioTruoc,
    ],
  );
  for (const k of cacKhoa) {
    await pool.query(
      `INSERT INTO chi_tiet_don_hang (id_don_hang, id_khoa_hoc, ten_khoa_hoc, gia, nguon_ban, ti_le_chia, da_hoan_tien, id_quan_tri_vien)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        don.insertId,
        k.id,
        k.ten ?? 'Khóa kiểm thử',
        k.gia,
        k.nguonBan ?? NGUON_BAN.TU_NHIEN,
        k.nguonBan === NGUON_BAN.GIOI_THIEU ? MUC_CHIA_GIOI_THIEU : MUC_CHIA_MAC_DINH,
        daHoanTien,
        daHoanTien ? idQuanTriVien : null,
      ],
    );
  }
  if (daThanhToan) {
    const [gd] = await pool.query(
      `INSERT INTO giao_dich_thanh_toan (id_cong_thanh_toan, id_don_hang, ma_don_cong_gui_ve, nguon_den, chu_ky_hop_le, du_lieu_goc, thoi_diem_nhan_ket_qua)
       VALUES (1, ?, 'kiemthu', 'Trình duyệt', 1, '{}', NOW() - INTERVAL ? DAY)`,
      [don.insertId, ngayThanhToanTruoc],
    );
    await pool.query(
      'UPDATE don_hang SET trang_thai = ?, id_giao_dich_thanh_toan = ?, ngay_gui_cong_thanh_toan = NOW() WHERE id = ?',
      [TRANG_THAI_DON_HANG.DA_THANH_TOAN, gd.insertId, don.insertId],
    );
  }
  return don.insertId;
}

// Người cung cấp mới có một yêu cầu rút 'Chờ duyệt' soTien, gửi bằng đường thật của Phần 17 (guiYeuCauRut): một khóa,
// một lượt bán giaBan thanh toán 8 ngày trước (60% thành "Có thể rút"), thông tin nhận tiền "Vietcombank",
// "0123456789", chuTaiKhoan (Phần 23, kế hoạch câu K5). Trả { ncc, idKhoa, idYeuCau }.
export async function taoYeuCauRutCho(
  idDanhMuc,
  soTien,
  { hoTen = 'Trần Thị Bích', chuTaiKhoan = 'TRAN THI BICH', giaBan = 1000000 } = {},
) {
  const ncc = await taoNguoiDung(VAI_TRO.NGUOI_CUNG_CAP, { hoTen });
  const hv = await taoNguoiDung(VAI_TRO.HOC_VIEN);
  const idKhoa = await taoKhoaHoc(ncc.id_nguoi_cung_cap, idDanhMuc, { ten: 'Khóa rút tiền', giaBan });
  await taoDonHang(hv.id_hoc_vien, [{ id: idKhoa, gia: giaBan }], { ngayThanhToanTruoc: 8 });
  await pool.query(
    "UPDATE nguoi_cung_cap SET ten_ngan_hang = 'Vietcombank', so_tai_khoan = '0123456789', chu_tai_khoan = ? WHERE id = ?",
    [chuTaiKhoan, ncc.id_nguoi_cung_cap],
  );
  const { id } = await guiYeuCauRut(ncc.id_nguoi_cung_cap, soTien);
  return { ncc, idKhoa, idYeuCau: id };
}

// File giả rất nhỏ, đúng mấy byte đầu như Phần chung C12: video có "ftyp" ở byte thứ 4, PDF bắt đầu bằng "%PDF-".
// Mỗi byte sau phần đầu mang số thứ tự (chia 256) để kiểm được từng đoạn khi phát theo Range.
function noiDungFileGia(loai, soByte) {
  const dau = loai === LOAI_BAI_HOC.VIDEO ? Buffer.from([0, 0, 0, 24, ...Buffer.from('ftypisom')]) : Buffer.from('%PDF-1.4\n');
  const duLieu = Buffer.alloc(soByte, 0);
  for (let i = 0; i < soByte; i += 1) duLieu[i] = i % 256;
  dau.copy(duLieu);
  return duLieu;
}

// Thêm một bài theo loại vào khóa, đủ ràng buộc của file SQL. Bài video, tài liệu có file giả nằm thật trong thư mục
// lưu trữ tạm của npm test (không dùng file thật của người dùng). Trả { id, duongDan }.
export async function taoBaiTheoLoai(
  idKhoaHoc,
  soThuTu,
  loai,
  { ten = `Bài ${soThuTu}`, thoiLuong = 300, tenFile, soByte = 1000, daXoa = 0 } = {},
) {
  let duongDan = null;
  if (loai !== LOAI_BAI_HOC.TRAC_NGHIEM) {
    const laVideo = loai === LOAI_BAI_HOC.VIDEO;
    duongDan = `${laVideo ? 'video' : 'tai_lieu'}/${randomUUID()}.${laVideo ? 'mp4' : 'pdf'}`;
    await fs.mkdir(path.join(config.thuMucLuuTru, path.dirname(duongDan)), { recursive: true });
    await fs.writeFile(path.join(config.thuMucLuuTru, duongDan), noiDungFileGia(loai, soByte));
  }
  const coFile = duongDan !== null;
  const [kq] = await pool.query(
    `INSERT INTO bai_hoc
       (id_khoa_hoc, ten_bai_hoc, so_thu_tu, loai, duong_dan_file, ten_file, dung_luong, thoi_luong, ma_bam_file,
        thoi_gian_lam_bai, da_xoa)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      idKhoaHoc,
      ten,
      soThuTu,
      loai,
      duongDan,
      coFile ? (tenFile ?? path.basename(duongDan)) : null,
      coFile ? soByte : null,
      loai === LOAI_BAI_HOC.VIDEO ? thoiLuong : null,
      coFile ? randomBytes(32).toString('hex') : null,
      coFile ? null : 10,
      daXoa,
    ],
  );
  return { id: kq.insertId, duongDan };
}
