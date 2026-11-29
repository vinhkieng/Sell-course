// Nhận yêu cầu của trang tạo khóa học (Phần 7 mục 7.5) và trả kết quả, kể cả nhận file video, tài liệu, ảnh bìa gửi lên.
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import multer from 'multer';
import { VIDEO_TOI_DA_BYTE } from '../../constants/nghiepVu.js';
import { loi400, loi413 } from '../../lib/httpError.js';
import { LOAI_FILE_TAM } from './taoKhoaHoc.kiemTra.js';
import * as xuLy from './taoKhoaHoc.xuLy.js';
import * as danhMucRepo from '../../repositories/danhMucRepository.js';

// ==========================================
// CHỨC NĂNG: DANH MỤC CHO Ô CHỌN Ở BƯỚC 1 (Phần 6 mục 6.6, Phần 7)
// Trả mọi danh mục (id, tên) sắp theo tên. Chỉ đọc database, không có luật nên đọc thẳng repositories.
// ==========================================
export async function tatCaDanhMuc(req, res) {
  res.json(await danhMucRepo.layTatCa());
}

// ==========================================
// CHỨC NĂNG: NHẬN FILE GỬI LÊN (Phần 7)
// File ghi thẳng xuống luu_tru/tam/<id người cung cấp>/ (không giữ cả file trong bộ nhớ, video tới 300MB).
// Tên tạm "tai-<uuid>" chưa có đuôi; kiểm xong mới đổi thành <uuid>.<đuôi> (taoKhoaHoc.xuLy.js).
// Lỗi của multer đổi sang câu của đúng loại file (trang gửi ô "loai" trước ô "file"), ví dụ
// "File phải là video .mp4 và không quá 300MB"; quá cỡ trả 413.
// ==========================================
const nhanMotFile = multer({
  storage: multer.diskStorage({
    destination: (req, file, xong) => {
      const thuMuc = xuLy.thuMucTam(req.nguoiDung.id_nguoi_cung_cap);
      fs.mkdir(thuMuc, { recursive: true }).then(() => xong(null, thuMuc), xong);
    },
    filename: (req, file, xong) => xong(null, `tai-${randomUUID()}`),
  }),
  limits: { fileSize: VIDEO_TOI_DA_BYTE, files: 1 },
  defParamCharset: 'utf8', // tên file gốc có dấu tiếng Việt
}).single('file');

export function nhanFileGuiLen(req, res, next) {
  nhanMotFile(req, res, (loi) => {
    if (!loi) return next();
    const luat = xuLy.LUAT_LOAI_FILE[req.body?.loai] ?? xuLy.LUAT_LOAI_FILE[LOAI_FILE_TAM.VIDEO];
    const taoLoi = loi.code === 'LIMIT_FILE_SIZE' ? loi413 : loi400;
    next(taoLoi(luat.cauSai, { cacO: { file: luat.cauSai } }));
  });
}

// Dữ liệu kèm file sai thì xóa file vừa nhận rồi mới báo lỗi
export async function xoaFileKhiLoi(loi, req, res, next) {
  if (req.file) await fs.rm(req.file.path, { force: true });
  next(loi);
}

// ==========================================
// CHỨC NĂNG: LƯU FILE TẠM (Phần 7)
// Giao file đã nhận cho phần luật kiểm; đúng thì trả 201 kèm { ma_file_tam, ten_file, dung_luong, thoi_luong }.
// ==========================================
export async function luuFileTam(req, res) {
  const idNguoiCungCap = req.nguoiDung.id_nguoi_cung_cap;
  res.status(201).json(await xuLy.nhanFileTam(idNguoiCungCap, req.file, req.validated.body));
}

// ==========================================
// CHỨC NĂNG: XÓA MỘT FILE TẠM (Phần 7)
// Bấm "Hủy tải lên" hoặc xóa bài thì xóa file tạm đó; trả 200.
// ==========================================
export async function xoaMotFileTam(req, res) {
  await xuLy.xoaFileTam(req.nguoiDung.id_nguoi_cung_cap, req.validated.params.ma_file_tam);
  res.status(200).end();
}

// ==========================================
// CHỨC NĂNG: XÓA MỌI FILE TẠM (Phần 7)
// Mở trang tạo khóa thì xóa hết file tạm cũ của chính người này; trả 200.
// ==========================================
export async function xoaTatCaFileTam(req, res) {
  await xuLy.xoaTatCaFileTam(req.nguoiDung.id_nguoi_cung_cap);
  res.status(200).end();
}

// ==========================================
// CHỨC NĂNG: ĐĂNG KHÓA HỌC (Phần 7)
// Giao cả khóa (thông tin và các bài) cho phần luật; đăng xong trả 201 kèm { id } của khóa mới.
// ==========================================
export async function dangKhoaHoc(req, res) {
  res.status(201).json(await xuLy.dangKhoaHoc(req.nguoiDung, req.validated.body));
}
