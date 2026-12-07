// Nhận yêu cầu của khu quản trị Chính sách (Phần 24 mục 24.5), gọi xử lý và trả kết quả.
import * as xuLy from './quanTriChinhSach.xuLy.js';

// ==========================================
// CHỨC NĂNG: ĐỌC CHÍNH SÁCH
// Trả { cac_dieu, phien_ban, cap_nhat_luc }.
// ==========================================
export async function doc(req, res) {
  res.json(await xuLy.doc());
}

// ==========================================
// CHỨC NĂNG: THÊM, SỬA, XÓA, ĐỔI THỨ TỰ ĐIỀU
// Mỗi đường trả toàn bộ chính sách mới { cac_dieu, phien_ban, cap_nhat_luc }.
// ==========================================
export async function them(req, res) {
  res.json(await xuLy.them(req.nguoiDung, req.validated.body));
}

export async function sua(req, res) {
  res.json(await xuLy.sua(req.nguoiDung, req.validated.params.so, req.validated.body));
}

export async function xoa(req, res) {
  res.json(await xuLy.xoa(req.nguoiDung, req.validated.params.so, req.validated.body.phien_ban));
}

export async function doiThuTu(req, res) {
  res.json(await xuLy.doiThuTu(req.nguoiDung, req.validated.params.so, req.validated.body));
}

// ==========================================
// CHỨC NĂNG: LỊCH SỬ THAY ĐỔI
// Trả { tong, trang, lich_su }.
// ==========================================
export async function lichSu(req, res) {
  res.json(await xuLy.lichSu(req.validated.query.trang));
}
