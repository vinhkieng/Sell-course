import { describe, expect, test } from 'vitest'
import {
  docLocBaoCao,
  donViLocBaoCao,
  duongBaoCao,
  chuNoiDungBiBaoCao,
  chuSoBaoCao,
  duongMoKhoa,
  chuNoiDungDanhGia,
  chuNoiDungLucBaoCao,
  chuGhiChuLyDoKhac,
  chuDaAn,
  oTrong,
} from './quanTriBaoCao.js'
import { moTaPhanTrang } from './phanTrang.js'

describe('Bộ lọc và địa chỉ (Phần 20 mục 20.3)', () => {
  test('đọc bộ lọc trên địa chỉ', () => {
    expect(docLocBaoCao('chua-xu-ly')).toBe('chua-xu-ly')
    expect(docLocBaoCao(null)).toBe('tat-ca')
    expect(docLocBaoCao('khac')).toBe('tat-ca')
  })

  test('dòng "Hiển thị" đổi chữ theo bộ lọc như thiết kế', () => {
    const muc = 'mục bị báo cáo'
    const danhGia = 'đánh giá bị báo cáo'
    expect(moTaPhanTrang(1, 9, 20, donViLocBaoCao(muc, 'tat-ca'))).toBe(
      'Hiển thị 1-9 trên 9 mục bị báo cáo (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(1, 4, 20, donViLocBaoCao(muc, 'chua-xu-ly'))).toBe(
      'Hiển thị 1-4 trên 4 mục bị báo cáo chưa xử lý (20 dòng mỗi trang)',
    )
    expect(moTaPhanTrang(1, 1, 20, donViLocBaoCao(danhGia, 'da-xu-ly'))).toBe(
      'Hiển thị 1-1 trên 1 đánh giá bị báo cáo đã xử lý (20 dòng mỗi trang)',
    )
  })

  test('địa chỉ theo bộ lọc và số trang', () => {
    const goc = '/quan-tri/bao-cao-khoa-hoc'
    expect(duongBaoCao(goc, 'tat-ca', 1)).toBe(goc)
    expect(duongBaoCao(goc, 'tat-ca', 2)).toBe(`${goc}?trang=2`)
    expect(duongBaoCao(goc, 'da-xu-ly', 1)).toBe(`${goc}?loc=da-xu-ly`)
    expect(duongBaoCao(goc, 'chua-xu-ly', 3)).toBe(`${goc}?loc=chua-xu-ly&trang=3`)
  })
})

describe('Trang "Báo cáo khóa học" (mục 20.4)', () => {
  const bai = (daXoa) => ({ loai: 'bai', id_muc: 34, id_khoa_hoc: 12, bai: { so_thu_tu: 5, ten_bai_hoc: 'CSS', da_xoa: daXoa } })

  test('nội dung bị báo cáo', () => {
    expect(chuNoiDungBiBaoCao(bai(false))).toBe('Bài 05 - CSS')
    expect(chuNoiDungBiBaoCao(bai(true))).toBe('Bài 05 - CSS (đã xóa)')
    expect(chuNoiDungBiBaoCao({ loai: 'gioi_thieu', bai: null })).toBe('Phần giới thiệu khóa học')
    expect(chuNoiDungBiBaoCao({ bai: { so_thu_tu: 12, ten_bai_hoc: 'X', da_xoa: false } })).toBe('Bài 12 - X')
  })

  test('"N báo cáo", 1 phiếu cũng hiện', () => {
    expect(chuSoBaoCao(1)).toBe('1 báo cáo')
    expect(chuSoBaoCao(2)).toBe('2 báo cáo')
    expect(chuSoBaoCao(15)).toBe('15 báo cáo')
  })

  test('địa chỉ trang chi tiết khóa kèm mục', () => {
    expect(duongMoKhoa(bai(false))).toBe('/quan-tri/khoa-hoc/12?muc=bai-34')
    expect(duongMoKhoa({ loai: 'gioi_thieu', id_muc: 12, id_khoa_hoc: 12 })).toBe('/quan-tri/khoa-hoc/12?muc=gioi-thieu')
  })

  test('ô trống hiện "-"', () => {
    expect(oTrong(null)).toBe('-')
    expect(oTrong('  ')).toBe('-')
    expect(oTrong('Âm thanh rè')).toBe('Âm thanh rè')
  })
})

describe('Trang "Báo cáo đánh giá" (mục 20.5)', () => {
  test('nội dung đánh giá: nhận xét trống thì "N sao"', () => {
    expect(chuNoiDungDanhGia(1, 'Tệ')).toBe('Tệ')
    expect(chuNoiDungDanhGia(4, null)).toBe('4 sao')
    expect(chuNoiDungDanhGia(4, '')).toBe('4 sao')
  })

  test('nội dung lúc báo cáo', () => {
    expect(chuNoiDungLucBaoCao(1, 'Khóa học tệ.')).toBe('Nội dung lúc báo cáo: 1 sao - Khóa học tệ.')
    expect(chuNoiDungLucBaoCao(2, null)).toBe('Nội dung lúc báo cáo: 2 sao')
  })

  test('dòng "Đánh giá này đã bị ẩn." kèm người ẩn và lý do', () => {
    expect(chuDaAn('adminava', 'Spam quảng cáo')).toBe('Đánh giá này đã bị ẩn. Người ẩn: adminava. Lý do: Spam quảng cáo.')
    expect(chuDaAn('adminava', 'Có link lạ.')).toBe('Đánh giá này đã bị ẩn. Người ẩn: adminava. Lý do: Có link lạ.')
    expect(chuDaAn('adminava', 'Sao lại thế?')).toBe('Đánh giá này đã bị ẩn. Người ẩn: adminava. Lý do: Sao lại thế?')
  })

  test('"Ghi chú:" chỉ với "Lý do khác" có ghi chú', () => {
    expect(chuGhiChuLyDoKhac('Lý do khác', 'Có link lạ')).toBe('Ghi chú: Có link lạ')
    expect(chuGhiChuLyDoKhac('Lý do khác', null)).toBe(null)
    expect(chuGhiChuLyDoKhac('Ngôn từ phản cảm', 'Lời lẽ xúc phạm')).toBe(null)
  })
})
