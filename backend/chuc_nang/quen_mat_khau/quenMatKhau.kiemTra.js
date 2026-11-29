// Luật kiểm dữ liệu gửi lên khi quên mật khẩu và đặt lại mật khẩu (Phần 4 mục 4.3, 4.5, 4.7). Câu lỗi đúng nguyên văn đặc tả.
import { z } from 'zod';
import { MAU_GMAIL, GMAIL_SAI } from '../dang_ky/dangKy.kiemTra.js';

// Quên mật khẩu: để trống, sai định dạng hay sai đuôi đều báo một câu
const oGmailQuenMatKhau = z.string({ error: GMAIL_SAI }).trim().toLowerCase().regex(MAU_GMAIL, GMAIL_SAI);

export const schemaQuenMatKhau = z.object({ gmail: oGmailQuenMatKhau });

// Đặt lại mật khẩu (Phần 4 mục 4.5): kiểm mật khẩu mới ở đây, trước khi xét mã
const MA_DAT_LAI_SAI = 'Mã xác nhận không đúng hoặc đã hết hạn';
const NHAP_LAI_KHONG_KHOP = 'Mật khẩu nhập lại không khớp';

export const schemaDatLaiMatKhau = z
  .object({
    gmail: oGmailQuenMatKhau,
    ma: z.string({ error: MA_DAT_LAI_SAI }).regex(/^\d{6}$/, MA_DAT_LAI_SAI),
    mat_khau_moi: z
      .string({ error: 'Mật khẩu phải gồm đúng 6 chữ số' })
      .regex(/^\d{6}$/, 'Mật khẩu phải gồm đúng 6 chữ số'),
    nhap_lai: z.string({ error: NHAP_LAI_KHONG_KHOP }),
  })
  .refine((d) => d.mat_khau_moi === d.nhap_lai, {
    path: ['nhap_lai'],
    message: NHAP_LAI_KHONG_KHOP,
    when: () => true,
  });
