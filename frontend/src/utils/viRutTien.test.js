// Kiểm hàm thuần của ví và rút tiền người cung cấp (Phần 17)
import { expect, test } from 'vitest'
import {
  chuBanNhan,
  doiTenChuTaiKhoan,
  kiemTraThongTinNhanTien,
  dinhDangSoTienNhap,
  docSoTienNhap,
  dongKhoaRut,
  kiemTraSoTienRut,
  THIEU_O_NHAN_TIEN,
} from './viRutTien.js'
import { doiInHoaKhongDau } from './chuViet.js'

test('Ô "Bạn nhận" của bảng doanh thu', () => {
  expect(chuBanNhan({ ban_nhan: 269100, da_hoan_tien: false })).toBe('269.100đ')
  expect(chuBanNhan({ ban_nhan: 199999, da_hoan_tien: false })).toBe('199.999đ')
  expect(chuBanNhan({ ban_nhan: 0, da_hoan_tien: true })).toBe('0đ (Đã hoàn tiền)')
})

test('Đổi tên chủ tài khoản sang in hoa không dấu', () => {
  expect(doiInHoaKhongDau('Đỗ Văn Đức')).toBe('DO VAN DUC')
  expect(doiTenChuTaiKhoan('Trần Thị Bích')).toBe('TRAN THI BICH')
  expect(doiTenChuTaiKhoan('Đỗ Văn Đức')).toBe('DO VAN DUC')
  expect(doiTenChuTaiKhoan('Nguyễn Hữu Ưng'.normalize('NFD'))).toBe('NGUYEN HUU UNG')
  // Bỏ chữ số, dấu câu; gộp dấu cách; bỏ dấu cách đầu, giữ dấu cách cuối để gõ tiếp
  expect(doiTenChuTaiKhoan('  Trần2  Thị-Bích. ')).toBe('TRAN THIBICH ')
  expect(doiTenChuTaiKhoan('a'.repeat(120))).toHaveLength(100)
})

test('Kiểm khung thông tin nhận tiền', () => {
  const du = { ten_ngan_hang: 'Vietcombank', so_tai_khoan: '0123456789', chu_tai_khoan: 'TRAN THI BICH' }
  expect(kiemTraThongTinNhanTien(du)).toEqual({})
  expect(kiemTraThongTinNhanTien({ ten_ngan_hang: '', so_tai_khoan: ' ', chu_tai_khoan: '' })).toEqual({})
  expect(kiemTraThongTinNhanTien({ ...du, ten_ngan_hang: '', chu_tai_khoan: ' ' })).toEqual({
    ten_ngan_hang: THIEU_O_NHAN_TIEN,
    chu_tai_khoan: THIEU_O_NHAN_TIEN,
  })
  for (const so of ['12345', '123456789012345678901', '12a456']) {
    expect(kiemTraThongTinNhanTien({ ...du, so_tai_khoan: so })).toEqual({
      so_tai_khoan: 'Số tài khoản gồm 6 đến 20 chữ số',
    })
  }
})

test('Ô số tiền tự thêm dấu chấm', () => {
  expect(dinhDangSoTienNhap('1250000')).toBe('1.250.000')
  expect(dinhDangSoTienNhap('1.250.0001')).toBe('12.500.001')
  expect(dinhDangSoTienNhap('00120abc')).toBe('120')
  expect(dinhDangSoTienNhap('0')).toBe('0')
  expect(dinhDangSoTienNhap('')).toBe('')
  expect(dinhDangSoTienNhap('12345678901234')).toBe('123.456.789.012')
  expect(docSoTienNhap('1.250.000')).toBe(1250000)
  expect(docSoTienNhap('')).toBe(null)
})

test('Dòng xám khi ô và nút mờ', () => {
  expect(dongKhoaRut({ coYeuCauCho: true, coTheRut: 50000 })).toBe(
    'Bạn đang có một yêu cầu chờ duyệt. Hãy đợi quản trị viên xử lý trước khi gửi yêu cầu mới.',
  )
  expect(dongKhoaRut({ coYeuCauCho: false, coTheRut: 99999 })).toBe('Cần có ít nhất 100.000đ có thể rút để gửi yêu cầu.')
  expect(dongKhoaRut({ coYeuCauCho: false, coTheRut: 100000 })).toBe('')
})

test('Thứ tự kiểm số tiền rút', () => {
  const co = { coThongTin: true, coTheRut: 1250000 }
  expect(kiemTraSoTienRut({ ...co, coThongTin: false, soTien: null })).toBe(
    'Vui lòng nhập thông tin nhận tiền trước khi rút',
  )
  expect(kiemTraSoTienRut({ ...co, soTien: null })).toBe('Vui lòng nhập số tiền muốn rút')
  expect(kiemTraSoTienRut({ ...co, soTien: 99999 })).toBe('Số tiền rút tối thiểu là 100.000đ')
  expect(kiemTraSoTienRut({ ...co, soTien: 1250001 })).toBe(
    'Số tiền rút không được lớn hơn số tiền có thể rút (1.250.000đ)',
  )
  expect(kiemTraSoTienRut({ ...co, soTien: 1250000 })).toBe('')
})
