// Giỏ tạm của khách trong trình duyệt (Phần 12 mục 12.3, 12.4): chỉ chứa id khóa, lưu ở localStorage tên "ava_gio_tam",
// khóa thêm sau nằm cuối danh sách. Trình duyệt chặn localStorage thì giỏ tạm chỉ giữ trong thẻ đang mở, tải lại thì
// mất, không báo gì (kế hoạch Phần 12 câu U2).
export const KHOA_GIO_TAM = 'ava_gio_tam'

let banTrongBoNho = []
let khongDungDuocLocalStorage = false

// Chỉ giữ số nguyên dương (trong giới hạn cột INT), bỏ trùng, giữ thứ tự (kế hoạch câu K4)
export function chuanHoaGioTam(giaTri) {
  if (!Array.isArray(giaTri)) return []
  return [...new Set(giaTri.filter((id) => Number.isInteger(id) && id > 0 && id <= 2147483647))]
}

// Thêm một khóa vào cuối; đã có thì giữ nguyên
export const themVaoGioTam = (gioTam, id) => (gioTam.includes(id) ? gioTam : [...gioTam, id])

export const boKhoiGioTam = (gioTam, cacId) => gioTam.filter((id) => !cacId.includes(id))

export function docGioTam() {
  if (khongDungDuocLocalStorage) return banTrongBoNho
  try {
    return chuanHoaGioTam(JSON.parse(localStorage.getItem(KHOA_GIO_TAM) ?? '[]'))
  } catch {
    return banTrongBoNho
  }
}

export function ghiGioTam(gioTam) {
  banTrongBoNho = gioTam
  try {
    if (gioTam.length > 0) localStorage.setItem(KHOA_GIO_TAM, JSON.stringify(gioTam))
    else localStorage.removeItem(KHOA_GIO_TAM)
  } catch {
    khongDungDuocLocalStorage = true
  }
}
