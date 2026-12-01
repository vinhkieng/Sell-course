import { expect, test } from 'vitest'
import {
  NGUOI_XEM,
  tachDong,
  doanDau,
  soHaiChuSo,
  nhanLoaiBai,
  coNhanHocThu,
  coNutXemThu,
  cachBamBai,
  cauDongNhac,
  duongDangNhap,
  phanTramSao,
  phanToSao,
  maCanGhiNho,
} from './chiTietKhoaHoc.js'

const VIDEO_1 = { so_thu_tu: 1, loai: 'Video', thoi_luong: 340 }
const TAI_LIEU_2 = { so_thu_tu: 2, loai: 'Tài liệu' }
const TRAC_NGHIEM_4 = { so_thu_tu: 4, loai: 'Trắc nghiệm', so_cau: 5, thoi_gian_lam_bai: 15 }

test('Phần 11: tách ý theo dòng, đoạn đầu mô tả, số hai chữ số', () => {
  expect(tachDong('Ý 1\n\n  Ý 2  \r\nÝ 3\n')).toEqual(['Ý 1', 'Ý 2', 'Ý 3'])
  expect(tachDong(null)).toEqual([])
  expect(tachDong('  \n ')).toEqual([])
  expect(doanDau('\nĐoạn đầu.\nĐoạn hai.')).toBe('Đoạn đầu.')
  expect(doanDau('')).toBe('')
  expect(soHaiChuSo(1)).toBe('01')
  expect(soHaiChuSo(12)).toBe('12')
})

test('Phần 11: nhãn loại bài', () => {
  expect(nhanLoaiBai(VIDEO_1)).toBe('Video, 05:40')
  expect(nhanLoaiBai({ loai: 'Video', thoi_luong: 3725 })).toBe('Video, 1:02:05')
  expect(nhanLoaiBai(TAI_LIEU_2)).toBe('Tài liệu')
  expect(nhanLoaiBai(TRAC_NGHIEM_4)).toBe('Trắc nghiệm, 5 câu, 15 phút')
  expect(nhanLoaiBai(TRAC_NGHIEM_4, null)).toBe('Trắc nghiệm, 5 câu, 15 phút')
  expect(nhanLoaiBai(TRAC_NGHIEM_4, 8)).toBe('8,00/10, trắc nghiệm, 5 câu, 15 phút')
  expect(nhanLoaiBai(TRAC_NGHIEM_4, 0)).toBe('0,00/10, trắc nghiệm, 5 câu, 15 phút')
})

test('Phần 11: nhãn "Học thử miễn phí" và nút "Xem thử"', () => {
  for (const vaiTro of [NGUOI_XEM.KHACH, NGUOI_XEM.HOC_VIEN_CHUA_MUA, NGUOI_XEM.NGUOI_CUNG_CAP_KHAC]) {
    expect(coNhanHocThu(vaiTro, VIDEO_1)).toBe(true)
    expect(coNutXemThu(vaiTro, VIDEO_1)).toBe(true)
    expect(coNutXemThu(vaiTro, TAI_LIEU_2)).toBe(false)
  }
  expect(coNhanHocThu(NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC, VIDEO_1)).toBe(true)
  expect(coNutXemThu(NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC, VIDEO_1)).toBe(false)
  for (const vaiTro of [NGUOI_XEM.CHU_KHOA, NGUOI_XEM.ADMIN]) {
    expect(coNhanHocThu(vaiTro, VIDEO_1)).toBe(false)
    expect(coNutXemThu(vaiTro, VIDEO_1)).toBe(false)
  }
})

