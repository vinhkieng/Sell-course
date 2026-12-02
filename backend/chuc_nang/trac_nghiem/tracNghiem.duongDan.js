// Địa chỉ API khi học viên làm bài trắc nghiệm (Phần 15 mục 15.5). Mọi địa chỉ nằm sau /api.
// Nhóm /bai-hoc còn đường video, tài liệu công khai của trang học nên chặn vai trò ở từng đường, không chặn theo nhóm.
// Chủ khóa và admin xem câu hỏi kèm đáp án qua đường có sẵn của Phần 11 (chi_tiet_khoa_hoc).
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { canVaiTro } from '../../middleware/auth.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { schemaIdBaiHoc, schemaCauTraLoi, schemaNop } from './tracNghiem.kiemTra.js';
import * as nhanYeuCau from './tracNghiem.nhanYeuCau.js';

const router = Router();
const chiHocVien = canVaiTro(VAI_TRO.HOC_VIEN);

// Cả 4 đường: chỉ học viên có quyền học (khách 401, người cung cấp và admin 403, học viên khác 404)
router.get('/bai-hoc/:id/trac-nghiem', chiHocVien, validate({ params: schemaIdBaiHoc }), nhanYeuCau.layTracNghiem);
router.post('/bai-hoc/:id/lam-bai', chiHocVien, validate({ params: schemaIdBaiHoc }), nhanYeuCau.batDauLamBai);
router.put(
  '/bai-hoc/:id/lam-bai/cau-tra-loi',
  chiHocVien,
  validate({ params: schemaIdBaiHoc, body: schemaCauTraLoi }),
  nhanYeuCau.luuCauTraLoi,
);
router.post(
  '/bai-hoc/:id/lam-bai/nop',
  chiHocVien,
  validate({ params: schemaIdBaiHoc, body: schemaNop }),
  nhanYeuCau.nopBai,
);

export default router;
