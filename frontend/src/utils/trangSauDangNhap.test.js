// Kiểm hàm chọn trang sau khi đăng nhập (Phần 3 mục 3.3, Phần chung C5)
import { expect, test } from 'vitest'
import { trangSauDangNhap } from './trangSauDangNhap.js'

test('quay_lai nội bộ hợp lệ thì về đó', () => {
  expect(trangSauDangNhap('/gio-hang', 2)).toBe('/gio-hang')
  expect(trangSauDangNhap('/ho-so#rut-tien', 3)).toBe('/ho-so#rut-tien')
  expect(trangSauDangNhap('/khoa-hoc?tu_khoa=figma', 2)).toBe('/khoa-hoc?tu_khoa=figma')
})

test('Không có quay_lai thì về trang theo vai trò', () => {
  expect(trangSauDangNhap(null, 2)).toBe('/')
  expect(trangSauDangNhap(null, 3)).toBe('/ho-so#quan-ly-khoa-hoc')
  expect(trangSauDangNhap('', 1)).toBe('/quan-tri/khoa-hoc')
})

test('Loại mọi đường dẫn không bắt đầu bằng đúng một "/"', () => {
  for (const sai of ['//trang-la.vn', '/\\trang-la.vn', 'https://trang-la.vn', 'trang-la.vn', '/\t/trang-la.vn', '/a\\b']) {
    expect(trangSauDangNhap(sai, 2)).toBe('/')
  }
})

test('Đến từ nút mua: học viên về quay_lai, người cung cấp và admin về trang theo vai trò (Phần 12 mục 12.3)', () => {
  expect(trangSauDangNhap('/gio-hang', 2, true)).toBe('/gio-hang')
  expect(trangSauDangNhap('/thong-tin-don-hang?mua_ngay=12', 2, true)).toBe('/thong-tin-don-hang?mua_ngay=12')
  expect(trangSauDangNhap('/gio-hang', 3, true)).toBe('/ho-so#quan-ly-khoa-hoc')
  expect(trangSauDangNhap('/thong-tin-don-hang?mua_ngay=12', 1, true)).toBe('/quan-tri/khoa-hoc')
  // Không đến từ nút mua thì người cung cấp vẫn về quay_lai như bình thường
  expect(trangSauDangNhap('/khoa-hoc/5', 3, false)).toBe('/khoa-hoc/5')
})
