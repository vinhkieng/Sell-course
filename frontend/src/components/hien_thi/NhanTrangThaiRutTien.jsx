// Nhãn màu trạng thái yêu cầu rút tiền (Phần 17 mục 17.6; Phần 23 dùng lại), màu theo thiet_ke/vi_rut_tien/:
// "Chờ duyệt" vàng, "Đã chuyển" xanh, "Từ chối" đỏ.
import './NhanTrangThaiRutTien.css'

const KIEU = {
  'Chờ duyệt': 'cho-duyet',
  'Đã chuyển': 'da-chuyen',
  'Từ chối': 'tu-choi',
}

function NhanTrangThaiRutTien({ trangThai }) {
  return <span className={`nhan nhan-rut-tien ${KIEU[trangThai] ?? ''}`}>{trangThai}</span>
}

export default NhanTrangThaiRutTien
