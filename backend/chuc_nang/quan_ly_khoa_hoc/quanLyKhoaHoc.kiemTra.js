// Luật kiểm dữ liệu gửi lên khi quản lý khóa học (Phần 8 mục 8.4, 8.5). Dùng lại các mảnh của Phần 7.
import { z } from 'zod';
import { LOAI_BAI_HOC, TRANG_THAI_KHOA_HOC, BI_AN_BOI } from '../../constants/trangThai.js';
import { SO_BAI_TOI_THIEU, SO_BAI_TOI_DA, LY_DO_XOA_BAI_TOI_DA } from '../../constants/nghiepVu.js';
import {
  SAI_CHUNG,
  QUA_DAI,
  cacOThongTin,
  kiemDanhMuc,
  kiemThuTuBai,
  oMaFileTam,
  oTenBai,
  oSoThuTu,
  oThoiGianLamBai,
  oCacCauHoi,
  soKyTu,
} from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';

const oId = z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).positive(SAI_CHUNG);

// id khóa trên địa chỉ, ví dụ /api/nguoi-cung-cap/khoa-hoc/12
export const schemaIdKhoaHoc = z.object({
  id: z.string().regex(/^[1-9]\d{0,9}$/, SAI_CHUNG).transform(Number),
});

// Mỗi bài trong danh sách mong muốn sau khi sửa: bài cũ có id, bài mới không có id. Bài cũ chỉ gửi ma_file_tam
// khi thay file. doi_so_thu_tu = true khi người cung cấp chủ động đổi số của bài đó (kế hoạch Phần 8 câu K3).
const chungBai = {
  id: oId.optional(),
  ten_bai_hoc: oTenBai,
  so_thu_tu: oSoThuTu,
  doi_so_thu_tu: z.boolean({ error: SAI_CHUNG }).optional().default(false),
};
const schemaBaiSua = z.discriminatedUnion(
  'loai',
  [
    z.object({ ...chungBai, loai: z.literal(LOAI_BAI_HOC.VIDEO), ma_file_tam: oMaFileTam.nullish() }),
    z.object({ ...chungBai, loai: z.literal(LOAI_BAI_HOC.TAI_LIEU), ma_file_tam: oMaFileTam.nullish() }),
    z.object({
      ...chungBai,
      loai: z.literal(LOAI_BAI_HOC.TRAC_NGHIEM),
      thoi_gian_lam_bai: oThoiGianLamBai,
      cau_hoi: oCacCauHoi,
    }),
  ],
  { error: SAI_CHUNG },
);

// Lý do xóa bài: bắt buộc khi khóa đã có người mua (máy chủ kiểm ở quanLyKhoaHoc.xuLy.js), tối đa 255 ký tự
const schemaBaiXoa = z.object({
  id: oId,
  ly_do_xoa: z
    .string({ error: QUA_DAI })
    .trim()
    .refine((v) => soKyTu(v) <= LY_DO_XOA_BAI_TOI_DA, QUA_DAI)
    .nullish()
    .transform((v) => v || null),
});

export const schemaDangThayDoi = z
  .object({
    thong_tin: z
      .object({ ...cacOThongTin, xoa_anh_bia: z.boolean({ error: SAI_CHUNG }).optional().default(false) })
      .superRefine(kiemDanhMuc),
    bai_hoc: z.array(schemaBaiSua, { error: SAI_CHUNG }).min(SO_BAI_TOI_THIEU, SAI_CHUNG).max(SO_BAI_TOI_DA, SAI_CHUNG),
    bai_xoa: z.array(schemaBaiXoa, { error: SAI_CHUNG }).default([]),
    // Trạng thái khóa lúc mở trang, để biết khóa vừa bị admin ẩn hoặc gỡ trong lúc đang sửa (mục 8.4)
    trang_thai_luc_mo: z.object(
      {
        trang_thai: z.enum(Object.values(TRANG_THAI_KHOA_HOC), { error: SAI_CHUNG }),
        bi_an_boi: z.enum(Object.values(BI_AN_BOI), { error: SAI_CHUNG }).nullable(),
      },
      { error: SAI_CHUNG },
    ),
    cam_ket: z.literal(true, { error: SAI_CHUNG }),
  })
  .superRefine((d, ctx) => {
    kiemThuTuBai(d.bai_hoc, ctx);
    // Mỗi bài cũ chỉ xuất hiện một lần, hoặc trong bai_hoc hoặc trong bai_xoa
    const cacId = [...d.bai_hoc.filter((b) => b.id).map((b) => b.id), ...d.bai_xoa.map((b) => b.id)];
    if (new Set(cacId).size !== cacId.length) ctx.addIssue({ code: 'custom', path: ['bai_hoc'], message: SAI_CHUNG });
    // Bài mới (không có id) loại video, tài liệu phải có file tạm
    if (d.bai_hoc.some((b) => !b.id && b.loai !== LOAI_BAI_HOC.TRAC_NGHIEM && !b.ma_file_tam)) {
      ctx.addIssue({ code: 'custom', path: ['bai_hoc'], message: SAI_CHUNG });
    }
  });

export const schemaDangLai = z.object({ cam_ket: z.literal(true, { error: SAI_CHUNG }) });
