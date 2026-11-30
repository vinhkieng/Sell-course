// Địa chỉ API của trang danh sách khóa học (Phần 10 mục 10.5). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaDanhSach } from './danhSachKhoaHoc.kiemTra.js';
import * as nhanYeuCau from './danhSachKhoaHoc.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được
router.get('/khoa-hoc', validate({ query: schemaDanhSach }), nhanYeuCau.danhSach);

export default router;
