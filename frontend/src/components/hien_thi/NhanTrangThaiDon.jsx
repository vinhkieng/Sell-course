// Nhãn màu trạng thái đơn hàng (Phần 13; Phần 22 dùng lại), màu theo các màn thiet_ke/dat_hang_thanh_toan/:
// "Chờ thanh toán" vàng, "Đã thanh toán" xanh, "Hết hạn" xám, "Thất bại" đỏ.
import './NhanTrangThaiDon.css'

const KIEU = {
  'Chờ thanh toán': 'cho',
  'Đã thanh toán': 'da-thanh-toan',
  'Hết hạn': 'het-han',
  'Thất bại': 'that-bai',
}

function NhanTrangThaiDon({ trangThai }) {
  return <span className={`nhan nhan-don ${KIEU[trangThai] ?? ''}`}>{trangThai}</span>
}

export default NhanTrangThaiDon
