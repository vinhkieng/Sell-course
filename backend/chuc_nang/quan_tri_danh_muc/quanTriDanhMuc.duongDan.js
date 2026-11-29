// Địa chỉ API của trang Danh mục ở khu quản trị (Phần 6 mục 6.6): xem bảng, thêm, gộp, sửa tên, xóa.
// Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import {
  schemaTenDanhMuc,
  schemaGopDanhMuc,
  schemaIdDanhMuc,
  schemaTrang,
} from './quanTriDanhMuc.kiemTra.js';
import * as nhanYeuCau from './quanTriDanhMuc.nhanYeuCau.js';

const router = Router();

// Chỉ admin (chặn ở tatCaDuongDan.js)
router.get('/quan-tri/danh-muc', validate({ query: schemaTrang }), nhanYeuCau.danhSach);
// Chỉ admin (chặn ở tatCaDuongDan.js)
router.post('/quan-tri/danh-muc', validate({ body: schemaTenDanhMuc }), nhanYeuCau.them);
// Chỉ admin (chặn ở tatCaDuongDan.js)
router.post('/quan-tri/danh-muc/gop', validate({ body: schemaGopDanhMuc }), nhanYeuCau.gop);
// Chỉ admin (chặn ở tatCaDuongDan.js)
router.put(
  '/quan-tri/danh-muc/:id',
  validate({ params: schemaIdDanhMuc, body: schemaTenDanhMuc }),
  nhanYeuCau.doiTen,
);
// Chỉ admin (chặn ở tatCaDuongDan.js)
router.delete('/quan-tri/danh-muc/:id', validate({ params: schemaIdDanhMuc }), nhanYeuCau.xoa);

export default router;
