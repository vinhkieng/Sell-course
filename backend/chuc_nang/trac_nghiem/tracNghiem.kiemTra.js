// Luật kiểm dữ liệu gửi lên khi học viên làm bài trắc nghiệm (Phần 15 mục 15.5).
import { z } from 'zod';
import { DAP_AN } from '../../constants/trangThai.js';
import { SO_CAU_TOI_DA } from '../../constants/nghiepVu.js';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaIdBaiHoc } from '../trang_hoc/trangHoc.kiemTra.js';

// /api/bai-hoc/34/...: dùng lại luật id của trang học
export { schemaIdBaiHoc };

// Mã lượt trang đang làm (kế hoạch Phần 15 câu U6)
const idLuot = z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).positive(SAI_CHUNG);

// PUT /api/bai-hoc/34/lam-bai/cau-tra-loi: { id_luot, so_thu_tu, lua_chon: "A" | "B" | "C" | "D" }
export const schemaCauTraLoi = z.object({
  id_luot: idLuot,
  so_thu_tu: z.number({ error: SAI_CHUNG }).int(SAI_CHUNG).min(1, SAI_CHUNG).max(SO_CAU_TOI_DA, SAI_CHUNG),
  lua_chon: z.enum(DAP_AN, { error: SAI_CHUNG }),
});

// POST /api/bai-hoc/34/lam-bai/nop: { id_luot }
export const schemaNop = z.object({ id_luot: idLuot });
