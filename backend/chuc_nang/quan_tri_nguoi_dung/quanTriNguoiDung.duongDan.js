// Địa chỉ API của khu quản trị người dùng (Phần 21 mục 21.6). Mọi địa chỉ nằm sau /api.
// Nhóm /quan-tri chỉ cho admin, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaId, schemaDanhSach, schemaKhoa } from './quanTriNguoiDung.kiemTra.js';
import * as nhanYeuCau from './quanTriNguoiDung.nhanYeuCau.js';

const router = Router();

// Chỉ admin
router.get('/quan-tri/nguoi-dung', validate({ query: schemaDanhSach }), nhanYeuCau.danhSach);
// Chỉ admin; tài khoản admin 403, đã khóa 409
router.post('/quan-tri/nguoi-dung/:id/khoa', validate({ params: schemaId, body: schemaKhoa }), nhanYeuCau.khoa);
// Chỉ admin; tài khoản admin 403, chưa khóa 409
router.post('/quan-tri/nguoi-dung/:id/mo-khoa', validate({ params: schemaId }), nhanYeuCau.moKhoa);

export default router;
