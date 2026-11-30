// Địa chỉ API của trang chủ (Phần 9 mục 9.5). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import * as nhanYeuCau from './trangChu.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được
router.get('/trang-chu', nhanYeuCau.duLieuTrangChu);
// Ai cũng gọi được
router.get('/trang-chu/banner', nhanYeuCau.danhSachBanner);

export default router;
