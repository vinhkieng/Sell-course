// Nhận yêu cầu ví và rút tiền của người cung cấp (Phần 17 mục 17.7), gọi phần luật, trả kết quả.
import * as xuLy from './viRutTien.xuLy.js';

// ==========================================
// CHỨC NĂNG: VÍ VÀ MỤC RÚT TIỀN (Phần 17 mục 17.3, 17.4 đến 17.6)
// ==========================================
export async function xemVi(req, res) {
  res.json(await xuLy.xemVi(req.nguoiDung.id_nguoi_cung_cap, req.validated.query.trang));
}

export async function xemRutTien(req, res) {
  res.json(await xuLy.xemRutTien(req.nguoiDung.id_nguoi_cung_cap, req.validated.query.trang));
}

// ==========================================
// CHỨC NĂNG: LƯU THÔNG TIN NHẬN TIỀN (Phần 17 mục 17.4)
// ==========================================
export async function luuThongTinNhanTien(req, res) {
  res.json(await xuLy.luuThongTinNhanTien(req.nguoiDung.id_nguoi_cung_cap, req.validated.body));
}

// ==========================================
// CHỨC NĂNG: GỬI YÊU CẦU RÚT TIỀN (Phần 17 mục 17.5)
// Thành công trả 201 như các đường tạo mới khác; trang tự tải lại ví và mục rút tiền (kế hoạch câu K4).
// ==========================================
export async function guiYeuCauRut(req, res) {
  res.status(201).json(await xuLy.guiYeuCauRut(req.nguoiDung.id_nguoi_cung_cap, req.validated.body.so_tien));
}
