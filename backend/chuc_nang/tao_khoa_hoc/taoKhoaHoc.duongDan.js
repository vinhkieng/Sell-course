// Địa chỉ API của trang tạo khóa học (Phần 7 mục 7.5): danh mục cho bước 1, file tạm, đăng khóa.
// Mọi địa chỉ dưới đây nằm sau /api. Phần 8 dùng lại các địa chỉ file tạm.
import { Router } from 'express';
import { canDangNhap } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { schemaFileTam, schemaMaFileTam, schemaDangKhoaHoc } from './taoKhoaHoc.kiemTra.js';
import * as nhanYeuCau from './taoKhoaHoc.nhanYeuCau.js';

const router = Router();

// Mọi người đã đăng nhập (Phần 6 mục 6.6): mọi danh mục cho ô chọn ở bước 1
router.get('/danh-muc', canDangNhap, nhanYeuCau.tatCaDanhMuc);
// Chỉ người cung cấp (chặn ở tatCaDuongDan.js)
router.post(
  '/nguoi-cung-cap/file-tam',
  nhanYeuCau.nhanFileGuiLen,
  validate({ body: schemaFileTam }),
  nhanYeuCau.luuFileTam,
  nhanYeuCau.xoaFileKhiLoi,
);
// Chỉ người cung cấp (chặn ở tatCaDuongDan.js)
router.delete('/nguoi-cung-cap/file-tam', nhanYeuCau.xoaTatCaFileTam);
// Chỉ người cung cấp (chặn ở tatCaDuongDan.js)
router.delete(
  '/nguoi-cung-cap/file-tam/:ma_file_tam',
  validate({ params: schemaMaFileTam }),
  nhanYeuCau.xoaMotFileTam,
);
// Chỉ người cung cấp (chặn ở tatCaDuongDan.js). Nhận dữ liệu tới 20MB (đặt ở app.js).
router.post('/nguoi-cung-cap/khoa-hoc', validate({ body: schemaDangKhoaHoc }), nhanYeuCau.dangKhoaHoc);

export default router;
