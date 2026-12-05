// Ảnh bìa nhỏ của khóa trong đơn hàng (Phần 13): trang Thông tin đơn hàng, trang kết quả thanh toán, chi tiết đơn.
// Có ảnh bìa thì hiện ảnh; chưa có ảnh hoặc khóa đã xóa thì khối trang trí 4 kiểu màu theo id khóa như giỏ hàng
// (kế hoạch Phần 13 câu U7). lon: cỡ 84x56 của trang Thông tin đơn hàng, mặc định 72x54.
import { duongAnhBia } from '../../utils/quanLyKhoaHoc.js'
import AnhGiuCho from './AnhGiuCho.jsx'
import './AnhBiaNho.css'

function AnhBiaNho({ anhBia, idKhoa, lon = false }) {
  const coLon = lon ? ' lon' : ''
  return anhBia ? (
    <AnhGiuCho className={`anh-bia-nho${coLon}`} src={duongAnhBia(anhBia)} alt="" />
  ) : (
    <span className={`anh-bia-nho mac-dinh kieu-${idKhoa % 4}${coLon}`} aria-hidden="true" />
  )
}

export default AnhBiaNho
