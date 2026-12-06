// Hàm thuần của trang "Báo cáo khóa học" và "Báo cáo đánh giá" (Phần 20): bộ lọc, địa chỉ, chữ trong bảng và hộp.
import { soHaiChuSo } from './chiTietKhoaHoc.js'

// Ba lựa chọn lọc theo thứ tự thiết kế: [giá trị trên địa chỉ, chữ trên nút, tên số đếm máy chủ trả, đuôi của đơn vị
// dòng "Hiển thị 1-9 trên 9 mục bị báo cáo chưa xử lý (20 dòng mỗi trang)"] (mục 20.3)
export const CAC_LOC_BAO_CAO = Object.freeze([
  ['tat-ca', 'Tất cả', 'tat_ca', ''],
  ['chua-xu-ly', 'Chưa xử lý', 'chua_xu_ly', ' chưa xử lý'],
  ['da-xu-ly', 'Đã xử lý', 'da_xu_ly', ' đã xử lý'],
])

// ?loc= lạ hoặc không có thì là "Tất cả"
export const docLocBaoCao = (chu) => (CAC_LOC_BAO_CAO.some(([gt]) => gt === chu) ? chu : 'tat-ca')

// donViGoc: "mục bị báo cáo" hoặc "đánh giá bị báo cáo"
export const donViLocBaoCao = (donViGoc, loc) => donViGoc + CAC_LOC_BAO_CAO.find(([gt]) => gt === loc)[3]

// Địa chỉ trang theo bộ lọc và số trang (kế hoạch câu K4); "Tất cả" và trang 1 thì bỏ khỏi địa chỉ
export function duongBaoCao(duongGoc, loc, trang) {
  const thamSo = new URLSearchParams()
  if (loc !== 'tat-ca') thamSo.set('loc', loc)
  if (trang > 1) thamSo.set('trang', String(trang))
  const chu = thamSo.toString()
  return chu ? `${duongGoc}?${chu}` : duongGoc
}

// Cột "Nội dung bị báo cáo": "Bài 05 - Tên bài", thêm " (đã xóa)" khi người cung cấp đã xóa bài; hoặc phần giới thiệu
export function chuNoiDungBiBaoCao(dong) {
  if (!dong.bai) return 'Phần giới thiệu khóa học'
  const { so_thu_tu: so, ten_bai_hoc: ten, da_xoa: daXoa } = dong.bai
  return `Bài ${soHaiChuSo(so)} - ${ten}${daXoa ? ' (đã xóa)' : ''}`
}

// Dòng nhỏ "N báo cáo" chỉ khi dòng có từ 2 phiếu (mục 20.3)
export const chuSoBaoCao = (so) => (so >= 2 ? `${so} báo cáo` : null)

// Trang chi tiết khóa của admin mở kèm mục bị báo cáo (Phần 19 mục 19.6): ?muc=bai-<id> hoặc ?muc=gioi-thieu
export const duongMoKhoa = (dong) =>
  `/quan-tri/khoa-hoc/${dong.id_khoa_hoc}?muc=${dong.loai === 'bai' ? `bai-${dong.id_muc}` : 'gioi-thieu'}`

// Cột "Nội dung đánh giá": nhận xét lúc bị báo cáo, trống thì "N sao" (mục 20.5)
export const chuNoiDungDanhGia = (soSao, nhanXet) => nhanXet || `${soSao} sao`

// Dòng dưới phiếu trong hộp chi tiết; nhận xét lúc báo cáo trống thì chỉ có số sao (kế hoạch câu U5)
export const chuNoiDungLucBaoCao = (soSao, nhanXet) =>
  `Nội dung lúc báo cáo: ${soSao} sao${nhanXet ? ` - ${nhanXet}` : ''}`

// Dòng "Ghi chú: ..." dưới lý do ở trang "Báo cáo đánh giá": chỉ khi "Lý do khác" có ghi chú (mục 20.5)
export const chuGhiChuLyDoKhac = (lyDo, ghiChu) => (lyDo === 'Lý do khác' && ghiChu ? `Ghi chú: ${ghiChu}` : null)

// Dòng thay nút "Ẩn đánh giá" trong hộp chi tiết khi đánh giá đã bị ẩn (mục 20.5, chỉ admin thấy). Lý do đã kết thúc
// bằng dấu chấm, chấm hỏi hoặc chấm than thì không thêm dấu chấm.
export function chuDaAn(nguoiAn, lyDo) {
  const lyDoGon = (lyDo ?? '').trim()
  const cham = /[.?!]$/.test(lyDoGon) ? '' : '.'
  return `Đánh giá này đã bị ẩn. Người ẩn: ${oTrong(nguoiAn)}. Lý do: ${lyDoGon}${cham}`
}

// Ô trống hiện "-" (kế hoạch câu U7)
export const oTrong = (chu) => (chu && chu.trim() ? chu : '-')
