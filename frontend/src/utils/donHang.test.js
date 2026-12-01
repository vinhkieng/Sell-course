// Kiểm thử hàm thuần của đặt hàng, thanh toán (Phần 13): đọc tham số đường dẫn, câu báo, nơi quay về.
import { describe, expect, test } from 'vitest'
import {
  docThamSoDatHang,
  duongQuayVe,
  cauBoKhoa,
  cauDoiGia,
  gopKhoaBiBo,
  docThamSoKetQua,
  ketQuaTheoTrangThai,
} from './donHang.js'

describe('docThamSoDatHang', () => {
  test('đi từ giỏ: danh sách id, bỏ trùng, giữ thứ tự', () => {
    expect(docThamSoDatHang('?khoa=8,3,8')).toEqual({ tu: 'gio', ids: [8, 3] })
  })
  test('đi từ "Mua ngay"', () => {
    expect(docThamSoDatHang('?mua_ngay=12')).toEqual({ tu: 'mua_ngay', ids: [12] })
  })
  test('sai dạng, rỗng, có cả hai thì null', () => {
    for (const q of ['', '?khoa=', '?khoa=3,,8', '?khoa=abc', '?mua_ngay=0', '?khoa=3&mua_ngay=3']) {
      expect(docThamSoDatHang(q)).toBeNull()
    }
  })
})

test('duongQuayVe: từ "Mua ngay" về trang khóa, còn lại về giỏ', () => {
  expect(duongQuayVe({ tu: 'mua_ngay', ids: [12] })).toBe('/khoa-hoc/12')
  expect(duongQuayVe({ tu: 'gio', ids: [3, 8] })).toBe('/gio-hang')
  expect(duongQuayVe(null)).toBe('/gio-hang')
})

test('cauBoKhoa và cauDoiGia dùng ngoặc thẳng, tiền có dấu chấm', () => {
  expect(cauBoKhoa({ ten_khoa_hoc: 'Excel', ly_do: 'khong_con_ban' })).toBe(
    'Khóa "Excel" không còn bán nên đã được bỏ khỏi đơn.',
  )
  expect(cauBoKhoa({ ten_khoa_hoc: 'Excel', ly_do: 'da_so_huu' })).toBe(
    'Bạn đã sở hữu khóa "Excel" nên khóa này đã được bỏ khỏi đơn.',
  )
  expect(cauDoiGia(299000, 349000)).toBe('Giá đã đổi từ 299.000đ thành 349.000đ.')
})

test('gopKhoaBiBo: mỗi khóa một câu, câu báo sau thay câu cũ', () => {
  const cu = [{ id: 1, ly_do: 'khong_con_ban' }]
  const moi = [
    { id: 1, ly_do: 'da_so_huu' },
    { id: 2, ly_do: 'khong_con_ban' },
  ]
  expect(gopKhoaBiBo(cu, moi)).toEqual(moi)
})

describe('docThamSoKetQua', () => {
  test('có tham số vnp_ thì gửi nguyên chuỗi lên máy chủ', () => {
    expect(docThamSoKetQua('?vnp_Amount=100&vnp_TxnRef=AVA2612010001')).toEqual({ loai: 'vnpay' })
  })
  test('?don=<id> chỉ hiện theo trạng thái đơn', () => {
    expect(docThamSoKetQua('?don=12')).toEqual({ loai: 'don', id: 12 })
  })
  test('không có gì hoặc sai dạng thì null', () => {
    for (const q of ['', '?don=abc', '?don=0', '?khac=1']) expect(docThamSoKetQua(q)).toBeNull()
  })
})

test('ketQuaTheoTrangThai', () => {
  expect(ketQuaTheoTrangThai('Đã thanh toán')).toBe('thanh_cong')
  expect(ketQuaTheoTrangThai('Thất bại')).toBe('that_bai')
  expect(ketQuaTheoTrangThai('Hết hạn')).toBe('het_han')
  expect(ketQuaTheoTrangThai('Chờ thanh toán')).toBeNull()
})
