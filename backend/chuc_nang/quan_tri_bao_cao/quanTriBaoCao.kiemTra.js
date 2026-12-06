// Luật kiểm dữ liệu gửi lên của trang "Báo cáo khóa học" và "Báo cáo đánh giá" (Phần 20 mục 20.6).
import { z } from 'zod';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaId, schemaXuLyKhoa } from '../quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js';

// /quan-tri/danh-gia/56: id đánh giá trên địa chỉ
export { schemaId };

const oSoDuong = z.coerce.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG);
// den_phieu: id phiếu lớn nhất của dòng admin đang thấy (kế hoạch câu N1)
const oDenPhieu = z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG);

// ?loc=tat-ca|chua-xu-ly|da-xu-ly&trang= của hai trang (mục 20.3)
export const schemaDanhSach = z.object({
  loc: z.enum(['tat-ca', 'chua-xu-ly', 'da-xu-ly'], { error: SAI_CHUNG }).default('tat-ca'),
  trang: oSoDuong.default(1),
});

// POST /api/quan-tri/bao-cao-khoa-hoc/mo: { muc: { loai, id }, den_phieu } (mục 20.4)
export const schemaMoMuc = z.object({
  muc: z.object(
    { loai: z.enum(['bai', 'gioi_thieu'], { error: SAI_CHUNG }), id: oDenPhieu },
    { error: SAI_CHUNG },
  ),
  den_phieu: oDenPhieu,
});

// POST /api/quan-tri/danh-gia/56/xem-chi-tiet: { den_phieu } chỉ có khi bấm ở dòng "Chưa xử lý" (mục 20.5)
export const schemaXemChiTiet = z.object({ den_phieu: oDenPhieu.nullish() });

// POST /api/quan-tri/danh-gia/56/an: { ly_do } bắt buộc, tối đa 255 ký tự, cùng luật ô lý do ẩn khóa (Phần 19)
export const schemaAnDanhGia = z.object({ ly_do: schemaXuLyKhoa.shape.ly_do });
