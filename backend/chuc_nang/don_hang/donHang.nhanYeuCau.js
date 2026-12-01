// Nhận yêu cầu về đơn hàng của học viên (Phần 13 mục 13.11), gọi phần luật, trả kết quả.
import { layIp } from '../../lib/diaChiIp.js';
import * as xuLy from './donHang.xuLy.js';

// ==========================================
// CHỨC NĂNG: LỊCH SỬ VÀ CHI TIẾT ĐƠN HÀNG (Phần 13)
// ==========================================
export async function lichSu(req, res) {
  res.json(await xuLy.lichSu(req.nguoiDung.id_hoc_vien, req.validated.query.trang));
}

export async function chiTiet(req, res) {
  res.json(await xuLy.chiTiet(req.validated.params.id, req.nguoiDung.id_hoc_vien));
}

// ==========================================
// CHỨC NĂNG: KIỂM TRA LẠI THANH TOÁN (Phần 13)
// IP học viên đã chuẩn hóa dùng làm vnp_IpAddr của yêu cầu tra cứu (kế hoạch câu K8).
// ==========================================
export async function kiemTraLai(req, res) {
  res.json(await xuLy.kiemTraLai(req.nguoiDung.id_hoc_vien, req.validated.params.id, layIp(req)));
}
