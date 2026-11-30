// Việc làm một lần khi máy chủ khởi động (gọi từ server.js).
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import config from '../config.js';
import logger from './logger.js';

// Các thư mục con trong backend/luu_tru (Phần chung C12). Thư mục luu_tru/tam/<id_nguoi_cung_cap>
// do Phần 7 tạo khi cần.
export const THU_MUC_CON = [
  'video',
  'tai_lieu',
  'anh_bia',
  'anh_dai_dien',
  'anh_banner',
  'tam',
  'kho_luu_tru',
  'noi_dung',
];

export async function taoThuMucLuuTru() {
  for (const ten of THU_MUC_CON) {
    await fs.mkdir(path.join(config.thuMucLuuTru, ten), { recursive: true });
  }
}

async function daCoFile(duongDan) {
  try {
    await fs.access(duongDan);
    return true;
  } catch {
    return false;
  }
}

// Chưa có file chinh_sach.json thì chép file mặc định sang (Phần 1 mục 1.3).
// Đã có thì giữ nguyên, không ghi đè nội dung admin đã sửa.
export async function chepChinhSachMacDinh() {
  if (await daCoFile(config.duongDanChinhSach)) return false;
  await fs.mkdir(path.dirname(config.duongDanChinhSach), { recursive: true });
  await fs.copyFile(config.duongDanChinhSachMacDinh, config.duongDanChinhSach);
  logger.info('Đã chép nội dung Chính sách mặc định vào luu_tru/noi_dung/chinh_sach.json');
  return true;
}

// Chưa có file banner.json thì chép các ảnh banner mặc định sang luu_tru/anh_banner (đặt tên uuid như mọi file
// trên máy chủ, Phần chung C12) rồi ghi banner.json trỏ tới các ảnh đó (Phần 9 mục 9.5). Đã có thì giữ nguyên.
export async function chepBannerMacDinh() {
  if (await daCoFile(config.duongDanBanner)) return false;
  const { cac_banner: cacBanner } = JSON.parse(
    await fs.readFile(path.join(config.thuMucMacDinh, 'banner.json'), 'utf8'),
  );
  await fs.mkdir(path.join(config.thuMucLuuTru, 'anh_banner'), { recursive: true });
  for (const banner of cacBanner) {
    const tenMoi = `${randomUUID()}${path.extname(banner.anh)}`;
    await fs.copyFile(
      path.join(config.thuMucMacDinh, 'anh_banner', banner.anh),
      path.join(config.thuMucLuuTru, 'anh_banner', tenMoi),
    );
    banner.anh = `anh_banner/${tenMoi}`;
  }
  await fs.mkdir(path.dirname(config.duongDanBanner), { recursive: true });
  await fs.writeFile(config.duongDanBanner, JSON.stringify({ cac_banner: cacBanner }, null, 2));
  logger.info('Đã chép banner trang chủ mặc định vào luu_tru/noi_dung/banner.json và luu_tru/anh_banner');
  return true;
}
