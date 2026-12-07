import { describe, expect, test } from 'vitest'
import {
  CAC_LOC_DON,
  docLocDon,
  donViLocDon,
  cauBangTrong,
  duongDonHang,
  chuKhoaKhac,
  chuTienDo,
  chuOTien,
  chuMucChia,
  dongKhoaHoanTien,
} from './quanTriDonHang.js'
import { moTaPhanTrang } from './phanTrang.js'

describe('Danh sách đơn hàng của admin (Phần 22 mục 22.3)', () => {
  test('năm lựa chọn lọc đúng thứ tự thiết kế', () => {
    expect(CAC_LOC_DON.map(([, chu]) => chu)).toEqual(['Tất cả', 'Đã thanh toán', 'Chờ thanh toán', 'Thất bại', 'Hết hạn'])
  })

  test('đọc lựa chọn lọc trên địa chỉ', () => {
    expect(docLocDon('het-han')).toBe('het-han')
    expect(docLocDon(null)).toBe('tat-ca')
    expect(docLocDon('khac')).toBe('tat-ca')
  })

  test('dòng dưới bảng đổi đơn vị theo lựa chọn lọc', () => {
    expect(moTaPhanTrang(1, 9, 20, donViLocDon('tat-ca'))).toBe('Hiển thị 1-9 trên 9 đơn hàng (20 dòng mỗi trang)')
    expect(moTaPhanTrang(1, 4, 20, donViLocDon('da-thanh-toan'))).toBe(
      'Hiển thị 1-4 trên 4 đơn hàng đã thanh toán (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(1, 0, 20, donViLocDon('cho-thanh-toan'))).toBe(
      'Hiển thị 0 đơn hàng chờ thanh toán (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(2, 25, 20, donViLocDon('het-han'))).toBe(
      'Hiển thị 21-25 trên 25 đơn hàng hết hạn (20 dòng mỗi trang)',
    )
  })

  test('câu giữa bảng trống, đang tìm thì không có câu', () => {
    expect(cauBangTrong('tat-ca', '')).toBe('Chưa có đơn hàng nào.')
    expect(cauBangTrong('cho-thanh-toan', '')).toBe('Chưa có đơn hàng nào đang chờ thanh toán.')
    expect(cauBangTrong('that-bai', '')).toBe('Chưa có đơn hàng nào thất bại.')
    expect(cauBangTrong('that-bai', 'an01')).toBe(null)
  })

  test('địa chỉ theo từ khóa, lựa chọn lọc và số trang', () => {
    expect(duongDonHang('', 'tat-ca', 1)).toBe('/quan-tri/don-hang')
    expect(duongDonHang('', 'tat-ca', 2)).toBe('/quan-tri/don-hang?trang=2')
    expect(duongDonHang('AVA-261201-0001', 'da-thanh-toan', 1)).toBe(
      '/quan-tri/don-hang?tu_khoa=AVA-261201-0001&trang_thai=da-thanh-toan',
    )
  })

  test('chữ "+N khóa khác"', () => {
    expect(chuKhoaKhac(0)).toBe(null)
    expect(chuKhoaKhac(2)).toBe('+2 khóa khác')
  })
})

describe('Hộp chi tiết đơn hàng (Phần 22 mục 22.4, 22.5)', () => {
  test('ô tiến độ học', () => {
    expect(chuTienDo({ so_bai_xong: 7, tong_so_bai: 23, phan_tram: 30 })).toBe('7/23 bài (30%)')
    expect(chuTienDo({ so_bai_xong: 0, tong_so_bai: 0, phan_tram: 0 })).toBe('0/0 bài (0%)')
    expect(chuTienDo(null)).toBe('-')
  })

  test('ô tiền và mức chia', () => {
    expect(chuOTien(269100)).toBe('269.100đ')
    expect(chuOTien(0, true)).toBe('0đ (Đã hoàn tiền)')
    expect(chuOTien(0)).toBe('0đ')
    expect(chuOTien(null)).toBe('-')
    expect(chuMucChia(90)).toBe('90%')
    expect(chuMucChia(null)).toBe('-')
  })

  test('dòng khóa học trong hộp hoàn tiền', () => {
    expect(dongKhoaHoanTien({ ten_khoa_hoc: 'Lập trình web', gia: 299000 })).toBe('Khóa học: Lập trình web, 299.000đ')
  })
})
