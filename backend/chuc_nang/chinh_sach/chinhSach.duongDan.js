// Địa chỉ API của trang Chính sách và điều khoản (Phần 1 mục 1.4). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import * as nhanYeuCau from './chinhSach.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được
router.get('/chinh-sach', nhanYeuCau.xem);

export default router;
