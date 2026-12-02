// Luật của trang học (Phần 14): ai mở được bài nào, vào học, ghi tiến độ khi mở bài và khi xem video,
// file nào được phát cho ai, và hai danh sách "Khóa học của tôi", "Tiến độ học" của hồ sơ học viên.
import { withTransaction } from '../../database/db.js';
import { LOAI_BAI_HOC, TRANG_THAI_KHOA_HOC } from '../../constants/trangThai.js';
import { KHOANG_XEM_LIEN_MACH_GIAY, NGUONG_HOC_XONG_VIDEO_PHAN_TRAM } from '../../constants/nghiepVu.js';
import { loi404 } from '../../lib/httpError.js';
import { VAI_TRO_NGUOI_XEM as V, xetXemKhoa, tinhTienDo } from '../chi_tiet_khoa_hoc/chiTietKhoaHoc.xuLy.js';
import * as baiHocRepo from '../../repositories/baiHocRepository.js';
import * as tienDoHocRepo from '../../repositories/tienDoHocRepository.js';
import * as baoCaoKhoaHocRepo from '../../repositories/baoCaoKhoaHocRepository.js';
import * as gioHangRepo from '../../repositories/gioHangRepository.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';

// Chế độ của trang học (mục 14.8)
export const CHE_DO = Object.freeze({
  DAY_DU: 'day_du', // học viên có quyền học, có tiến độ
  HOC_THU: 'hoc_thu', // bài số 1 với người xem được trang chi tiết
  CHU_KHOA_ADMIN: 'chu_khoa_admin', // mở mọi bài, không tạo tiến độ
});

// ==========================================
// DÙNG CHUNG: CÂU BÁO
// ==========================================
const CAN_MUA = 'Bạn cần mua khóa học này để vào học.';

// ==========================================
// DÙNG CHUNG: XÉT QUYỀN MỞ MỘT BÀI (mục 14.3)
// Khóa phải xem được như trang chi tiết (Phần 11 mục 11.4). Học viên đã mua khóa bị gỡ hoặc của người cung cấp bị khóa
// thì { khongKhaDung: true }. Chủ khóa của khóa bị gỡ: 404. Bài đã xóa hoặc không thuộc khóa: 404. Trả thêm cheDo;
// cheDo null nghĩa là khóa xem được nhưng người này không được mở bài này. Phần 15 dùng lại khi học viên làm bài trắc nghiệm.
// ==========================================
export async function xetMoBai(idKhoaHoc, idBai, nguoiDung) {
  const { khoa, vaiTro, khongKhaDung } = await xetXemKhoa(idKhoaHoc, nguoiDung);
  if (khongKhaDung) return { khongKhaDung: true };
  if (vaiTro === V.CHU_KHOA && khoa.trang_thai === TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN) throw loi404();
  const cacBai = await baiHocRepo.layTheoKhoa(khoa.id);
  const bai = cacBai.find((b) => b.id === idBai);
  if (!bai) throw loi404();

  let cheDo = null;
  if (vaiTro === V.HOC_VIEN_CO_QUYEN_HOC) cheDo = CHE_DO.DAY_DU;
  else if (vaiTro === V.CHU_KHOA || vaiTro === V.ADMIN) cheDo = CHE_DO.CHU_KHOA_ADMIN;
  else if (bai.so_thu_tu === 1) cheDo = CHE_DO.HOC_THU;
  return { khoa, vaiTro, cheDo, cacBai, bai };
}

// Bài được gửi về trang: không có đường dẫn file (mục 14.8)
function thongTinBai(b, soCau) {
  return {
    id: b.id,
    so_thu_tu: b.so_thu_tu,
    ten_bai_hoc: b.ten_bai_hoc,
    loai: b.loai,
    thoi_luong: b.thoi_luong,
    thoi_gian_lam_bai: b.thoi_gian_lam_bai,
    so_cau: b.loai === LOAI_BAI_HOC.TRAC_NGHIEM ? (soCau.get(b.id) ?? 0) : null,
  };
}

