// Địa chỉ API của trang "Báo cáo khóa học" và "Báo cáo đánh giá" (Phần 20 mục 20.6). Mọi địa chỉ nằm sau /api.
// Nhóm /quan-tri chỉ cho admin, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaId, schemaDanhSach, schemaMoMuc, schemaXemChiTiet, schemaAnDanhGia } from './quanTriBaoCao.kiemTra.js';
import * as nhanYeuCau from './quanTriBaoCao.nhanYeuCau.js';

const router = Router();

// Chỉ admin
router.get('/quan-tri/bao-cao-khoa-hoc', validate({ query: schemaDanhSach }), nhanYeuCau.danhSachBaoCaoKhoaHoc);
// Chỉ admin; mục chưa có phiếu nào 404
router.post('/quan-tri/bao-cao-khoa-hoc/mo', validate({ body: schemaMoMuc }), nhanYeuCau.moMuc);
// Chỉ admin
router.get('/quan-tri/bao-cao-danh-gia', validate({ query: schemaDanhSach }), nhanYeuCau.danhSachBaoCaoDanhGia);
// Chỉ admin; đánh giá chưa có phiếu nào 404
router.post(
  '/quan-tri/danh-gia/:id/xem-chi-tiet',
  validate({ params: schemaId, body: schemaXemChiTiet }),
  nhanYeuCau.xemChiTietDanhGia,
);
// Chỉ admin; đánh giá chưa có phiếu nào 404, đã bị ẩn 409
router.post('/quan-tri/danh-gia/:id/an', validate({ params: schemaId, body: schemaAnDanhGia }), nhanYeuCau.anDanhGia);

export default router;
