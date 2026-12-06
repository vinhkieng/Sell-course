import { describe, expect, test } from 'vitest'
import {
  docLocVaiTro,
  chuanHoaTuKhoa,
  duongNguoiDung,
  nhanVaiTro,
  oHoTen,
  loiLyDoKhoa,
  dongLyDoKhoa,
} from './quanTriNguoiDung.js'
import { moTaPhanTrang } from './phanTrang.js'

describe('Danh sách người dùng của admin (Phần 21 mục 21.3)', () => {
  test('đọc bộ lọc vai trò trên địa chỉ', () => {
    expect(docLocVaiTro('nguoi-cung-cap')).toBe('nguoi-cung-cap')
    expect(docLocVaiTro('admin')).toBe('admin')
    expect(docLocVaiTro(null)).toBe('tat-ca')
    expect(docLocVaiTro('khac')).toBe('tat-ca')
  })

  test('chuẩn hóa từ khóa tìm', () => {
    expect(chuanHoaTuKhoa('  Nguyễn   An ')).toBe('Nguyễn An')
    expect(chuanHoaTuKhoa('   ')).toBe('')
    expect(chuanHoaTuKhoa(null)).toBe('')
  })

  test('địa chỉ theo từ khóa, vai trò và số trang', () => {
    expect(duongNguoiDung('', 'tat-ca', 1)).toBe('/quan-tri/nguoi-dung')
    expect(duongNguoiDung('', 'tat-ca', 3)).toBe('/quan-tri/nguoi-dung?trang=3')
    expect(duongNguoiDung('an', 'hoc-vien', 1)).toBe('/quan-tri/nguoi-dung?tu_khoa=an&vai_tro=hoc-vien')
    expect(duongNguoiDung('Nguyễn An', 'admin', 2)).toBe(
      '/quan-tri/nguoi-dung?tu_khoa=Nguy%E1%BB%85n+An&vai_tro=admin&trang=2',
    )
  })

  test('nhãn vai trò và ô họ tên', () => {
    expect(nhanVaiTro(2)).toEqual(['Học viên', 'hoc-vien'])
    expect(nhanVaiTro(3)).toEqual(['Người cung cấp', 'nguoi-cung-cap'])
    expect(nhanVaiTro(1)).toEqual(['Admin', 'admin'])
    expect(oHoTen('Nguyễn Văn An')).toBe('Nguyễn Văn An')
    expect(oHoTen('  ')).toBe('-')
    expect(oHoTen(null)).toBe('-')
  })

  test('dòng "Hiển thị" như thiết kế, bảng trống không thêm câu (kế hoạch câu U10)', () => {
    expect(moTaPhanTrang(1, 137, 20, 'người dùng')).toBe('Hiển thị 1-20 trên 137 người dùng (20 dòng mỗi trang)')
    expect(moTaPhanTrang(1, 0, 20, 'người dùng')).toBe('Hiển thị 0 người dùng (20 dòng mỗi trang)')
  })
})

describe('Lý do khóa tài khoản (mục 21.3)', () => {
  test('5 đến 255 ký tự sau khi bỏ dấu cách hai đầu', () => {
    expect(loiLyDoKhoa('Lừa đảo')).toBe('')
    expect(loiLyDoKhoa('  abcde  ')).toBe('')
    expect(loiLyDoKhoa('abc')).toBe('Lý do từ 5 đến 255 ký tự.')
    expect(loiLyDoKhoa('  abcd   ')).toBe('Lý do từ 5 đến 255 ký tự.')
    expect(loiLyDoKhoa('a'.repeat(255))).toBe('')
    expect(loiLyDoKhoa('a'.repeat(256))).toBe('Lý do từ 5 đến 255 ký tự.')
  })
})

describe('Dòng lý do và người khóa (mục 21.3)', () => {
  test('thêm dấu chấm sau lý do, lý do đã có dấu câu ở cuối thì không thêm', () => {
    expect(dongLyDoKhoa('Lừa đảo thử', 'Lê Việt An (an123)')).toBe('Lý do: Lừa đảo thử. Người khóa: Lê Việt An (an123)')
    expect(dongLyDoKhoa('Lừa đảo.', 'an123')).toBe('Lý do: Lừa đảo. Người khóa: an123')
    expect(dongLyDoKhoa('Sao lại vậy?', 'an123')).toBe('Lý do: Sao lại vậy? Người khóa: an123')
    expect(dongLyDoKhoa('Cảnh báo!', 'an123')).toBe('Lý do: Cảnh báo! Người khóa: an123')
  })

  test('không có người khóa thì chỉ phần lý do', () => {
    expect(dongLyDoKhoa('Lừa đảo thử', null)).toBe('Lý do: Lừa đảo thử')
  })
})