test('Phần 11: bấm bài theo người xem', () => {
  expect(cachBamBai(NGUOI_XEM.KHACH, VIDEO_1, 'Đang bán')).toBe('mo')
  expect(cachBamBai(NGUOI_XEM.KHACH, TAI_LIEU_2, 'Đang bán')).toBe('nhac')
  expect(cachBamBai(NGUOI_XEM.HOC_VIEN_CHUA_MUA, TAI_LIEU_2, 'Đang bán')).toBe('nhac')
  expect(cachBamBai(NGUOI_XEM.NGUOI_CUNG_CAP_KHAC, TAI_LIEU_2, 'Đang bán')).toBe('nhac')
  expect(cachBamBai(NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC, TRAC_NGHIEM_4, 'Bị ẩn')).toBe('mo')
  expect(cachBamBai(NGUOI_XEM.CHU_KHOA, TAI_LIEU_2, 'Đang bán')).toBe('mo')
  expect(cachBamBai(NGUOI_XEM.CHU_KHOA, TRAC_NGHIEM_4, 'Bị ẩn')).toBe('trac_nghiem')
  expect(cachBamBai(NGUOI_XEM.ADMIN, TRAC_NGHIEM_4, 'Bị gỡ vĩnh viễn')).toBe('trac_nghiem')
  expect(cachBamBai(NGUOI_XEM.ADMIN, VIDEO_1, 'Bị gỡ vĩnh viễn')).toBe('mo')
  // Chủ khóa xem khóa bị gỡ: mọi bài không bấm được (kế hoạch câu N1)
  expect(cachBamBai(NGUOI_XEM.CHU_KHOA, VIDEO_1, 'Bị gỡ vĩnh viễn')).toBe('khong')
  expect(cachBamBai(NGUOI_XEM.CHU_KHOA, TRAC_NGHIEM_4, 'Bị gỡ vĩnh viễn')).toBe('khong')
})

test('Phần 11: câu dòng nhắc và đường đăng nhập giữ ?ref', () => {
  expect(cauDongNhac(NGUOI_XEM.KHACH)).toBe('Vui lòng đăng nhập và mua khóa học để xem bài học này')
  expect(cauDongNhac(NGUOI_XEM.HOC_VIEN_CHUA_MUA)).toBe('Bạn cần mua khóa học này để xem bài học')
  expect(cauDongNhac(NGUOI_XEM.NGUOI_CUNG_CAP_KHAC)).toBe('Bạn không thể xem nội dung khóa học của người cung cấp khác')
  expect(duongDangNhap('/khoa-hoc/12?ref=MAINCC01')).toBe('/dang-nhap?quay_lai=%2Fkhoa-hoc%2F12%3Fref%3DMAINCC01')
})

test('Phần 11: phần trăm từng mức sao và tô sao theo điểm', () => {
  expect(phanTramSao({ 5: 2, 4: 1, 3: 1, 2: 0, 1: 0 }, 4)).toEqual({ 5: 50, 4: 25, 3: 25, 2: 0, 1: 0 })
  expect(phanTramSao({ 5: 1, 4: 1, 3: 1, 2: 0, 1: 0 }, 3)).toEqual({ 5: 33, 4: 33, 3: 33, 2: 0, 1: 0 })
  expect(phanTramSao({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }, 0)).toEqual({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })
  expect([1, 2, 3, 4, 5].map((i) => phanToSao(4.7, i).toFixed(1))).toEqual(['1.0', '1.0', '1.0', '1.0', '0.7'])
  expect([1, 2, 3, 4, 5].map((i) => phanToSao(3, i))).toEqual([1, 1, 1, 0, 0])
})

test('Phần 11: chỉ ghi nhớ link giới thiệu khi mở từ ngoài vào (P11-13)', () => {
  const goc = { search: '?ref=MAINCC01', referrer: '', origin: 'http://localhost:5173', laLanMoDau: true }
  expect(maCanGhiNho(goc)).toBe('MAINCC01')
  expect(maCanGhiNho({ ...goc, referrer: 'https://www.facebook.com/' })).toBe('MAINCC01')
  expect(maCanGhiNho({ ...goc, referrer: 'khong phai dia chi' })).toBe('MAINCC01')
  // Bấm từ một trang của chính AVA (tải lại cả trang) hoặc chuyển trang bên trong web: không ghi
  expect(maCanGhiNho({ ...goc, referrer: 'http://localhost:5173/khoa-hoc/3' })).toBe(null)
  expect(maCanGhiNho({ ...goc, laLanMoDau: false })).toBe(null)
  expect(maCanGhiNho({ ...goc, search: '' })).toBe(null)
  expect(maCanGhiNho({ ...goc, search: '?ref=' })).toBe(null)
})
