// Luật kiểm dữ liệu VNPay gửi về hai đường kết quả (Phần 13 mục 13.7).
import { z } from 'zod';

// Chỉ giữ các tham số vnp_; giá trị là chuỗi, tham số lặp lại thì là mảng chuỗi (giữ nguyên để ghi sổ nguyên văn,
// phần kiểm chữ ký coi là sai). Không chặn thiếu tham số: mọi kết quả, đúng hay sai, đều được ghi sổ (mục 13.6).
export const schemaKetQuaVnpay = z
  .record(z.string(), z.union([z.string(), z.array(z.string())]))
  .catch({})
  .transform((thamSo) => Object.fromEntries(Object.entries(thamSo).filter(([ten]) => ten.startsWith('vnp_'))));
