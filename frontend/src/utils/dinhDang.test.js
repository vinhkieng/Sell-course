// Kiểm thử hàm định dạng (Phần chung C10, C11): khung dự án, Phần 1 (P01-24 đến P01-27), Phần 9 và Phần 18 (P18-08).
import { describe, expect, test } from 'vitest'
import {
  dinhDangTien,
  dinhDangNgay,
  dinhDangNgayGio,
  dinhDangMaDon,
  chuTrangThaiKhoaHoc,
  chuBienPhapBaoCaoKhoaHoc,
  chuBienPhapBaoCaoDanhGia,
  chuNguonDen,
  dinhDangSo,
  dinhDangDiemTrungBinh,
  tenCongKhai,
  dinhDangDiemTracNghiem,
  hienThoiDiemTuongDoi,
} from './dinhDang.js'

describe('dinhDangTien', () => {
  test('1250000 thành "1.250.000đ"', () => {
    expect(dinhDangTien(1250000)).toBe('1.250.000đ')
  })

  test('P01-24 Hàm định dạng tiền', () => {
    expect(dinhDangTien(349000)).toBe('349.000đ')
    expect(dinhDangTien(1250000)).toBe('1.250.000đ')
    expect(dinhDangTien(0)).toBe('0đ')
  })
})

test('P01-25 Hàm định dạng ngày và ngày giờ', () => {
  expect(dinhDangNgay('2026-11-20T17:30:00Z')).toBe('21/11/2026')
  expect(dinhDangNgayGio('2026-11-20T17:30:00Z')).toBe('21/11/2026 00:30')
})

test('P01-26 Hàm mã đơn', () => {
  expect(dinhDangMaDon(7, '2026-11-21T09:00:00+07:00')).toBe('AVA-261121-0007')
  expect(dinhDangMaDon(12345, '2027-01-05T09:00:00+07:00')).toBe('AVA-270105-12345')
})

test('P01-27 Hàm chữ trạng thái', () => {
  expect(chuTrangThaiKhoaHoc('Bị ẩn', 'Tự ẩn')).toBe('Bị ẩn (tự ẩn)')
  expect(chuTrangThaiKhoaHoc('Bị ẩn', 'Admin ẩn')).toBe('Bị ẩn (admin ẩn)')
  expect(chuTrangThaiKhoaHoc('Bị ẩn', 'Hệ thống - khóa tài khoản')).toBe(
    'Bị ẩn (hệ thống - khóa tài khoản)',
  )
  expect(chuTrangThaiKhoaHoc('Bị gỡ vĩnh viễn', null)).toBe('Bị gỡ vĩnh viễn')
  expect(chuBienPhapBaoCaoKhoaHoc(null)).toBe('Chưa xử lý')
  expect(chuBienPhapBaoCaoKhoaHoc('Ẩn khóa')).toBe('Đã ẩn khóa')
  expect(chuBienPhapBaoCaoKhoaHoc('Gỡ vĩnh viễn')).toBe('Đã gỡ vĩnh viễn')
  expect(chuBienPhapBaoCaoDanhGia('Ẩn đánh giá')).toBe('Đã ẩn đánh giá')
  expect(chuNguonDen('Máy chủ cổng thanh toán', 'VNPay')).toBe('Máy chủ VNPay')
})

test('Phần 9: số có dấu chấm, điểm trung bình, tên công khai', () => {
  expect(dinhDangSo(0)).toBe('0')
  expect(dinhDangSo(1250)).toBe('1.250')
  expect(dinhDangSo(1234567)).toBe('1.234.567')
  expect(dinhDangDiemTrungBinh(4.5)).toBe('4,5')
  expect(dinhDangDiemTrungBinh(4.7)).toBe('4,7')
  expect(dinhDangDiemTrungBinh(5)).toBe('5,0')
  expect(tenCongKhai('Trần Thị Bích')).toBe('Trần Thị Bích')
  expect(tenCongKhai('   ')).toBe('Học viên AVA')
  expect(tenCongKhai(null)).toBe('Học viên AVA')
})

