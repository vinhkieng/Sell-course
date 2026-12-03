// Luật kiểm dữ liệu gửi lên khi xem thêm đánh giá, viết đánh giá, báo cáo đánh giá và báo cáo khóa học (Phần 16 mục 16.8).
import { z } from 'zod';
import { LY_DO_BAO_CAO_DANH_GIA, LY_DO_BAO_CAO_KHOA_HOC } from '../../constants/trangThai.js';
import {
  NHAN_XET_DANH_GIA_TOI_DA,
  GHI_CHU_BAO_CAO_TOI_DA,
  SO_BAI_TOI_DA,
  SO_DANH_GIA_MOI_LAN_XEM_THEM,
} from '../../constants/nghiepVu.js';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaIdKhoaHoc } from '../quan_ly_khoa_hoc/quanLyKhoaHoc.kiemTra.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO (mục 16.10)
// ==========================================
export const CHON_SO_SAO = 'Hãy chọn số sao trước khi gửi';
export const CHON_LY_DO = 'Hãy chọn lý do báo cáo';
export const CHON_MUC = 'Hãy chọn ít nhất một mục để báo cáo';
export const GHI_CHU_LY_DO_KHAC = 'Vui lòng ghi chú khi chọn Lý do khác';
const LY_DO_KHAC = 'Lý do khác';

// /api/khoa-hoc/12/... và /api/danh-gia/56/...: cùng luật id của Phần 8
export const schemaId = schemaIdKhoaHoc;

// Chữ người dùng gõ: bỏ khoảng trắng hai đầu, để trống thì lưu NULL
const chuKhongBatBuoc = (toiDa) =>
  z
    .string({ error: SAI_CHUNG })
    .trim()
    .max(toiDa, SAI_CHUNG)
    .nullish()
    .transform((chu) => chu || null);

// Lý do chọn trong danh sách; chưa chọn thì "Hãy chọn lý do báo cáo", giá trị lạ thì câu chung
const oLyDo = (cacLyDo) =>
  z.enum(cacLyDo, { error: (van) => (van.input == null || van.input === '' ? CHON_LY_DO : SAI_CHUNG) });

// GET /api/khoa-hoc/12/danh-gia?tu=3&so=10 (mục 16.8, kế hoạch câu K4)
export const schemaTaiThem = z.object({
  tu: z.string().regex(/^\d{1,9}$/, SAI_CHUNG).transform(Number).default(0),
  so: z
    .string()
    .regex(/^[1-9]\d?$/, SAI_CHUNG)
    .transform(Number)
    .refine((so) => so <= SO_DANH_GIA_MOI_LAN_XEM_THEM, SAI_CHUNG)
    .default(SO_DANH_GIA_MOI_LAN_XEM_THEM),
});

// PUT /api/khoa-hoc/12/danh-gia-cua-toi: { so_sao, nhan_xet } (mục 16.5)
export const schemaDanhGia = z.object({
  so_sao: z.number({ error: CHON_SO_SAO }).int(SAI_CHUNG).min(1, SAI_CHUNG).max(5, SAI_CHUNG),
  nhan_xet: chuKhongBatBuoc(NHAN_XET_DANH_GIA_TOI_DA),
});

// POST /api/danh-gia/56/bao-cao: { ly_do, ghi_chu } (mục 16.6, ghi chú không bắt buộc kể cả "Lý do khác")
export const schemaBaoCaoDanhGia = z.object({
  ly_do: oLyDo(LY_DO_BAO_CAO_DANH_GIA),
  ghi_chu: chuKhongBatBuoc(GHI_CHU_BAO_CAO_TOI_DA),
});

// POST /api/khoa-hoc/12/bao-cao: { gioi_thieu, bai: [id...], ly_do, ghi_chu } (mục 16.7, 16.8). Bỏ id bài trùng.
// Chưa chọn mục nào thì lỗi ở ô "muc"; "Lý do khác" mà không ghi chú thì lỗi ở ô "ghi_chu".
export const schemaBaoCaoKhoaHoc = z
  .object({
    gioi_thieu: z.boolean({ error: SAI_CHUNG }).default(false),
    bai: z
      .array(z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).positive(SAI_CHUNG), { error: SAI_CHUNG })
      .max(SO_BAI_TOI_DA, SAI_CHUNG)
      .default([])
      .transform((cacId) => [...new Set(cacId)]),
    ly_do: oLyDo(LY_DO_BAO_CAO_KHOA_HOC),
    ghi_chu: chuKhongBatBuoc(GHI_CHU_BAO_CAO_TOI_DA),
  })
  .superRefine((du, ctx) => {
    if (!du.gioi_thieu && du.bai.length === 0) ctx.addIssue({ code: 'custom', path: ['muc'], message: CHON_MUC });
    if (du.ly_do === LY_DO_KHAC && !du.ghi_chu) {
      ctx.addIssue({ code: 'custom', path: ['ghi_chu'], message: GHI_CHU_LY_DO_KHAC });
    }
  });
