// Địa chỉ API đánh giá và báo cáo phía học viên (Phần 16 mục 16.8). Mọi địa chỉ dưới đây nằm sau /api.
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { canVaiTro } from '../../middleware/auth.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import {
  schemaId,
  schemaTaiThem,
  schemaDanhGia,
  schemaBaoCaoDanhGia,
  schemaBaoCaoKhoaHoc,
} from './danhGiaBaoCao.kiemTra.js';
import * as nhanYeuCau from './danhGiaBaoCao.nhanYeuCau.js';

const router = Router();
const chiHocVien = canVaiTro(VAI_TRO.HOC_VIEN);

// Ai xem được trang khóa thì gọi được (mục 11.4); học viên nhận thêm cờ đã báo cáo, là của tôi
router.get('/khoa-hoc/:id/danh-gia', validate({ params: schemaId, query: schemaTaiThem }), nhanYeuCau.taiThem);

// Chỉ học viên có quyền học (khách 401, người cung cấp và admin 403, học viên chưa mua 404)
router.put(
  '/khoa-hoc/:id/danh-gia-cua-toi',
  chiHocVien,
  validate({ params: schemaId, body: schemaDanhGia }),
  nhanYeuCau.luuDanhGia,
);

// Chỉ học viên có quyền học khóa của đánh giá đó (khách 401, người cung cấp và admin 403)
router.post(
  '/danh-gia/:id/bao-cao',
  chiHocVien,
  validate({ params: schemaId, body: schemaBaoCaoDanhGia }),
  nhanYeuCau.baoCaoDanhGia,
);

// Chỉ học viên có quyền học (khách 401, người cung cấp và admin 403, học viên chưa mua 404)
router.post(
  '/khoa-hoc/:id/bao-cao',
  chiHocVien,
  validate({ params: schemaId, body: schemaBaoCaoKhoaHoc }),
  nhanYeuCau.baoCaoKhoaHoc,
);

export default router;
