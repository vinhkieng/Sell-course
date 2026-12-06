// Luật kiểm dữ liệu gửi lên của khu quản trị người dùng (Phần 21 mục 21.3, 21.6).
import { z } from 'zod';
import { LY_DO_KHOA_TOI_THIEU, LY_DO_KHOA_TOI_DA } from '../../constants/nghiepVu.js';
import { SAI_CHUNG, soKyTu } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaId } from '../quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js';

// /quan-tri/nguoi-dung/12/khoa: cùng dạng id trên địa chỉ như Phần 19
export { schemaId };

// Bằng độ dài cột ho_ten, gmail (VARCHAR(100)); ô tìm trên trang cũng chặn 100 ký tự (kế hoạch câu K5)
const TU_KHOA_TOI_DA = 100;
export const SAI_LY_DO = 'Lý do từ 5 đến 255 ký tự.';

// ?tu_khoa=&vai_tro=tat-ca|hoc-vien|nguoi-cung-cap|admin&trang= (mục 21.6). Từ khóa bỏ dấu cách hai đầu và gộp dấu cách
// liền nhau như Phần 10; còn trống thì không tìm.
export const schemaDanhSach = z.object({
  tu_khoa: z
    .string({ error: SAI_CHUNG })
    .transform((chu) => chu.replace(/\s+/g, ' ').trim())
    .pipe(z.string().max(TU_KHOA_TOI_DA, SAI_CHUNG))
    .optional(),
  vai_tro: z.enum(['tat-ca', 'hoc-vien', 'nguoi-cung-cap', 'admin'], { error: SAI_CHUNG }).default('tat-ca'),
  trang: z.coerce.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG).default(1),
});

// Khóa tài khoản: lý do bỏ dấu cách hai đầu, 5 đến 255 ký tự; thiếu cũng báo câu này (mục 21.3)
export const schemaKhoa = z.object({
  ly_do: z
    .string({ error: SAI_LY_DO })
    .trim()
    .refine((v) => soKyTu(v) >= LY_DO_KHOA_TOI_THIEU && soKyTu(v) <= LY_DO_KHOA_TOI_DA, SAI_LY_DO),
});
