import { describe, expect, test } from 'vitest'
import {
  chuanHoaTuKhoa,
  docBoLoc,
  taoDuongDan,
  thamSoMayChu,
  taoGiaTuNhap,
  laKhoangGiaSai,
  tieuDeDanhSach,
  nhanGia,
  cacNhanBoLoc,
  coNutBoTuKhoa,
  duongDanBoTuKhoa,
} from './danhSachKhoaHoc.js'

const doc = (chuoi) => docBoLoc(new URLSearchParams(chuoi))
const MAC_DINH = { tuKhoa: '', danhMuc: [], gia: '', sapXep: 'nhieu-hoc-vien', trang: 1 }

describe('chuanHoaTuKhoa', () => {
  test('gộp dấu cách, bỏ hai đầu, cắt 200 ký tự', () => {
    expect(chuanHoaTuKhoa('  lap   trinh  ')).toBe('lap trinh')
    expect(chuanHoaTuKhoa('   ')).toBe('')
    expect(chuanHoaTuKhoa('a'.repeat(250))).toHaveLength(200)
  })
})

describe('docBoLoc', () => {
  test('không có tham số thì về mặc định', () => {
    expect(doc('')).toEqual(MAC_DINH)
  })

  test('đọc đủ các tham số', () => {
    expect(doc('tu_khoa=lap%20trinh&danh_muc=1,3,3&gia=duoi-200&sap_xep=gia-tang&trang=2')).toEqual({
      tuKhoa: 'lap trinh',
      danhMuc: [1, 3],
      gia: 'duoi-200',
      sapXep: 'gia-tang',
      trang: 2,
    })
    expect(doc('gia=300000-').gia).toBe('300000-')
    expect(doc('gia=-300000').gia).toBe('-300000')
    expect(doc('gia=500000-200000').gia).toBe('500000-200000')
  })

  test('giá trị sai định dạng coi như không có', () => {
    expect(doc('danh_muc=abc&gia=chu&sap_xep=la&trang=0')).toEqual(MAC_DINH)
    expect(doc('danh_muc=2,abc,0').danhMuc).toEqual([2])
    expect(doc('gia=-').gia).toBe('')
    expect(doc('trang=-1').trang).toBe(1)
  })
})

describe('taoDuongDan', () => {
  test('bỏ mục trống và giá trị mặc định', () => {
    expect(taoDuongDan(MAC_DINH)).toBe('/khoa-hoc')
    expect(taoDuongDan({ ...MAC_DINH, sapXep: 'moi-nhat' })).toBe('/khoa-hoc?sap_xep=moi-nhat')
  })

  test('đọc lại được đúng bộ lọc đã ghi', () => {
    const boLoc = { tuKhoa: 'lập trình', danhMuc: [1, 3], gia: '200-500', sapXep: 'nhieu-bai', trang: 3 }
    const duongDan = taoDuongDan(boLoc)
    expect(duongDan).toBe('/khoa-hoc?tu_khoa=l%E1%BA%ADp+tr%C3%ACnh&danh_muc=1%2C3&gia=200-500&sap_xep=nhieu-bai&trang=3')
    expect(doc(duongDan.split('?')[1])).toEqual(boLoc)
  })
})

describe('giá', () => {
  test('khoảng có sẵn đổi thành gia_tu, gia_den', () => {
    expect(thamSoMayChu({ ...MAC_DINH, gia: 'duoi-200' })).toEqual({ sap_xep: 'nhieu-hoc-vien', trang: 1, gia_den: 199999 })
    expect(thamSoMayChu({ ...MAC_DINH, gia: '200-500' })).toMatchObject({ gia_tu: 200000, gia_den: 500000 })
    expect(thamSoMayChu({ ...MAC_DINH, gia: 'tren-500' })).toMatchObject({ gia_tu: 500001 })
    expect(thamSoMayChu({ ...MAC_DINH, gia: 'tren-500' }).gia_den).toBeUndefined()
  })

  test('khoảng tự nhập, bỏ trống một đầu', () => {
    expect(thamSoMayChu({ ...MAC_DINH, gia: '300000-' })).toEqual({ sap_xep: 'nhieu-hoc-vien', trang: 1, gia_tu: 300000 })
    expect(thamSoMayChu({ ...MAC_DINH, gia: '-300000' })).toMatchObject({ gia_den: 300000 })
    expect(thamSoMayChu({ ...MAC_DINH, gia: '0-0' })).toMatchObject({ gia_tu: 0, gia_den: 0 })
  })

  test('tham số gửi máy chủ có từ khóa và danh mục', () => {
    expect(thamSoMayChu({ ...MAC_DINH, tuKhoa: 'web', danhMuc: [1, 3] })).toMatchObject({ tu_khoa: 'web', danh_muc: '1,3' })
  })

  test('taoGiaTuNhap không trùng mã khoảng có sẵn', () => {
    expect(taoGiaTuNhap('300000', '')).toBe('300000-')
    expect(taoGiaTuNhap('', '450000')).toBe('-450000')
    expect(taoGiaTuNhap('', '')).toBe('')
    expect(taoGiaTuNhap('0300000', '450000')).toBe('300000-450000')
    expect(taoGiaTuNhap('200', '500')).toBe('0200-500')
    expect(thamSoMayChu({ ...MAC_DINH, gia: '0200-500' })).toMatchObject({ gia_tu: 200, gia_den: 500 })
  })

  test('khoảng ngược là khoảng sai', () => {
    expect(laKhoangGiaSai('500000-200000')).toBe(true)
    expect(laKhoangGiaSai('200000-500000')).toBe(false)
    expect(laKhoangGiaSai('500000-')).toBe(false)
    expect(laKhoangGiaSai('tren-500')).toBe(false)
  })

  test('chữ nhãn giá', () => {
    expect(nhanGia('duoi-200')).toBe('Giá: Dưới 200.000đ')
    expect(nhanGia('200-500')).toBe('Giá: 200.000đ - 500.000đ')
    expect(nhanGia('tren-500')).toBe('Giá: Trên 500.000đ')
    expect(nhanGia('300000-450000')).toBe('Giá: 300.000đ - 450.000đ')
    expect(nhanGia('300000-')).toBe('Giá: Từ 300.000đ')
    expect(nhanGia('-300000')).toBe('Giá: Đến 300.000đ')
    expect(nhanGia('500000-200000')).toBeNull()
    expect(nhanGia('')).toBeNull()
  })
})