// ==========================================
// CHỨC NĂNG: VÀO HỌC (mục 14.3)
// Chưa mở bài nào thì bài đầu tiên; đã mở thì bài có lần mở gần nhất (bỏ qua bài đã xóa). Khóa không khả dụng thì
// { khong_kha_dung: true }. Học viên chưa có quyền học: 404 (đường đã chặn vai trò khác).
// ==========================================
export async function vaoHoc(idKhoaHoc, nguoiDung) {
  const { khoa, vaiTro, khongKhaDung } = await xetXemKhoa(idKhoaHoc, nguoiDung);
  if (khongKhaDung) return { khong_kha_dung: true };
  if (vaiTro !== V.HOC_VIEN_CO_QUYEN_HOC) throw loi404();
  const idBai =
    (await tienDoHocRepo.baiMoGanNhat(nguoiDung.id_hoc_vien, khoa.id)) ??
    (await baiHocRepo.layTheoKhoa(khoa.id))[0]?.id;
  if (!idBai) throw loi404();
  return { id_bai_hoc: idBai };
}

// ==========================================
// CHỨC NĂNG: MỞ MỘT BÀI (mục 14.3, 14.4, 14.5, 14.8)
// Trả dữ liệu trang học theo chế độ. Không được mở bài này: 404 kèm mã CAN_MUA_KHOA_HOC và câu
// "Bạn cần mua khóa học này để vào học.".
// ==========================================
export async function moBai(idKhoaHoc, idBai, nguoiDung) {
  // ==========================================
  // BƯỚC 1: XÉT QUYỀN
  // ==========================================
  const kq = await xetMoBai(idKhoaHoc, idBai, nguoiDung);
  if (kq.khongKhaDung) return { khong_kha_dung: true };
  if (!kq.cheDo) throw loi404(CAN_MUA, { ma: 'CAN_MUA_KHOA_HOC' });
  const { khoa, vaiTro, cheDo, cacBai, bai } = kq;

  // ==========================================
  // BƯỚC 2: GHI LẦN MỞ (chỉ học viên có quyền học)
  // Bài "Học đến đây" đọc sau khi ghi nhưng bỏ qua bài đang mở, nên không phụ thuộc thứ tự (kế hoạch câu U1).
  // Bài tài liệu xong ngay khi mở.
  // ==========================================
  const idHocVien = cheDo === CHE_DO.DAY_DU ? nguoiDung.id_hoc_vien : null;
  if (idHocVien) await tienDoHocRepo.ghiLanMo(idHocVien, bai.id, bai.loai === LOAI_BAI_HOC.TAI_LIEU);

  // ==========================================
  // BƯỚC 3: LẤY DỮ LIỆU CÙNG LÚC
  // ==========================================
  const idsTracNghiem = cacBai.filter((b) => b.loai === LOAI_BAI_HOC.TRAC_NGHIEM).map((b) => b.id);
  const [dongTienDo, idHocDenDay, coPhieuCho, coTrongGio, demCau] = await Promise.all([
    idHocVien ? tienDoHocRepo.layTheoKhoa(idHocVien, khoa.id) : null,
    idHocVien ? tienDoHocRepo.baiMoGanNhat(idHocVien, khoa.id, bai.id) : null,
    idHocVien ? baoCaoKhoaHocRepo.coPhieuChoBai(idHocVien, bai.id) : false,
    vaiTro === V.HOC_VIEN_CHUA_MUA ? gioHangRepo.coTrongGio(nguoiDung.id_hoc_vien, khoa.id) : false,
    baiHocRepo.demCauHoi(idsTracNghiem),
  ]);
  const soCau = new Map(demCau.map((d) => [d.id_bai_hoc, d.so_cau]));

  // ==========================================
  // BƯỚC 4: GHÉP KẾT QUẢ
  // Bài trước, bài kế theo thứ tự trong danh sách bài chưa xóa. Tên file và dung lượng chỉ để hiện thanh công cụ
  // của bài tài liệu, không có đường dẫn file.
  // ==========================================
  const viTri = cacBai.indexOf(bai);
  const cacBaiGui = cacBai.map((b) => thongTinBai(b, soCau));
  return {
    che_do: cheDo,
    vai_tro_nguoi_xem: vaiTro,
    khoa_hoc: { id: khoa.id, ten_khoa_hoc: khoa.ten_khoa_hoc, gia_ban: khoa.gia_ban, trang_thai: khoa.trang_thai },
    bai: {
      ...cacBaiGui[viTri],
      ten_file: bai.loai === LOAI_BAI_HOC.TAI_LIEU ? bai.ten_file : null,
      dung_luong: bai.loai === LOAI_BAI_HOC.TAI_LIEU ? bai.dung_luong : null,
    },
    bai_hoc: cacBaiGui,
    bai_truoc: cacBaiGui[viTri - 1] ?? null,
    bai_ke: cacBaiGui[viTri + 1] ?? null,
    tien_do: dongTienDo && tinhTienDo(dongTienDo, cacBai.length),
    vi_tri_xem_cu: dongTienDo?.find((d) => d.id_bai_hoc === bai.id)?.vi_tri_xem_cu ?? null,
    id_bai_hoc_den_day: idHocDenDay,
    co_phieu_cho: coPhieuCho,
    co_trong_gio: coTrongGio,
  };
}

