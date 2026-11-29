// Địa chỉ API của trang đăng nhập và trang xác nhận đăng nhập (Phần 3 mục 3.5). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { canChuaDangNhap } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { schemaDangNhap, schemaXacNhanDangNhap } from './dangNhap.kiemTra.js';
import * as nhanYeuCau from './dangNhap.nhanYeuCau.js';

const router = Router();

// Chỉ người chưa đăng nhập
router.post('/tai-khoan/dang-nhap', canChuaDangNhap, validate({ body: schemaDangNhap }), nhanYeuCau.dangNhap);
// Chỉ người chưa đăng nhập
router.post(
  '/tai-khoan/xac-nhan-dang-nhap',
  canChuaDangNhap,
  validate({ body: schemaXacNhanDangNhap }),
  nhanYeuCau.xacNhanDangNhap,
);
// Chỉ người chưa đăng nhập
router.post('/tai-khoan/gui-lai-ma-dang-nhap', canChuaDangNhap, nhanYeuCau.guiLaiMaDangNhap);

export default router;
