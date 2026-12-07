// Luật kiểm dữ liệu gửi lên của khu quản trị yêu cầu rút tiền (Phần 23 mục 23.3, 23.5).
import { z } from 'zod';
import { SAI_CHUNG, QUA_DAI, soKyTu } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaId, oLyDoBatBuoc } from '../quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js';
import { LY_DO_TU_CHOI_RUT_TOI_DA, MA_GIAO_DICH_TOI_DA } from '../../constants/nghiepVu.js';

// /quan-tri/rut-tien/12/da-chuyen: cùng dạng id trên địa chỉ như Phần 19
export { schemaId };

// ?trang_thai=tat-ca|cho-duyet|da-chuyen|tu-choi&trang= (mục 23.5)
export const schemaDanhSach = z.object({
  trang_thai: z.enum(['tat-ca', 'cho-duyet', 'da-chuyen', 'tu-choi'], { error: SAI_CHUNG }).default('tat-ca'),
  trang: z.coerce.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG).default(1),
});

// "Đã chuyển": mã giao dịch không bắt buộc, bỏ dấu cách hai đầu, tối đa 50 ký tự; trống thì null (kế hoạch câu U9)
export const schemaDaChuyen = z.object({
  ma_giao_dich: z
    .string({ error: SAI_CHUNG })
    .trim()
    .refine((v) => soKyTu(v) <= MA_GIAO_DICH_TOI_DA, QUA_DAI)
    .nullish()
    .transform((v) => v || null),
});

// "Từ chối": lý do bắt buộc, tối đa 255 ký tự (mục 23.3)
export const schemaTuChoi = z.object({ ly_do: oLyDoBatBuoc(LY_DO_TU_CHOI_RUT_TOI_DA) });
