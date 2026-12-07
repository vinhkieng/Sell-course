// Địa chỉ API của khu quản trị yêu cầu rút tiền (Phần 23 mục 23.5). Mọi địa chỉ nằm sau /api.
// Nhóm /quan-tri chỉ cho admin, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaId, schemaDanhSach, schemaDaChuyen, schemaTuChoi } from './quanTriRutTien.kiemTra.js';
import * as nhanYeuCau from './quanTriRutTien.nhanYeuCau.js';

const router = Router();

// Chỉ admin
router.get('/quan-tri/rut-tien', validate({ query: schemaDanhSach }), nhanYeuCau.danhSach);
// Chỉ admin; yêu cầu không có 404, đã xử lý 409
router.post(
  '/quan-tri/rut-tien/:id/da-chuyen',
  validate({ params: schemaId, body: schemaDaChuyen }),
  nhanYeuCau.daChuyen,
);
// Chỉ admin; yêu cầu không có 404, đã xử lý 409
router.post('/quan-tri/rut-tien/:id/tu-choi', validate({ params: schemaId, body: schemaTuChoi }), nhanYeuCau.tuChoi);

export default router;
