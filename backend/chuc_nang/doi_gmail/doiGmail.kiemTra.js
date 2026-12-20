// Luật kiểm ô "Gmail mới" (Phần 5 mục 5.4): cùng luật và cùng câu lỗi với trang đăng ký (Phần 2).
import { z } from 'zod';
import { oGmail } from '../dang_ky/dangKy.kiemTra.js';

export const schemaGmailMoi = z.object({ gmail: oGmail });
