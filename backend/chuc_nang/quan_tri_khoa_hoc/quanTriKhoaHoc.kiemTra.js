// Luật kiểm dữ liệu gửi lên của khu quản trị khóa học (Phần 19 mục 19.5, 19.8).
import { z } from 'zod';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI } from '../../constants/trangThai.js';
import { LY_DO_AN_TOI_DA } from '../../constants/nghiepVu.js';
import { SAI_CHUNG, QUA_DAI, soKyTu } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaIdKhoaHoc } from '../chi_tiet_khoa_hoc/chiTietKhoaHoc.kiemTra.js';

const THIEU_LY_DO = 'Vui lòng nhập lý do';

// /quan-tri/khoa-hoc/12, /quan-tri/bai-hoc/34, /quan-tri/lich-su/56: cùng dạng id trên địa chỉ
export const schemaId = schemaIdKhoaHoc;

const oTrang = z.coerce.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG).default(1);

// ?trang= của bảng lịch sử
export const schemaTrang = z.object({ trang: oTrang });

// ?trang_thai=tat-ca|dang-ban|bi-an|bi-go&trang= của danh sách (mục 19.3)
export const schemaDanhSach = z.object({
  trang_thai: z.enum(['tat-ca', 'dang-ban', 'bi-an', 'bi-go'], { error: SAI_CHUNG }).default('tat-ca'),
  trang: oTrang,
});

// Ô lý do bắt buộc: bỏ dấu cách hai đầu, trống thì "Vui lòng nhập lý do", quá toiDa ký tự thì "Nội dung quá dài."
// Dùng chung cho lý do ẩn, gỡ (Phần 19) và lý do từ chối rút tiền (Phần 23, kế hoạch Phần 23 câu K3).
export const oLyDoBatBuoc = (toiDa) =>
  z
    .string({ error: THIEU_LY_DO })
    .trim()
    .min(1, THIEU_LY_DO)
    .refine((v) => soKyTu(v) <= toiDa, QUA_DAI);

// Ẩn và gỡ vĩnh viễn: lý do bắt buộc, tối đa 255 ký tự; muc là mục mở từ trang báo cáo ("gioi-thieu" hoặc
// "bai-<id>", không có thì null); trạng thái khóa lúc admin mở trang (kế hoạch câu N1)
export const schemaXuLyKhoa = z.object({
  ly_do: oLyDoBatBuoc(LY_DO_AN_TOI_DA),
  muc: z
    .string({ error: SAI_CHUNG })
    .regex(/^(gioi-thieu|bai-[1-9]\d{0,9})$/, SAI_CHUNG)
    .nullable()
    .default(null),
  trang_thai_luc_mo: z.object(
    {
      trang_thai: z.enum(Object.values(TRANG_THAI_KHOA_HOC), { error: SAI_CHUNG }),
      bi_an_boi: z.enum(Object.values(BI_AN_BOI), { error: SAI_CHUNG }).nullable(),
    },
    { error: SAI_CHUNG },
  ),
});
