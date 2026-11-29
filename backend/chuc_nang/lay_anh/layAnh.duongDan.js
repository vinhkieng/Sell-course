// Địa chỉ API lấy ảnh bìa và ảnh đại diện (Phần chung C12). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import * as nhanYeuCau from './layAnh.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được, không cần đăng nhập
router.get('/anh/:thuMuc/:tenFile', nhanYeuCau.layAnh);

export default router;
