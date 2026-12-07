// Luật đọc nội dung trang Chính sách. Nội dung nằm trong file chinh_sach.json, không nằm trong database (Phần 1 mục 1.3).
import { z } from 'zod';
import config from '../../config.js';
import { docJson } from '../../lib/ghiFileJson.js';
import logger from '../../lib/logger.js';

// ==========================================
// DÙNG CHUNG: ĐỌC FILE CHÍNH SÁCH (Phần 1 mục 1.3, Phần 24 mục 24.5)
// Trả { phien_ban, cap_nhat_luc, cac_dieu: [{ ten, noi_dung }] } đúng như trong file.
// File hỏng hoặc không đọc được: ghi nhật ký và dùng file mặc định backend/du_lieu_mac_dinh/chinh_sach.json.
// ==========================================
const schemaFile = z.object({
  phien_ban: z.number().int().min(1),
  cap_nhat_luc: z.string().nullable(),
  cac_dieu: z.array(z.object({ ten: z.string(), noi_dung: z.string() })).min(1),
});

export async function docFileChinhSach() {
  try {
    return schemaFile.parse(await docJson(config.duongDanChinhSach));
  } catch {
    logger.error('File chinh_sach.json hỏng hoặc không đọc được, dùng file mặc định');
    return docJson(config.duongDanChinhSachMacDinh);
  }
}

// File không lưu số điều: số là thứ tự của điều trong danh sách
export const coSoDieu = (cacDieu) => cacDieu.map((dieu, i) => ({ so: i + 1, ten: dieu.ten, noi_dung: dieu.noi_dung }));

// ==========================================
// CHỨC NĂNG: XEM CHÍNH SÁCH (Phần 1)
// Trả { cac_dieu: [{ so, ten, noi_dung }], cap_nhat_luc }.
// ==========================================
export async function docChinhSach() {
  const { cac_dieu: cacDieu, cap_nhat_luc: capNhatLuc } = await docFileChinhSach();
  return { cac_dieu: coSoDieu(cacDieu), cap_nhat_luc: capNhatLuc };
}
