// Luật kiểm tham số của trang danh sách khóa học (Phần 10 mục 10.4, 10.5).
// Trang đã bỏ giá trị sai trên đường dẫn trước khi gửi, nên câu báo ở đây là câu chung (người dùng không gặp).
import { z } from 'zod';

const SAI_CHUNG = 'Thông tin chưa hợp lệ, vui lòng kiểm tra lại.';
const TU_KHOA_TOI_DA = 200;
const CAC_CACH_SAP_XEP = ['nhieu-hoc-vien', 'moi-nhat', 'gia-tang', 'gia-giam', 'nhieu-bai'];

// Tham số để trống (ví dụ ?gia_tu=) coi như không gửi
const boTrong = (schema) => z.preprocess((giaTri) => (giaTri === '' ? undefined : giaTri), schema.optional());
const soNguyenTu0 = z.coerce.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(0, SAI_CHUNG);

export const schemaDanhSach = z.object({
  // Gộp nhiều dấu cách liền nhau thành một và bỏ ở hai đầu; còn trống thì không tìm (Phần chung C9)
  tu_khoa: z
    .string({ error: SAI_CHUNG })
    .transform((chu) => chu.replace(/\s+/g, ' ').trim())
    .pipe(z.string().max(TU_KHOA_TOI_DA, SAI_CHUNG))
    .optional(),
  // "1,3": các id danh mục cách nhau bằng dấu phẩy, bỏ id trùng
  danh_muc: boTrong(
    z
      .string({ error: SAI_CHUNG })
      .regex(/^[1-9]\d{0,9}(,[1-9]\d{0,9})*$/, SAI_CHUNG)
      .transform((chu) => [...new Set(chu.split(',').map(Number))]),
  ),
  gia_tu: boTrong(soNguyenTu0),
  gia_den: boTrong(soNguyenTu0),
  sap_xep: boTrong(z.enum(CAC_CACH_SAP_XEP, { error: SAI_CHUNG })).transform((cach) => cach ?? 'nhieu-hoc-vien'),
  trang: boTrong(z.coerce.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG)).transform((so) => so ?? 1),
});
