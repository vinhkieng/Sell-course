// Địa chỉ API của khu quản trị Chính sách (Phần 24 mục 24.5). Mọi địa chỉ nằm sau /api.
// Nhóm /quan-tri chỉ cho admin, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaSo, schemaDieu, schemaPhienBan, schemaDoiThuTu, schemaTrang } from './quanTriChinhSach.kiemTra.js';
import * as nhanYeuCau from './quanTriChinhSach.nhanYeuCau.js';

const router = Router();

// Chỉ admin
router.get('/quan-tri/chinh-sach', nhanYeuCau.doc);
// Chỉ admin
router.get('/quan-tri/chinh-sach/lich-su', validate({ query: schemaTrang }), nhanYeuCau.lichSu);
// Chỉ admin; phien_ban cũ thì 409, đủ 50 điều thì 400
router.post('/quan-tri/chinh-sach/dieu', validate({ body: schemaDieu }), nhanYeuCau.them);
// Chỉ admin; không có điều 404, phien_ban cũ 409
router.put('/quan-tri/chinh-sach/dieu/:so', validate({ params: schemaSo, body: schemaDieu }), nhanYeuCau.sua);
// Chỉ admin; không có điều 404, còn 1 điều 400, phien_ban cũ 409
router.delete('/quan-tri/chinh-sach/dieu/:so', validate({ params: schemaSo, body: schemaPhienBan }), nhanYeuCau.xoa);
// Chỉ admin; điều đầu không lên, điều cuối không xuống (400), phien_ban cũ 409
router.post(
  '/quan-tri/chinh-sach/dieu/:so/doi-thu-tu',
  validate({ params: schemaSo, body: schemaDoiThuTu }),
  nhanYeuCau.doiThuTu,
);

export default router;