test('Phần 11: điểm trắc nghiệm', () => {
  expect(dinhDangDiemTracNghiem(8)).toBe('8,00/10')
  expect(dinhDangDiemTracNghiem(7.5)).toBe('7,50/10')
  expect(dinhDangDiemTracNghiem(10)).toBe('10,00/10')
  expect(dinhDangDiemTracNghiem(0)).toBe('0,00/10')
})

// Giờ máy chủ trả về dạng ISO giờ quốc tế (UTC); 2026-12-05T03:00:00Z là 10:00 ngày 05/12/2026 giờ Việt Nam
describe('P18-08 hienThoiDiemTuongDoi', () => {
  const BAY_GIO = '2026-12-05T03:00:00.000Z'
  const truoc = (phut) => new Date(Date.parse(BAY_GIO) - phut * 60000).toISOString()

  test('các mốc trong đặc tả', () => {
    expect(hienThoiDiemTuongDoi(truoc(5), BAY_GIO)).toBe('5 phút trước')
    expect(hienThoiDiemTuongDoi(truoc(120), BAY_GIO)).toBe('2 giờ trước')
    expect(hienThoiDiemTuongDoi(truoc(26 * 60), BAY_GIO)).toBe('Hôm qua')
    expect(hienThoiDiemTuongDoi(truoc(3 * 24 * 60), BAY_GIO)).toBe('3 ngày trước')
    expect(hienThoiDiemTuongDoi('2026-11-26T03:00:00.000Z', BAY_GIO)).toBe('26/11/2026')
  })

  test('mốc giáp ranh', () => {
    expect(hienThoiDiemTuongDoi(truoc(0.5), BAY_GIO)).toBe('1 phút trước')
    expect(hienThoiDiemTuongDoi(truoc(59), BAY_GIO)).toBe('59 phút trước')
    expect(hienThoiDiemTuongDoi(truoc(60), BAY_GIO)).toBe('1 giờ trước')
    expect(hienThoiDiemTuongDoi(truoc(23 * 60 + 59), BAY_GIO)).toBe('23 giờ trước')
    // 23:50 ngày 04/12 khi bây giờ là 00:10 ngày 05/12 (giờ Việt Nam)
    expect(hienThoiDiemTuongDoi('2026-12-04T16:50:00.000Z', '2026-12-04T17:10:00.000Z')).toBe('20 phút trước')
    // Đúng 7 ngày lịch trước vẫn là "7 ngày trước", 8 ngày thì hiện ngày
    expect(hienThoiDiemTuongDoi('2026-11-28T01:00:00.000Z', BAY_GIO)).toBe('7 ngày trước')
    // 00:30 ngày 28/11 giờ Việt Nam vẫn cách 05/12 đúng 7 ngày lịch; 27/11 là 8 ngày
    expect(hienThoiDiemTuongDoi('2026-11-27T17:30:00.000Z', BAY_GIO)).toBe('7 ngày trước')
    expect(hienThoiDiemTuongDoi('2026-11-27T03:00:00.000Z', BAY_GIO)).toBe('27/11/2026')
  })

  test('ngày lịch tính theo giờ Việt Nam, không theo giờ quốc tế', () => {
    // 18:00 UTC ngày 03/12 là 01:00 ngày 04/12 giờ Việt Nam: lệch 1 ngày lịch so với 05/12 nên là "Hôm qua"
    expect(hienThoiDiemTuongDoi('2026-12-03T18:00:00.000Z', BAY_GIO)).toBe('Hôm qua')
    // 16:00 UTC ngày 03/12 là 23:00 ngày 03/12 giờ Việt Nam: lệch 2 ngày lịch
    expect(hienThoiDiemTuongDoi('2026-12-03T16:00:00.000Z', BAY_GIO)).toBe('2 ngày trước')
  })
})
