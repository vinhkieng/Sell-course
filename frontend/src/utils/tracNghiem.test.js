import { describe, expect, test } from 'vitest'
import {
  cauHoiNop,
  chuHopKetQua,
  chuSoCauThoiGian,
  docTraLoiMoBai,
  demDaLam,
  dinhDangDongHo,
  doiCauHoiXem,
  ghiDiemVaoTienDo,
  giayConLai,
  trangThaiLuaChon,
} from './tracNghiem.js'
import { dinhDangDiemTracNghiem } from './dinhDang.js'

describe('Phần 15: chữ trên trang trắc nghiệm', () => {
  test('P15-13 "5 câu, 10 phút" và câu hỏi khi còn câu chưa làm', () => {
    expect(chuSoCauThoiGian(5, 10)).toBe('5 câu, 10 phút')
    expect(cauHoiNop(2)).toBe('Bạn còn 2 câu chưa làm. Câu chưa làm sẽ tính là sai. Nộp bài?')
  })

  test('P15-07 Điểm hiện dạng "1,67/10"', () => {
    expect(dinhDangDiemTracNghiem(1.67)).toBe('1,67/10')
    expect(dinhDangDiemTracNghiem(8.33)).toBe('8,33/10')
    expect(dinhDangDiemTracNghiem(7.14)).toBe('7,14/10')
    expect(dinhDangDiemTracNghiem(6)).toBe('6,00/10')
  })

  test('P15-13 Đếm "Đã làm x/y câu" chỉ tính câu có trong bài', () => {
    const cauHoi = [1, 2, 3, 4, 5].map((so) => ({ so_thu_tu: so }))
    expect(demDaLam({}, cauHoi)).toBe(0)
    expect(demDaLam({ 1: 'A', 3: 'C', 9: 'B' }, cauHoi)).toBe(2)
  })
})

describe('Phần 15: đồng hồ', () => {
  test('P15-14 Đồng hồ và thời gian làm: dưới 1 giờ mm:ss, từ 1 giờ h:mm:ss (kế hoạch câu U3)', () => {
    expect(dinhDangDongHo(522)).toBe('08:42')
    expect(dinhDangDongHo(60)).toBe('01:00')
    expect(dinhDangDongHo(0)).toBe('00:00')
    expect(dinhDangDongHo(-3)).toBe('00:00')
    expect(dinhDangDongHo(3930)).toBe('1:05:30')
  })

  test('P15-14 Giây còn lại tính theo hạn chót, không đếm tiếng tích', () => {
    const hanChot = 1_000_000 + 600_000
    expect(giayConLai(hanChot, 1_000_000)).toBe(600)
    expect(giayConLai(hanChot, 1_000_400)).toBe(600) // còn 599,6 giây vẫn hiện 10:00
    expect(giayConLai(hanChot, 1_000_000 + 78_000)).toBe(522)
    // Thẻ bị ẩn hay máy ngủ lâu rồi mở lại: nhảy thẳng tới số đúng, không âm
    expect(giayConLai(hanChot, hanChot - 1)).toBe(1)
    expect(giayConLai(hanChot, hanChot)).toBe(0)
    expect(giayConLai(hanChot, hanChot + 3_600_000)).toBe(0)
  })
})

describe('Phần 15: màn đáp án', () => {
  const cau = { dap_an_dung: 'C', lua_chon_cua_ban: 'B' }

  test('P15-13 Đáp án đúng tô xanh, lựa chọn sai tô đỏ, còn lại không tô', () => {
    expect(trangThaiLuaChon('C', cau)).toBe('dung')
    expect(trangThaiLuaChon('B', cau)).toBe('sai')
    expect(trangThaiLuaChon('A', cau)).toBe('')
    expect(trangThaiLuaChon('A', { dap_an_dung: 'A', lua_chon_cua_ban: 'A' })).toBe('dung')
    expect(trangThaiLuaChon('B', { dap_an_dung: 'A', lua_chon_cua_ban: null })).toBe('')
  })

  test('P15-15 Câu hỏi của đường xem Phần 11 đổi sang dạng cac_lua_chon', () => {
    expect(
      doiCauHoiXem({
        so_thu_tu: 1,
        noi_dung: 'Hỏi?',
        lua_chon_a: 'a',
        lua_chon_b: 'b',
        lua_chon_c: 'c',
        lua_chon_d: 'd',
        dap_an_dung: 'B',
      }),
    ).toEqual({ so_thu_tu: 1, noi_dung: 'Hỏi?', dap_an_dung: 'B', cac_lua_chon: { A: 'a', B: 'b', C: 'c', D: 'd' } })
  })
})

