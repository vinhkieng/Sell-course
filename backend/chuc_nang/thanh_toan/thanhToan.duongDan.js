// Địa chỉ API nhận kết quả từ cổng thanh toán (Phần 13 mục 13.7). Mọi địa chỉ dưới đây nằm sau /api.
// Hai đường là GET, được bảo vệ bằng chữ ký VNPay nên không qua kiểm tiêu đề Origin (Phần chung C6).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaKetQuaVnpay } from './thanhToan.kiemTra.js';
import * as nhanYeuCau from './thanhToan.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được (trang /thanh-toan/ket-qua gửi tới), đơn luôn được xử lý trước; sau đó khách 401, người cung cấp
// và admin 403, học viên không phải chủ đơn 404. Phiên hỏng ở đường này bị coi là khách (middleware/auth.js).
router.get('/thanh-toan/vnpay-tra-ve', validate({ query: schemaKetQuaVnpay }), nhanYeuCau.traVe);
// Máy chủ VNPay gọi (IPN), không có cookie
router.get('/thanh-toan/vnpay-ipn', validate({ query: schemaKetQuaVnpay }), nhanYeuCau.ipn);

export default router;
