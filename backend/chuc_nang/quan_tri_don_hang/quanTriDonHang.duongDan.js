// Địa chỉ API của khu quản trị đơn hàng (Phần 22 mục 22.6). Mọi địa chỉ nằm sau /api.
// Nhóm /quan-tri chỉ cho admin, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaId, schemaDanhSach } from './quanTriDonHang.kiemTra.js';
import * as nhanYeuCau from './quanTriDonHang.nhanYeuCau.js';

const router = Router();

// Chỉ admin
router.get('/quan-tri/don-hang', validate({ query: schemaDanhSach }), nhanYeuCau.danhSach);
// Chỉ admin; đơn không có 404
router.get('/quan-tri/don-hang/:id', validate({ params: schemaId }), nhanYeuCau.chiTiet);
// Chỉ admin; dòng không có 404, đơn chưa thanh toán, đã hoàn tiền, quá 7 ngày 409
router.post('/quan-tri/chi-tiet-don-hang/:id/hoan-tien', validate({ params: schemaId }), nhanYeuCau.hoanTien);

export default router;