// ==========================================
// CHỨC NĂNG: GHI VỊ TRÍ XEM VIDEO (mục 14.5)
// Chỉ học viên có quyền học và chỉ bài video; còn lại 404. vi_tri_xem_cu = vị trí mới. Mốc xem liền mạch (trống coi là
// 0) lên bằng vị trí mới khi vị trí mới lớn hơn hoặc bằng mốc và cách mốc không quá 15 giây. Mốc đạt 90% thời lượng thì
// học xong; đã xong thì giữ xong. Trả { da_hoc_xong } để trang đổi ngay dấu đã học và tiến độ (kế hoạch câu S1).
// ==========================================
export async function ghiViTri(idBai, giay, nguoiDung) {
  const idKhoaHoc = await baiHocRepo.timIdKhoa(idBai);
  if (!idKhoaHoc) throw loi404();
  const kq = await xetMoBai(idKhoaHoc, idBai, nguoiDung);
  if (kq.cheDo !== CHE_DO.DAY_DU || kq.bai.loai !== LOAI_BAI_HOC.VIDEO) throw loi404();

  return withTransaction(async (conn) => {
    const cu = await tienDoHocRepo.khoaDongViTri(nguoiDung.id_hoc_vien, idBai, conn);
    const mocCu = cu.moc_luu_video ?? 0;
    const moc = giay >= mocCu && giay - mocCu <= KHOANG_XEM_LIEN_MACH_GIAY ? giay : cu.moc_luu_video;
    // So bằng số nguyên để không lệch do số lẻ: mốc x 100 >= thời lượng x 90
    const daHocXong = cu.da_hoc_xong === 1 || (moc ?? 0) * 100 >= kq.bai.thoi_luong * NGUONG_HOC_XONG_VIDEO_PHAN_TRAM;
    await tienDoHocRepo.capNhatViTri(cu.id, { viTri: giay, moc, daHocXong }, conn);
    return { da_hoc_xong: daHocXong };
  });
}

// ==========================================
// CHỨC NĂNG: FILE CỦA BÀI ĐỂ PHÁT (mục 14.6)
// Quyền như khi mở bài (học thử chỉ bài số 1). Không được mở, khóa không khả dụng, bài không đúng loại: 404 (không trả
// 403, không lộ đường dẫn file). Trả đường dẫn tương đối trong luu_tru và tên file gốc cho nhanYeuCau gửi file.
// ==========================================
export async function layFileBai(idBai, loai, nguoiDung) {
  const idKhoaHoc = await baiHocRepo.timIdKhoa(idBai);
  if (!idKhoaHoc) throw loi404();
  const kq = await xetMoBai(idKhoaHoc, idBai, nguoiDung);
  if (!kq.cheDo || kq.bai.loai !== loai) throw loi404();
  return { duongDan: kq.bai.duong_dan_file, tenFile: kq.bai.ten_file };
}

// ==========================================
// CHỨC NĂNG: KHÓA HỌC CỦA TÔI VÀ TIẾN ĐỘ HỌC (mục 14.7)
// "Khóa học của tôi": mọi khóa đã mua chưa hoàn tiền, kèm cờ không khả dụng. "Tiến độ học": chỉ khóa đang có quyền học.
// Phần trăm = số bài chưa xóa đã học xong chia tổng số bài chưa xóa, làm tròn xuống.
// ==========================================
export async function layKhoaHocCuaToi(nguoiDung) {
  const cacKhoa = await donHangRepo.layKhoaDaMua(nguoiDung.id_hoc_vien, TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN);
  return {
    khoa_hoc_cua_toi: cacKhoa.map((k) => ({
      id: k.id,
      ten_khoa_hoc: k.ten_khoa_hoc,
      anh_bia: k.anh_bia,
      khong_kha_dung: k.khong_kha_dung === 1,
    })),
    tien_do_hoc: cacKhoa
      .filter((k) => k.khong_kha_dung !== 1)
      .map((k) => ({
        id: k.id,
        ten_khoa_hoc: k.ten_khoa_hoc,
        so_bai: k.so_bai,
        so_bai_xong: k.so_bai_xong,
        phan_tram: k.so_bai === 0 ? 0 : Math.floor((k.so_bai_xong * 100) / k.so_bai),
      })),
  };
}
