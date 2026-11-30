// Luật của trang tạo khóa học (Phần 7 mục 7.4, 7.5; Phần chung C12, C13), gồm hai khu:
// tải file khi tạo khóa (file tạm) và đăng khóa học. Phần 8 dùng lại khu file tạm khi sửa khóa.
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import config from '../../config.js';
import pool, { withTransaction } from '../../database/db.js';
import { loi400, loi409 } from '../../lib/httpError.js';
import { loaiFileTrenDia } from '../../lib/loaiFile.js';
import {
  VIDEO_TOI_DA_BYTE,
  TAI_LIEU_TOI_DA_BYTE,
  ANH_BIA_TOI_DA_MB,
  HAN_MUC_NGUOI_CUNG_CAP_BYTE,
  SO_BAI_TOI_DA,
  THOI_LUONG_VIDEO_TOI_THIEU_GIAY,
  THOI_LUONG_VIDEO_TOI_DA_GIAY,
  FILE_TAM_HET_HAN_GIO,
} from '../../constants/nghiepVu.js';
import { LOAI_BAI_HOC, HANH_DONG_LICH_SU } from '../../constants/trangThai.js';
import { LOAI_FILE_TAM, SAI_CHUNG, laMaFileTam } from './taoKhoaHoc.kiemTra.js';
import { ANH_SAI } from '../ho_so/hoSo.xuLy.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';
import * as danhMucRepo from '../../repositories/danhMucRepository.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as baiHocRepo from '../../repositories/baiHocRepository.js';
import { ghiLichSu } from '../../repositories/lichSuKhoaHocRepository.js';

// ==========================================
// CHỨC NĂNG: TẢI FILE KHI TẠO KHÓA (Phần 7 mục 7.4, 7.5)
// Mỗi file nằm ở luu_tru/tam/<id người cung cấp>/<uuid>.<đuôi>, kèm file mô tả <uuid>.json.
// Mã file tạm (ma_file_tam) chính là uuid đó. Trang gửi kèm danh sách mã đang dùng trên trang;
// máy chủ chỉ so trùng và cộng hạn mức với các file trong danh sách đó, và chỉ đọc trong thư mục của chính người đó.
// ==========================================

export const FILE_DA_CO = 'File này đã có trên AVA';
const THOI_LUONG_SAI = 'Video phải dài từ 1 giây đến 6 giờ.';

// Luật của từng loại file: các kiểu thật được nhận (theo byte đầu), dung lượng tối đa, câu báo sai,
// thư mục chính thức khi đăng (Phần 7 mục 7.4, 7.7)
export const LUAT_LOAI_FILE = Object.freeze({
  [LOAI_FILE_TAM.VIDEO]: {
    cacKieu: ['mp4'],
    toiDa: VIDEO_TOI_DA_BYTE,
    cauSai: 'File phải là video .mp4 và không quá 300MB',
    thuMuc: 'video',
  },
  [LOAI_FILE_TAM.TAI_LIEU]: {
    cacKieu: ['pdf'],
    toiDa: TAI_LIEU_TOI_DA_BYTE,
    cauSai: 'File phải là .pdf và không quá 20MB',
    thuMuc: 'tai_lieu',
  },
  [LOAI_FILE_TAM.ANH_BIA]: {
    cacKieu: ['jpg', 'png'],
    toiDa: ANH_BIA_TOI_DA_MB * 1024 * 1024,
    cauSai: ANH_SAI,
    thuMuc: 'anh_bia',
  },
});

const loiFile = (cau) => loi400(cau, { cacO: { file: cau } });

export const thuMucTam = (idNguoiCungCap) => path.join(config.thuMucLuuTru, 'tam', String(idNguoiCungCap));

// Mã băm SHA-256 viết thường, đọc dần từng đoạn để file lớn không chiếm bộ nhớ (Phần chung C12)
async function bamFile(duongDan) {
  const bam = createHash('sha256');
  await pipeline(createReadStream(duongDan), bam);
  return bam.digest('hex');
}

// ==========================================
// DÙNG CHUNG: ĐỌC MỘT FILE TẠM
// Đọc file mô tả của một file tạm thuộc người này. Không có (sai mã, đã xóa, của người khác) thì trả null.
// ==========================================
export async function docFileTam(idNguoiCungCap, ma) {
  if (!laMaFileTam(ma)) return null;
  const thuMuc = thuMucTam(idNguoiCungCap);
  try {
    const moTa = JSON.parse(await fs.readFile(path.join(thuMuc, `${ma}.json`), 'utf8'));
    const duongDan = path.join(thuMuc, `${ma}.${moTa.duoi}`);
    await fs.access(duongDan);
    return { ...moTa, ma, duongDan };
  } catch {
    return null;
  }
}

