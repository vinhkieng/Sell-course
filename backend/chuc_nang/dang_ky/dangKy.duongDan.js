// Địa chỉ API của trang đăng ký (Phần 2 mục 2.5). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { canChuaDangNhap } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { schemaDangKy } from './dangKy.kiemTra.js';
import * as nhanYeuCau from './dangKy.nhanYeuCau.js';

const router = Router();

// Chỉ người chưa đăng nhập
router.post('/tai-khoan/dang-ky', canChuaDangNhap, validate({ body: schemaDangKy }), nhanYeuCau.dangKy);

export default router;
