// Hàm thuần của giỏ hàng (Phần 12): tình trạng khóa, tổng tiền, thứ tự giỏ của khách, đường dẫn khi bấm "Mua", "Mua ngay".

// Tình trạng máy chủ trả cho mỗi khóa trong giỏ (kế hoạch Phần 12 câu K1)
export const TINH_TRANG = Object.freeze({
  MUA_DUOC: 'mua_duoc',
  KHONG_CON_BAN: 'khong_con_ban',
  DA_SO_HUU: 'da_so_huu',
})

// Khóa tích được (chỉ khóa mua được, mục 12.3)
export const cacKhoaTichDuoc = (khoaHoc) => khoaHoc.filter((k) => k.tinh_trang === TINH_TRANG.MUA_DUOC)

// Khóa đã tích, theo thứ tự trong giỏ; bỏ id không còn tích được (ví dụ vừa bị xóa khỏi giỏ)
export const cacKhoaDaChon = (khoaHoc, idDaChon) => cacKhoaTichDuoc(khoaHoc).filter((k) => idDaChon.includes(k.id))

export const tongTien = (cacKhoa) => cacKhoa.reduce((tong, k) => tong + k.gia_ban, 0)

// Giỏ của khách theo thứ tự giỏ tạm, khóa thêm sau đứng trước (kế hoạch câu U5); id máy chủ không trả thì bị bỏ
export function xepTheoGioTam(khoaHoc, gioTam) {
  const theoId = new Map(khoaHoc.map((k) => [k.id, k]))
  return [...gioTam]
    .reverse()
    .filter((id) => theoId.has(id))
    .map((id) => theoId.get(id))
}

// Trang Thông tin đơn hàng (Phần 13 mục 13.3)
export const duongMuaTuGio = (cacId) => `/thong-tin-don-hang?khoa=${cacId.join(',')}`
export const duongMuaNgay = (id) => `/thong-tin-don-hang?mua_ngay=${id}`

// Khách bấm "Mua", "Mua ngay": sang đăng nhập có dòng "Vui lòng đăng nhập để mua khóa học" (mục 12.3)
export const duongDangNhapDeMua = (quayLai) => `/dang-nhap?tu=mua&quay_lai=${encodeURIComponent(quayLai)}`
