import { describe, expect, test } from 'vitest'
import { kiemTraBanner, loiAnhBanner, duocXoaBanner, duocThemBanner } from './quanTriBanner.js'

const HAI_MB = 2 * 1024 * 1024
const file = (name, size = 1000) => ({ name, size })

describe('kiemTraBanner (Phần 25 mục 25.4, 25.7)', () => {
  test('chưa chọn ảnh, mô tả trống hoặc chỉ có dấu cách', () => {
    expect(kiemTraBanner(null, '   ')).toEqual({ anh: 'Vui lòng chọn ảnh', chu_thay_the: 'Vui lòng nhập mô tả ảnh' })
  })

  test('chỉ nhận .jpg, .jpeg, .png (không phân biệt hoa thường), tối đa đúng 2MB', () => {
    for (const ten of ['a.jpg', 'a.JPEG', 'anh.banner.png']) expect(kiemTraBanner(file(ten), 'Mô tả')).toEqual({})
    expect(kiemTraBanner(file('a.png', HAI_MB), 'Mô tả')).toEqual({})
    for (const f of [file('a.pdf'), file('a.gif'), file('png'), file('a.png', HAI_MB + 1)]) {
      expect(kiemTraBanner(f, 'Mô tả')).toEqual({ anh: 'Ảnh phải là jpg hoặc png, tối đa 2MB' })
    }
  })

  test('kiểm riêng ô ảnh lúc vừa chọn file', () => {
    expect(loiAnhBanner(null)).toBe('Vui lòng chọn ảnh')
    expect(loiAnhBanner(file('a.png'))).toBe('')
    expect(loiAnhBanner(file('a.pdf'))).toBe('Ảnh phải là jpg hoặc png, tối đa 2MB')
  })

  test('mô tả tối đa 300 ký tự sau khi bỏ dấu cách đầu cuối', () => {
    expect(kiemTraBanner(file('a.png'), ` ${'ệ'.repeat(300)} `)).toEqual({})
    expect(kiemTraBanner(file('a.png'), 'a'.repeat(301))).toEqual({ chu_thay_the: 'Nội dung quá dài.' })
  })
})

describe('nút mờ (Phần 25 mục 25.3)', () => {
  test('còn 1 banner thì không xóa, đủ 5 thì không thêm', () => {
    expect(duocXoaBanner(1)).toBe(false)
    expect(duocXoaBanner(2)).toBe(true)
    expect(duocThemBanner(4)).toBe(true)
    expect(duocThemBanner(5)).toBe(false)
  })
})