// ==========================================
// CHỨC NĂNG: LƯU FILE TẠM (Phần 7 mục 7.5)
// Nhận một file vừa được multer ghi vào thư mục tạm (tên tạm chưa có đuôi). Kiểm lần lượt: loại thật,
// dung lượng, thời lượng, hạn mức 5GB, số bài, dấu vân tay. Sai ở bước nào thì xóa file ngay.
// Câu báo: "Bạn đã dùng hết 5GB dung lượng.", "Khóa học đã có đủ 50 bài.", "File này đã có trên AVA".
// ==========================================
export async function nhanFileTam(idNguoiCungCap, file, duLieu) {
  const luat = LUAT_LOAI_FILE[duLieu.loai];
  if (!file) throw loiFile(luat.cauSai);
  try {
    // ==========================================
    // BƯỚC 1: KIỂM LOẠI THẬT, DUNG LƯỢNG VÀ THỜI LƯỢNG VIDEO
    // ==========================================
    const kieu = await loaiFileTrenDia(file.path);
    if (!luat.cacKieu.includes(kieu) || file.size === 0 || file.size > luat.toiDa) throw loiFile(luat.cauSai);

    const laAnhBia = duLieu.loai === LOAI_FILE_TAM.ANH_BIA;
    let thoiLuong = null;
    if (duLieu.loai === LOAI_FILE_TAM.VIDEO) {
      thoiLuong = Number(duLieu.thoi_luong);
      if (
        !Number.isInteger(thoiLuong) ||
        thoiLuong < THOI_LUONG_VIDEO_TOI_THIEU_GIAY ||
        thoiLuong > THOI_LUONG_VIDEO_TOI_DA_GIAY
      ) {
        throw loiFile(THOI_LUONG_SAI);
      }
    }

    // ==========================================
    // BƯỚC 2: KIỂM HẠN MỨC 5GB, SỐ BÀI VÀ FILE TRÙNG (ẢNH BÌA KHÔNG KIỂM BƯỚC NÀY)
    // Phần 8: thay file một bài (id_bai_hoc_dang_thay) thì không tính dung lượng file cũ của bài đó; file của
    // bài đang chờ xóa (id_bai_hoc_cho_xoa) không tính là trùng và không tính dung lượng hai lần (kế hoạch T17, K6).
    // Câu báo thêm: "File giống hệt file hiện tại".
    // ==========================================
    let maBam = null;
    if (!laAnhBia) {
      const cacFileTrang = (
        await Promise.all(duLieu.ma_file_tam_dang_dung.map((ma) => docFileTam(idNguoiCungCap, ma)))
      ).filter((f) => f && f.loai !== LOAI_FILE_TAM.ANH_BIA);
      let baiDangThay = null;
      if (duLieu.id_bai_hoc_dang_thay) {
        baiDangThay = await baiHocRepo.timBaiCuaNguoiCungCap(duLieu.id_bai_hoc_dang_thay, idNguoiCungCap);
        if (!baiDangThay || baiDangThay.loai !== duLieu.loai) throw loiFile(SAI_CHUNG);
      }
      const baiChoXoa = await baiHocRepo.layBaiCuaNguoiCungCap(duLieu.id_bai_hoc_cho_xoa, idNguoiCungCap);

      maBam = await bamFile(file.path);
      // Hạn mức 5GB: bài đã đăng + file tạm đang dùng trên trang + file mới; ảnh bìa không tính
      const daDung =
        (await baiHocRepo.dungLuongDaDung(idNguoiCungCap)) +
        cacFileTrang.reduce((tong, f) => tong + f.dung_luong, 0) -
        (baiDangThay?.dung_luong ?? 0) -
        baiChoXoa.filter((b) => b.ma_bam_file === maBam).reduce((tong, b) => tong + b.dung_luong, 0);
      if (daDung + file.size > HAN_MUC_NGUOI_CUNG_CAP_BYTE) throw loiFile('Bạn đã dùng hết 5GB dung lượng.');

      if (duLieu.so_bai_hien_co >= SO_BAI_TOI_DA) throw loiFile('Khóa học đã có đủ 50 bài.');

      if (baiDangThay?.ma_bam_file === maBam) {
        const cau = 'File giống hệt file hiện tại';
        throw loi409(cau, { ma: 'FILE_GIONG_HIEN_TAI', cacO: { file: cau } });
      }
      const boQua = baiChoXoa.map((b) => b.id);
      if ((await baiHocRepo.coMaBamDangDung(maBam, pool, boQua)) || cacFileTrang.some((f) => f.ma_bam === maBam)) {
        throw loi409(FILE_DA_CO, { ma: 'TRUNG_FILE', cacO: { file: FILE_DA_CO } });
      }
    }

    // ==========================================
    // BƯỚC 3: ĐẶT TÊN CHÍNH THỨC CHO FILE TẠM VÀ GHI FILE MÔ TẢ
    // ==========================================
    const ma = randomUUID();
    const thuMuc = path.dirname(file.path);
    const moTa = {
      ten_file: file.originalname,
      dung_luong: file.size,
      ma_bam: maBam,
      loai: duLieu.loai,
      thoi_luong: thoiLuong,
      duoi: kieu,
      thoi_diem_tai: new Date().toISOString(),
    };
    await fs.rename(file.path, path.join(thuMuc, `${ma}.${kieu}`));
    await fs.writeFile(path.join(thuMuc, `${ma}.json`), JSON.stringify(moTa));
    return { ma_file_tam: ma, ten_file: moTa.ten_file, dung_luong: moTa.dung_luong, thoi_luong: thoiLuong };
  } catch (loi) {
    await fs.rm(file.path, { force: true });
    throw loi;
  }
}

