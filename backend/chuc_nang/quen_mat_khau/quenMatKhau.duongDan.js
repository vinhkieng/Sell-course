// Địa chỉ API của trang quên mật khẩu và trang đặt lại mật khẩu (Phần 4 mục 4.5). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { canChuaDangNhap } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { schemaQuenMatKhau, schemaDatLaiMatKhau } from './quenMatKhau.kiemTra.js';
import * as nhanYeuCau from './quenMatKhau.nhanYeuCau.js';

const router = Router();

// Chỉ người chưa đăng nhập
router.post(
  '/tai-khoan/quen-mat-khau',
  canChuaDangNhap,
  validate({ body: schemaQuenMatKhau }),
  nhanYeuCau.quenMatKhau,
);
// Chỉ người chưa đăng nhập
router.post(
  '/tai-khoan/gui-lai-ma-dat-lai',
  canChuaDangNhap,
  validate({ body: schemaQuenMatKhau }),
  nhanYeuCau.guiLaiMaDatLai,
);
// Chỉ người chưa đăng nhập
router.post(
  '/tai-khoan/dat-lai-mat-khau',
  canChuaDangNhap,
  validate({ body: schemaDatLaiMatKhau }),
  nhanYeuCau.datLaiMatKhau,
);

export default router;
