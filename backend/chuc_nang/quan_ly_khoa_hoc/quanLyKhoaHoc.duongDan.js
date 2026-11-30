// Địa chỉ API của quản lý khóa học (Phần 8 mục 8.5). Mọi địa chỉ dưới đây nằm sau /api.
// File tạm (thay file, bài mới) dùng lại POST và DELETE /api/nguoi-cung-cap/file-tam của Phần 7.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaIdKhoaHoc, schemaDangThayDoi, schemaDangLai } from './quanLyKhoaHoc.kiemTra.js';
import * as nhanYeuCau from './quanLyKhoaHoc.nhanYeuCau.js';

const router = Router();
const coId = validate({ params: schemaIdKhoaHoc });

// Chỉ người cung cấp (chặn ở tatCaDuongDan.js): khóa chưa xóa của chính mình
router.get('/nguoi-cung-cap/khoa-hoc', nhanYeuCau.danhSachKhoaCuaToi);
// Chỉ người cung cấp chủ khóa; khóa của người khác hoặc đã xóa trả 404
router.get('/nguoi-cung-cap/khoa-hoc/:id', coId, nhanYeuCau.chiTietKhoa);
// Chỉ người cung cấp chủ khóa. Nhận dữ liệu tới 20MB (đặt ở app.js).
router.put(
  '/nguoi-cung-cap/khoa-hoc/:id',
  validate({ params: schemaIdKhoaHoc, body: schemaDangThayDoi }),
  nhanYeuCau.dangThayDoi,
);
// Chỉ người cung cấp chủ khóa
router.post('/nguoi-cung-cap/khoa-hoc/:id/an', coId, nhanYeuCau.tuAnKhoa);
// Chỉ người cung cấp chủ khóa
router.post(
  '/nguoi-cung-cap/khoa-hoc/:id/dang-lai',
  validate({ params: schemaIdKhoaHoc, body: schemaDangLai }),
  nhanYeuCau.dangLaiKhoa,
);
// Chỉ người cung cấp chủ khóa
router.delete('/nguoi-cung-cap/khoa-hoc/:id', coId, nhanYeuCau.xoaKhoa);

export default router;
