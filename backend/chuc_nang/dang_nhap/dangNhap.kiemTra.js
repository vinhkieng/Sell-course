// Luật kiểm dữ liệu gửi lên khi đăng nhập và khi nhập mã xác nhận (Phần 3 mục 3.4, 3.7). Câu lỗi đúng nguyên văn đặc tả.
import { z } from 'zod';
import { oBatBuoc, oMatKhau } from '../dang_ky/dangKy.kiemTra.js';

// Đăng nhập (Phần 3 mục 3.4 bước 1, 3.7)
export const schemaDangNhap = z.object({
  ten_dang_nhap: oBatBuoc('Vui lòng nhập tên đăng nhập').trim().min(1, 'Vui lòng nhập tên đăng nhập'),
  mat_khau: oMatKhau,
});

// Xác nhận địa chỉ mạng: mã 6 chữ số (trang không cho bấm khi chưa đủ 6 chữ số)
export const schemaXacNhanDangNhap = z.object({
  ma: z.string({ error: 'Mã xác nhận không đúng.' }).regex(/^\d{6}$/, 'Mã xác nhận không đúng.'),
});
