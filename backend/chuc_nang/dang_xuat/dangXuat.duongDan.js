// Địa chỉ API của nút Đăng xuất (Phần 3 mục 3.5). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import * as nhanYeuCau from './dangXuat.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được, kể cả khi chưa đăng nhập hoặc phiên đã hết hạn
router.post('/tai-khoan/dang-xuat', nhanYeuCau.dangXuat);

export default router;
