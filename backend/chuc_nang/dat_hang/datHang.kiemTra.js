// Luật kiểm dữ liệu gửi lên các đường đặt hàng (Phần 13 mục 13.11).
import { z } from 'zod';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { SO_ID_GIO_TOI_DA, GHI_CHU_DON_TOI_DA, GIA_BAN_TOI_DA } from '../../constants/nghiepVu.js';

const oId = z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).positive(SAI_CHUNG).max(2147483647, SAI_CHUNG);
const SO_ID = '[1-9]\\d{0,9}';

// ?khoa=3,8: các id cách nhau bằng dấu phẩy, bỏ id trùng, giữ thứ tự, tối đa 200 id như giỏ hàng
const oDanhSachId = z
  .string({ error: SAI_CHUNG })
  .regex(new RegExp(`^${SO_ID}(,${SO_ID})*$`), SAI_CHUNG)
  .transform((chuoi) => [...new Set(chuoi.split(',').map(Number))])
  .pipe(z.array(oId).max(SO_ID_GIO_TOI_DA, SAI_CHUNG));

const oMotId = z
  .string({ error: SAI_CHUNG })
  .regex(new RegExp(`^${SO_ID}$`), SAI_CHUNG)
  .transform(Number)
  .pipe(oId);

// GET /api/dat-hang/xem-truoc?khoa=3,8 hoặc ?mua_ngay=12: đúng một trong hai, trả danh sách id
export const schemaXemTruoc = z
  .object({ khoa: oDanhSachId.optional(), mua_ngay: oMotId.optional() })
  .refine((q) => (q.khoa === undefined) !== (q.mua_ngay === undefined), SAI_CHUNG)
  .transform((q) => q.khoa ?? [q.mua_ngay]);

// Phương thức: chỉ nhận "vnpay"; MoMo và chuyển khoản chỉ có trên giao diện (Phần 13 mục 13.4).
// Câu không ghi tên cổng để khỏi viết cứng chữ "VNPay" ở máy chủ (Phần chung C11).
const CHUA_CHON_PHUONG_THUC = 'Vui lòng chọn phương thức thanh toán';
const PHUONG_THUC_CHUA_HO_TRO = 'Phương thức này chưa được hỗ trợ.';
const oPhuongThuc = z.unknown().superRefine((giaTri, ctx) => {
  if (giaTri === undefined || giaTri === null) ctx.addIssue({ code: 'custom', message: CHUA_CHON_PHUONG_THUC });
  else if (giaTri !== 'vnpay') ctx.addIssue({ code: 'custom', message: PHUONG_THUC_CHUA_HO_TRO });
});

// POST /api/don-hang: { khoa: [{ id, gia }], ghi_chu, tu: "gio" | "mua_ngay", phuong_thuc: "vnpay" }.
// Ghi chú bỏ trắng thì là null. Đi từ "Mua ngay" thì đúng một khóa.
export const schemaTaoDon = z
  .object({
    khoa: z
      .array(
        z.object({
          id: oId,
          gia: z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(0, SAI_CHUNG).max(GIA_BAN_TOI_DA, SAI_CHUNG),
        }),
        { error: SAI_CHUNG },
      )
      .min(1, SAI_CHUNG)
      .max(SO_ID_GIO_TOI_DA, SAI_CHUNG)
      .refine((ds) => new Set(ds.map((k) => k.id)).size === ds.length, SAI_CHUNG),
    ghi_chu: z
      .string({ error: SAI_CHUNG })
      .max(GHI_CHU_DON_TOI_DA, SAI_CHUNG)
      .nullish()
      .transform((ghiChu) => ghiChu?.trim() || null),
    tu: z.enum(['gio', 'mua_ngay'], { error: SAI_CHUNG }),
    phuong_thuc: oPhuongThuc,
  })
  .refine((d) => d.tu !== 'mua_ngay' || d.khoa.length === 1, SAI_CHUNG);
