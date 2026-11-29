// Nhận yêu cầu của trang hồ sơ (Phần 5 mục 5.5) và trả kết quả, kể cả nhận file ảnh đại diện gửi lên.
import multer from 'multer';
import { loi400, loi413 } from '../../lib/httpError.js';
import { ANH_DAI_DIEN_TOI_DA_MB } from '../../constants/nghiepVu.js';
import * as xuLy from './hoSo.xuLy.js';

// ==========================================
// CHỨC NĂNG: NHẬN FILE ẢNH ĐẠI DIỆN GỬI LÊN (Phần 5)
// Ảnh nhỏ nên giữ trong bộ nhớ, ô gửi file tên "anh", tối đa 2MB. Quá cỡ trả 413, lỗi khác trả 400,
// cả hai đều báo "Ảnh phải là jpg hoặc png, tối đa 2MB" (bộ xử lý lỗi chung chỉ có câu "File tải lên quá lớn.").
// ==========================================
const nhanMotAnh = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: ANH_DAI_DIEN_TOI_DA_MB * 1024 * 1024, files: 1 },
}).single('anh');

export function nhanFileAnhDaiDien(req, res, next) {
  nhanMotAnh(req, res, (loi) => {
    if (!loi) return next();
    const taoLoi = loi.code === 'LIMIT_FILE_SIZE' ? loi413 : loi400;
    next(taoLoi(xuLy.ANH_SAI, { cacO: { anh_dai_dien: xuLy.ANH_SAI } }));
  });
}

// ==========================================
// CHỨC NĂNG: XEM HỒ SƠ (Phần 5)
// Trả thông tin cá nhân theo vai trò; admin có thêm thông tin hợp đồng.
// ==========================================
export async function xem(req, res) {
  res.json(await xuLy.xemHoSo(req.nguoiDung.id));
}

// ==========================================
// CHỨC NĂNG: SỬA THÔNG TIN CÁ NHÂN (Phần 5)
// Giao các ô đã kiểm cho phần luật, trả lại hồ sơ mới.
// ==========================================
export async function capNhat(req, res) {
  res.json(await xuLy.capNhatHoSo(req.nguoiDung, req.validated.body));
}

// ==========================================
// CHỨC NĂNG: ĐỔI ẢNH ĐẠI DIỆN (Phần 5)
// Giao file ảnh đã nhận cho phần luật, trả { anh_dai_dien } là đường dẫn ảnh mới.
// ==========================================
export async function doiAnhDaiDien(req, res) {
  res.json(await xuLy.doiAnhDaiDien(req.nguoiDung, req.file));
}

// ==========================================
// CHỨC NĂNG: ĐỔI MẬT KHẨU (Phần 5)
// Giao ba ô mật khẩu cho phần luật; đổi xong trả 200.
// ==========================================
export async function doiMatKhau(req, res) {
  await xuLy.doiMatKhau(req.nguoiDung, req.validated.body);
  res.status(200).end();
}
