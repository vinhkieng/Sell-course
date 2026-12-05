// Kiểm thử hàm thuần của chuông và trang Thông báo (Phần 18, kế hoạch câu K4, U5).
import { expect, test } from 'vitest'
import { tachPhanDam, docSoTrang } from './thongBao.js'

test('tách tên khóa kèm ngoặc kép', () => {
  expect(tachPhanDam('Khóa học "Học làm giàu nhanh" đã bị gỡ vĩnh viễn. Lý do: Nội dung lừa đảo.')).toEqual([
    'Khóa học ',
    '"Học làm giàu nhanh"',
    ' đã bị gỡ vĩnh viễn. Lý do: Nội dung lừa đảo.',
  ])
})

test('tên khóa có ngoặc kép bên trong vẫn tách đúng', () => {
  expect(tachPhanDam('Khóa học "Học "React" cơ bản" đã bị quản trị viên ẩn. Lý do: Sai.')[1]).toBe('"Học "React" cơ bản"')
})

test('tách số tiền', () => {
  expect(tachPhanDam('Yêu cầu rút tiền 1.250.000đ bị từ chối. Lý do: Sai số tài khoản?')).toEqual([
    'Yêu cầu rút tiền ',
    '1.250.000đ',
    ' bị từ chối. Lý do: Sai số tài khoản?',
  ])
})

test('câu không khớp mẫu thì null', () => {
  expect(tachPhanDam('Nội dung khác')).toBeNull()
})

test('số trang trên địa chỉ', () => {
  expect(docSoTrang('2')).toBe(2)
  expect(docSoTrang(null)).toBe(1)
  expect(docSoTrang('0')).toBe(1)
  expect(docSoTrang('abc')).toBe(1)
  expect(docSoTrang('-3')).toBe(1)
})
