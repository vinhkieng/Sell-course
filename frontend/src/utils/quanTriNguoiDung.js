// Hàm thuần của khu quản trị người dùng (Phần 21): bộ lọc vai trò, địa chỉ trang, nhãn vai trò, kiểm lý do khóa.
import { VAI_TRO } from '../constants/vaiTro.js'

// Bốn lựa chọn "Vai trò:" theo thứ tự thiết kế: [giá trị trên địa chỉ, chữ trên nút] (mục 21.3)
export const CAC_LOC_VAI_TRO = Object.freeze([
  ['tat-ca', 'Tất cả'],
  ['hoc-vien', 'Học viên'],
  ['nguoi-cung-cap', 'Người cung cấp'],
  ['admin', 'Admin'],
])

// ?vai_tro= lạ hoặc không có thì là "Tất cả"
export const docLocVaiTro = (chu) => (CAC_LOC_VAI_TRO.some(([gt]) => gt === chu) ? chu : 'tat-ca')

// Từ khóa tìm: bỏ dấu cách hai đầu, gộp nhiều dấu cách liền thành một (như máy chủ)
export const chuanHoaTuKhoa = (chu) => (chu ?? '').trim().replace(/\s+/g, ' ')

// Địa chỉ của danh sách (kế hoạch câu U7); từ khóa rỗng, "Tất cả" và trang 1 thì bỏ khỏi địa chỉ
export function duongNguoiDung(tuKhoa, vaiTro, trang) {
  const thamSo = new URLSearchParams()
  if (tuKhoa) thamSo.set('tu_khoa', tuKhoa)
  if (vaiTro !== 'tat-ca') thamSo.set('vai_tro', vaiTro)
  if (trang > 1) thamSo.set('trang', String(trang))
  const chu = thamSo.toString()
  return chu ? `/quan-tri/nguoi-dung?${chu}` : '/quan-tri/nguoi-dung'
}

// Nhãn cột "Vai trò": [chữ, lớp màu] theo thiet_ke/quan_tri_nguoi_dung/nguoi_dung.html
const NHAN_VAI_TRO = {
  [VAI_TRO.HOC_VIEN]: ['Học viên', 'hoc-vien'],
  [VAI_TRO.NGUOI_CUNG_CAP]: ['Người cung cấp', 'nguoi-cung-cap'],
  [VAI_TRO.ADMIN]: ['Admin', 'admin'],
}
export const nhanVaiTro = (vaiTro) => NHAN_VAI_TRO[vaiTro]

// Cột "Họ tên": họ tên trống hiện "-" (kế hoạch câu U9)
export const oHoTen = (hoTen) => (hoTen ?? '').trim() || '-'

// Dòng chữ xám dưới nhãn "Bị khóa" (mục 21.3): "Lý do: [lý do]. Người khóa: [tên]". Lý do đã có dấu chấm, chấm than
// hoặc chấm hỏi ở cuối thì không thêm dấu chấm (kế hoạch câu U2 việc thêm). Không có người khóa thì chỉ phần lý do.
export function dongLyDoKhoa(lyDo, nguoiKhoa) {
  const chu = (lyDo ?? '').trim()
  if (!nguoiKhoa) return `Lý do: ${chu}`
  return `Lý do: ${/[.!?]$/.test(chu) ? chu : `${chu}.`} Người khóa: ${nguoiKhoa}`
}

// Lý do khóa 5 đến 255 ký tự sau khi bỏ dấu cách hai đầu (mục 21.3); đúng thì trả chuỗi rỗng
export const LY_DO_TOI_DA = 255
export function loiLyDoKhoa(lyDo) {
  const soKyTu = [...lyDo.trim()].length
  return soKyTu >= 5 && soKyTu <= LY_DO_TOI_DA ? '' : 'Lý do từ 5 đến 255 ký tự.'
}
