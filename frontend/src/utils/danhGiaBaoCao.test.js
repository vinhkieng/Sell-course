import { describe, expect, test } from 'vitest'
import {
  CHON_LY_DO,
  CHON_MUC,
  GHI_CHU_LY_DO_KHAC,
  TRANG_THAI_CUA_BAN as T,
  conXemThem,
  ghepDanhSach,
  kiemLoiBaoCao,
  trangThaiCuaBan,
} from './danhGiaBaoCao.js'

describe('trangThaiCuaBan', () => {
  test('theo vai trò người xem', () => {
    expect(trangThaiCuaBan('khach', null, 0)).toBe(T.KHACH)
    expect(trangThaiCuaBan('hoc_vien_chua_mua', null, 0)).toBe(T.CHUA_MUA)
    expect(trangThaiCuaBan('chu_khoa', null, 0)).toBe(null)
    expect(trangThaiCuaBan('nguoi_cung_cap_khac', null, 0)).toBe(null)
    expect(trangThaiCuaBan('admin', null, 0)).toBe(null)
  })

  test('học viên có quyền học', () => {
    const v = 'hoc_vien_co_quyen_hoc'
    expect(trangThaiCuaBan(v, null, 0)).toBe(T.CHUA_HOC_XONG)
    expect(trangThaiCuaBan(v, null, 2)).toBe(T.VIET)
    // Đã có đánh giá thì sửa được dù chưa học xong bài nào (kế hoạch câu N1)
    expect(trangThaiCuaBan(v, { so_sao: 4, bi_an: false }, 0)).toBe(T.DA_VIET)
    expect(trangThaiCuaBan(v, { so_sao: 4, bi_an: true }, 3)).toBe(T.BI_AN)
  })
})

describe('ghepDanhSach và conXemThem', () => {
  test('bỏ đánh giá trùng id', () => {
    expect(ghepDanhSach([{ id: 3 }, { id: 2 }], [{ id: 2 }, { id: 1 }]).map((d) => d.id)).toEqual([3, 2, 1])
  })

  test('ẩn nút khi đã đủ hoặc máy chủ trả ít hơn số xin', () => {
    expect(conXemThem(3, 5, null)).toBe(true)
    expect(conXemThem(3, 3, null)).toBe(false)
    expect(conXemThem(13, 20, { soNhan: 10, soXin: 10 })).toBe(true)
    expect(conXemThem(8, 20, { soNhan: 5, soXin: 10 })).toBe(false)
  })
})

describe('kiemLoiBaoCao', () => {
  test('báo cáo đánh giá: chỉ bắt chọn lý do', () => {
    expect(kiemLoiBaoCao({ lyDo: '', ghiChu: '' })).toEqual({ ly_do: CHON_LY_DO })
    expect(kiemLoiBaoCao({ lyDo: 'Lý do khác', ghiChu: '' })).toEqual({})
  })

  test('báo cáo khóa học: hiện cùng lúc mọi lỗi', () => {
    expect(kiemLoiBaoCao({ coMuc: false, lyDo: '', ghiChu: '', batBuocGhiChuKhiKhac: true })).toEqual({
      muc: CHON_MUC,
      ly_do: CHON_LY_DO,
    })
    expect(kiemLoiBaoCao({ coMuc: true, lyDo: 'Lý do khác', ghiChu: '   ', batBuocGhiChuKhiKhac: true })).toEqual({
      ghi_chu: GHI_CHU_LY_DO_KHAC,
    })
    expect(kiemLoiBaoCao({ coMuc: true, lyDo: 'Lý do khác', ghiChu: 'Có ghi chú', batBuocGhiChuKhiKhac: true })).toEqual(
      {},
    )
  })
})
