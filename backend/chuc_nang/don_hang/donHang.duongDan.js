// Địa chỉ API đơn hàng của học viên (Phần 13 mục 13.11). Mọi địa chỉ dưới đây nằm sau /api.
// Nhóm /don-hang chỉ cho học viên, chặn một lần ở tatCaDuongDan.js. POST /don-hang (tạo đơn) nằm ở chức năng dat_hang.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaLichSu, schemaIdDon } from './donHang.kiemTra.js';
import * as nhanYeuCau from './donHang.nhanYeuCau.js';

const router = Router();

// Chỉ học viên
router.get('/don-hang', validate({ query: schemaLichSu }), nhanYeuCau.lichSu);
// Chỉ học viên, đơn của chính mình (đơn người khác 404)
router.get('/don-hang/:id', validate({ params: schemaIdDon }), nhanYeuCau.chiTiet);
// Chỉ học viên, đơn của chính mình
router.post('/don-hang/:id/kiem-tra-lai', validate({ params: schemaIdDon }), nhanYeuCau.kiemTraLai);

export default router;
