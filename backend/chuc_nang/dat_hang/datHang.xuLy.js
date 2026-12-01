// Luật đặt hàng (Phần 13 mục 13.3, 13.4): xem trước đơn, kiểm tra lại và tạo đơn, chốt nguồn bán, dựng đường dẫn VNPay.
import { withTransaction } from '../../database/db.js';
import { loi400, loi409 } from '../../lib/httpError.js';
import { dungMaDon, maGuiVnpay } from '../../lib/maDon.js';
import * as vnpay from '../../lib/vnpay.js';
import { NGUON_BAN } from '../../constants/trangThai.js';
import {
  MUC_CHIA_GIOI_THIEU,
  MUC_CHIA_MAC_DINH,
  HIEU_LUC_LINK_GIOI_THIEU_GIO,
} from '../../constants/nghiepVu.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';
import * as congThanhToanRepo from '../../repositories/congThanhToanRepository.js';
import * as heThongRepo from '../../repositories/heThongRepository.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO
// ==========================================
export const THIEU_HO_SO = 'Hồ sơ của bạn còn thiếu họ tên hoặc số điện thoại. Vui lòng cập nhật hồ sơ để thanh toán.';
const DON_THAY_DOI = 'Đơn hàng có thay đổi, vui lòng xem lại trước khi thanh toán.';

const hoSoDu = (nguoiDung) => Boolean(nguoiDung.ho_ten?.trim() && nguoiDung.so_dien_thoai);

// Thông tin khóa trả ra trang (không có mã giới thiệu của người cung cấp)
const thongTinKhoa = (k) => ({ id: k.id, ten_khoa_hoc: k.ten_khoa_hoc, anh_bia: k.anh_bia, gia_ban: k.gia_ban });

// ==========================================
// DÙNG CHUNG: CHIA KHÓA MUA ĐƯỢC VÀ KHÓA BỊ BỎ
// Giữ thứ tự id gửi lên. Mua được: 'Đang bán', chưa xóa, người cung cấp không bị khóa, học viên chưa có quyền học.
// Bị bỏ kèm lý do 'khong_con_ban' (kể cả khóa đã xóa) hoặc 'da_so_huu'. id không có thì bỏ, không báo (câu U7).
// ==========================================
async function chiaKhoa(ids, idHocVien, conn, khoaDong) {
  const cacKhoa = await khoaHocRepo.layKhoaDeDat(ids, idHocVien, conn, khoaDong);
  const theoId = new Map(cacKhoa.map((k) => [k.id, k]));
  const muaDuoc = [];
  const biBo = [];
  for (const id of ids) {
    const k = theoId.get(id);
    if (!k) continue;
    const tinhTrang = k.da_xoa ? 'khong_con_ban' : k.tinh_trang;
    if (tinhTrang === 'mua_duoc') muaDuoc.push(k);
    else biBo.push({ id: k.id, ten_khoa_hoc: k.ten_khoa_hoc, ly_do: tinhTrang });
  }
  return { muaDuoc, biBo };
}

// ==========================================
// DÙNG CHUNG: CHỐT NGUỒN BÁN VÀ MỨC CHIA (Phần 13 mục 13.4)
// Ghi nhớ còn trong 24 giờ: mã của chủ khóa thì 'Giới thiệu' 90; mã của người khác (không phải người mua) thì
// 'Học viên giới thiệu' 60. Còn lại 'Tự nhiên' 60. moc: giờ MySQL 24 giờ trước, cùng dạng với "luc" trong cookie.
// ==========================================
function chotNguonBan(khoa, ghiNho, moc, maNguoiMua) {
  const ghi = ghiNho[khoa.id];
  if (ghi && ghi.luc > moc) {
    if (ghi.ma === khoa.ma_nguoi_cung_cap) return { nguon_ban: NGUON_BAN.GIOI_THIEU, ti_le_chia: MUC_CHIA_GIOI_THIEU };
    if (ghi.ma !== maNguoiMua) return { nguon_ban: NGUON_BAN.HOC_VIEN_GIOI_THIEU, ti_le_chia: MUC_CHIA_MAC_DINH };
  }
  return { nguon_ban: NGUON_BAN.TU_NHIEN, ti_le_chia: MUC_CHIA_MAC_DINH };
}

