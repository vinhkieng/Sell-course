// Hàm thuần của khu quản trị khóa học (Phần 19): bộ lọc, chữ dòng "Hiển thị ...", nút và chữ của trang chi tiết khóa.
import { soHaiChuSo } from './chiTietKhoaHoc.js'
import { dinhDangThoiLuong, dinhDangDungLuong } from './soanKhoaHoc.js'
import { TRANG_THAI_KHOA, TU_AN } from './quanLyKhoaHoc.js'

// Bốn lựa chọn lọc theo thứ tự thiết kế: [giá trị trên địa chỉ, chữ trên nút, tên số đếm máy chủ trả, đơn vị dòng
// "Hiển thị 1-20 trên N <đơn vị> (20 dòng mỗi trang)"] (mục 19.3)
export const CAC_LOC_KHOA = Object.freeze([
  ['tat-ca', 'Tất cả', 'tat_ca', 'khóa học'],
  ['dang-ban', 'Đang bán', 'dang_ban', 'khóa học đang bán'],
  ['bi-an', 'Bị ẩn', 'bi_an', 'khóa học bị ẩn'],
  ['bi-go', 'Bị gỡ vĩnh viễn', 'bi_go', 'khóa học bị gỡ vĩnh viễn'],
])

// ?trang_thai= lạ hoặc không có thì là "Tất cả"
export const docLocKhoa = (chu) => (CAC_LOC_KHOA.some(([gt]) => gt === chu) ? chu : 'tat-ca')

export const donViLocKhoa = (loc) => CAC_LOC_KHOA.find(([gt]) => gt === loc)[3]

// Địa chỉ của danh sách theo bộ lọc và số trang (kế hoạch câu U2); "Tất cả" và trang 1 thì bỏ khỏi địa chỉ
export function duongDanhSachKhoa(loc, trang) {
  const thamSo = new URLSearchParams()
  if (loc !== 'tat-ca') thamSo.set('trang_thai', loc)
  if (trang > 1) thamSo.set('trang', String(trang))
  const chu = thamSo.toString()
  return chu ? `/quan-tri/khoa-hoc?${chu}` : '/quan-tri/khoa-hoc'
}

// ===== Trang chi tiết khóa học của admin (mục 19.4, 19.5, 19.7) =====

const { DANG_BAN, BI_GO } = TRANG_THAI_KHOA

// Hai nút theo bảng mục 19.4: an là 'bat' (bấm được), 'mo' (hiện mờ) hoặc null (không có nút); go là 'bat' hoặc null
export function nutXuLyKhoa({ trang_thai: trangThai, bi_an_boi: biAnBoi }) {
  if (trangThai === BI_GO) return { an: null, go: null }
  return { an: trangThai === DANG_BAN || biAnBoi === TU_AN ? 'bat' : 'mo', go: 'bat' }
}

// "Lý do gỡ:" khi bị gỡ, "Lý do ẩn:" khi có lý do ẩn; tự ẩn, đang bán không có lý do thì null
export function nhanLyDo({ trang_thai: trangThai, ly_do_an: lyDo }) {
  if (!lyDo) return null
  return trangThai === BI_GO ? 'Lý do gỡ:' : 'Lý do ẩn:'
}

// Tiêu đề hộp xem bài: "Bài 05 - <tên bài>"
export const tieuDeHopBai = (bai) => `Bài ${soHaiChuSo(bai.so_thu_tu)} - ${bai.ten_bai_hoc}`

// Dòng dưới khung phát video: "Độ dài 12:00, 48 MB"
export const chuDoDaiVideo = (bai) => `Độ dài ${dinhDangThoiLuong(bai.thoi_luong)}, ${dinhDangDungLuong(bai.dung_luong)}`

// Ô thông báo sau khi ẩn hoặc gỡ theo trạng thái máy chủ trả về: ẩn lần thứ hai thành gỡ vĩnh viễn (mục 19.5)
export const cauXongXuLyKhoa = (trangThaiMoi) => (trangThaiMoi === BI_GO ? 'Đã gỡ vĩnh viễn khóa học' : 'Đã ẩn khóa học')

// ?muc= khi mở từ trang báo cáo: "gioi-thieu" hoặc "bai-<id>"; sai dạng thì coi như không có (mục 19.6)
export const docMucBaoCao = (chu) => (/^(gioi-thieu|bai-[1-9]\d{0,9})$/.test(chu ?? '') ? chu : null)

// Ô trống trong bảng lịch sử hiện "-" (mục 19.7)
export const oLichSu = (giaTri) => (giaTri === null || giaTri === undefined || String(giaTri).trim() === '' ? '-' : giaTri)
