// Luật kiểm dữ liệu gửi lên các đường ví và rút tiền của người cung cấp (Phần 17 mục 17.4, 17.5, 17.7).
// Luật "ba ô cùng có hoặc cùng trống" và thứ tự lỗi khi gửi yêu cầu rút kiểm ở viRutTien.xuLy.js.
import { z } from 'zod';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { doiInHoaKhongDau } from '../../lib/chuViet.js';
import { CAC_NGAN_HANG, CHU_TAI_KHOAN_TOI_DA, SO_TIEN_RUT_TOI_DA_CHU_SO } from '../../constants/nghiepVu.js';

export const SO_TAI_KHOAN_SAI = 'Số tài khoản gồm 6 đến 20 chữ số';

// GET /api/nguoi-cung-cap/vi?trang=2 và /rut-tien?trang=2: không ghi thì trang 1 (giống lịch sử đơn hàng)
export { schemaLichSu as schemaTrang } from '../don_hang/donHang.kiemTra.js';

// Chuỗi rỗng sau khi bỏ dấu cách hai đầu, null hoặc thiếu hẳn đều nghĩa là ô trống (null)
const oTrongThanhNull = (chuanHoa = (v) => v.trim()) =>
  z
    .string({ error: SAI_CHUNG })
    .nullish()
    .transform((v) => (v == null ? null : chuanHoa(v) || null));

// Tên chủ tài khoản: in hoa không dấu, gộp dấu cách (mục 17.4)
const chuanHoaTen = (v) => doiInHoaKhongDau(v).replace(/\s+/g, ' ').trim();
const TEN_DUNG = new RegExp(`^[A-Z ]{1,${CHU_TAI_KHOAN_TOI_DA}}$`);

// PUT /api/nguoi-cung-cap/thong-tin-nhan-tien
export const schemaThongTinNhanTien = z.object({
  ten_ngan_hang: oTrongThanhNull().refine((v) => v === null || CAC_NGAN_HANG.includes(v), SAI_CHUNG),
  so_tai_khoan: oTrongThanhNull().refine((v) => v === null || /^\d{6,20}$/.test(v), SO_TAI_KHOAN_SAI),
  chu_tai_khoan: oTrongThanhNull(chuanHoaTen).refine((v) => v === null || TEN_DUNG.test(v), SAI_CHUNG),
});

// POST /api/nguoi-cung-cap/rut-tien: số nguyên đồng, tối đa 12 chữ số; được thiếu để giữ thứ tự lỗi ở mục 17.5
// (thiếu thông tin nhận tiền phải báo trước "chưa nhập số tiền"). Số 0, số âm báo ở xuLy (kế hoạch câu K5).
export const schemaRutTien = z.object({
  so_tien: z
    .number({ error: SAI_CHUNG })
    .int(SAI_CHUNG)
    .max(10 ** SO_TIEN_RUT_TOI_DA_CHU_SO - 1, SAI_CHUNG)
    .nullish()
    .transform((v) => v ?? null),
});
