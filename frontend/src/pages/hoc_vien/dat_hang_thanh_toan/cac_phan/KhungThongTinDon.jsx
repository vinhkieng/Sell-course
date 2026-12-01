// Phần của trang kết quả thanh toán và trang Chi tiết đơn hàng: khung nền xám nhạt chứa các dòng thông tin đơn,
// "Khóa học trong đơn (N)" kèm giá lúc mua (nhãn "Đã hoàn tiền" nếu có) và "Tổng tiền"
// Phần 13 mục 13.7, 13.10, theo thiet_ke/dat_hang_thanh_toan/thanh_toan_thanh_cong.html, chi_tiet_don_hang.html.
// Ở 375px mỗi khóa gồm ảnh nhỏ và tên, giá xuống dưới tên (kế hoạch câu U2).
import { dinhDangSo, dinhDangTien } from '../../../../utils/dinhDang.js'
import AnhBiaNho from '../../../../components/hien_thi/AnhBiaNho.jsx'
import './KhungThongTinDon.css'

function KhungThongTinDon({ children, khoaHoc, tongTien }) {
  return (
    <div className="dh-khung">
      {children}
      <div className="dh-nhom">
        <div className="dh-nhom-tieu-de">Khóa học trong đơn ({dinhDangSo(khoaHoc.length)})</div>
        {khoaHoc.map((k) => (
          <div key={k.id} className="dh-khoa">
            <AnhBiaNho anhBia={k.anh_bia} idKhoa={k.id} />
            <div className="dh-khoa-chu">
              <b>{k.ten_khoa_hoc}</b>
              {k.da_hoan_tien && <span className="nhan dh-hoan-tien">Đã hoàn tiền</span>}
            </div>
            <b className="dh-khoa-gia">{dinhDangTien(k.gia)}</b>
          </div>
        ))}
      </div>
      <div className="dh-tong">
        <b>Tổng tiền</b>
        <b className="dh-tong-tien">{dinhDangTien(tongTien)}</b>
      </div>
    </div>
  )
}

export default KhungThongTinDon
