import { describe, expect, test } from 'vitest'
import {
  CHE_DO,
  canGuiViTri,
  cauDaiHocThu,
  cauLanTruoc,
  chuDuoiBai,
  chuDungLuongPdf,
  coHangCham,
  doiPhongTo,
  nhanLoaiBaiHoc,
  tieuDeBai,
  baiBiKhoa,
  themBaiDaXong,
  chonBaiDangHien,
  baiThuocKhoaDangHien,
} from './trangHoc.js'

// Trình duyệt báo vị trí 4 lần mỗi giây đồng hồ ở tốc độ tocDo, từ tu tới den; trả các vị trí trang gửi
function viTriGuiKhiXem(tu, den, tocDo, daGui = tu) {
  const cacViTri = []
  for (let t = tu + tocDo / 4; t <= den; t += tocDo / 4) {
    const giay = Math.floor(t)
    if (canGuiViTri(daGui, giay)) {
      cacViTri.push(giay)
      daGui = giay
    }
  }
  return cacViTri
}

describe('P14-19 Xem video tốc độ 2x (phần trang)', () => {
  test('xem 2x từ 0 tới 300: gửi 10, 20, ..., 300, mỗi lần cách đúng 10 giây video', () => {
    const cacViTri = viTriGuiKhiXem(0, 300, 2)
    expect(cacViTri).toEqual(Array.from({ length: 30 }, (_, i) => (i + 1) * 10))
    for (let i = 1; i < cacViTri.length; i += 1) expect(cacViTri[i] - cacViTri[i - 1]).toBeLessThanOrEqual(15)
  })

  test('xem 1x và 1,5x cũng gửi mỗi 10 giây video', () => {
    // Xem tới giây 41: ở 1,5x mỗi lần trình duyệt báo cách 0,375 giây nên lần báo đầu tiên qua mốc 40 là 40,125
    expect(viTriGuiKhiXem(0, 41, 1)).toEqual([10, 20, 30, 40])
    expect(viTriGuiKhiXem(0, 41, 1.5)).toEqual([10, 20, 30, 40])
  })

  test('tua tới từ 10 thẳng 295 thì gửi ngay 295; tua lùi từ 100 về 30 thì gửi ngay 30', () => {
    expect(viTriGuiKhiXem(295, 296, 2, 10)).toEqual([295])
    expect(viTriGuiKhiXem(30, 31, 2, 100)).toEqual([30])
  })
})

describe('Chữ trên trang học', () => {
  test('tiêu đề bài, nhãn loại bài', () => {
    expect(tieuDeBai({ so_thu_tu: 5, ten_bai_hoc: 'CSS: màu sắc và bố cục' })).toBe('05. CSS: màu sắc và bố cục')
    expect(nhanLoaiBaiHoc({ loai: 'Video', thoi_luong: 340 })).toBe('Video')
    expect(nhanLoaiBaiHoc({ loai: 'Tài liệu' })).toBe('Tài liệu')
    const tn = { loai: 'Trắc nghiệm', so_cau: 5, thoi_gian_lam_bai: 10 }
    expect(nhanLoaiBaiHoc(tn)).toBe('Trắc nghiệm, 5 câu, 10 phút')
    expect(nhanLoaiBaiHoc(tn, 8)).toBe('8,00/10, trắc nghiệm, 5 câu, 10 phút')
  })

  test('dòng "Lần trước bạn dừng ở"', () => {
    expect(cauLanTruoc(225)).toBe('Lần trước bạn dừng ở 03:45')
    expect(cauLanTruoc(4530)).toBe('Lần trước bạn dừng ở 1:15:30')
    expect(cauLanTruoc(0)).toBeNull()
    expect(cauLanTruoc(null)).toBeNull()
  })

  test('dải học thử', () => {
    expect(cauDaiHocThu('khach', 24)).toBe(
      'Bạn đang xem thử miễn phí bài đầu tiên. Mua khóa học để học toàn bộ 24 bài.',
    )
    expect(cauDaiHocThu('hoc_vien_chua_mua', 5)).toBe(
      'Bạn đang xem thử miễn phí bài đầu tiên. Mua khóa học để học toàn bộ 5 bài.',
    )
    expect(cauDaiHocThu('nguoi_cung_cap_khac', 5)).toBe('Bạn đang xem thử miễn phí bài đầu tiên.')
  })

  test('chữ dưới bài trong cột: "Đang xem", "Học đến đây"', () => {
    const vt = { idDangMo: 5, idHocDenDay: 3 }
    expect(chuDuoiBai({ id: 5 }, { ...vt, cheDo: CHE_DO.DAY_DU })).toBe('Đang xem')
    expect(chuDuoiBai({ id: 3 }, { ...vt, cheDo: CHE_DO.DAY_DU })).toBe('Học đến đây')
    expect(chuDuoiBai({ id: 4 }, { ...vt, cheDo: CHE_DO.DAY_DU })).toBeNull()
    expect(chuDuoiBai({ id: 5 }, { ...vt, cheDo: CHE_DO.CHU_KHOA_ADMIN })).toBe('Đang xem')
    expect(chuDuoiBai({ id: 3 }, { ...vt, cheDo: CHE_DO.CHU_KHOA_ADMIN })).toBeNull()
    expect(chuDuoiBai({ id: 5 }, { ...vt, cheDo: CHE_DO.HOC_THU })).toBeNull()
  })

  test('bài bị khóa khi học thử', () => {
    expect(baiBiKhoa({ so_thu_tu: 1 }, CHE_DO.HOC_THU)).toBe(false)
    expect(baiBiKhoa({ so_thu_tu: 2 }, CHE_DO.HOC_THU)).toBe(true)
    expect(baiBiKhoa({ so_thu_tu: 2 }, CHE_DO.DAY_DU)).toBe(false)
  })
})

