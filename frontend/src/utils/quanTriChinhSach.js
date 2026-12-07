// Hàm thuần của trang Chính sách ở khu quản trị (Phần 24 mục 24.3, 24.4): kiểm hai ô của hộp soạn và tính nút nào bị mờ.
// Cùng luật, cùng câu với máy chủ (backend/chuc_nang/quan_tri_chinh_sach/quanTriChinhSach.kiemTra.js).
import { QUA_DAI, soKyTu } from './soanKhoaHoc.js'

export const TEN_DIEU_TOI_DA = 200
export const NOI_DUNG_DIEU_TOI_DA = 20000
export const SO_DIEU_TOI_DA = 50

// Bỏ dấu cách và dòng trống ở đầu, cuối rồi mới kiểm. Trả { ten?, noi_dung? } chứa câu lỗi; ô đúng thì không có khóa.
export function kiemTraDieu(ten, noiDung) {
  const loi = {}
  const tenGon = ten.trim()
  const noiDungGon = noiDung.trim()
  if (!tenGon) loi.ten = 'Vui lòng nhập tên điều'
  else if (soKyTu(tenGon) > TEN_DIEU_TOI_DA) loi.ten = QUA_DAI
  if (!noiDungGon) loi.noi_dung = 'Vui lòng nhập nội dung'
  else if (soKyTu(noiDungGon) > NOI_DUNG_DIEU_TOI_DA) loi.noi_dung = QUA_DAI
  return loi
}

// Bốn nút của dòng "Điều so" khi danh sách có tong điều: "Lên" mờ ở điều đầu, "Xuống" mờ ở điều cuối, "Xóa" mờ khi chỉ còn 1 điều
export const nutCuaDieu = (so, tong) => ({ len: so > 1, xuong: so < tong, xoa: tong > 1 })

// Nút "+ Thêm điều" mờ khi đã có 50 điều
export const duocThemDieu = (tong) => tong < SO_DIEU_TOI_DA