describe('tieuDeDanhSach', () => {
  const cacDanhMuc = [
    { id: 1, ten: 'Lập Trình' },
    { id: 3, ten: 'Marketing' },
  ]
  test('theo thứ tự ưu tiên', () => {
    expect(tieuDeDanhSach({ ...MAC_DINH, tuKhoa: 'python', danhMuc: [1] }, cacDanhMuc)).toBe('Kết quả cho "python"')
    expect(tieuDeDanhSach({ ...MAC_DINH, danhMuc: [1], sapXep: 'moi-nhat' }, cacDanhMuc)).toBe('Lập Trình')
    expect(tieuDeDanhSach({ ...MAC_DINH, sapXep: 'moi-nhat' }, cacDanhMuc)).toBe('Khóa học mới nhất')
    expect(tieuDeDanhSach({ ...MAC_DINH, sapXep: 'moi-nhat', gia: 'duoi-200' }, cacDanhMuc)).toBe('Khóa học nổi bật')
    expect(tieuDeDanhSach({ ...MAC_DINH, danhMuc: [1, 3] }, cacDanhMuc)).toBe('Khóa học nổi bật')
    expect(tieuDeDanhSach({ ...MAC_DINH, danhMuc: [99] }, cacDanhMuc)).toBe('Khóa học nổi bật')
    expect(tieuDeDanhSach(MAC_DINH, cacDanhMuc)).toBe('Khóa học nổi bật')
  })
})

describe('nhãn bộ lọc và nút bỏ từ khóa', () => {
  const cacDanhMuc = [
    { id: 1, ten: 'Lập Trình' },
    { id: 2, ten: 'Công Nghệ' },
  ]
  const dangLoc = { tuKhoa: 'kỹ năng giao tiếp', danhMuc: [2, 99], gia: 'duoi-200', sapXep: 'gia-tang', trang: 3 }

  test('nhãn từ khóa đứng đầu, rồi danh mục, rồi giá', () => {
    const cacNhan = cacNhanBoLoc(dangLoc, cacDanhMuc)
    expect(cacNhan.map((n) => n.chu)).toEqual([
      'Từ khóa: kỹ năng giao tiếp',
      'Danh mục: Công Nghệ',
      'Giá: Dưới 200.000đ',
    ])
    // Bỏ từ khóa: giữ danh mục, giá, cách sắp, về trang 1
    expect(cacNhan[0].bo).toBe('/khoa-hoc?danh_muc=2%2C99&gia=duoi-200&sap_xep=gia-tang')
    expect(duongDanBoTuKhoa(dangLoc)).toBe(cacNhan[0].bo)
    // Bỏ một danh mục thì giữ từ khóa
    expect(doc(cacNhan[1].bo.split('?')[1])).toEqual({ ...dangLoc, danhMuc: [99], trang: 1 })
  })

  test('không có từ khóa thì không có nhãn từ khóa; khoảng giá ngược không có nhãn', () => {
    expect(cacNhanBoLoc({ ...MAC_DINH, danhMuc: [1] }, cacDanhMuc).map((n) => n.khoa)).toEqual(['dm1'])
    expect(cacNhanBoLoc({ ...MAC_DINH, tuKhoa: 'web', gia: '500000-200000' }, cacDanhMuc).map((n) => n.khoa)).toEqual([
      'tu-khoa',
    ])
    expect(cacNhanBoLoc(MAC_DINH, cacDanhMuc)).toEqual([])
  })

  test('nút "Bỏ từ khóa, giữ bộ lọc" chỉ khi có từ khóa và đang lọc danh mục hoặc giá', () => {
    expect(coNutBoTuKhoa(dangLoc)).toBe(true)
    expect(coNutBoTuKhoa({ ...MAC_DINH, tuKhoa: 'web', danhMuc: [99] })).toBe(true)
    expect(coNutBoTuKhoa({ ...MAC_DINH, tuKhoa: 'web', gia: '300000-' })).toBe(true)
    expect(coNutBoTuKhoa({ ...MAC_DINH, tuKhoa: 'web' })).toBe(false)
    expect(coNutBoTuKhoa({ ...MAC_DINH, tuKhoa: 'web', gia: '500000-200000' })).toBe(false)
    expect(coNutBoTuKhoa({ ...MAC_DINH, danhMuc: [1], gia: 'duoi-200' })).toBe(false)
  })
})
