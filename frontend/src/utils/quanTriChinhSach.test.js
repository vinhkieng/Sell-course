import { describe, expect, test } from 'vitest'
import { kiemTraDieu, nutCuaDieu, duocThemDieu } from './quanTriChinhSach.js'

describe('kiemTraDieu (Phần 24 mục 24.4, 24.7)', () => {
  test('hai ô trống hoặc chỉ có dấu cách, dòng trống thì báo đúng câu', () => {
    expect(kiemTraDieu('', '')).toEqual({ ten: 'Vui lòng nhập tên điều', noi_dung: 'Vui lòng nhập nội dung' })
    expect(kiemTraDieu('   ', '\n  \n')).toEqual({ ten: 'Vui lòng nhập tên điều', noi_dung: 'Vui lòng nhập nội dung' })
  })

  test('đúng giới hạn thì không lỗi, tính sau khi bỏ dấu cách đầu cuối', () => {
    expect(kiemTraDieu(` ${'a'.repeat(200)} `, `\n${'b'.repeat(20000)}\n`)).toEqual({})
  })

  test('quá giới hạn thì báo "Nội dung quá dài."', () => {
    expect(kiemTraDieu('a'.repeat(201), 'b'.repeat(20001))).toEqual({
      ten: 'Nội dung quá dài.',
      noi_dung: 'Nội dung quá dài.',
    })
  })

  test('đếm theo ký tự, chữ có dấu tính 1', () => {
    expect(kiemTraDieu('ệ'.repeat(200), 'Điều')).toEqual({})
  })
})

describe('nút mờ (Phần 24 mục 24.3)', () => {
  test('điều đầu không lên, điều cuối không xuống', () => {
    expect(nutCuaDieu(1, 12)).toEqual({ len: false, xuong: true, xoa: true })
    expect(nutCuaDieu(5, 12)).toEqual({ len: true, xuong: true, xoa: true })
    expect(nutCuaDieu(12, 12)).toEqual({ len: true, xuong: false, xoa: true })
  })

  test('chỉ còn 1 điều thì cả ba nút Lên, Xuống, Xóa mờ', () => {
    expect(nutCuaDieu(1, 1)).toEqual({ len: false, xuong: false, xoa: false })
  })

  test('đủ 50 điều thì không thêm được', () => {
    expect(duocThemDieu(49)).toBe(true)
    expect(duocThemDieu(50)).toBe(false)
  })
})
