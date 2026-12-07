// Lịch sử thay đổi của nội dung nằm trong file (chính sách Phần 24, banner Phần 25): thêm dòng, đọc từng trang kèm tên người.
// File dạng { "cac_dong": [ { "thoi_diem", "id_nguoi_dung", "hanh_dong" } ] }, dòng mới thêm vào cuối, không bao giờ xóa dòng.
import fs from 'node:fs/promises';
import path from 'node:path';
import { docJson, ghiJsonAnToan, xepHang } from './ghiFileJson.js';
import logger from './logger.js';
import * as nguoiDungRepo from '../repositories/nguoiDungRepository.js';
import { SO_DONG_QUAN_TRI_MOI_TRANG as SO_DONG } from '../constants/nghiepVu.js';

// Giờ Việt Nam hiện tại dạng 2026-12-07T14:05:09+07:00, theo giờ Node vì nội dung nằm trong file (ngoại lệ Phần chung C10)
export function gioVietNamHienTai() {
  const phan = {};
  const dinhDang = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  for (const { type, value } of dinhDang.formatToParts(new Date())) phan[type] = value;
  return `${phan.year}-${phan.month}-${phan.day}T${phan.hour}:${phan.minute}:${phan.second}+07:00`;
}

// Đọc các dòng lịch sử. Chưa có file thì rỗng. File hỏng: ghi nhật ký, đổi tên file hỏng thành
// <tên>.hong-yyyymmdd-HHmmss.json (giữ lại để xem bằng tay) rồi bắt đầu lại từ rỗng (Phần 24 mục 24.5, Phần 25 mục 25.5).
async function docCacDong(duongDan) {
  let duLieu = null;
  try {
    duLieu = await docJson(duongDan);
  } catch (loi) {
    if (loi.code === 'ENOENT') return [];
  }
  if (Array.isArray(duLieu?.cac_dong)) return duLieu.cac_dong;
  const dauGio = gioVietNamHienTai().slice(0, 19).replace(/-|:/g, '').replace('T', '-');
  const tenHong = duongDan.replace(/\.json$/, `.hong-${dauGio}.json`);
  await fs.rename(duongDan, tenHong);
  logger.error(`File lịch sử hỏng, đã đổi tên thành ${path.basename(tenHong)} và bắt đầu file mới`);
  return [];
}

// Thêm một dòng. Chỉ gọi bên trong lượt xếp hàng của file nội dung, ngay sau khi ghi xong nội dung (kế hoạch câu K1).
export async function themDong(duongDan, idNguoiDung, hanhDong) {
  const cacDong = await docCacDong(duongDan);
  cacDong.push({ thoi_diem: gioVietNamHienTai(), id_nguoi_dung: idNguoiDung, hanh_dong: hanhDong });
  await ghiJsonAnToan(duongDan, { cac_dong: cacDong });
}

// Một trang lịch sử, mới nhất ở trên, 20 dòng mỗi trang (Phần chung C16). Đọc trong cùng hàng đợi với việc ghi
// (khoaHang là đường dẫn file nội dung) để không đổi tên file hỏng chồng lên lúc đang ghi.
// Tên người tra lúc hiện, dạng "Họ tên (tên đăng nhập)" (Phần chung C10).
export async function docTrang(duongDan, khoaHang, trang) {
  const cacDong = (await xepHang(khoaHang, () => docCacDong(duongDan))).toReversed();
  const trangNay = cacDong.slice((trang - 1) * SO_DONG, trang * SO_DONG);
  const ten = await nguoiDungRepo.layTenKemDangNhap([...new Set(trangNay.map((d) => d.id_nguoi_dung))]);
  return {
    tong: cacDong.length,
    trang,
    lich_su: trangNay.map((d) => ({
      thoi_diem: d.thoi_diem,
      nguoi_thuc_hien: ten.get(d.id_nguoi_dung) ?? null,
      hanh_dong: d.hanh_dong,
    })),
  };
}
