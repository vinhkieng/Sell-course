// Luật kiểm dữ liệu gửi lên của khu quản trị đơn hàng (Phần 22 mục 22.3, 22.6).
import { z } from 'zod';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaId } from '../quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js';

// /quan-tri/don-hang/12, /quan-tri/chi-tiet-don-hang/34/hoan-tien: cùng dạng id trên địa chỉ như Phần 19
export { schemaId };

// Bằng độ dài cột gmail (VARCHAR(100)); ô tìm trên trang cũng chặn 100 ký tự (kế hoạch câu K8)
const TU_KHOA_TOI_DA = 100;

// ?tu_khoa=&trang_thai=tat-ca|da-thanh-toan|cho-thanh-toan|that-bai|het-han&trang= (mục 22.6). Từ khóa bỏ dấu cách hai
// đầu và gộp dấu cách liền nhau như Phần 21; còn trống thì không tìm.
export const schemaDanhSach = z.object({
  tu_khoa: z
    .string({ error: SAI_CHUNG })
    .transform((chu) => chu.replace(/\s+/g, ' ').trim())
    .pipe(z.string().max(TU_KHOA_TOI_DA, SAI_CHUNG))
    .optional(),
  trang_thai: z
    .enum(['tat-ca', 'da-thanh-toan', 'cho-thanh-toan', 'that-bai', 'het-han'], { error: SAI_CHUNG })
    .default('tat-ca'),
  trang: z.coerce.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG).default(1),
});
