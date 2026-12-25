import { describe, expect, test } from 'vitest'
import { choDung, lapDanhSach, soNguoiHienCungLuc } from './khoiChuyenGia.js'

// Tên những người trong khung, từ trái sang phải
function trongKhung(ds, dau, soHien) {
  const lap = lapDanhSach(ds, soHien)
  const khung = []
  lap.forEach((ten, i) => {
    const cho = choDung(i, dau, lap.length, soHien)
    if (cho >= 0 && cho < soHien) khung[cho] = ten
  })
  return khung.join('')
}

describe('khối chuyên gia ở trang chủ (P09-15)', () => {
  test('số người hiện cùng lúc theo bề rộng màn hình', () => {
    const cap = [[375, 2], [600, 2], [601, 3], [731, 3], [732, 4], [768, 4], [909, 4], [910, 5], [1087, 5], [1088, 6], [1920, 6]]
    for (const [rong, so] of cap) expect(soNguoiHienCungLuc(rong)).toBe(so)
  })

  test('mỗi lần trượt 1 người, tới cuối thì nối vòng về đầu', () => {
    const ds = [...'ABCDEFGH']
    expect(trongKhung(ds, 0, 6)).toBe('ABCDEF')
    expect(trongKhung(ds, 1, 6)).toBe('BCDEFG')
    expect(trongKhung(ds, 3, 6)).toBe('DEFGHA')
    expect(trongKhung(ds, 8, 6)).toBe('ABCDEF')
  })

  test('trượt về trước người đầu thì hiện người cuối', () => {
    expect(trongKhung([...'ABCDEFGH'], -1, 6)).toBe('HABCDE')
  })

  test('chỉ nhiều hơn khung 1 người vẫn có người dự trữ đủ một khung ở mỗi bên', () => {
    const lap = lapDanhSach([...'ABC'], 2)
    const cacCho = lap.map((_, i) => choDung(i, 5, lap.length, 2)).sort((a, b) => a - b)
    expect(cacCho).toEqual([-2, -1, 0, 1, 2, 3])
    expect(trongKhung([...'ABC'], 2, 2)).toBe('CA')
  })
})
