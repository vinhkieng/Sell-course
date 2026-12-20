// Địa chỉ API của trang đổi mật khẩu (Phần 5 mục 5.5): bước 1 kiểm mật khẩu hiện tại, bước 2 đổi. Nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaMatKhauHienTai, schemaMatKhauMoi } from './doiMatKhau.kiemTra.js';
import * as nhanYeuCau from './doiMatKhau.nhanYeuCau.js';

const router = Router();

// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.post('/ho-so/doi-mat-khau/kiem-tra', validate({ body: schemaMatKhauHienTai }), nhanYeuCau.kiemTraMatKhauHienTai);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.post('/ho-so/doi-mat-khau', validate({ body: schemaMatKhauMoi }), nhanYeuCau.doiMatKhau);

export default router;
