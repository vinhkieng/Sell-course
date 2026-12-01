import { expect, test } from 'vitest'
import {
  TINH_TRANG,
  cacKhoaTichDuoc,
  cacKhoaDaChon,
  tongTien,
  xepTheoGioTam,
  duongMuaTuGio,
  duongMuaNgay,
  duongDangNhapDeMua,
} from './gioHang.js'

const gio = [
  { id: 1, gia_ban: 299000, tinh_trang: TINH_TRANG.MUA_DUOC },
  { id: 2, gia_ban: 249000, tinh_trang: TINH_TRANG.MUA_DUOC },
  { id: 4, gia_ban: 199000, tinh_trang: TINH_TRANG.KHONG_CON_BAN },
  { id: 9, gia_ban: 199000, tinh_trang: TINH_TRANG.DA_SO_HUU },
]

test('chỉ khóa mua được mới tích được', () => {
  expect(cacKhoaTichDuoc(gio).map((k) => k.id)).toEqual([1, 2])
})

test('khóa đã chọn theo thứ tự giỏ, bỏ khóa không tích được hoặc không còn', () => {
  expect(cacKhoaDaChon(gio, [2, 1]).map((k) => k.id)).toEqual([1, 2])
  expect(cacKhoaDaChon(gio, [4, 9, 2, 77]).map((k) => k.id)).toEqual([2])
  expect(cacKhoaDaChon(gio, [])).toEqual([])
})

test('tổng tiền các khóa đã chọn', () => {
  expect(tongTien(cacKhoaDaChon(gio, [1, 2]))).toBe(548000)
  expect(tongTien([])).toBe(0)
})

test('giỏ của khách xếp khóa thêm sau lên trước, bỏ id máy chủ không trả', () => {
  const tuMayChu = [gio[2], gio[0], gio[1]]
  expect(xepTheoGioTam(tuMayChu, [1, 6, 4, 2]).map((k) => k.id)).toEqual([2, 4, 1])
  expect(xepTheoGioTam([], [1, 2])).toEqual([])
})

test('đường dẫn khi bấm Mua, Mua ngay', () => {
  expect(duongMuaTuGio([3, 8])).toBe('/thong-tin-don-hang?khoa=3,8')
  expect(duongMuaNgay(12)).toBe('/thong-tin-don-hang?mua_ngay=12')
  expect(duongDangNhapDeMua('/gio-hang')).toBe('/dang-nhap?tu=mua&quay_lai=%2Fgio-hang')
  const duong = duongDangNhapDeMua('/thong-tin-don-hang?mua_ngay=12')
  expect(new URLSearchParams(duong.split('?').slice(1).join('?')).get('quay_lai')).toBe(
    '/thong-tin-don-hang?mua_ngay=12',
  )
})
