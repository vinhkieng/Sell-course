// Hàm thuần của khu quản trị yêu cầu rút tiền (Phần 23): bốn lựa chọn lọc, địa chỉ trang, chữ các dòng trong bảng và hộp.
import { dinhDangTien, dinhDangNgayGio } from './dinhDang.js'

export const MA_GIAO_DICH_TOI_DA = 50 // mục 23.3
export const LY_DO_TU_CHOI_TOI_DA = 255 // mục 23.3
export const THIEU_LY_DO = 'Vui lòng nhập lý do'

// Bốn lựa chọn lọc theo thứ tự thiết kế: [giá trị trên địa chỉ, chữ trên nút, tên số đếm máy chủ trả,
// đơn vị ở dòng dưới bảng, câu giữa bảng trống] (mục 23.3, kế hoạch câu U4)
export const CAC_LOC_RUT_TIEN = Object.freeze([
  ['tat-ca', 'Tất cả', 'tat_ca', 'yêu cầu', 'Chưa có yêu cầu rút tiền nào.'],
  ['cho-duyet', 'Chờ duyệt', 'cho_duyet', 'yêu cầu chờ duyệt', 'Chưa có yêu cầu nào chờ duyệt.'],
  ['da-chuyen', 'Đã chuyển', 'da_chuyen', 'yêu cầu đã chuyển', 'Chưa có yêu cầu nào đã chuyển.'],
  ['tu-choi', 'Từ chối', 'tu_choi', 'yêu cầu bị từ chối', 'Chưa có yêu cầu nào bị từ chối.'],
])

// ?trang_thai= lạ hoặc không có thì là "Tất cả"
export const docLocRutTien = (chu) => (CAC_LOC_RUT_TIEN.some(([gt]) => gt === chu) ? chu : 'tat-ca')

const timLoc = (loc) => CAC_LOC_RUT_TIEN.find(([gt]) => gt === loc)
export const donViLocRutTien = (loc) => timLoc(loc)[3]
export const cauBangTrongRutTien = (loc) => timLoc(loc)[4]

// Địa chỉ của danh sách (kế hoạch câu U10); "Tất cả" và trang 1 thì bỏ khỏi địa chỉ
export function duongRutTien(loc, trang) {
  const thamSo = new URLSearchParams()
  if (loc !== 'tat-ca') thamSo.set('trang_thai', loc)
  if (trang > 1) thamSo.set('trang', String(trang))
  const chu = thamSo.toString()
  return chu ? `/quan-tri/rut-tien?${chu}` : '/quan-tri/rut-tien'
}

// Dòng xám dưới mã giao dịch hoặc lý do từ chối (mục 23.3, kế hoạch câu U2)
export const dongNguoiXuLy = (yc) => `Người xử lý: ${yc.nguoi_xu_ly}, ${dinhDangNgayGio(yc.ngay_xu_ly)}`

// Dòng dưới tiêu đề hai hộp (mục 23.3, kế hoạch câu U5)
export const dongNguoiCungCap = (yc) => `Người cung cấp: ${yc.nguoi_cung_cap}, ${dinhDangTien(yc.so_tien)}`
