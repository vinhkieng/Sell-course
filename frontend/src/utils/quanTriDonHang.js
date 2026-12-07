// Hàm thuần của khu quản trị đơn hàng (Phần 22): năm lựa chọn lọc, địa chỉ trang, chữ các ô trong bảng và hộp chi tiết.
import { dinhDangTien } from './dinhDang.js'

// Năm lựa chọn lọc theo thứ tự thiết kế: [giá trị trên địa chỉ, chữ trên nút, tên số đếm máy chủ trả,
// đơn vị ở dòng dưới bảng, câu giữa bảng trống] (mục 22.3, kế hoạch câu U3)
export const CAC_LOC_DON = Object.freeze([
  ['tat-ca', 'Tất cả', 'tat_ca', 'đơn hàng', 'Chưa có đơn hàng nào.'],
  ['da-thanh-toan', 'Đã thanh toán', 'da_thanh_toan', 'đơn hàng đã thanh toán', 'Chưa có đơn hàng nào đã thanh toán.'],
  ['cho-thanh-toan', 'Chờ thanh toán', 'cho_thanh_toan', 'đơn hàng chờ thanh toán', 'Chưa có đơn hàng nào đang chờ thanh toán.'],
  ['that-bai', 'Thất bại', 'that_bai', 'đơn hàng thất bại', 'Chưa có đơn hàng nào thất bại.'],
  ['het-han', 'Hết hạn', 'het_han', 'đơn hàng hết hạn', 'Chưa có đơn hàng nào hết hạn.'],
])

// ?trang_thai= lạ hoặc không có thì là "Tất cả"
export const docLocDon = (chu) => (CAC_LOC_DON.some(([gt]) => gt === chu) ? chu : 'tat-ca')

const timLoc = (loc) => CAC_LOC_DON.find(([gt]) => gt === loc)
export const donViLocDon = (loc) => timLoc(loc)[3]

// Câu giữa bảng trống; đang tìm mà không ra đơn nào thì không có câu (chỉ dòng "Hiển thị 0 ...")
export const cauBangTrong = (loc, tuKhoa) => (tuKhoa ? null : timLoc(loc)[4])

// Địa chỉ của danh sách (kế hoạch câu U10); từ khóa rỗng, "Tất cả" và trang 1 thì bỏ khỏi địa chỉ
export function duongDonHang(tuKhoa, loc, trang) {
  const thamSo = new URLSearchParams()
  if (tuKhoa) thamSo.set('tu_khoa', tuKhoa)
  if (loc !== 'tat-ca') thamSo.set('trang_thai', loc)
  if (trang > 1) thamSo.set('trang', String(trang))
  const chu = thamSo.toString()
  return chu ? `/quan-tri/don-hang?${chu}` : '/quan-tri/don-hang'
}

// Dòng xám dưới tên khóa đầu tiên: "+N khóa khác"; đơn một khóa thì không có
export const chuKhoaKhac = (soKhac) => (soKhac > 0 ? `+${soKhac} khóa khác` : null)

// Ô "Tiến độ học": "7/23 bài (30%)"; đơn chưa thanh toán (không có tiến độ) hiện "-"
export const chuTienDo = (tienDo) =>
  tienDo ? `${tienDo.so_bai_xong}/${tienDo.tong_so_bai} bài (${tienDo.phan_tram}%)` : '-'

// Ô tiền trong khung khóa: chưa thanh toán "-"; ô "Người cung cấp nhận" của khóa đã hoàn "0đ (Đã hoàn tiền)"
export function chuOTien(soTien, ghiDaHoan = false) {
  if (soTien === null || soTien === undefined) return '-'
  return ghiDaHoan ? `${dinhDangTien(soTien)} (Đã hoàn tiền)` : dinhDangTien(soTien)
}

// Ô "Mức chia": "90%"; chưa thanh toán "-"
export const chuMucChia = (tiLe) => (tiLe === null || tiLe === undefined ? '-' : `${tiLe}%`)

// Dòng dưới tiêu đề hộp "Hoàn tiền khóa học này?" (kế hoạch câu U7): "Khóa học: [tên khóa], [giá]"
export const dongKhoaHoanTien = (khoa) => `Khóa học: ${khoa.ten_khoa_hoc}, ${dinhDangTien(khoa.gia)}`