// ==========================================
// CHỨC NĂNG: XÓA MỘT FILE TẠM (Phần 7)
// Xóa một file tạm (cả file mô tả) của chính người này; mã của người khác nằm ở thư mục khác nên không bị đụng.
// ==========================================
export async function xoaFileTam(idNguoiCungCap, ma) {
  const thuMuc = thuMucTam(idNguoiCungCap);
  let cacTen;
  try {
    cacTen = await fs.readdir(thuMuc);
  } catch {
    return;
  }
  for (const ten of cacTen.filter((t) => t.startsWith(`${ma}.`))) {
    await fs.rm(path.join(thuMuc, ten), { force: true });
  }
}

// ==========================================
// CHỨC NĂNG: XÓA MỌI FILE TẠM (Phần 7)
// Xóa mọi file tạm của chính người này (khi mở trang tạo khóa hoặc trang quản lý khóa).
// ==========================================
export async function xoaTatCaFileTam(idNguoiCungCap) {
  await fs.rm(thuMucTam(idNguoiCungCap), { recursive: true, force: true });
}

// ==========================================
// CHỨC NĂNG: DỌN FILE TẠM QUÁ 24 GIỜ (Phần chung C13)
// Việc chạy mỗi giờ (đặt ở server.js): xóa file tạm và file mô tả quá 24 giờ. So theo giờ ghi file trên
// máy chủ, vì file tạm không nằm trong MySQL (ngoại lệ thứ hai ở Phần chung C10). File tải dở không có
// file mô tả cũng bị dọn theo cách này. Trả số file đã xóa.
// ==========================================
export async function donFileTamQuaHan() {
  const thuMucGoc = path.join(config.thuMucLuuTru, 'tam');
  const hetHanTruoc = Date.now() - FILE_TAM_HET_HAN_GIO * 60 * 60 * 1000;
  let soFile = 0;
  for (const con of await fs.readdir(thuMucGoc, { withFileTypes: true })) {
    if (!con.isDirectory()) continue;
    const thuMuc = path.join(thuMucGoc, con.name);
    for (const ten of await fs.readdir(thuMuc)) {
      const duongDan = path.join(thuMuc, ten);
      const thongTin = await fs.stat(duongDan);
      if (thongTin.mtimeMs < hetHanTruoc) {
        await fs.rm(duongDan, { force: true });
        soFile += 1;
      }
    }
  }
  return soFile;
}

// ==========================================
// CHỨC NĂNG: ĐĂNG KHÓA HỌC (Phần 7 mục 7.4, 7.5)
// Dữ liệu tới đây đã qua schemaDangKhoaHoc (taoKhoaHoc.kiemTra.js). Ghi khóa, các bài, câu hỏi và một dòng
// lịch sử trong một giao dịch, rồi chuyển file từ chỗ tạm sang chỗ chính thức; lỗi thì trả file về chỗ tạm.
// Phần 8 dùng lại loiTrungFile, loiFileTam, duongDanChinhThuc, layDanhMuc.
// ==========================================

export const THIEU_HO_SO = 'Hãy cập nhật họ tên và số điện thoại trong hồ sơ trước khi tạo khóa học.';

