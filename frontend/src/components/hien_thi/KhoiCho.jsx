// Một khối xám của khung chờ (Phần chung C9, dòng "Chuyển trang"): đứng thay chữ, ảnh lúc trang đang tải dữ liệu.
// Không có chữ; trình đọc màn hình bỏ qua. rong, cao: kích thước (số là px, chữ như '60%'); bo: độ bo góc;
// toi: khối đặt trên nền tối (khung kiểu rạp của trang học).
import './KhoiCho.css'

function KhoiCho({ rong, cao, bo, toi = false, className = '' }) {
  return (
    <span
      className={`khoi-cho${toi ? ' toi' : ''} ${className}`}
      style={{ width: rong, height: cao, borderRadius: bo }}
      aria-hidden="true"
    />
  )
}

export default KhoiCho
