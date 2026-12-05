// Nhận yêu cầu của khu quản trị khóa học (Phần 19 mục 19.8), trả kết quả hoặc gửi file video, PDF, file cũ.
import { LOAI_BAI_HOC } from '../../constants/trangThai.js';
import { guiFile } from '../trang_hoc/trangHoc.nhanYeuCau.js';
import * as xuLy from './quanTriKhoaHoc.xuLy.js';

// ==========================================
// CHỨC NĂNG: DANH SÁCH KHÓA HỌC (mục 19.3)
// Trả { so_dem, tong, trang, khoa_hoc }.
// ==========================================
export async function danhSach(req, res) {
  const { trang_thai: trangThai, trang } = req.validated.query;
  res.json(await xuLy.danhSach(trangThai, trang));
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT KHÓA HỌC CHO ADMIN (mục 19.4)
// ==========================================
export async function chiTiet(req, res) {
  res.json(await xuLy.chiTiet(req.validated.params.id));
}

// ==========================================
// CHỨC NĂNG: ADMIN XEM BÀI (mục 19.4)
// Video và PDF gửi theo từng đoạn (Range) để tua được; trắc nghiệm trả câu hỏi kèm đáp án đúng.
// ==========================================
export async function phatVideo(req, res, next) {
  guiFile(res, next, await xuLy.layFileBai(req.validated.params.id, LOAI_BAI_HOC.VIDEO));
}

export async function phatTaiLieu(req, res, next) {
  guiFile(res, next, await xuLy.layFileBai(req.validated.params.id, LOAI_BAI_HOC.TAI_LIEU));
}

export async function tracNghiem(req, res) {
  res.json(await xuLy.layTracNghiem(req.validated.params.id));
}

// ==========================================
// CHỨC NĂNG: ẨN KHÓA HỌC VÀ GỠ VĨNH VIỄN (mục 19.5)
// Trả trạng thái mới { trang_thai, bi_an_boi } (ẩn lần thứ hai thì là 'Bị gỡ vĩnh viễn').
// ==========================================
export async function an(req, res) {
  res.json(await xuLy.anKhoa(req.nguoiDung, req.validated.params.id, req.validated.body));
}

export async function go(req, res) {
  res.json(await xuLy.goKhoa(req.nguoiDung, req.validated.params.id, req.validated.body));
}

// ==========================================
// CHỨC NĂNG: LỊCH SỬ THAY ĐỔI VÀ FILE CŨ (mục 19.7)
// ==========================================
export async function lichSu(req, res) {
  res.json(await xuLy.lichSu(req.validated.params.id, req.validated.query.trang));
}

export async function fileCu(req, res, next) {
  guiFile(res, next, await xuLy.layFileCu(req.validated.params.id));
}
