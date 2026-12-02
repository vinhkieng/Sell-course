// Luật kiểm dữ liệu gửi lên của trang học và Khóa học của tôi (Phần 14 mục 14.8).
import { z } from 'zod';
import { THOI_LUONG_VIDEO_TOI_DA_GIAY } from '../../constants/nghiepVu.js';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaIdKhoaHoc, schemaIdBai } from '../chi_tiet_khoa_hoc/chiTietKhoaHoc.kiemTra.js';

// /api/khoa-hoc/12/vao-hoc và /api/khoa-hoc/12/hoc/34: dùng lại luật id của Phần 11
export { schemaIdKhoaHoc, schemaIdBai };

// /api/bai-hoc/34/...: cùng dạng id trên địa chỉ
export const schemaIdBaiHoc = schemaIdKhoaHoc;

// POST /api/bai-hoc/34/vi-tri: { giay } là vị trí đang xem, số nguyên giây, tối đa bằng thời lượng video tối đa
export const schemaViTri = z.object({
  giay: z
    .number({ error: SAI_CHUNG })
    .int(SAI_CHUNG)
    .min(0, SAI_CHUNG)
    .max(THOI_LUONG_VIDEO_TOI_DA_GIAY, SAI_CHUNG),
});

// GET /api/bai-hoc/34/tai-lieu?tai_ve=1: chỉ nhận đúng giá trị 1
export const schemaTaiLieu = z.object({
  tai_ve: z.literal('1', { error: SAI_CHUNG }).optional(),
});