describe('P14-11 Bài video vừa học xong: cột bài đổi ngay (phần trang)', () => {
  test('thêm bài vào danh sách đã xong, tính lại số bài và phần trăm làm tròn xuống', () => {
    const cu = { bai_da_xong: [1, 2, 3, 4, 5], diem_cao_nhat: {}, so_bai_xong: 5, phan_tram: 20 }
    const moi = themBaiDaXong(cu, 9, 24)
    expect(moi.bai_da_xong).toEqual([1, 2, 3, 4, 5, 9])
    expect(moi.so_bai_xong).toBe(6)
    expect(moi.phan_tram).toBe(25)
    expect(themBaiDaXong({ ...cu, so_bai_xong: 4, bai_da_xong: [1, 2, 3, 4] }, 9, 22).phan_tram).toBe(22)
  })

  test('bài đã có trong danh sách thì giữ nguyên', () => {
    const cu = { bai_da_xong: [9], diem_cao_nhat: {}, so_bai_xong: 1, phan_tram: 20 }
    expect(themBaiDaXong(cu, 9, 5)).toBe(cu)
  })
})

describe('Thanh công cụ PDF', () => {
  test('dung lượng', () => {
    expect(chuDungLuongPdf(1258291)).toBe('PDF, 1,2 MB')
    expect(chuDungLuongPdf(870400)).toBe('PDF, 850 KB')
  })

  test('phóng to, thu nhỏ mỗi lần 10%, từ 50% đến 200%', () => {
    expect(doiPhongTo(100, 1)).toBe(110)
    expect(doiPhongTo(100, -1)).toBe(90)
    expect(doiPhongTo(200, 1)).toBe(200)
    expect(doiPhongTo(50, -1)).toBe(50)
  })

  test('hàng chấm chỉ khi tối đa 20 trang', () => {
    expect(coHangCham(20)).toBe(true)
    expect(coHangCham(21)).toBe(false)
  })
})

// Lỗi bấm tay đợt 2 việc riêng "Chuyển trang mượt": chuyển bài thì vùng nội dung chỉ có đúng một bài, tiến độ không đếm sai
describe('Chuyển bài ở trang học (Phần chung C9)', () => {
  const baiCu = { khoa_hoc: { id: 7 }, bai: { id: 21 }, bai_hoc: [{ id: 21 }, { id: 22 }, { id: 23 }] }

  test('đang ở đúng bài đã tải: hiện bài đó, không ở trạng thái chờ', () => {
    expect(chonBaiDangHien({ diaChi: '7/21', duLieu: baiCu }, '7/21', 7)).toEqual({ duLieu: baiCu, dangTaiMoi: false })
  })

  test('bấm sang bài khác cùng khóa (cột bài, "Học bài tiếp theo", "Bài trước", nút quay lại của trình duyệt): giữ bài cũ chờ bài mới', () => {
    expect(chonBaiDangHien({ diaChi: '7/21', duLieu: baiCu }, '7/22', 7)).toEqual({ duLieu: baiCu, dangTaiMoi: true })
  })

  test('sang bài của khóa khác: không giữ bài cũ, hiện khung chờ cả trang', () => {
    expect(chonBaiDangHien({ diaChi: '7/21', duLieu: baiCu }, '9/40', 9)).toEqual({ duLieu: null, dangTaiMoi: true })
  })

  test('mở trang lần đầu: chưa có bài nào', () => {
    expect(chonBaiDangHien({ diaChi: null, duLieu: null }, '7/21', 7)).toEqual({ duLieu: null, dangTaiMoi: true })
  })

  test('kết quả về muộn chỉ ghi vào tiến độ khi bài thuộc khóa đang hiện', () => {
    expect(baiThuocKhoaDangHien(baiCu, 22)).toBe(true)
    expect(baiThuocKhoaDangHien(baiCu, 40)).toBe(false)
    expect(baiThuocKhoaDangHien(null, 22)).toBe(false)
  })
})
