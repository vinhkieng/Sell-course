// Luật kiểm dữ liệu gửi lên các đường giỏ hàng (Phần 12 mục 12.5).
import { z } from 'zod';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { SO_ID_GIO_TOI_DA } from '../../constants/nghiepVu.js';

const oIdKhoa = z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).positive(SAI_CHUNG).max(2147483647, SAI_CHUNG);

// POST /api/gio-hang: { id_khoa_hoc: 12 }
export const schemaThem = z.object({ id_khoa_hoc: oIdKhoa });

// DELETE /api/gio-hang/12
export const schemaIdTrenDiaChi = z.object({
  id_khoa_hoc: z.string().regex(/^[1-9]\d{0,9}$/, SAI_CHUNG).transform(Number),
});

// POST /api/gio-hang/gop và /api/gio-hang/xem-tam: { ids_khoa_hoc: [3, 8] }, bỏ id trùng, giữ thứ tự.
// Không giới hạn số khóa trong giỏ; mỗi lần gửi tối đa 200 id để chặn dữ liệu rác (kế hoạch Phần 12 câu N1).
export const schemaDanhSachId = z.object({
  ids_khoa_hoc: z
    .array(oIdKhoa, { error: SAI_CHUNG })
    .max(SO_ID_GIO_TOI_DA, SAI_CHUNG)
    .transform((ids) => [...new Set(ids)]),
});
