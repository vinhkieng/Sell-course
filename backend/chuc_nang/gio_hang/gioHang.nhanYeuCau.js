// Nhận yêu cầu của giỏ hàng (Phần 12 mục 12.5) và trả kết quả.
import * as xuLy from './gioHang.xuLy.js';

// ==========================================
// CHỨC NĂNG: GIỎ HÀNG CỦA HỌC VIÊN (Phần 12)
// Xem, thêm, xóa một khóa, xóa tất cả, gộp giỏ tạm. Các đường ghi trả { so_khoa_trong_gio }.
// ==========================================
export async function xemGio(req, res) {
  res.json(await xuLy.xemGio(req.nguoiDung.id_hoc_vien));
}

export async function them(req, res) {
  res.status(201).json(await xuLy.them(req.nguoiDung.id_hoc_vien, req.validated.body.id_khoa_hoc));
}

export async function xoaMot(req, res) {
  res.json(await xuLy.xoaMot(req.nguoiDung.id_hoc_vien, req.validated.params.id_khoa_hoc));
}

export async function xoaHet(req, res) {
  res.json(await xuLy.xoaHet(req.nguoiDung.id_hoc_vien));
}

export async function gop(req, res) {
  res.json(await xuLy.gop(req.nguoiDung.id_hoc_vien, req.validated.body.ids_khoa_hoc));
}

// ==========================================
// CHỨC NĂNG: XEM GIỎ TẠM CỦA KHÁCH (Phần 12)
// Không cần đăng nhập.
// ==========================================
export async function xemGioTam(req, res) {
  res.json(await xuLy.xemGioTam(req.validated.body.ids_khoa_hoc));
}
