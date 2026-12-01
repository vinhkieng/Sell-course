// Địa chỉ API của trang chi tiết khóa học (Phần 11 mục 11.6). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { canVaiTro } from '../../middleware/auth.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { schemaIdKhoaHoc, schemaIdBai } from './chiTietKhoaHoc.kiemTra.js';
import * as nhanYeuCau from './chiTietKhoaHoc.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được; máy chủ tự xét ai xem được khóa nào (mục 11.4)
router.get('/khoa-hoc/:id', validate({ params: schemaIdKhoaHoc }), nhanYeuCau.chiTiet);

// Chủ khóa và admin (học viên 403, khách 401, người cung cấp khác 404)
router.get(
  '/khoa-hoc/:id/bai/:idBai/trac-nghiem-xem',
  canVaiTro(VAI_TRO.NGUOI_CUNG_CAP, VAI_TRO.ADMIN),
  validate({ params: schemaIdBai }),
  nhanYeuCau.xemTracNghiem,
);

export default router;
