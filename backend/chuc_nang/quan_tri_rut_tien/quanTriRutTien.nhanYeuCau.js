// Nhận yêu cầu của khu quản trị yêu cầu rút tiền (Phần 23 mục 23.5), gọi xử lý và trả kết quả.
import * as xuLy from './quanTriRutTien.xuLy.js';

// ==========================================
// CHỨC NĂNG: DANH SÁCH YÊU CẦU RÚT TIỀN (mục 23.3)
// Trả { so_dem, tong, trang, yeu_cau }.
// ==========================================
export async function danhSach(req, res) {
  res.json(await xuLy.danhSach(req.validated.query));
}

// ==========================================
// CHỨC NĂNG: ĐÃ CHUYỂN (mục 23.4)
// Trả { id, trang_thai }; trang tự tải lại danh sách và số tròn (kế hoạch câu K4).
// ==========================================
export async function daChuyen(req, res) {
  res.json(await xuLy.daChuyen(req.nguoiDung, req.validated.params.id, req.validated.body.ma_giao_dich));
}

// ==========================================
// CHỨC NĂNG: TỪ CHỐI (mục 23.4)
// Trả { id, trang_thai }.
// ==========================================
export async function tuChoi(req, res) {
  res.json(await xuLy.tuChoi(req.nguoiDung, req.validated.params.id, req.validated.body.ly_do));
}
