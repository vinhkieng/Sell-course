// Nhận kết quả thanh toán VNPay gửi về (Phần 13 mục 13.7), gọi phần luật, trả kết quả.
import logger from '../../lib/logger.js';
import { NGUON_DEN } from '../../constants/trangThai.js';
import * as xuLy from './thanhToan.xuLy.js';

// ==========================================
// CHỨC NĂNG: TRÌNH DUYỆT QUAY VỀ (Phần 13)
// Xử lý đơn trước, rồi mới xét người xem: khách 401, người cung cấp và admin 403, học viên không phải chủ đơn 404.
// ==========================================
export async function traVe(req, res) {
  const ketQua = await xuLy.nhanKetQua(req.validated.query, NGUON_DEN.TRINH_DUYET);
  res.json(await xuLy.ketQuaChoNguoiXem(ketQua, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: IPN, MÁY CHỦ VNPAY GỌI (Phần 13)
// Luôn trả đúng { RspCode, Message } như VNPay yêu cầu; lỗi máy chủ thì 99 "Unknown error".
// ==========================================
export async function ipn(req, res) {
  try {
    res.json(xuLy.traLoiIpn(await xuLy.nhanKetQua(req.validated.query, NGUON_DEN.MAY_CHU_CONG_THANH_TOAN)));
  } catch (loi) {
    logger.error('IPN của VNPay gặp lỗi', loi.message);
    res.json({ RspCode: '99', Message: 'Unknown error' });
  }
}
