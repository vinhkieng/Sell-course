import { describe, expect, test } from 'vitest'
import {
  CAC_LOC_RUT_TIEN,
  docLocRutTien,
  donViLocRutTien,
  cauBangTrongRutTien,
  duongRutTien,
  dongNguoiXuLy,
  dongNguoiCungCap,
} from './quanTriRutTien.js'
import { moTaPhanTrang } from './phanTrang.js'

describe('Danh sách yêu cầu rút tiền của admin (Phần 23 mục 23.3)', () => {
  test('bốn lựa chọn lọc đúng thứ tự thiết kế', () => {
    expect(CAC_LOC_RUT_TIEN.map(([, chu]) => chu)).toEqual(['Tất cả', 'Chờ duyệt', 'Đã chuyển', 'Từ chối'])
  })

  test('đọc lựa chọn lọc trên địa chỉ', () => {
    expect(docLocRutTien('tu-choi')).toBe('tu-choi')
    expect(docLocRutTien(null)).toBe('tat-ca')
    expect(docLocRutTien('het-han')).toBe('tat-ca')
  })

  test('dòng dưới bảng đổi đơn vị theo lựa chọn lọc như thiết kế', () => {
    expect(moTaPhanTrang(1, 10, 20, donViLocRutTien('tat-ca'))).toBe('Hiển thị 1-10 trên 10 yêu cầu (20 dòng mỗi trang)')
    expect(moTaPhanTrang(1, 4, 20, donViLocRutTien('cho-duyet'))).toBe(
      'Hiển thị 1-4 trên 4 yêu cầu chờ duyệt (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(1, 3, 20, donViLocRutTien('da-chuyen'))).toBe(
      'Hiển thị 1-3 trên 3 yêu cầu đã chuyển (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(2, 23, 20, donViLocRutTien('tu-choi'))).toBe(
      'Hiển thị 21-23 trên 23 yêu cầu bị từ chối (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(1, 0, 20, donViLocRutTien('tat-ca'))).toBe('Hiển thị 0 yêu cầu (20 dòng mỗi trang)')
  })

  test('câu giữa bảng trống theo lựa chọn lọc', () => {
    expect(cauBangTrongRutTien('tat-ca')).toBe('Chưa có yêu cầu rút tiền nào.')
    expect(cauBangTrongRutTien('cho-duyet')).toBe('Chưa có yêu cầu nào chờ duyệt.')
    expect(cauBangTrongRutTien('da-chuyen')).toBe('Chưa có yêu cầu nào đã chuyển.')
    expect(cauBangTrongRutTien('tu-choi')).toBe('Chưa có yêu cầu nào bị từ chối.')
  })

  test('địa chỉ trang: bỏ "Tất cả" và trang 1', () => {
    expect(duongRutTien('tat-ca', 1)).toBe('/quan-tri/rut-tien')
    expect(duongRutTien('cho-duyet', 1)).toBe('/quan-tri/rut-tien?trang_thai=cho-duyet')
    expect(duongRutTien('tat-ca', 3)).toBe('/quan-tri/rut-tien?trang=3')
    expect(duongRutTien('tu-choi', 2)).toBe('/quan-tri/rut-tien?trang_thai=tu-choi&trang=2')
  })
})

describe('Chữ của dòng đã xử lý và hai hộp (Phần 23 mục 23.3)', () => {
  test('dòng người xử lý: tên kèm tên đăng nhập, ngày giờ giờ Việt Nam', () => {
    expect(dongNguoiXuLy({ nguoi_xu_ly: 'Lê Việt An (an123)', ngay_xu_ly: '2026-12-08T07:30:00.000Z' })).toBe(
      'Người xử lý: Lê Việt An (an123), 08/12/2026 14:30',
    )
    expect(dongNguoiXuLy({ nguoi_xu_ly: 'an123', ngay_xu_ly: '2026-12-31T17:05:00.000Z' })).toBe(
      'Người xử lý: an123, 01/01/2027 00:05',
    )
  })

  test('dòng người cung cấp trong hộp: tên và số tiền', () => {
    expect(dongNguoiCungCap({ nguoi_cung_cap: 'Trần Thị Bích (ncc01)', so_tien: 500000 })).toBe(
      'Người cung cấp: Trần Thị Bích (ncc01), 500.000đ',
    )
    expect(dongNguoiCungCap({ nguoi_cung_cap: 'ncc02', so_tien: 1250000 })).toBe('Người cung cấp: ncc02, 1.250.000đ')
  })
})
