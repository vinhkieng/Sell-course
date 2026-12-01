// Địa chỉ API ghi nhớ link giới thiệu (Phần 11 mục 11.5, 11.6). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaGhiNho } from './gioiThieu.kiemTra.js';
import * as nhanYeuCau from './gioiThieu.nhanYeuCau.js';

const router = Router();

// Ai cũng gọi được, không cần đăng nhập
router.post('/gioi-thieu', validate({ body: schemaGhiNho }), nhanYeuCau.ghiNho);

export default router;
