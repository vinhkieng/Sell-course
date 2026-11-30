import { describe, expect, test } from 'vitest'
import {
  anhBiaTuMayChu,
  chuSoBaiGia,
  duongAnhBia,
  laBiGo,
  laDangBan,
  laTuAn,
  lyDoKhongXoa,
  thongTinTuMayChu,
} from './quanLyKhoaHoc.js'

describe('Thẻ khóa ở mục Quản lý khóa học', () => {
  test('"N bài, giá" dùng dấu phẩy', () => {
    expect(chuSoBaiGia(24, 299000)).toBe('24 bài, 299.000đ')
    expect(chuSoBaiGia(3, 10000)).toBe('3 bài, 10.000đ')
  })

  test('Trạng thái khóa', () => {
    expect(laDangBan({ trang_thai: 'Đang bán', bi_an_boi: null })).toBe(true)
    expect(laTuAn({ trang_thai: 'Bị ẩn', bi_an_boi: 'Tự ẩn' })).toBe(true)
    expect(laTuAn({ trang_thai: 'Bị ẩn', bi_an_boi: 'Admin ẩn' })).toBe(false)
    expect(laBiGo({ trang_thai: 'Bị gỡ vĩnh viễn', bi_an_boi: null })).toBe(true)
  })
})

describe('Câu dưới nút Xóa khóa học', () => {
  const khongCo = { co_nguoi_mua: false, co_don_chua_thanh_toan_24h: false, co_bao_cao_chua_xu_ly: false }

  test('Xóa được thì không có câu', () => {
    expect(lyDoKhongXoa(khongCo)).toBe('')
  })

  test('Đúng câu theo từng điều kiện, có người mua được báo trước', () => {
    expect(lyDoKhongXoa({ ...khongCo, co_nguoi_mua: true, co_bao_cao_chua_xu_ly: true })).toBe(
      'Khóa đã có người mua chỉ được ẩn.',
    )
    expect(lyDoKhongXoa({ ...khongCo, co_don_chua_thanh_toan_24h: true })).toBe(
      'Khóa đang có đơn chờ thanh toán, vui lòng thử lại sau.',
    )
    expect(lyDoKhongXoa({ ...khongCo, co_bao_cao_chua_xu_ly: true })).toBe(
      'Khóa đang có báo cáo vi phạm chưa được xử lý, chưa xóa được.',
    )
  })
})

describe('Dữ liệu bước 1 từ chi tiết khóa', () => {
  const ct = {
    ten_khoa_hoc: 'Figma cơ bản',
    mo_ta: 'Mô tả',
    id_danh_muc: 7,
    gia_ban: 349000,
    hoc_duoc_gi: null,
    yeu_cau: 'Biết dùng máy tính',
    danh_cho_ai: null,
    anh_bia: 'anh_bia/3f2a0000-0000-4000-8000-000000000000.jpg',
    anh_bia_dung_luong: 1258291,
  }

  test('Các ô dạng chữ, giá có dấu chấm, ô trống thành chuỗi rỗng', () => {
    expect(thongTinTuMayChu(ct)).toEqual({
      ten_khoa_hoc: 'Figma cơ bản',
      mo_ta: 'Mô tả',
      id_danh_muc: '7',
      ten_danh_muc_moi: '',
      gia_ban: '349.000',
      hoc_duoc_gi: '',
      yeu_cau: 'Biết dùng máy tính',
      danh_cho_ai: '',
    })
  })

  test('Ảnh bìa đang có lấy qua đường /api/anh, không có tên file', () => {
    expect(duongAnhBia(ct.anh_bia)).toBe('/api/anh/anh_bia/3f2a0000-0000-4000-8000-000000000000.jpg')
    expect(anhBiaTuMayChu(ct)).toEqual({
      ten_file: null,
      dung_luong: 1258291,
      xemTruoc: '/api/anh/anh_bia/3f2a0000-0000-4000-8000-000000000000.jpg',
      ma_file_tam: null,
    })
    expect(anhBiaTuMayChu({ ...ct, anh_bia: null })).toBe(null)
  })
})