export const loiTrungFile = (viTriBai) =>
  loi409(FILE_DA_CO, { ma: 'TRUNG_FILE', them: { vi_tri_bai: viTriBai } });

// File tạm không còn (đã bị xóa ở tab khác, quá 24 giờ) hoặc không thuộc người này, hoặc sai loại
export const loiFileTam = (viTriBai) =>
  loi400(SAI_CHUNG, { ma: 'FILE_TAM_KHONG_CON', them: viTriBai ? { vi_tri_bai: viTriBai } : undefined });

// Đọc file tạm của từng bài và ảnh bìa; kiểm thuộc đúng người, còn tồn tại, đúng loại
async function docCacFileTam(idNguoiCungCap, thongTin, cacBai) {
  const fileBai = new Map();
  for (const bai of cacBai) {
    if (bai.loai === LOAI_BAI_HOC.TRAC_NGHIEM) continue;
    const file = await docFileTam(idNguoiCungCap, bai.ma_file_tam);
    if (!file || file.loai !== bai.loai) throw loiFileTam(bai.so_thu_tu);
    fileBai.set(bai.so_thu_tu, file);
  }
  let anhBia = null;
  if (thongTin.ma_file_tam_anh_bia) {
    anhBia = await docFileTam(idNguoiCungCap, thongTin.ma_file_tam_anh_bia);
    if (!anhBia || anhBia.loai !== LOAI_FILE_TAM.ANH_BIA) throw loiFileTam(null);
  }
  return { fileBai, anhBia };
}

// Kiểm trùng dấu vân tay trước khi ghi: với bài trên AVA và giữa các bài của chính khóa này.
// Trùng thì báo bài có số thứ tự nhỏ nhất bị trùng.
async function kiemTrungFile(cacBai, fileBai) {
  const daGap = new Set();
  for (const bai of cacBai) {
    const file = fileBai.get(bai.so_thu_tu);
    if (!file) continue;
    if (daGap.has(file.ma_bam) || (await baiHocRepo.coMaBamDangDung(file.ma_bam))) throw loiTrungFile(bai.so_thu_tu);
    daGap.add(file.ma_bam);
  }
}

// Chỗ chính thức của một file tạm: <thư mục theo loại>/<uuid mới>.<đuôi>, đường dẫn tương đối tính từ luu_tru
export const duongDanChinhThuc = (file) => `${LUAT_LOAI_FILE[file.loai].thuMuc}/${randomUUID()}.${file.duoi}`;

