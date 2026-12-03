// Hàm thuần cho đánh giá và báo cáo phía học viên (Phần 16): chọn trạng thái mục "Đánh giá của bạn", ghép danh sách
// khi tải thêm, kiểm lỗi biểu mẫu báo cáo.
import { NGUOI_XEM } from './chiTietKhoaHoc.js'

// Lý do báo cáo, chép đúng ENUM ly_do của hai bảng báo cáo trong file SQL
export const LY_DO_BAO_CAO_DANH_GIA = ['Ngôn từ phản cảm', 'Quảng cáo hoặc spam', 'Lý do khác']
export const LY_DO_BAO_CAO_KHOA_HOC = [
  'Nội dung phản cảm',
  'Vi phạm bản quyền',
  'Lừa đảo hoặc mô tả sai nội dung',
  'Lý do khác',
]
export const LY_DO_KHAC = 'Lý do khác'
export const NHAN_XET_TOI_DA = 1000
export const GHI_CHU_BAO_CAO_TOI_DA = 500
export const SO_DANH_GIA_MOI_LAN_XEM_THEM = 10 // Phần chung C16

// Câu báo (mục 16.10)
export const CHON_SO_SAO = 'Hãy chọn số sao trước khi gửi'
export const CHON_LY_DO = 'Hãy chọn lý do báo cáo'
export const CHON_MUC = 'Hãy chọn ít nhất một mục để báo cáo'
export const GHI_CHU_LY_DO_KHAC = 'Vui lòng ghi chú khi chọn Lý do khác'
export const DA_GUI_BAO_CAO = 'Đã gửi báo cáo. Cảm ơn bạn.'

// Trạng thái của mục "Đánh giá của bạn" (mục 16.5, kế hoạch câu N1). null: người cung cấp, admin không có mục này.
export const TRANG_THAI_CUA_BAN = Object.freeze({
  KHACH: 'khach', // "Đăng nhập và mua khóa học để viết đánh giá."
  CHUA_MUA: 'chua_mua', // "Mua khóa học này để viết đánh giá."
  CHUA_HOC_XONG: 'chua_hoc_xong', // "Hãy học xong ít nhất 1 bài để viết đánh giá."
  VIET: 'viet', // biểu mẫu viết lần đầu
  DA_VIET: 'da_viet', // đánh giá của mình kèm nút "Sửa đánh giá"
  BI_AN: 'bi_an', // đánh giá bị admin ẩn, không sửa được
})

export function trangThaiCuaBan(vaiTro, cuaToi, soBaiXong) {
  if (vaiTro === NGUOI_XEM.KHACH) return TRANG_THAI_CUA_BAN.KHACH
  if (vaiTro === NGUOI_XEM.HOC_VIEN_CHUA_MUA) return TRANG_THAI_CUA_BAN.CHUA_MUA
  if (vaiTro !== NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC) return null
  if (cuaToi) return cuaToi.bi_an ? TRANG_THAI_CUA_BAN.BI_AN : TRANG_THAI_CUA_BAN.DA_VIET
  return soBaiXong > 0 ? TRANG_THAI_CUA_BAN.VIET : TRANG_THAI_CUA_BAN.CHUA_HOC_XONG
}

// Ghép đoạn vừa tải thêm vào danh sách đang hiện, bỏ đánh giá trùng id (có đánh giá mới chen vào giữa hai lần tải,
// kế hoạch câu K4)
export function ghepDanhSach(dangHien, vuaTai) {
  const daCo = new Set(dangHien.map((dg) => dg.id))
  return [...dangHien, ...vuaTai.filter((dg) => !daCo.has(dg.id))]
}

// Còn nút "Xem thêm đánh giá" không: chưa hiện đủ tổng và lần tải gần nhất (nếu có) trả đủ số đã xin
export function conXemThem(soDangHien, tong, lanTaiCuoi) {
  if (soDangHien >= tong) return false
  return !lanTaiCuoi || lanTaiCuoi.soNhan >= lanTaiCuoi.soXin
}

// Lỗi của biểu mẫu báo cáo (mục 16.6, 16.7), trả { muc, ly_do, ghi_chu } chỉ gồm ô đang sai.
// coMuc: undefined thì không xét ô tích (hai hộp báo cáo); true, false với khối báo cáo khóa học.
// batBuocGhiChuKhiKhac: báo cáo khóa học và bài học bắt buộc ghi chú khi "Lý do khác"; báo cáo đánh giá thì không.
export function kiemLoiBaoCao({ coMuc, lyDo, ghiChu, batBuocGhiChuKhiKhac }) {
  const loi = {}
  if (coMuc === false) loi.muc = CHON_MUC
  if (!lyDo) loi.ly_do = CHON_LY_DO
  if (batBuocGhiChuKhiKhac && lyDo === LY_DO_KHAC && !ghiChu.trim()) loi.ghi_chu = GHI_CHU_LY_DO_KHAC
  return loi
}
