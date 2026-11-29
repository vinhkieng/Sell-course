// Luật kiểm ba dòng ADMIN_TEN_DANG_NHAP, ADMIN_GMAIL, ADMIN_MAT_KHAU trong backend/.env trước khi tạo admin (Phần chung C2).
import { z } from 'zod';

// Luật giống các ràng buộc CHECK trong file SQL
export const schemaAdmin = z.object({
  tenDangNhap: z
    .string()
    .regex(/^[A-Za-z0-9]{4,30}$/, 'ADMIN_TEN_DANG_NHAP chỉ gồm chữ không dấu và số, 4 đến 30 ký tự'),
  gmail: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(\.[a-z0-9]+)*@gmail\.com$/,
      'ADMIN_GMAIL phải là Gmail đúng định dạng, ví dụ ten@gmail.com',
    ),
  matKhau: z.string().regex(/^\d{6}$/, 'ADMIN_MAT_KHAU phải gồm đúng 6 chữ số'),
});
