// Địa chỉ API của trang hồ sơ (Phần 5 mục 5.5): xem, sửa thông tin, đổi ảnh đại diện, đổi mật khẩu.
// Thông tin hợp đồng của admin trả kèm khi xem hồ sơ. Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaCapNhatHoSo, schemaDoiMatKhau } from './hoSo.kiemTra.js';
import * as nhanYeuCau from './hoSo.nhanYeuCau.js';

const router = Router();

// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.get('/ho-so', nhanYeuCau.xem);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.put('/ho-so', validate({ body: schemaCapNhatHoSo }), nhanYeuCau.capNhat);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.post('/ho-so/anh-dai-dien', nhanYeuCau.nhanFileAnhDaiDien, nhanYeuCau.doiAnhDaiDien);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.post('/ho-so/doi-mat-khau', validate({ body: schemaDoiMatKhau }), nhanYeuCau.doiMatKhau);

export default router;
