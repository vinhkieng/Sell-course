// Địa chỉ API của đặt hàng (Phần 13 mục 13.11). Mọi địa chỉ dưới đây nằm sau /api.
// Nhóm /dat-hang và /don-hang chỉ cho học viên, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaXemTruoc, schemaTaoDon } from './datHang.kiemTra.js';
import * as nhanYeuCau from './datHang.nhanYeuCau.js';

const router = Router();

// Chỉ học viên
router.get('/dat-hang/xem-truoc', validate({ query: schemaXemTruoc }), nhanYeuCau.xemTruoc);
// Chỉ học viên
router.post('/don-hang', validate({ body: schemaTaoDon }), nhanYeuCau.taoDon);

export default router;
