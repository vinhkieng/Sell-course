// Nhận yêu cầu của khu quản trị Banner (Phần 25 mục 25.5), kể cả nhận file ảnh gửi lên, gọi xử lý và trả kết quả.
import multer from 'multer';
import { loi400, loi413 } from '../../lib/httpError.js';
import { ANH_BANNER_TOI_DA_MB } from '../../constants/nghiepVu.js';
import { ANH_SAI } from '../ho_so/hoSo.xuLy.js';
import * as xuLy from './quanTriBanner.xuLy.js';

// ==========================================
// CHỨC NĂNG: NHẬN FILE ẢNH BANNER GỬI LÊN (Phần 25)
// Ảnh nhỏ nên giữ trong bộ nhớ, chưa ghi ra đĩa; ô gửi file tên "anh", tối đa 2MB. Quá cỡ trả 413, lỗi khác trả 400,
// cả hai đều báo "Ảnh phải là jpg hoặc png, tối đa 2MB" dưới ô anh (cùng cách ảnh đại diện Phần 5).
// ==========================================
const nhanMotAnh = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: ANH_BANNER_TOI_DA_MB * 1024 * 1024, files: 1 },
}).single('anh');

export function nhanFileAnhBanner(req, res, next) {
  nhanMotAnh(req, res, (loi) => {
    if (!loi) return next();
    const taoLoi = loi.code === 'LIMIT_FILE_SIZE' ? loi413 : loi400;
    next(taoLoi(ANH_SAI, { cacO: { anh: ANH_SAI } }));
  });
}

// ==========================================
// CHỨC NĂNG: ĐỌC DANH SÁCH BANNER
// Trả { cac_banner: [{ ten_anh, anh, chu_thay_the }], so_toi_thieu, so_toi_da }.
// ==========================================
export async function doc(req, res) {
  res.json(await xuLy.doc());
}

// ==========================================
// CHỨC NĂNG: THÊM, XÓA BANNER
// Mỗi đường trả danh sách mới cùng dạng với đường đọc.
// ==========================================
export async function them(req, res) {
  res.json(await xuLy.them(req.nguoiDung, req.file, req.body?.chu_thay_the));
}

export async function xoa(req, res) {
  res.json(await xuLy.xoa(req.nguoiDung, req.params.tenAnh));
}

// ==========================================
// CHỨC NĂNG: LỊCH SỬ THAY ĐỔI
// Trả { tong, trang, lich_su }.
// ==========================================
export async function lichSu(req, res) {
  res.json(await xuLy.lichSu(req.validated.query.trang));
}
