// Nhận yêu cầu thông báo của người cung cấp (Phần 18 mục 18.5), gọi phần luật, trả kết quả.
// id người cung cấp luôn lấy từ phiên đăng nhập, không lấy từ dữ liệu trang gửi lên.
import * as xuLy from './thongBao.xuLy.js';

// ==========================================
// CHỨC NĂNG: XEM CHUÔNG VÀ XEM TẤT CẢ (Phần 18 mục 18.3)
// ==========================================
export async function xemChuong(req, res) {
  res.json(await xuLy.xemChuong(req.nguoiDung.id_nguoi_cung_cap));
}

export async function xemTatCa(req, res) {
  res.json(await xuLy.xemTatCa(req.nguoiDung.id_nguoi_cung_cap, req.validated.query.trang));
}

// ==========================================
// CHỨC NĂNG: ĐÁNH DẤU ĐÃ ĐỌC (Phần 18 mục 18.3)
// ==========================================
export async function danhDauDaDoc(req, res) {
  res.json(await xuLy.danhDauDaDoc(req.nguoiDung.id_nguoi_cung_cap, req.validated.params.id));
}

export async function danhDauTatCa(req, res) {
  res.json(await xuLy.danhDauTatCa(req.nguoiDung.id_nguoi_cung_cap));
}
