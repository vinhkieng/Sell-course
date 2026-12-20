// Nhận yêu cầu đổi Gmail hai bước (Phần 5 mục 5.5) và trả kết quả.
import { dauPhien } from '../../lib/luotDoiTaiKhoan.js';
import * as xuLy from './doiGmail.xuLy.js';

// ==========================================
// CHỨC NĂNG: XEM ĐANG Ở BƯỚC NÀO (Phần 5)
// Trang gọi lúc mở hoặc tải lại. Trả { buoc, da_gui_ma, gmail_che, giay_cho_gui_lai }.
// ==========================================
export function xem(req, res) {
  res.json(xuLy.xemLuot(req.nguoiDung, dauPhien(req)));
}

// ==========================================
// CHỨC NĂNG: GỬI MÃ TỚI GMAIL HIỆN TẠI (Phần 5)
// Dùng cho cả nút "Gửi mã" và "Gửi lại mã". Trả như đường xem.
// ==========================================
export async function guiMaGmailCu(req, res) {
  res.json(await xuLy.guiMaGmailCu(req.nguoiDung, dauPhien(req)));
}

// ==========================================
// CHỨC NĂNG: ĐỔI GMAIL, BƯỚC 1 (Phần 5)
// Giao mã 6 số cho phần luật so; đúng thì trả 200 để trang sang bước 2.
// ==========================================
export async function xacNhanGmailCu(req, res) {
  await xuLy.xacNhanGmailCu(req.nguoiDung.id, dauPhien(req), req.validated.body.ma);
  res.status(200).end();
}

// ==========================================
// CHỨC NĂNG: ĐỔI GMAIL, BƯỚC 2 (Phần 5)
// Giao Gmail mới cho phần luật; đổi xong trả 200.
// ==========================================
export async function doiGmail(req, res) {
  await xuLy.doiGmail(req.nguoiDung, dauPhien(req), req.validated.body.gmail);
  res.status(200).end();
}

// ==========================================
// CHỨC NĂNG: HỦY ĐỔI GMAIL GIỮA CHỪNG (Phần 5)
// Bấm "Quay lại hồ sơ": lần sau làm lại từ bước 1.
// ==========================================
export function huy(req, res) {
  xuLy.huyDoiGmail(req.nguoiDung.id);
  res.status(200).end();
}
