// Luật của giỏ hàng (Phần 12): giỏ của học viên trong bảng gio_hang, xem giỏ tạm của khách, gộp giỏ tạm sau khi đăng nhập.
// Giỏ không lưu giá; mỗi lần hiện lấy giá bán hiện tại (mục 12.4).
import { loi404, loi409 } from '../../lib/httpError.js';
import * as gioHangRepo from '../../repositories/gioHangRepository.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';

// ==========================================
// DÙNG CHUNG: SỐ KHÓA TRONG GIỎ
// Trả kèm sau mỗi lần thêm, xóa, gộp để trang đổi số trên biểu tượng giỏ ngay (kế hoạch câu K1).
// ==========================================
const soKhoaTrongGio = async (idHocVien) => ({ so_khoa_trong_gio: await gioHangRepo.demTheoHocVien(idHocVien) });

// ==========================================
// CHỨC NĂNG: XEM GIỎ HÀNG (Phần 12)
// Bỏ các khóa đã bị xóa khỏi bảng rồi trả các khóa còn lại, mỗi khóa kèm tình trạng mua được, không còn bán
// hoặc đã sở hữu.
// ==========================================
export async function xemGio(idHocVien) {
  await gioHangRepo.xoaKhoaDaXoa(idHocVien);
  const khoaHoc = await khoaHocRepo.layKhoaTrongGio(idHocVien);
  return { khoa_hoc: khoaHoc, so_khoa_trong_gio: khoaHoc.length };
}

// ==========================================
// CHỨC NĂNG: THÊM VÀO GIỎ HÀNG (Phần 12)
// Chỉ thêm khóa đang bán. Khóa không có hoặc đã xóa: 404. Khóa đang có quyền học: 409 "Bạn đã sở hữu khóa học này".
// Khóa bị ẩn, bị gỡ: 409 "Không còn bán" (kế hoạch câu U4). Đã có trong giỏ: 409 "Khóa học đã có trong giỏ hàng".
// ==========================================
export async function them(idHocVien, idKhoaHoc) {
  const tinhTrang = await khoaHocRepo.tinhTrangTrongGio(idKhoaHoc, idHocVien);
  if (!tinhTrang) throw loi404();
  if (tinhTrang === 'da_so_huu') throw loi409('Bạn đã sở hữu khóa học này', { ma: 'DA_SO_HUU' });
  if (tinhTrang === 'khong_con_ban') throw loi409('Không còn bán', { ma: 'KHONG_CON_BAN' });
  if (!(await gioHangRepo.them(idHocVien, idKhoaHoc))) {
    throw loi409('Khóa học đã có trong giỏ hàng', { ma: 'DA_CO_TRONG_GIO' });
  }
  return soKhoaTrongGio(idHocVien);
}

// ==========================================
// CHỨC NĂNG: XÓA MỘT KHÓA, XÓA TẤT CẢ (Phần 12)
// Có tác dụng ngay. Khóa không còn trong giỏ (đã xóa ở thẻ khác) vẫn coi là xong (kế hoạch câu K1).
// ==========================================
export async function xoaMot(idHocVien, idKhoaHoc) {
  await gioHangRepo.xoaMot(idHocVien, idKhoaHoc);
  return soKhoaTrongGio(idHocVien);
}

export async function xoaHet(idHocVien) {
  await gioHangRepo.xoaHet(idHocVien);
  return { so_khoa_trong_gio: 0 };
}

// ==========================================
// CHỨC NĂNG: GỘP GIỎ TẠM (Phần 12)
// Sau khi khách đăng nhập bằng học viên: thêm các khóa của giỏ tạm, không trùng khóa đã có; khóa đã sở hữu hoặc
// không còn bán vẫn được gộp; bỏ id không tồn tại hoặc khóa đã xóa.
// ==========================================
export async function gop(idHocVien, ids) {
  await gioHangRepo.gop(idHocVien, ids);
  return soKhoaTrongGio(idHocVien);
}

// ==========================================
// CHỨC NĂNG: XEM GIỎ TẠM CỦA KHÁCH (Phần 12)
// Thông tin hiện tại của các id trong giỏ tạm; khóa đã xóa hoặc không có thì không trả (trang tự bỏ khỏi giỏ tạm).
// ==========================================
export async function xemGioTam(ids) {
  return { khoa_hoc: await khoaHocRepo.layKhoaGioTam(ids) };
}
