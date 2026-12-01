// Kết nối cổng thanh toán VNPay, phiên bản 2.1.0 (Phần 13 mục 13.5): kiểm cấu hình, ký tham số, dựng đường dẫn
// thanh toán. Đối chiếu tài liệu chính thức trên sandbox.vnpayment.vn (kế hoạch Phần 13 mục 3).
// Không bao giờ in hay ghi nhật ký giá trị cấu hình VNPay (khóa bí mật, mã website).
import crypto from 'node:crypto';
import config from '../config.js';
import logger from './logger.js';
import { HttpError } from './httpError.js';
import { CHO_VNPAY_GIAY } from '../constants/nghiepVu.js';

// ==========================================
// DÙNG CHUNG: KIỂM CẤU HÌNH
// Thiếu dòng nào trong backend/.env thì báo rõ dòng đó (Phần 13 mục 13.5), cách báo giống lib/email.js.
// Gọi trước khi ghi gì vào database để không có đơn dở.
// ==========================================
export function kiemCauHinh() {
  const thieu = [
    ['VNP_TMN_CODE', config.vnpay.tmnCode],
    ['VNP_HASH_SECRET', config.vnpay.hashSecret],
    ['VNP_URL', config.vnpay.url],
    ['VNP_API_URL', config.vnpay.apiUrl],
  ]
    .filter(([, giaTri]) => !giaTri)
    .map(([ten]) => ten);
  if (thieu.length > 0) {
    const cau = `Máy chủ chưa cấu hình VNPay: thiếu dòng ${thieu.join(', ')} trong file backend/.env.`;
    logger.error(cau);
    throw new HttpError(500, cau);
  }
}

