// Địa chỉ API của khu quản trị khóa học (Phần 19 mục 19.8). Mọi địa chỉ nằm sau /api.
// Nhóm /quan-tri chỉ cho admin, chặn một lần ở tatCaDuongDan.js (khách 401, vai trò khác 403).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { schemaId, schemaTrang, schemaDanhSach, schemaXuLyKhoa } from './quanTriKhoaHoc.kiemTra.js';
import * as nhanYeuCau from './quanTriKhoaHoc.nhanYeuCau.js';

const router = Router();

// Chỉ admin
router.get('/quan-tri/khoa-hoc', validate({ query: schemaDanhSach }), nhanYeuCau.danhSach);
// Chỉ admin; khóa đã xóa 404
router.get('/quan-tri/khoa-hoc/:id', validate({ params: schemaId }), nhanYeuCau.chiTiet);
// Chỉ admin
router.get('/quan-tri/khoa-hoc/:id/lich-su', validate({ params: schemaId, query: schemaTrang }), nhanYeuCau.lichSu);
// Chỉ admin
router.post('/quan-tri/khoa-hoc/:id/an', validate({ params: schemaId, body: schemaXuLyKhoa }), nhanYeuCau.an);
// Chỉ admin
router.post('/quan-tri/khoa-hoc/:id/go-vinh-vien', validate({ params: schemaId, body: schemaXuLyKhoa }), nhanYeuCau.go);

// Chỉ admin; bài đã xóa, khóa đã xóa hoặc sai loại 404
router.get('/quan-tri/bai-hoc/:id/video', validate({ params: schemaId }), nhanYeuCau.phatVideo);
router.get('/quan-tri/bai-hoc/:id/tai-lieu', validate({ params: schemaId }), nhanYeuCau.phatTaiLieu);
router.get('/quan-tri/bai-hoc/:id/trac-nghiem', validate({ params: schemaId }), nhanYeuCau.tracNghiem);

// Chỉ admin; :id là id dòng lịch sử, đường dẫn file chỉ đọc từ database
router.get('/quan-tri/lich-su/:id/file-cu', validate({ params: schemaId }), nhanYeuCau.fileCu);

export default router;
