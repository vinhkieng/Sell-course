// Địa chỉ API ví và rút tiền của người cung cấp (Phần 17 mục 17.7). Mọi địa chỉ dưới đây nằm sau /api.
// Nhóm /nguoi-cung-cap chỉ cho người cung cấp, chặn một lần ở tatCaDuongDan.js.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaTrang, schemaThongTinNhanTien, schemaRutTien } from './viRutTien.kiemTra.js';
import * as nhanYeuCau from './viRutTien.nhanYeuCau.js';

const router = Router();

// Chỉ người cung cấp, ví của chính mình
router.get('/nguoi-cung-cap/vi', validate({ query: schemaTrang }), nhanYeuCau.xemVi);
// Chỉ người cung cấp, thông tin của chính mình
router.put(
  '/nguoi-cung-cap/thong-tin-nhan-tien',
  validate({ body: schemaThongTinNhanTien }),
  nhanYeuCau.luuThongTinNhanTien,
);
// Chỉ người cung cấp, rút từ ví của chính mình
router.post('/nguoi-cung-cap/rut-tien', validate({ body: schemaRutTien }), nhanYeuCau.guiYeuCauRut);
// Chỉ người cung cấp, yêu cầu của chính mình
router.get('/nguoi-cung-cap/rut-tien', validate({ query: schemaTrang }), nhanYeuCau.xemRutTien);

export default router;
