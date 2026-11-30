import { describe, expect, test } from 'vitest'
import {
  GIA_QUA_SOM,
  anhBiaTuMayChu,
  baiTuMayChu,
  canhBaoBaiHocThu,
  duongAnhBia,
  laBiGo,
  laDangBan,
  kiemTraBuoc1Sua,
  laTuAn,
  lyDoKhongXoa,
  taoDuLieuSua,
  thongTinTuMayChu,
} from './quanLyKhoaHoc.js'

describe('Thẻ khóa ở mục Quản lý khóa học', () => {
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

const cau = (so) => ({
  so_thu_tu: so,
  noi_dung: `Câu ${so}?`,
  lua_chon_a: 'A',
  lua_chon_b: 'B',
  lua_chon_c: 'C',
  lua_chon_d: 'D',
  dap_an_dung: 'B',
})
const baiMayChu = [
  { id: 11, ten_bai_hoc: 'Giới thiệu khóa học', so_thu_tu: 1, loai: 'Video', ten_file: 'gioi-thieu.mp4', dung_luong: 1000, thoi_luong: 330 },
  { id: 12, ten_bai_hoc: 'Bảng thuật ngữ', so_thu_tu: 2, loai: 'Tài liệu', ten_file: 'thuat-ngu.pdf', dung_luong: 500, thoi_luong: null },
  { id: 13, ten_bai_hoc: 'Khung lưới và bố cục', so_thu_tu: 3, loai: 'Video', ten_file: 'luoi.mp4', dung_luong: 2000, thoi_luong: 380 },
  { id: 14, ten_bai_hoc: 'Bài tập tổng hợp', so_thu_tu: 4, loai: 'Trắc nghiệm', thoi_gian_lam_bai: 10, cau_hoi: [1, 2, 3, 4, 5].map(cau) },
]
const ds = baiMayChu.map(baiTuMayChu)

describe('Bài đã có trên AVA trên trang quản lý khóa', () => {
  test('File đang dùng không có mã file tạm; câu trắc nghiệm có khóa riêng, bỏ số thứ tự', () => {
    expect(ds[0]).toEqual({
      khoa: 'bai-11',
      id: 11,
      ten_bai_hoc: 'Giới thiệu khóa học',
      loai: 'Video',
      file: { ma_file_tam: null, ten_file: 'gioi-thieu.mp4', dung_luong: 1000, thoi_luong: 330 },
      thoi_gian_lam_bai: undefined,
      cau_hoi: undefined,
    })
    expect(ds[3].file).toBe(null)
    expect(ds[3].cau_hoi[0]).toEqual({
      khoa: 'cau-14-1',
      noi_dung: 'Câu 1?',
      lua_chon_a: 'A',
      lua_chon_b: 'B',
      lua_chon_c: 'C',
      lua_chon_d: 'D',
      dap_an_dung: 'B',
    })
  })
})

describe('Cảnh báo đổi bài học thử', () => {
  test('Đưa bài 3 lên số 1: bài học thử đổi từ bài 1 sang bài 3, ngoặc thẳng', () => {
    expect(canhBaoBaiHocThu(ds, 'bai-13', '1', 'Khung lưới và bố cục')).toBe(
      'Đổi số thứ tự này sẽ làm bài học thử đổi từ "Giới thiệu khóa học" sang "Khung lưới và bố cục".',
    )
  })

  test('Dời bài 1 xuống: bài học thử đổi sang bài 2 cũ', () => {
    expect(canhBaoBaiHocThu(ds, 'bai-11', '3', 'Giới thiệu khóa học')).toBe(
      'Đổi số thứ tự này sẽ làm bài học thử đổi từ "Giới thiệu khóa học" sang "Bảng thuật ngữ".',
    )
  })

  test('Không đổi bài học thử, hoặc đưa trắc nghiệm lên số 1, thì không cảnh báo', () => {
    expect(canhBaoBaiHocThu(ds, 'bai-13', '2', 'Khung lưới và bố cục')).toBe('')
    expect(canhBaoBaiHocThu(ds, 'bai-11', '1', 'Tên mới')).toBe('')
    expect(canhBaoBaiHocThu(ds, 'bai-14', '1', 'Bài tập tổng hợp')).toBe('')
  })
})

describe('Kiểm bước 1 khi sửa khóa', () => {
  const tt = {
    ten_khoa_hoc: 'Figma',
    mo_ta: 'Mô tả',
    id_danh_muc: '7',
    ten_danh_muc_moi: '',
    gia_ban: '399.000',
    hoc_duoc_gi: '',
    yeu_cau: '',
    danh_cho_ai: '',
  }

  test('Đổi giá khi chưa qua 24 giờ thì báo dưới ô giá', () => {
    expect(kiemTraBuoc1Sua(tt, [], { gia_ban: 349000, co_the_doi_gia: false })).toEqual({ gia_ban: GIA_QUA_SOM })
  })

  test('Giữ giá cũ, hoặc đã đổi được giá, thì không báo', () => {
    expect(kiemTraBuoc1Sua(tt, [], { gia_ban: 399000, co_the_doi_gia: false })).toEqual({})
    expect(kiemTraBuoc1Sua(tt, [], { gia_ban: 349000, co_the_doi_gia: true })).toEqual({})
  })
})

describe('Dữ liệu gửi khi đăng thay đổi', () => {
  const thongTin = {
    ten_khoa_hoc: 'Figma',
    mo_ta: 'Mô tả',
    id_danh_muc: '7',
    ten_danh_muc_moi: '',
    gia_ban: '349.000',
    hoc_duoc_gi: '',
    yeu_cau: '',
    danh_cho_ai: '',
  }
  const khoa = { trang_thai: 'Bị ẩn', bi_an_boi: 'Admin ẩn' }

  test('Bài cũ có id, bài mới không có id; thay file gửi mã file tạm; bài chủ động đổi số có doi_so_thu_tu', () => {
    const baiHoc = [
      ds[0],
      { ...ds[2], doiSo: true, file: { ...ds[2].file, ma_file_tam: '3f2a0000-0000-4000-8000-000000000001' } },
      ds[3],
      { khoa: 9, ten_bai_hoc: 'Bài mới', loai: 'Tài liệu', file: { ma_file_tam: '3f2a0000-0000-4000-8000-000000000002' } },
    ]
    const duLieu = taoDuLieuSua({ thongTin, anhBia: null, baiHoc, baiXoa: [{ id: 12, ly_do_xoa: 'Tài liệu sai' }], khoa })
    expect(duLieu.thong_tin.xoa_anh_bia).toBe(true)
    expect(duLieu.thong_tin.gia_ban).toBe(349000)
    expect(duLieu.bai_hoc.map((b) => [b.id, b.so_thu_tu, b.doi_so_thu_tu, b.ma_file_tam ?? null])).toEqual([
      [11, 1, false, null],
      [13, 2, true, '3f2a0000-0000-4000-8000-000000000001'],
      [14, 3, false, null],
      [undefined, 4, false, '3f2a0000-0000-4000-8000-000000000002'],
    ])
    expect(duLieu.bai_hoc[2].cau_hoi[0].khoa).toBe(undefined)
    expect(duLieu.bai_xoa).toEqual([{ id: 12, ly_do_xoa: 'Tài liệu sai' }])
    expect(duLieu.trang_thai_luc_mo).toEqual({ trang_thai: 'Bị ẩn', bi_an_boi: 'Admin ẩn' })
    expect(duLieu.cam_ket).toBe(true)
  })

  test('Giữ ảnh bìa đang có thì không xóa ảnh', () => {
    const anhBia = { ten_file: null, dung_luong: 100, xemTruoc: '/api/anh/anh_bia/x.jpg', ma_file_tam: null }
    const duLieu = taoDuLieuSua({ thongTin, anhBia, baiHoc: ds, baiXoa: [], khoa })
    expect(duLieu.thong_tin.xoa_anh_bia).toBe(false)
    expect(duLieu.thong_tin.ma_file_tam_anh_bia).toBe(null)
  })
})
