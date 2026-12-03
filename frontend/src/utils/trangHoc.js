// Hàm thuần của trang học (Phần 14 mục 14.4, 14.5): chữ trên trang, nhãn từng bài, khi nào gửi vị trí video, phóng to PDF.
import { dinhDangSo } from './dinhDang.js'
import { dinhDangThoiLuong, dinhDangDungLuong, LOAI_BAI } from './soanKhoaHoc.js'
import { NGUOI_XEM, nhanLoaiBai, soHaiChuSo } from './chiTietKhoaHoc.js'

// Chế độ trang học do máy chủ trả (mục 14.8)
export const CHE_DO = Object.freeze({
  DAY_DU: 'day_du',
  HOC_THU: 'hoc_thu',
  CHU_KHOA_ADMIN: 'chu_khoa_admin',
})

// Tiêu đề bài và tên thẻ trình duyệt: "05. CSS: màu sắc và bố cục"
export const tieuDeBai = (bai) => `${soHaiChuSo(bai.so_thu_tu)}. ${bai.ten_bai_hoc}`

// Nhãn loại bài ở trang học: video, tài liệu chỉ ghi loại (như thiết kế); trắc nghiệm theo Phần 11
export const nhanLoaiBaiHoc = (bai, diem) => (bai.loai === LOAI_BAI.TRAC_NGHIEM ? nhanLoaiBai(bai, diem) : bai.loai)

// Dòng "Lần trước bạn dừng ở mm:ss"; vị trí cũ trống hoặc 0 thì không có dòng này (kế hoạch câu U6)
export const cauLanTruoc = (viTri) => (viTri > 0 ? `Lần trước bạn dừng ở ${dinhDangThoiLuong(viTri)}` : null)

// Chữ dưới bài trong cột (kế hoạch câu U1): bài đang mở "Đang xem" (học thử không có chữ); chế độ đầy đủ thêm
// "Học đến đây" ở bài có lần mở gần nhất trong các bài còn lại
export function chuDuoiBai(bai, { cheDo, idDangMo, idHocDenDay }) {
  if (cheDo === CHE_DO.HOC_THU) return null
  if (bai.id === idDangMo) return 'Đang xem'
  if (cheDo === CHE_DO.DAY_DU && bai.id === idHocDenDay) return 'Học đến đây'
  return null
}

// Học thử: bài khác bài số 1 bị khóa, bấm thì hiện dòng nhắc (mục 14.4)
export const baiBiKhoa = (bai, cheDo) => cheDo === CHE_DO.HOC_THU && bai.so_thu_tu !== 1

// Dải học thử: người cung cấp khác chỉ có câu đầu, không có nút mua (mục 14.4)
export const coNutMua = (vaiTro) => vaiTro === NGUOI_XEM.KHACH || vaiTro === NGUOI_XEM.HOC_VIEN_CHUA_MUA
export function cauDaiHocThu(vaiTro, soBai) {
  const cau = 'Bạn đang xem thử miễn phí bài đầu tiên.'
  return coNutMua(vaiTro) ? `${cau} Mua khóa học để học toàn bộ ${dinhDangSo(soBai)} bài.` : cau
}

// Gửi vị trí video khi vị trí đã cách lần gửi trước từ 10 giây trở lên, tính theo thời gian trong video (mục 14.5,
// kế hoạch câu N1): xem 1,5x, 2x vẫn liền mạch; tua đi hoặc tua lùi thì gửi ngay
export const KHOANG_GUI_VI_TRI_GIAY = 10
export const canGuiViTri = (daGui, hienTai) => Math.abs(hienTai - daGui) >= KHOANG_GUI_VI_TRI_GIAY

// Bài video vừa học xong khi đang xem (máy chủ trả da_hoc_xong, kế hoạch câu S1): thêm vào danh sách đã xong, tính lại
// số bài xong và phần trăm (làm tròn xuống như máy chủ). Đã có thì trả nguyên tiến độ cũ.
export function themBaiDaXong(tienDo, idBai, tongBai) {
  if (tienDo.bai_da_xong.includes(idBai)) return tienDo
  const soBaiXong = tienDo.so_bai_xong + 1
  return {
    ...tienDo,
    bai_da_xong: [...tienDo.bai_da_xong, idBai],
    so_bai_xong: soBaiXong,
    phan_tram: Math.floor((soBaiXong * 100) / tongBai),
  }
}

// Thanh công cụ PDF (kế hoạch câu U4): "PDF, 1,2 MB"; phóng to mỗi lần 10%, từ 50% đến 200%; hàng chấm khi tối đa 20 trang
export const chuDungLuongPdf = (byte) => `PDF, ${dinhDangDungLuong(byte)}`
export const PHONG_TO = Object.freeze({ NHO_NHAT: 50, LON_NHAT: 200, BUOC: 10 })
export const doiPhongTo = (hienTai, chieu) =>
  Math.min(PHONG_TO.LON_NHAT, Math.max(PHONG_TO.NHO_NHAT, hienTai + chieu * PHONG_TO.BUOC))
export const coHangCham = (soTrang) => soTrang <= 20

// Nhớ lựa chọn "Ẩn" cột bài trong trình duyệt (mục 14.4, kế hoạch câu K9); lỗi thì coi như đang hiện cột
const KHOA_AN_DANH_SACH = 'ava_an_danh_sach_bai'
export function docAnDanhSach() {
  try {
    return localStorage.getItem(KHOA_AN_DANH_SACH) === '1'
  } catch {
    return false
  }
}
export function ghiAnDanhSach(an) {
  try {
    if (an) localStorage.setItem(KHOA_AN_DANH_SACH, '1')
    else localStorage.removeItem(KHOA_AN_DANH_SACH)
  } catch {
    // Trình duyệt chặn bộ nhớ: lần sau mở lại thì cột hiện như mặc định
  }
}

// Bài đang hiện ở trang học (Phần chung C9, dòng "Chuyển trang"). ketQua: { diaChi, duLieu } của lần tải gần nhất; diaChi:
// "<id khóa>/<id bài>" đang mở trên thanh địa chỉ. Đang tải bài khác của cùng khóa (dangTaiMoi) thì giữ dữ liệu bài cũ để hiện
// mờ tới khi có bài mới; khác khóa thì không giữ (trang hiện khung chờ).
export function chonBaiDangHien(ketQua, diaChi, idKhoa) {
  const dangTaiMoi = ketQua.diaChi !== diaChi
  const giuBaiCu = !dangTaiMoi || ketQua.duLieu?.khoa_hoc?.id === idKhoa
  return { duLieu: giuBaiCu ? ketQua.duLieu : null, dangTaiMoi }
}

// Kết quả về muộn của một bài (video vừa học xong, bài trắc nghiệm vừa chấm) chỉ được ghi vào tiến độ đang hiện khi bài đó
// thuộc khóa đang hiện, để tiến độ của khóa khác không bị đếm thêm một bài lạ
export const baiThuocKhoaDangHien = (duLieu, idBai) => Boolean(duLieu?.bai_hoc?.some((b) => b.id === idBai))
