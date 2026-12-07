// Hàm thuần của trang Banner ở khu quản trị (Phần 25 mục 25.3, 25.4): kiểm ảnh, mô tả của hộp thêm và tính nút nào bị mờ.
// Cùng câu với máy chủ (backend/chuc_nang/quan_tri_banner). Trang chỉ xem đuôi tên file và dung lượng để báo sớm;
// máy chủ vẫn kiểm loại thật bằng byte đầu.
import { ANH_SAI, QUA_DAI, soKyTu } from './soanKhoaHoc.js'

export const ANH_BANNER_TOI_DA_BYTE = 2 * 1024 * 1024
export const MO_TA_BANNER_TOI_DA = 300
export const SO_BANNER_TOI_DA = 5

// Câu lỗi của ô ảnh, '' khi đúng. file: File đã chọn (cần name, size) hoặc null.
export function loiAnhBanner(file) {
  if (!file) return 'Vui lòng chọn ảnh'
  if (!/\.(jpe?g|png)$/i.test(file.name) || file.size > ANH_BANNER_TOI_DA_BYTE) return ANH_SAI
  return ''
}

// Kiểm cả hộp thêm. Trả { anh?, chu_thay_the? } chứa câu lỗi; ô đúng thì không có khóa.
export function kiemTraBanner(file, moTa) {
  const loi = {}
  const loiAnh = loiAnhBanner(file)
  if (loiAnh) loi.anh = loiAnh
  const moTaGon = moTa.trim()
  if (!moTaGon) loi.chu_thay_the = 'Vui lòng nhập mô tả ảnh'
  else if (soKyTu(moTaGon) > MO_TA_BANNER_TOI_DA) loi.chu_thay_the = QUA_DAI
  return loi
}

// "Xóa" mờ khi chỉ còn 1 banner; "+ Thêm banner" mờ khi đã có 5 banner
export const duocXoaBanner = (tong) => tong > 1
export const duocThemBanner = (tong) => tong < SO_BANNER_TOI_DA
