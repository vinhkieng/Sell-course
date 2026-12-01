// Luật ghi nhớ link giới thiệu (Phần 11 mục 11.5): khi nào ghi, khi nào ghi đè, giữ cookie gọn.
import { TRANG_THAI_KHOA_HOC } from '../../constants/trangThai.js';
import { HIEU_LUC_LINK_GIOI_THIEU_GIO } from '../../constants/nghiepVu.js';
import { SO_MUC_GHI_NHO_TOI_DA } from '../../lib/ghiNhoGioiThieu.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';
import * as heThongRepo from '../../repositories/heThongRepository.js';

// ==========================================
// CHỨC NĂNG: GHI NHỚ LINK GIỚI THIỆU (Phần 11 mục 11.5)
// ghiNhoCu: { id khóa: { ma, luc } } đọc từ cookie. Trả ghi nhớ mới để ghi lại cookie, hoặc null khi bỏ qua
// (dữ liệu sai dạng, khóa không mua được lúc này, mã không thuộc tài khoản nào, hoặc không được ghi đè).
// ==========================================
export async function ghiNho(ghiNhoCu, { id_khoa_hoc: idKhoaHoc, ma }) {
  if (idKhoaHoc === null || ma === null) return null;

  // ==========================================
  // BƯỚC 1: KHÓA PHẢI ĐANG BÁN
  // Chỉ ghi khi khóa 'Đang bán', chưa xóa và người cung cấp không bị khóa tài khoản (kế hoạch Phần 11 câu N2).
  // ==========================================
  const khoa = await khoaHocRepo.timChiTiet(idKhoaHoc);
  if (!khoa || khoa.da_xoa || khoa.trang_thai !== TRANG_THAI_KHOA_HOC.DANG_BAN || khoa.nguoi_cung_cap_bi_khoa) {
    return null;
  }

  // ==========================================
  // BƯỚC 2: MÃ PHẢI THUỘC MỘT TÀI KHOẢN
  // Kể cả tài khoản đang bị khóa (kế hoạch câu N3). Lưu mã đúng như trong cơ sở dữ liệu.
  // ==========================================
  const taiKhoan = await nguoiDungRepo.timTheoMaGioiThieu(ma);
  if (!taiKhoan) return null;

  // ==========================================
  // BƯỚC 3: LUẬT GHI ĐÈ CHO CÙNG MỘT KHÓA
  // Link của chủ khóa luôn ghi đè. Link người khác chỉ ghi đè khi chưa có ghi nhớ, ghi nhớ đang có không phải
  // của chủ khóa, hoặc đã quá 24 giờ. Giờ lấy từ MySQL (Phần 13 mục 13.4).
  // ==========================================
  const { bay_gio: bayGio, moc } = await heThongRepo.layGioVaMoc(HIEU_LUC_LINK_GIOI_THIEU_GIO);
  const cu = ghiNhoCu[idKhoaHoc];
  const duocGhiDe =
    taiKhoan.ma_gioi_thieu === khoa.ma_nguoi_cung_cap || !cu || cu.ma !== khoa.ma_nguoi_cung_cap || cu.luc <= moc;
  if (!duocGhiDe) return null;

  // ==========================================
  // BƯỚC 4: GIỮ COOKIE GỌN
  // Bỏ các mục đã quá 24 giờ; quá 40 mục thì giữ 40 mục ghi gần nhất (kế hoạch câu K2).
  // ==========================================
  const conHan = Object.entries(ghiNhoCu).filter(([id, muc]) => id !== String(idKhoaHoc) && muc.luc > moc);
  conHan.push([String(idKhoaHoc), { ma: taiKhoan.ma_gioi_thieu, luc: bayGio }]);
  conHan.sort((a, b) => (a[1].luc < b[1].luc ? 1 : a[1].luc > b[1].luc ? -1 : 0));
  return Object.fromEntries(conHan.slice(0, SO_MUC_GHI_NHO_TOI_DA));
}
