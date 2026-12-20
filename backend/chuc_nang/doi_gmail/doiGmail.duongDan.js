// Địa chỉ API của trang đổi Gmail (Phần 5 mục 5.5): bước 1 nhập mã gửi tới Gmail hiện tại, bước 2 đổi. Nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaXacNhanDangNhap } from '../dang_nhap/dangNhap.kiemTra.js';
import { schemaGmailMoi } from './doiGmail.kiemTra.js';
import * as nhanYeuCau from './doiGmail.nhanYeuCau.js';

const router = Router();

// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.get('/ho-so/doi-gmail', nhanYeuCau.xem);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.post('/ho-so/doi-gmail/gui-ma-gmail-cu', nhanYeuCau.guiMaGmailCu);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.post(
  '/ho-so/doi-gmail/xac-nhan-gmail-cu',
  validate({ body: schemaXacNhanDangNhap }),
  nhanYeuCau.xacNhanGmailCu,
);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.post('/ho-so/doi-gmail', validate({ body: schemaGmailMoi }), nhanYeuCau.doiGmail);
// Cần đăng nhập, cả ba vai trò (chặn ở tatCaDuongDan.js)
router.delete('/ho-so/doi-gmail', nhanYeuCau.huy);

export default router;
