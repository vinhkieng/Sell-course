// Luật kiểm dữ liệu gửi lên đường ghi nhớ link giới thiệu (Phần 11 mục 11.6).
// Đường này luôn trả 200 (kế hoạch Phần 11 câu K4): giá trị sai dạng đổi thành null để phần xử lý bỏ qua, không trả 400.
import { z } from 'zod';

export const schemaGhiNho = z
  .object({
    id_khoa_hoc: z.coerce.number().int().min(1).max(2147483647).nullable().catch(null),
    // Mã giới thiệu 8 chữ in hoa và số; trang có thể gửi chữ thường, tìm không phân biệt hoa thường
    ma: z.string().regex(/^[A-Za-z0-9]{8}$/).nullable().catch(null),
  })
  .catch({ id_khoa_hoc: null, ma: null });
