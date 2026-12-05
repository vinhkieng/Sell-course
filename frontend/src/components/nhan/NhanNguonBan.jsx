// Nhãn màu nguồn bán của một lượt bán (Phần 17 mục 17.3; Phần 22 dùng lại): "Giới thiệu" xanh lá, "Tự nhiên" xám
// (thiet_ke/ho_so/ho_so_nguoi_cung_cap.html), "Học viên giới thiệu" xanh dương nhạt (thiet_ke/quan_tri_don_hang/).
import './NhanNguonBan.css'

const KIEU = {
  'Giới thiệu': 'gioi-thieu',
  'Học viên giới thiệu': 'hoc-vien-gioi-thieu',
  'Tự nhiên': 'tu-nhien',
}

function NhanNguonBan({ nguonBan }) {
  return <span className={`nhan nhan-nguon ${KIEU[nguonBan] ?? ''}`}>{nguonBan}</span>
}

export default NhanNguonBan
