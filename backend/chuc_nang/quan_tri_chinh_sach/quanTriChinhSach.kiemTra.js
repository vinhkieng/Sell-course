// Luật kiểm dữ liệu gửi lên của khu quản trị Chính sách (Phần 24 mục 24.4, 24.5).
import { z } from 'zod';
import { SAI_CHUNG, oBatBuoc } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaTrang } from '../quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js';
import { TEN_DIEU_TOI_DA, NOI_DUNG_DIEU_TOI_DA } from '../../constants/nghiepVu.js';

// ?trang= của bảng lịch sử, cùng luật với lịch sử khóa học (Phần 19)
export { schemaTrang };

// /quan-tri/chinh-sach/dieu/3: số điều là số nguyên dương
export const schemaSo = z.object({
  so: z.string().regex(/^[1-9]\d{0,9}$/, SAI_CHUNG).transform(Number),
});

const oPhienBan = z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG);

// Thêm, sửa điều: tên 1 đến 200 ký tự, nội dung 1 đến 20.000 ký tự, đều bỏ dấu cách và dòng trống ở đầu cuối
export const schemaDieu = z.object({
  ten: oBatBuoc('Vui lòng nhập tên điều', TEN_DIEU_TOI_DA),
  noi_dung: oBatBuoc('Vui lòng nhập nội dung', NOI_DUNG_DIEU_TOI_DA),
  phien_ban: oPhienBan,
});

export const schemaPhienBan = z.object({ phien_ban: oPhienBan });

export const schemaDoiThuTu = z.object({
  huong: z.enum(['len', 'xuong'], { error: SAI_CHUNG }),
  phien_ban: oPhienBan,
});
