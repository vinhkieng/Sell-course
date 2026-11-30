// Luật của trang chủ (Phần 9): gom dữ liệu các khối và đọc danh sách banner từ file banner.json.
import fs from 'node:fs/promises';
import { z } from 'zod';
import config from '../../config.js';
import { SO_KHOA_TRANG_CHU, SO_CHUYEN_GIA_TRANG_CHU } from '../../constants/nghiepVu.js';
import { MAU_TEN_ANH } from '../lay_anh/layAnh.nhanYeuCau.js';
import logger from '../../lib/logger.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as danhMucRepo from '../../repositories/danhMucRepository.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';
import * as nguoiCungCapRepo from '../../repositories/nguoiCungCapRepository.js';

// ==========================================
// CHỨC NĂNG: DỮ LIỆU TRANG CHỦ (Phần 9 mục 9.3, 9.4)
// Ba con số, danh mục (giống menu "Danh mục"), 4 khóa nhiều học viên nhất, 4 khóa mới nhất (kèm cờ đăng trong
// 7 ngày qua) và 6 chuyên gia. Chỉ tính khóa 'Đang bán', chưa xóa, người cung cấp không bị khóa.
// ==========================================
export async function layDuLieuTrangChu() {
  const [hocVien, khoaHoc, nguoiCungCap, danhMuc, noiBat, moiNhat, chuyenGia] = await Promise.all([
    donHangRepo.demHocVienDaMua(),
    khoaHocRepo.demKhoaCongKhai(),
    nguoiCungCapRepo.demCoKhoaDangBan(),
    danhMucRepo.layMenu(),
    khoaHocRepo.layTheKhoaHoc('nhieu_hoc_vien', SO_KHOA_TRANG_CHU),
    khoaHocRepo.layTheKhoaHoc('moi_nhat', SO_KHOA_TRANG_CHU),
    nguoiCungCapRepo.layChuyenGia(SO_CHUYEN_GIA_TRANG_CHU),
  ]);
  return {
    so_lieu: { hoc_vien: hocVien, khoa_hoc: khoaHoc, nguoi_cung_cap: nguoiCungCap },
    danh_muc: danhMuc,
    khoa_noi_bat: noiBat.map(theKhoaHoc),
    khoa_moi_nhat: moiNhat.map(theKhoaHoc),
    chuyen_gia: chuyenGia.map((ng) => ({
      id: ng.id,
      ho_ten: ng.ho_ten,
      // Ảnh lấy qua GET /api/anh (Phần chung C12)
      anh_dai_dien: ng.anh_dai_dien ? `/api/anh/${ng.anh_dai_dien}` : null,
      tong_hoc_vien: ng.tong_hoc_vien,
    })),
  };
}

// ==========================================
// DÙNG CHUNG: DỮ LIỆU MỘT THẺ KHÓA HỌC
// Đổi cờ "đăng trong 7 ngày qua" (MySQL trả 0 hoặc 1) thành đúng hoặc sai.
// ==========================================
function theKhoaHoc(khoa) {
  return { ...khoa, la_moi: khoa.la_moi === 1 };
}

// ==========================================
// CHỨC NĂNG: DANH SÁCH BANNER (Phần 9 mục 9.3, 9.5)
// Đọc luu_tru/noi_dung/banner.json, bỏ qua mục sai (ảnh không đúng mẫu tên, địa chỉ không phải đường dẫn nội bộ
// bắt đầu bằng một dấu "/"), sắp theo thứ tự. File hỏng thì để lỗi lên bộ xử lý lỗi (trả 500).
// ==========================================
const schemaBanner = z.object({
  anh: z.string().refine((anh) => anh.startsWith('anh_banner/') && MAU_TEN_ANH.test(anh.slice('anh_banner/'.length))),
  duong_dan: z.string().regex(/^\/(?![/\\])/),
  thu_tu: z.number().int(),
  chu_thay_the: z.string().trim().min(1),
});

export async function layBanner() {
  const { cac_banner: cacBanner } = JSON.parse(await fs.readFile(config.duongDanBanner, 'utf8'));
  const hopLe = [];
  for (const banner of cacBanner) {
    const kq = schemaBanner.safeParse(banner);
    if (kq.success) hopLe.push(kq.data);
    else logger.warn('Bỏ qua một banner sai trong banner.json');
  }
  return {
    cac_banner: hopLe
      .sort((a, b) => a.thu_tu - b.thu_tu)
      .map((b) => ({ anh: `/api/anh/${b.anh}`, duong_dan: b.duong_dan, chu_thay_the: b.chu_thay_the })),
  };
}
