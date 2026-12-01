// Luật kiểm dữ liệu gửi lên các đường đơn hàng của học viên (Phần 13 mục 13.11).
import { z } from 'zod';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';

// GET /api/don-hang?trang=2: không ghi thì trang 1
export const schemaLichSu = z.object({
  trang: z
    .string({ error: SAI_CHUNG })
    .regex(/^[1-9]\d{0,5}$/, SAI_CHUNG)
    .transform(Number)
    .optional()
    .transform((trang) => trang ?? 1),
});

// /api/don-hang/12 và /api/don-hang/12/kiem-tra-lai
export const schemaIdDon = z.object({
  id: z.string().regex(/^[1-9]\d{0,9}$/, SAI_CHUNG).transform(Number).pipe(z.number().max(2147483647, SAI_CHUNG)),
});
