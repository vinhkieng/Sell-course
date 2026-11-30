// Hàm thuần của trang quản lý khóa học và mục "Quản lý khóa học" ở hồ sơ (Phần 8 mục 8.3, 8.7).
// Giá trị trạng thái chép đúng file SQL (khoa_hoc.trang_thai, bi_an_boi).
import { dinhDangTien } from './dinhDang.js'
import { dinhDangGiaKhiGo } from './soanKhoaHoc.js'

export const TRANG_THAI_KHOA = Object.freeze({ DANG_BAN: 'Đang bán', BI_AN: 'Bị ẩn', BI_GO: 'Bị gỡ vĩnh viễn' })
export const TU_AN = 'Tự ẩn'

export const laDangBan = (khoa) => khoa.trang_thai === TRANG_THAI_KHOA.DANG_BAN
export const laTuAn = (khoa) => khoa.trang_thai === TRANG_THAI_KHOA.BI_AN && khoa.bi_an_boi === TU_AN
export const laBiGo = (khoa) => khoa.trang_thai === TRANG_THAI_KHOA.BI_GO

// Dòng dưới tên khóa ở thẻ khóa: "24 bài, 299.000đ" (dấu phẩy theo Phần chung C18)
export const chuSoBaiGia = (soBai, gia) => `${soBai} bài, ${dinhDangTien(gia)}`

// Câu hiện dưới nút "Xóa khóa học" khi nút mờ; '' khi xóa được (mục 8.3). Khóa bị gỡ vĩnh viễn thì nút mờ,
// không có câu (thiet_ke/quan_ly_khoa_hoc/buoc_1_bi_go_chi_xem.html), nên hàm này không xét trạng thái.
export function lyDoKhongXoa(khoa) {
  if (khoa.co_nguoi_mua) return 'Khóa đã có người mua chỉ được ẩn.'
  if (khoa.co_don_chua_thanh_toan_24h) return 'Khóa đang có đơn chờ thanh toán, vui lòng thử lại sau.'
  if (khoa.co_bao_cao_chua_xu_ly) return 'Khóa đang có báo cáo vi phạm chưa được xử lý, chưa xóa được.'
  return ''
}

// Đường ảnh bìa lưu trong database (anh_bia/<uuid>.jpg) đổi sang đường lấy ảnh /api/anh/anh_bia/<uuid>.jpg (Phần chung C12)
export const duongAnhBia = (duongDan) => (duongDan ? `/api/anh/${duongDan}` : null)

// Các ô bước 1 (dạng chữ như trang tạo khóa) từ chi tiết khóa máy chủ trả
export function thongTinTuMayChu(ct) {
  return {
    ten_khoa_hoc: ct.ten_khoa_hoc,
    mo_ta: ct.mo_ta,
    id_danh_muc: String(ct.id_danh_muc),
    ten_danh_muc_moi: '',
    gia_ban: dinhDangGiaKhiGo(String(ct.gia_ban)),
    hoc_duoc_gi: ct.hoc_duoc_gi ?? '',
    yeu_cau: ct.yeu_cau ?? '',
    danh_cho_ai: ct.danh_cho_ai ?? '',
  }
}

// Ảnh bìa đang có của khóa cho ô "Ảnh bìa": chỉ có ảnh và dung lượng, không có tên file (kế hoạch Phần 8 câu T4)
export function anhBiaTuMayChu(ct) {
  if (!ct.anh_bia) return null
  return { ten_file: null, dung_luong: ct.anh_bia_dung_luong, xemTruoc: duongAnhBia(ct.anh_bia), ma_file_tam: null }
}
