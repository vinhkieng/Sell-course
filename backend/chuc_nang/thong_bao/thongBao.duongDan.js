// Địa chỉ API thông báo của người cung cấp (Phần 18 mục 18.5). Mọi địa chỉ dưới đây nằm sau /api.
// Nhóm /thong-bao chỉ cho người cung cấp, chặn một lần ở tatCaDuongDan.js (khách 401, học viên và admin 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaTrang, schemaId } from './thongBao.kiemTra.js';
import * as nhanYeuCau from './thongBao.nhanYeuCau.js';

const router = Router();

// Chỉ người cung cấp, thông báo của chính mình
router.get('/thong-bao', nhanYeuCau.xemChuong);
// Chỉ người cung cấp, thông báo của chính mình
router.get('/thong-bao/tat-ca', validate({ query: schemaTrang }), nhanYeuCau.xemTatCa);
// Chỉ người cung cấp, thông báo của chính mình (của người khác thì 404)
router.post('/thong-bao/da-doc-tat-ca', nhanYeuCau.danhDauTatCa);
// Chỉ người cung cấp, thông báo của chính mình (của người khác thì 404)
router.post('/thong-bao/:id/da-doc', validate({ params: schemaId }), nhanYeuCau.danhDauDaDoc);

export default router;
