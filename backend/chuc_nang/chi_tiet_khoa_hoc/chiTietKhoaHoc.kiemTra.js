// Luật kiểm id trên địa chỉ của trang chi tiết khóa học (Phần 11 mục 11.6).
import { z } from 'zod';
import { schemaIdKhoaHoc } from '../quan_ly_khoa_hoc/quanLyKhoaHoc.kiemTra.js';

// /api/khoa-hoc/12: dùng lại luật id khóa của Phần 8
export { schemaIdKhoaHoc };

// /api/khoa-hoc/12/bai/34/trac-nghiem-xem
export const schemaIdBai = schemaIdKhoaHoc.extend({
  idBai: z.string().regex(/^[1-9]\d{0,9}$/, 'Thông tin chưa hợp lệ, vui lòng kiểm tra lại.').transform(Number),
});
