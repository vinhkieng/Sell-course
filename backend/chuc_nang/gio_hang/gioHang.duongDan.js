// Địa chỉ API của giỏ hàng (Phần 12 mục 12.5). Mọi địa chỉ dưới đây nằm sau /api.
// Không chặn cả nhóm /gio-hang ở tatCaDuongDan.js vì đường xem-tam ai cũng gọi được.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { canVaiTro } from '../../middleware/auth.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { schemaThem, schemaIdTrenDiaChi, schemaDanhSachId } from './gioHang.kiemTra.js';
import * as nhanYeuCau from './gioHang.nhanYeuCau.js';

const router = Router();
// Khách 401, người cung cấp và admin 403 (Phần chung C5)
const chiHocVien = canVaiTro(VAI_TRO.HOC_VIEN);

// Ai cũng gọi được, không cần đăng nhập
router.post('/gio-hang/xem-tam', validate({ body: schemaDanhSachId }), nhanYeuCau.xemGioTam);
// Chỉ học viên
router.post('/gio-hang/gop', chiHocVien, validate({ body: schemaDanhSachId }), nhanYeuCau.gop);
// Chỉ học viên
router.get('/gio-hang', chiHocVien, nhanYeuCau.xemGio);
// Chỉ học viên
router.post('/gio-hang', chiHocVien, validate({ body: schemaThem }), nhanYeuCau.them);
// Chỉ học viên
router.delete('/gio-hang', chiHocVien, nhanYeuCau.xoaHet);
// Chỉ học viên
router.delete('/gio-hang/:id_khoa_hoc', chiHocVien, validate({ params: schemaIdTrenDiaChi }), nhanYeuCau.xoaMot);

export default router;
