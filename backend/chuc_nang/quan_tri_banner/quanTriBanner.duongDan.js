// Địa chỉ API của khu quản trị Banner (Phần 25 mục 25.5). Mọi địa chỉ nằm sau /api.
// Nhóm /quan-tri chỉ cho admin, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403) trước khi nhận file.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaTrang } from './quanTriBanner.kiemTra.js';
import * as nhanYeuCau from './quanTriBanner.nhanYeuCau.js';

const router = Router();

// Chỉ admin
router.get('/quan-tri/banner', nhanYeuCau.doc);
// Chỉ admin
router.get('/quan-tri/banner/lich-su', validate({ query: schemaTrang }), nhanYeuCau.lichSu);
// Chỉ admin; multipart: ảnh ở ô anh (quá 2MB thì 413), mô tả ở ô chu_thay_the; đủ 5 banner thì 400
router.post('/quan-tri/banner', nhanYeuCau.nhanFileAnhBanner, nhanYeuCau.them);
// Chỉ admin; tên sai mẫu 404, không còn banner đó 409, còn 1 banner 400
router.delete('/quan-tri/banner/:tenAnh', nhanYeuCau.xoa);

export default router;
