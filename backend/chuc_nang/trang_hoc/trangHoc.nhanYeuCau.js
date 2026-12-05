// Nhận yêu cầu của trang học và hồ sơ học viên (Phần 14 mục 14.8), trả kết quả hoặc gửi file video, PDF.
import path from 'node:path';
import config from '../../config.js';
import { LOAI_BAI_HOC } from '../../constants/trangThai.js';
import { loi404 } from '../../lib/httpError.js';
import * as xuLy from './trangHoc.xuLy.js';

// ==========================================
// CHỨC NĂNG: VÀO HỌC (mục 14.3)
// Trả { id_bai_hoc } hoặc { khong_kha_dung: true }.
// ==========================================
export async function vaoHoc(req, res) {
  res.json(await xuLy.vaoHoc(req.validated.params.id, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: MỞ MỘT BÀI (mục 14.3, 14.8)
// Trả dữ liệu trang học; không được mở bài thì 404 kèm mã CAN_MUA_KHOA_HOC.
// ==========================================
export async function moBai(req, res) {
  const { id, idBai } = req.validated.params;
  res.json(await xuLy.moBai(id, idBai, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: GHI VỊ TRÍ XEM VIDEO (mục 14.5)
// Trả { da_hoc_xong } của bài sau khi ghi.
// ==========================================
export async function ghiViTri(req, res) {
  res.json(await xuLy.ghiViTri(req.validated.params.id, req.validated.body.giay, req.nguoiDung));
}

// ==========================================
// DÙNG CHUNG: GỬI FILE TRONG LUU_TRU (Phần chung C12; Phần 19 dùng lại cho admin xem bài và file cũ)
// res.sendFile tự đọc tiêu đề Range và trả 206 kèm Content-Range để tua được. Cache-Control: private để máy trung gian
// không giữ bản sao. Thiếu file thì 404; trình duyệt bỏ dở giữa chừng (khi tua) thì bỏ qua.
// ==========================================
export function guiFile(res, next, duongDan, tenTaiVe) {
  const tuyChon = { cacheControl: false, headers: { 'Cache-Control': 'private' } };
  const xongGui = (loi) => {
    if (loi && !res.headersSent) next(loi404());
  };
  const duongDanDayDu = path.join(config.thuMucLuuTru, duongDan);
  if (tenTaiVe) res.download(duongDanDayDu, tenTaiVe, tuyChon, xongGui);
  else res.sendFile(duongDanDayDu, tuyChon, xongGui);
}

// ==========================================
// CHỨC NĂNG: PHÁT VIDEO VÀ TÀI LIỆU (mục 14.6)
// Không được mở bài này thì 404. Tài liệu có ?tai_ve=1 thì trả kèm tiêu đề tải về với tên file gốc.
// ==========================================
export async function phatVideo(req, res, next) {
  const file = await xuLy.layFileBai(req.validated.params.id, LOAI_BAI_HOC.VIDEO, req.nguoiDung);
  guiFile(res, next, file.duongDan);
}

export async function phatTaiLieu(req, res, next) {
  const file = await xuLy.layFileBai(req.validated.params.id, LOAI_BAI_HOC.TAI_LIEU, req.nguoiDung);
  guiFile(res, next, file.duongDan, req.validated.query.tai_ve ? file.tenFile : null);
}

// ==========================================
// CHỨC NĂNG: KHÓA HỌC CỦA TÔI VÀ TIẾN ĐỘ HỌC (mục 14.7)
// ==========================================
export async function khoaHocCuaToi(req, res) {
  res.json(await xuLy.layKhoaHocCuaToi(req.nguoiDung));
}
