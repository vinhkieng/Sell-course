// Nhận yêu cầu lấy ảnh bìa, ảnh đại diện hoặc ảnh banner trang chủ và trả file ảnh (Phần chung C12, Phần 9).
import path from 'node:path';
import config from '../../config.js';
import { loi404 } from '../../lib/httpError.js';

const THU_MUC_ANH = new Set(['anh_bia', 'anh_dai_dien', 'anh_banner']);
// Tên file máy chủ tự đặt: uuid kèm đuôi. Chặn luôn "../" vì không khớp mẫu.
export const MAU_TEN_ANH = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png)$/;

// ==========================================
// CHỨC NĂNG: LẤY ẢNH (Phần chung C12)
// Chỉ trả file trong ba thư mục anh_bia, anh_dai_dien, anh_banner; tên file phải đúng mẫu uuid kèm đuôi jpg hoặc png.
// Sai thư mục, sai tên hoặc không có file thì trả 404.
// ==========================================
export function layAnh(req, res, next) {
  const { thuMuc, tenFile } = req.params;
  if (!THU_MUC_ANH.has(thuMuc) || !MAU_TEN_ANH.test(tenFile)) throw loi404();
  res.sendFile(path.join(config.thuMucLuuTru, thuMuc, tenFile), (loi) => {
    if (loi && !res.headersSent) next(loi404());
  });
}
