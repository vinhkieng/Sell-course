// Địa chỉ API của khung trang dùng chung (Phần 1 mục 1.4): người đang xem, menu danh mục, tên cổng thanh toán,
// số tròn khu quản trị và kiểm tra kết nối. Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import * as nhanYeuCau from './khungTrang.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được (khách nhận { dang_nhap: false })
router.get('/tai-khoan/toi', nhanYeuCau.nguoiDangXem);
// Ai cũng gọi được
router.get('/danh-muc/menu', nhanYeuCau.menuDanhMuc);
// Ai cũng gọi được
router.get('/cong-thanh-toan/mac-dinh', nhanYeuCau.congThanhToanMacDinh);
// Chỉ admin (chặn ở tatCaDuongDan.js)
router.get('/quan-tri/so-cho-xu-ly', nhanYeuCau.soChoXuLy);
// Ai cũng gọi được: kiểm tra máy chủ chạy và kết nối được MySQL (Phần chung C6)
router.get('/kiem-tra-ket-noi', nhanYeuCau.kiemTraKetNoi);

export default router;
