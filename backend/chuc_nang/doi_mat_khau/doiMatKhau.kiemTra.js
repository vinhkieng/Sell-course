// Luật kiểm dữ liệu gửi lên khi đổi mật khẩu (Phần 5 mục 5.4, 5.7). Câu lỗi đúng nguyên văn đặc tả.
import { z } from 'zod';
import { oBatBuoc, oMatKhau } from '../dang_ky/dangKy.kiemTra.js';

// Bước 1: chỉ cần có nhập, sai định dạng cũng báo "Mật khẩu hiện tại không đúng" ở doiMatKhau.xuLy.js
export const schemaMatKhauHienTai = z.object({
  mat_khau_hien_tai: oBatBuoc('Vui lòng nhập mật khẩu').min(1, 'Vui lòng nhập mật khẩu'),
});

// Bước 2
export const schemaMatKhauMoi = z
  .object({
    mat_khau_moi: oMatKhau,
    xac_nhan: oBatBuoc('Vui lòng nhập lại mật khẩu').min(1, 'Vui lòng nhập lại mật khẩu'),
  })
  .refine((d) => d.mat_khau_moi === d.xac_nhan, {
    path: ['xac_nhan'],
    message: 'Mật khẩu nhập lại không khớp',
    when: () => true,
  });
