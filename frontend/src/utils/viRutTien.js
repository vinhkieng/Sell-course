// Hàm thuần của ví và rút tiền người cung cấp (Phần 17 mục 17.3 đến 17.5). Câu báo đúng nguyên văn mục 17.9.
import { dinhDangTien } from './dinhDang.js'
import { doiInHoaKhongDau } from './chuViet.js'

export const SO_TIEN_RUT_TOI_THIEU = 100000
const SO_TIEN_TOI_DA_CHU_SO = 12 // độ dài cột so_tien
const TEN_CHU_TAI_KHOAN_TOI_DA = 100

export const THIEU_O_NHAN_TIEN = 'Vui lòng nhập đủ ngân hàng, số tài khoản và tên chủ tài khoản'
const SO_TAI_KHOAN_SAI = 'Số tài khoản gồm 6 đến 20 chữ số'
const CHUA_CO_THONG_TIN = 'Vui lòng nhập thông tin nhận tiền trước khi rút'
const DANG_CO_YEU_CAU_CHO =
  'Bạn đang có một yêu cầu chờ duyệt. Hãy đợi quản trị viên xử lý trước khi gửi yêu cầu mới.'
const CHUA_DU_TIEN_RUT = 'Cần có ít nhất 100.000đ có thể rút để gửi yêu cầu.'
const CHUA_NHAP_SO_TIEN = 'Vui lòng nhập số tiền muốn rút'
const DUOI_TOI_THIEU = 'Số tiền rút tối thiểu là 100.000đ'

// Ô "Bạn nhận" của bảng "Doanh thu gần đây" (mục 17.3): lượt đã hoàn tiền ghi "0đ (Đã hoàn tiền)"
export const chuBanNhan = (luot) => (luot.da_hoan_tien ? '0đ (Đã hoàn tiền)' : dinhDangTien(luot.ban_nhan))

// Ô "Tên chủ tài khoản" khi gõ (mục 17.4): in hoa không dấu, bỏ ký tự ngoài A-Z và dấu cách, gộp dấu cách,
// bỏ dấu cách đầu, tối đa 100 ký tự. Dấu cách cuối giữ lại để gõ tiếp chữ sau; lúc lưu mới bỏ.
export const doiTenChuTaiKhoan = (chu) =>
  doiInHoaKhongDau(chu)
    .replace(/[^A-Z ]/g, '')
    .replace(/ {2,}/g, ' ')
    .replace(/^ /, '')
    .slice(0, TEN_CHU_TAI_KHOAN_TOI_DA)

// Lỗi của khung "Thông tin nhận tiền" theo từng ô, {} khi hợp lệ. Thiếu một hoặc hai ô: các ô trống mang câu
// "Vui lòng nhập đủ..." (trang hiện một dòng đỏ trên nút, viền đỏ các ô đó); cả ba trống là xóa thông tin.
export function kiemTraThongTinNhanTien({ ten_ngan_hang, so_tai_khoan, chu_tai_khoan }) {
  const cacO = { ten_ngan_hang, so_tai_khoan: so_tai_khoan.trim(), chu_tai_khoan: chu_tai_khoan.trim() }
  const oTrong = Object.keys(cacO).filter((o) => !cacO[o])
  if (oTrong.length > 0 && oTrong.length < 3) return Object.fromEntries(oTrong.map((o) => [o, THIEU_O_NHAN_TIEN]))
  if (cacO.so_tai_khoan && !/^\d{6,20}$/.test(cacO.so_tai_khoan)) return { so_tai_khoan: SO_TAI_KHOAN_SAI }
  return {}
}

// Ô "Số tiền muốn rút" khi gõ (mục 17.5): chỉ giữ chữ số, bỏ số 0 ở đầu, tối đa 12 chữ số, thêm dấu chấm ngăn nghìn.
// "1250000" thành "1.250.000"
export function dinhDangSoTienNhap(chu) {
  const chuSo = chu.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, SO_TIEN_TOI_DA_CHU_SO)
  return chuSo.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

// "1.250.000" thành 1250000; ô trống thành null
export const docSoTienNhap = (chu) => (chu ? Number(chu.replace(/\./g, '')) : null)

// Dòng xám dưới nút "Gửi yêu cầu" khi ô nhập và các nút mờ ngay lúc mở trang; '' khi gửi được.
// Có cả hai trạng thái thì chỉ hiện dòng yêu cầu chờ (kế hoạch câu U9).
export function dongKhoaRut({ coYeuCauCho, coTheRut }) {
  if (coYeuCauCho) return DANG_CO_YEU_CAU_CHO
  if (coTheRut < SO_TIEN_RUT_TOI_THIEU) return CHUA_DU_TIEN_RUT
  return ''
}

// Kiểm theo thứ tự mục 17.5, gặp lỗi đầu tiên thì dừng; trả câu lỗi dưới ô số tiền, '' khi hợp lệ.
// Hai trạng thái làm mờ (yêu cầu chờ, chưa đủ 100.000đ) trang đã chặn trước nên không có ở đây.
export function kiemTraSoTienRut({ coThongTin, coTheRut, soTien }) {
  if (!coThongTin) return CHUA_CO_THONG_TIN
  if (soTien === null) return CHUA_NHAP_SO_TIEN
  if (soTien < SO_TIEN_RUT_TOI_THIEU) return DUOI_TOI_THIEU
  if (soTien > coTheRut) return `Số tiền rút không được lớn hơn số tiền có thể rút (${dinhDangTien(coTheRut)})`
  return ''
}