export async function dangKhoaHoc(nguoiDung, { thong_tin: thongTin, bai_hoc: baiHoc }) {
  // ==========================================
  // BƯỚC 1: KIỂM HỒ SƠ ĐỦ HỌ TÊN, SỐ ĐIỆN THOẠI
  // Câu báo: "Hãy cập nhật họ tên và số điện thoại trong hồ sơ trước khi tạo khóa học."
  // ==========================================
  const nd = await nguoiDungRepo.timTheoId(nguoiDung.id);
  if (!nd.ho_ten || !nd.so_dien_thoai) throw loi400(THIEU_HO_SO, { ma: 'THIEU_HO_SO' });

  // ==========================================
  // BƯỚC 2: ĐỌC CÁC FILE TẠM VÀ KIỂM FILE TRÙNG
  // ==========================================
  const idNguoiCungCap = nguoiDung.id_nguoi_cung_cap;
  const cacBai = [...baiHoc].sort((a, b) => a.so_thu_tu - b.so_thu_tu);
  const { fileBai, anhBia } = await docCacFileTam(idNguoiCungCap, thongTin, cacBai);
  await kiemTrungFile(cacBai, fileBai);

  // Các file sẽ chuyển từ chỗ tạm sang chỗ chính thức: { tu, den (tuyệt đối), duongDan (lưu vào database) }
  const cacFile = [];
  const chuanBi = (file) => {
    const duongDan = duongDanChinhThuc(file);
    cacFile.push({ tu: file.duongDan, den: path.join(config.thuMucLuuTru, duongDan), moTa: file, duongDan });
    return duongDan;
  };
  const duongDanAnhBia = anhBia ? chuanBi(anhBia) : null;
  const duongDanBai = new Map([...fileBai].map(([so, file]) => [so, chuanBi(file)]));

  const daChuyen = [];
  try {
    // ==========================================
    // BƯỚC 3: GHI KHÓA, BÀI, CÂU HỎI, LỊCH SỬ VÀ CHUYỂN FILE TRONG MỘT GIAO DỊCH
    // ==========================================
    const idKhoaHoc = await withTransaction(async (conn) => {
      const idDanhMuc = await layDanhMuc(thongTin, conn);
      const id = await khoaHocRepo.them(
        {
          idNguoiCungCap,
          idDanhMuc,
          ten: thongTin.ten_khoa_hoc,
          moTa: thongTin.mo_ta,
          anhBia: duongDanAnhBia,
          giaBan: thongTin.gia_ban,
          hocDuocGi: thongTin.hoc_duoc_gi,
          yeuCau: thongTin.yeu_cau,
          danhChoAi: thongTin.danh_cho_ai,
        },
        conn,
      );

      for (const bai of cacBai) {
        const file = fileBai.get(bai.so_thu_tu);
        let idBai;
        try {
          idBai = await baiHocRepo.them(
            {
              idKhoaHoc: id,
              ten: bai.ten_bai_hoc,
              soThuTu: bai.so_thu_tu,
              loai: bai.loai,
              duongDanFile: duongDanBai.get(bai.so_thu_tu),
              tenFile: file?.ten_file,
              dungLuong: file?.dung_luong,
              thoiLuong: file?.thoi_luong,
              maBam: file?.ma_bam,
              thoiGianLamBai: bai.thoi_gian_lam_bai,
            },
            conn,
          );
        } catch (loi) {
          // Có người vừa đăng cùng file sau lúc kiểm ở trên: ràng buộc không trùng của MySQL chặn đúng bài này
          if (loi.code === 'ER_DUP_ENTRY' && loi.message.includes('ma_bam_dang_dung')) throw loiTrungFile(bai.so_thu_tu);
          throw loi;
        }
        if (bai.loai === LOAI_BAI_HOC.TRAC_NGHIEM) await baiHocRepo.themCauHoi(idBai, bai.cau_hoi, conn);
      }

      // Một dòng lịch sử cho cả khóa (Phần 7 mục 7.4, Phần chung C15)
      await ghiLichSu([{ idKhoaHoc: id, idNguoiDung: nguoiDung.id, hanhDong: HANH_DONG_LICH_SU.DANG_KHOA_HOC }], conn);

      // Chuyển file trước khi giao dịch xong; có lỗi thì trả file về chỗ tạm ở khối catch bên dưới
      for (const f of cacFile) {
        await fs.rename(f.tu, f.den);
        daChuyen.push(f);
      }
      return id;
    });

    // ==========================================
    // BƯỚC 4: ĐĂNG XONG, XÓA FILE MÔ TẢ CỦA CÁC FILE TẠM ĐÃ CHUYỂN
    // ==========================================
    for (const f of cacFile) {
      await fs.rm(path.join(path.dirname(f.tu), `${f.moTa.ma}.json`), { force: true });
    }
    return { id: idKhoaHoc };
  } catch (loi) {
    for (const f of daChuyen.reverse()) {
      await fs.rename(f.den, f.tu).catch(() => {});
    }
    throw loi;
  }
}

// ==========================================
// DÙNG CHUNG: CHỌN DANH MỤC CỦA KHÓA
// Chọn có sẵn (phải còn tồn tại), hoặc "Khác" thì tạo mới; tên mới mà lúc này đã có (ví dụ admin vừa thêm)
// thì dùng danh mục có sẵn, không báo lỗi (Phần 7 mục 7.4). Danh mục đã bị xóa báo "Danh mục không còn tồn tại."
// ==========================================
export async function layDanhMuc(thongTin, conn) {
  if (thongTin.ten_danh_muc_moi) {
    const coSan = await danhMucRepo.timTheoTen(thongTin.ten_danh_muc_moi, conn);
    if (coSan) return coSan.id;
    try {
      return await danhMucRepo.them(thongTin.ten_danh_muc_moi, conn);
    } catch (loi) {
      // Người khác vừa thêm đúng tên này cùng lúc: dùng danh mục đó
      const vuaThem = loi.code === 'ER_DUP_ENTRY' && (await danhMucRepo.timTheoTen(thongTin.ten_danh_muc_moi, conn));
      if (!vuaThem) throw loi;
      return vuaThem.id;
    }
  }
  // Khóa dòng danh mục để admin không xóa hoặc gộp nó giữa chừng
  const [danhMuc] = await danhMucRepo.khoaTheoIds([thongTin.id_danh_muc], conn);
  if (!danhMuc) {
    const cau = 'Danh mục không còn tồn tại.';
    throw loi400(cau, { ma: 'DANH_MUC_KHONG_CON', cacO: { 'thong_tin.id_danh_muc': cau } });
  }
  return danhMuc.id;
}
