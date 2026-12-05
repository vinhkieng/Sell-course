import { describe, expect, test } from 'vitest'
import {
  docLocKhoa,
  donViLocKhoa,
  duongDanhSachKhoa,
  nutXuLyKhoa,
  nhanLyDo,
  tieuDeHopBai,
  chuDoDaiVideo,
  cauXongXuLyKhoa,
  docMucBaoCao,
  oLichSu,
} from './quanTriKhoaHoc.js'
import { moTaPhanTrang } from './phanTrang.js'

describe('Danh sách khóa học của admin (Phần 19 mục 19.3)', () => {
  test('đọc bộ lọc trên địa chỉ', () => {
    expect(docLocKhoa('bi-an')).toBe('bi-an')
    expect(docLocKhoa(null)).toBe('tat-ca')
    expect(docLocKhoa('khac')).toBe('tat-ca')
  })

  test('dòng "Hiển thị" đổi chữ theo bộ lọc như thiết kế', () => {
    expect(moTaPhanTrang(1, 56, 20, donViLocKhoa('tat-ca'))).toBe('Hiển thị 1-20 trên 56 khóa học (20 dòng mỗi trang)')
    expect(moTaPhanTrang(1, 50, 20, donViLocKhoa('dang-ban'))).toBe(
      'Hiển thị 1-20 trên 50 khóa học đang bán (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(1, 3, 20, donViLocKhoa('bi-an'))).toBe('Hiển thị 1-3 trên 3 khóa học bị ẩn (20 dòng mỗi trang)')
    expect(moTaPhanTrang(1, 3, 20, donViLocKhoa('bi-go'))).toBe(
      'Hiển thị 1-3 trên 3 khóa học bị gỡ vĩnh viễn (20 dòng mỗi trang)',
    )
  })

  test('địa chỉ theo bộ lọc và số trang', () => {
    expect(duongDanhSachKhoa('tat-ca', 1)).toBe('/quan-tri/khoa-hoc')
    expect(duongDanhSachKhoa('tat-ca', 3)).toBe('/quan-tri/khoa-hoc?trang=3')
    expect(duongDanhSachKhoa('bi-an', 1)).toBe('/quan-tri/khoa-hoc?trang_thai=bi-an')
    expect(duongDanhSachKhoa('bi-go', 2)).toBe('/quan-tri/khoa-hoc?trang_thai=bi-go&trang=2')
  })
})

describe('Trang chi tiết khóa học của admin (Phần 19 mục 19.4, 19.5, 19.7)', () => {
  const khoa = (trangThai, biAnBoi = null, lyDo = null) => ({ trang_thai: trangThai, bi_an_boi: biAnBoi, ly_do_an: lyDo })

  test('nút theo bảng 19.4', () => {
    expect(nutXuLyKhoa(khoa('Đang bán'))).toEqual({ an: 'bat', go: 'bat' })
    expect(nutXuLyKhoa(khoa('Bị ẩn', 'Tự ẩn'))).toEqual({ an: 'bat', go: 'bat' })
    expect(nutXuLyKhoa(khoa('Bị ẩn', 'Admin ẩn', 'x'))).toEqual({ an: 'mo', go: 'bat' })
    expect(nutXuLyKhoa(khoa('Bị ẩn', 'Hệ thống - khóa tài khoản', 'x'))).toEqual({ an: 'mo', go: 'bat' })
    expect(nutXuLyKhoa(khoa('Bị gỡ vĩnh viễn', null, 'x'))).toEqual({ an: null, go: null })
  })

  test('khối lý do', () => {
    expect(nhanLyDo(khoa('Đang bán'))).toBeNull()
    expect(nhanLyDo(khoa('Bị ẩn', 'Tự ẩn'))).toBeNull()
    expect(nhanLyDo(khoa('Bị ẩn', 'Admin ẩn', 'Mô tả sai.'))).toBe('Lý do ẩn:')
    expect(nhanLyDo(khoa('Bị gỡ vĩnh viễn', null, 'Lừa đảo.'))).toBe('Lý do gỡ:')
  })

  test('hộp xem bài video', () => {
    const bai = { so_thu_tu: 5, ten_bai_hoc: 'CSS: màu sắc và bố cục', thoi_luong: 720, dung_luong: 48 * 1024 * 1024 }
    expect(tieuDeHopBai(bai)).toBe('Bài 05 - CSS: màu sắc và bố cục')
    expect(chuDoDaiVideo(bai)).toBe('Độ dài 12:00, 48 MB')
  })

  test('ô thông báo sau khi ẩn hoặc gỡ', () => {
    expect(cauXongXuLyKhoa('Bị ẩn')).toBe('Đã ẩn khóa học')
    expect(cauXongXuLyKhoa('Bị gỡ vĩnh viễn')).toBe('Đã gỡ vĩnh viễn khóa học')
  })

  test('mục mở từ trang báo cáo', () => {
    expect(docMucBaoCao('bai-12')).toBe('bai-12')
    expect(docMucBaoCao('gioi-thieu')).toBe('gioi-thieu')
    expect(docMucBaoCao('bai-0')).toBeNull()
    expect(docMucBaoCao('../x')).toBeNull()
    expect(docMucBaoCao(null)).toBeNull()
  })

  test('bảng lịch sử: ô trống và dòng "Hiển thị"', () => {
    expect(oLichSu(null)).toBe('-')
    expect(oLichSu('  ')).toBe('-')
    expect(oLichSu('299.000đ')).toBe('299.000đ')
    expect(moTaPhanTrang(1, 25, 20, 'thay đổi', false)).toBe('Hiển thị 1-20 trên 25 thay đổi')
    expect(moTaPhanTrang(2, 25, 20, 'thay đổi', false)).toBe('Hiển thị 21-25 trên 25 thay đổi')
    expect(moTaPhanTrang(1, 8, 20, 'thay đổi', false)).toBe('Hiển thị 1-8 trên 8 thay đổi')
  })
})