// ==========================================
// DÙNG CHUNG: MÃ HÓA VÀ KÝ THAM SỐ
// Giống hàm urlencode trong mẫu PHP của VNPay: dấu cách thành "+", mã hóa cả ! ' ( ) * ~.
// Chuỗi ký: xếp tên tham số tăng dần, nối tên=giá_trị bằng "&", ký HMAC SHA512 bằng VNP_HASH_SECRET, viết hex.
// ==========================================
export function maHoa(giaTri) {
  return encodeURIComponent(String(giaTri))
    .replace(/[!'()*~]/g, (kyTu) => `%${kyTu.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, '+');
}

export function chuoiThamSo(thamSo) {
  return Object.keys(thamSo)
    .sort()
    .map((ten) => `${maHoa(ten)}=${maHoa(thamSo[ten])}`)
    .join('&');
}

export function kyHmac(chuoi) {
  return crypto.createHmac('sha512', config.vnpay.hashSecret).update(chuoi, 'utf8').digest('hex');
}

// ==========================================
// CHỨC NĂNG: DỰNG ĐƯỜNG DẪN THANH TOÁN (Phần 13 mục 13.5)
// don: { ma_gui (mã đơn bỏ gạch nối), tong_tien, ngay_gui (yyyyMMddHHmmss), het_han (yyyyMMddHHmmss) };
// ip: IP học viên đã chuẩn hóa. vnp_TxnRef và vnp_OrderInfo đều dùng mã bỏ gạch nối (chỉ chữ và số).
// Không gửi họ tên, Gmail, số điện thoại, ghi chú (mục 13.4).
// ==========================================
export function dungDuongDanThanhToan(don, ip) {
  const thamSo = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: config.vnpay.tmnCode,
    vnp_Amount: String(don.tong_tien * 100),
    vnp_CurrCode: 'VND',
    vnp_TxnRef: don.ma_gui,
    vnp_OrderInfo: `Thanh toan don hang ${don.ma_gui}`,
    vnp_OrderType: 'other',
    vnp_Locale: 'vn',
    vnp_ReturnUrl: `${config.clientOrigin}/thanh-toan/ket-qua`,
    vnp_IpAddr: ip,
    vnp_CreateDate: don.ngay_gui,
    vnp_ExpireDate: don.het_han,
  };
  const chuoi = chuoiThamSo(thamSo);
  return `${config.vnpay.url}?${chuoi}&vnp_SecureHash=${kyHmac(chuoi)}`;
}

// ==========================================
// CHỨC NĂNG: KIỂM CHỮ KÝ KẾT QUẢ (trình duyệt quay về, IPN; Phần 13 mục 13.5)
// thamSo: mọi tham số vnp_ nhận được. Bỏ vnp_SecureHash, vnp_SecureHashType, ký lại theo cùng cách rồi so.
// Tham số bị lặp lại (giá trị là mảng) thì coi như chữ ký sai.
// ==========================================
export function kiemChuKyKetQua(thamSo) {
  const { vnp_SecureHash: chuKy, vnp_SecureHashType: _loai, ...conLai } = thamSo;
  if (typeof chuKy !== 'string' || Object.values(conLai).some((g) => typeof g !== 'string')) return false;
  return kyHmac(chuoiThamSo(conLai)) === chuKy.toLowerCase();
}

// ==========================================
// CHỨC NĂNG: TRA CỨU GIAO DỊCH querydr (Phần 13 mục 13.8)
// Gửi POST JSON tới VNP_API_URL, chờ tối đa 10 giây; quá giờ hoặc lỗi kết nối thì ném LoiKetNoiVnpay.
// Chữ ký nối các trường bằng "|" theo đúng thứ tự trong tài liệu querydr của VNPay.
// Khi kiểm thử không gọi mạng mà gọi vnpayGia.traLoi do file kiểm thử đặt (VNPay giả, kế hoạch câu K3).
// ==========================================
export class LoiKetNoiVnpay extends Error {}

// Chỉ dùng khi NODE_ENV=test: yeuCauCuoi là yêu cầu vừa gửi, traLoi(yeuCau) trả câu trả lời giả hoặc ném lỗi
export const vnpayGia = { traLoi: null, yeuCauCuoi: null };

const TRUONG_KY_YEU_CAU = [
  'vnp_RequestId',
  'vnp_Version',
  'vnp_Command',
  'vnp_TmnCode',
  'vnp_TxnRef',
  'vnp_TransactionDate',
  'vnp_CreateDate',
  'vnp_IpAddr',
  'vnp_OrderInfo',
];
const TRUONG_KY_TRA_LOI = [
  'vnp_ResponseId',
  'vnp_Command',
  'vnp_ResponseCode',
  'vnp_Message',
  'vnp_TmnCode',
  'vnp_TxnRef',
  'vnp_Amount',
  'vnp_BankCode',
  'vnp_PayDate',
  'vnp_TransactionNo',
  'vnp_TransactionType',
  'vnp_TransactionStatus',
  'vnp_OrderInfo',
  'vnp_PromotionCode',
  'vnp_PromotionAmount',
];

// Trường vắng trong câu trả lời tính là chuỗi rỗng (tài liệu VNPay không ghi rõ, kế hoạch mục 3)
const noiTruong = (duLieu, cacTruong) => cacTruong.map((ten) => duLieu[ten] ?? '').join('|');

// maGui: mã đơn bỏ gạch nối; ngayGui: ngay_gui_cong_thanh_toan, bayGio: giờ MySQL hiện tại, cùng dạng yyyyMMddHHmmss
export async function traCuuGiaoDich({ maGui, ngayGui, bayGio, ip }) {
  const yeuCau = {
    vnp_RequestId: crypto.randomUUID().replaceAll('-', ''),
    vnp_Version: '2.1.0',
    vnp_Command: 'querydr',
    vnp_TmnCode: config.vnpay.tmnCode,
    vnp_TxnRef: maGui,
    vnp_OrderInfo: `Kiem tra don hang ${maGui}`,
    vnp_TransactionDate: ngayGui,
    vnp_CreateDate: bayGio,
    vnp_IpAddr: ip,
  };
  yeuCau.vnp_SecureHash = kyHmac(noiTruong(yeuCau, TRUONG_KY_YEU_CAU));

  try {
    if (config.laKiemThu) {
      vnpayGia.yeuCauCuoi = yeuCau;
      return await vnpayGia.traLoi(yeuCau);
    }
    const phanHoi = await fetch(config.vnpay.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(yeuCau),
      signal: AbortSignal.timeout(CHO_VNPAY_GIAY * 1000),
    });
    const traLoi = await phanHoi.json();
    if (!traLoi || typeof traLoi !== 'object' || Array.isArray(traLoi)) throw new Error('Câu trả lời không phải JSON');
    return traLoi;
  } catch (loi) {
    logger.warn('Không tra cứu được giao dịch với VNPay', loi.message);
    throw new LoiKetNoiVnpay();
  }
}

export function kiemChuKyTraCuu(traLoi) {
  return (
    typeof traLoi.vnp_SecureHash === 'string' &&
    kyHmac(noiTruong(traLoi, TRUONG_KY_TRA_LOI)) === traLoi.vnp_SecureHash.toLowerCase()
  );
}
