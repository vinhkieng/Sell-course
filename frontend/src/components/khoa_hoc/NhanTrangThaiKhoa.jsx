// Thành phần dùng chung: nhãn trạng thái khóa học ("Đang bán", "Bị ẩn (tự ẩn)", "Bị gỡ vĩnh viễn"...)
// Chữ theo Phần chung C11 (chuTrangThaiKhoaHoc); màu theo .bd .ok, .hd, .rj của thiet_ke/ho_so/ho_so_nguoi_cung_cap.html.
// lon: cỡ to ở đầu trang quản lý khóa (thiet_ke/quan_ly_khoa_hoc/).
import { chuTrangThaiKhoaHoc } from '../../utils/dinhDang.js'
import './NhanTrangThaiKhoa.css'

const LOP = { 'Đang bán': 'dang-ban', 'Bị ẩn': 'bi-an', 'Bị gỡ vĩnh viễn': 'bi-go' }

function NhanTrangThaiKhoa({ trangThai, biAnBoi, lon = false }) {
  return (
    <span className={`nhan nhan-khoa ${LOP[trangThai]}${lon ? ' lon' : ''}`}>
      {chuTrangThaiKhoaHoc(trangThai, biAnBoi)}
    </span>
  )
}

export default NhanTrangThaiKhoa