// ==========================================
// CHỨC NĂNG: XEM TRƯỚC ĐƠN (Phần 13 mục 13.3)
// Thông tin người đặt từ hồ sơ, hồ sơ đủ chưa, khóa mua được với giá hiện tại, khóa bị bỏ kèm lý do, tên cổng.
// ==========================================
export async function xemTruoc(nguoiDung, ids) {
  const [{ muaDuoc, biBo }, cong] = await Promise.all([
    chiaKhoa(ids, nguoiDung.id_hoc_vien),
    congThanhToanRepo.layMacDinh(),
  ]);
  return {
    nguoi_dat: { ho_ten: nguoiDung.ho_ten, gmail: nguoiDung.gmail, so_dien_thoai: nguoiDung.so_dien_thoai },
    ho_so_du: hoSoDu(nguoiDung),
    khoa_hoc: muaDuoc.map(thongTinKhoa),
    khoa_bi_bo: biBo,
    ten_cong: cong.ten,
  };
}

// ==========================================
// CHỨC NĂNG: TẠO ĐƠN (Phần 13 mục 13.4)
// Kiểm cấu hình VNPay và hồ sơ trước, rồi kiểm lại từng khóa trong một giao dịch. Có khóa thay đổi thì 409
// "Đơn hàng có thay đổi, vui lòng xem lại trước khi thanh toán." kèm danh sách mới, chưa tạo đơn.
// Hồ sơ thiếu: 400 "Hồ sơ của bạn còn thiếu họ tên hoặc số điện thoại. Vui lòng cập nhật hồ sơ để thanh toán."
// ==========================================
export async function taoDon(nguoiDung, { khoa, ghi_chu: ghiChu }, ghiNho, ip) {
  // ==========================================
  // BƯỚC 1: CẤU HÌNH VNPAY VÀ HỒ SƠ
  // ==========================================
  vnpay.kiemCauHinh();
  if (!hoSoDu(nguoiDung)) throw loi400(THIEU_HO_SO, { ma: 'THIEU_HO_SO' });
  const idHocVien = nguoiDung.id_hoc_vien;
  const { moc } = await heThongRepo.layGioVaMoc(HIEU_LUC_LINK_GIOI_THIEU_GIO);

  const idDon = await withTransaction(async (conn) => {
    // ==========================================
    // BƯỚC 2: KHÓA DÒNG VÀ KIỂM LẠI TỪNG KHÓA
    // Khóa dòng học viên rồi các dòng khóa học (kế hoạch câu K6). Khóa bị bỏ, id không có hoặc giá khác giá
    // học viên đang thấy thì báo 409 kèm danh sách mới.
    // ==========================================
    await donHangRepo.khoaDongHocVien(idHocVien, conn);
    const { muaDuoc, biBo } = await chiaKhoa(
      khoa.map((k) => k.id),
      idHocVien,
      conn,
      true,
    );
    const giaDangThay = new Map(khoa.map((k) => [k.id, k.gia]));
    const doiGia = muaDuoc
      .filter((k) => k.gia_ban !== giaDangThay.get(k.id))
      .map((k) => ({ id: k.id, gia_cu: giaDangThay.get(k.id), gia_moi: k.gia_ban }));
    if (muaDuoc.length !== khoa.length || doiGia.length > 0) {
      throw loi409(DON_THAY_DOI, {
        ma: 'DON_THAY_DOI',
        them: { khoa_hoc: muaDuoc.map(thongTinKhoa), khoa_bi_bo: biBo, doi_gia: doiGia },
      });
    }

    // ==========================================
    // BƯỚC 3: GHI ĐƠN
    // Đơn chờ cũ thành 'Hết hạn'; mỗi khóa một dòng chi tiết chụp tên, giá, nguồn bán và mức chia.
    // ==========================================
    await donHangRepo.hetHanDonChoCuaHocVien(idHocVien, conn);
    return donHangRepo.themDon(
      {
        idHocVien,
        tongTien: muaDuoc.reduce((tong, k) => tong + k.gia_ban, 0),
        ghiChu,
        cacDong: muaDuoc.map((k) => ({
          id_khoa_hoc: k.id,
          ten_khoa_hoc: k.ten_khoa_hoc,
          gia: k.gia_ban,
          ...chotNguonBan(k, ghiNho, moc, nguoiDung.ma_gioi_thieu),
        })),
      },
      conn,
    );
  });

  // ==========================================
  // BƯỚC 4: DỰNG ĐƯỜNG DẪN THANH TOÁN VNPAY (mục 13.5)
  // ==========================================
  const don = await donHangRepo.docDeGuiCong(idDon);
  const maGui = maGuiVnpay(dungMaDon(don.id, don.ngay_ma_don));
  return { duong_dan_thanh_toan: vnpay.dungDuongDanThanhToan({ ...don, ma_gui: maGui }, ip) };
}