describe('Phần 15: cột bài đổi ngay sau khi chấm (kế hoạch câu U7)', () => {
  const tienDo = { bai_da_xong: [1], diem_cao_nhat: {}, so_bai_xong: 1, phan_tram: 25 }

  test('P15-13 Nộp lần đầu: bài thành đã học xong, có điểm', () => {
    expect(ghiDiemVaoTienDo(tienDo, 6, 6, 4)).toEqual({
      bai_da_xong: [1, 6],
      diem_cao_nhat: { 6: 6 },
      so_bai_xong: 2,
      phan_tram: 50,
    })
  })

  test('P15-13 Làm lại: không đếm học xong lần nữa, điểm cao nhất theo máy chủ', () => {
    const daXong = ghiDiemVaoTienDo(tienDo, 6, 6, 4)
    expect(ghiDiemVaoTienDo(daXong, 6, 8, 4)).toEqual({ ...daXong, diem_cao_nhat: { 6: 8 } })
  })
})

describe('Phần 15: mở lại bài khi lượt đã hết giờ (bài 1 phút)', () => {
  // Máy chủ đã chấm lượt hết giờ ở đúng một trong hai lần gọi GET (lần kia không có gì)
  const ketQua = {
    diem: 4,
    so_cau_dung: 2,
    tong_so_cau: 5,
    diem_cao_nhat: 4,
    thoi_gian_lam_giay: 60,
    het_gio: true,
    dap_an: [],
  }
  const coKetQua = { so_cau: 5, thoi_gian_lam_bai: 1, diem_cao_nhat: 4, luot: null, ket_qua: ketQua }
  const khongCoGi = { so_cau: 5, thoi_gian_lam_bai: 1, diem_cao_nhat: 4, luot: null, ket_qua: null }

  test('P15-14 Lần gọi mang kết quả chấm luôn được dùng, kể cả khi là lần cũ', () => {
    expect(docTraLoiMoBai(coKetQua, false)).toEqual({ gioiThieu: coKetQua, man: 'gioi_thieu', luot: null, ketQua })
    expect(docTraLoiMoBai(coKetQua, true)).toEqual({ gioiThieu: coKetQua, man: 'gioi_thieu', luot: null, ketQua })
  })

  test('P15-14 Lần cũ không có kết quả thì bỏ qua; lần mới nhất thì hiện trang giới thiệu hoặc màn làm bài', () => {
    expect(docTraLoiMoBai(khongCoGi, false)).toBeNull()
    expect(docTraLoiMoBai({ ...khongCoGi, luot: { id_luot: 9 } }, false)).toBeNull()
    expect(docTraLoiMoBai(khongCoGi, true)).toEqual({ gioiThieu: khongCoGi, man: 'gioi_thieu', luot: null, ketQua: null })
    expect(docTraLoiMoBai({ ...khongCoGi, luot: { id_luot: 9 } }, true)).toMatchObject({ man: 'lam_bai', luot: { id_luot: 9 } })
  })

  test('P15-14 Hộp kết quả có dòng "Đã hết giờ, bài được tự nộp." và thời gian làm bằng đúng thời gian làm bài', () => {
    expect(chuHopKetQua(ketQua)).toEqual({
      hetGio: 'Đã hết giờ, bài được tự nộp.',
      diemLanNay: 'Điểm lần này: 4,00/10',
      cacDong: ['Đúng 2/5 câu', 'Điểm cao nhất: 4,00/10', 'Thời gian làm: 01:00'],
    })
  })

  test('P15-13 Nộp bình thường thì không có dòng hết giờ', () => {
    expect(chuHopKetQua({ ...ketQua, het_gio: false, thoi_gian_lam_giay: 78 })).toEqual({
      hetGio: null,
      diemLanNay: 'Điểm lần này: 4,00/10',
      cacDong: ['Đúng 2/5 câu', 'Điểm cao nhất: 4,00/10', 'Thời gian làm: 01:18'],
    })
  })
})
