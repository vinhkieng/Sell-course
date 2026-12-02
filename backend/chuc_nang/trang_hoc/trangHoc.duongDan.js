// Địa chỉ API của trang học và hai mục "Khóa học của tôi", "Tiến độ học" (Phần 14 mục 14.8). Mọi địa chỉ nằm sau /api.
// Nhóm /hoc-vien chỉ cho học viên, chặn một lần ở tatCaDuongDan.js.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { canVaiTro } from '../../middleware/auth.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { schemaIdKhoaHoc, schemaIdBai, schemaIdBaiHoc, schemaViTri, schemaTaiLieu } from './trangHoc.kiemTra.js';
import * as nhanYeuCau from './trangHoc.nhanYeuCau.js';

const router = Router();

// Chỉ học viên (khách 401, vai trò khác 403); học viên chưa mua 404
router.get('/khoa-hoc/:id/vao-hoc', canVaiTro(VAI_TRO.HOC_VIEN), validate({ params: schemaIdKhoaHoc }), nhanYeuCau.vaoHoc);

// Ai cũng gọi được; máy chủ tự xét chế độ (đầy đủ, học thử, chủ khóa hoặc admin) hoặc từ chối (mục 14.3)
router.get('/khoa-hoc/:id/hoc/:idBai', validate({ params: schemaIdBai }), nhanYeuCau.moBai);

// Chỉ học viên có quyền học (khách 401, người cung cấp và admin 403, học viên khác 404)
router.post(
  '/bai-hoc/:id/vi-tri',
  canVaiTro(VAI_TRO.HOC_VIEN),
  validate({ params: schemaIdBaiHoc, body: schemaViTri }),
  nhanYeuCau.ghiViTri,
);

// Ai cũng gọi được; người không được mở bài này nhận 404 (mục 14.6)
router.get('/bai-hoc/:id/video', validate({ params: schemaIdBaiHoc }), nhanYeuCau.phatVideo);
router.get('/bai-hoc/:id/tai-lieu', validate({ params: schemaIdBaiHoc, query: schemaTaiLieu }), nhanYeuCau.phatTaiLieu);

// Chỉ học viên
router.get('/hoc-vien/khoa-hoc-cua-toi', nhanYeuCau.khoaHocCuaToi);

export default router;
