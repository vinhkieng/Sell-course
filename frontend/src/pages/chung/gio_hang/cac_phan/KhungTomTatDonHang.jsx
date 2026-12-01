// Phần của trang Giỏ hàng: khung "Tóm tắt đơn hàng" bên phải
// Phần 12 mục 12.3, theo thiet_ke/gio_hang/gio_hang_da_dang_nhap.html và gio_hang_chua_chon_khoa.html:
// "Đã chọn N khóa học", tên và giá các khóa đã tích, "Tổng tiền", nút "Mua". Chưa tích khóa nào thì nút mờ kèm dòng
// "Hãy chọn ít nhất một khóa học".
import { dinhDangSo, dinhDangTien } from '../../../../utils/dinhDang.js'
import { tongTien } from '../../../../utils/gioHang.js'

function KhungTomTatDonHang({ cacKhoaDaChon, onMua }) {
  const chuaChon = cacKhoaDaChon.length === 0
  return (
    <aside className="hop gh-tom-tat">
      <h2>Tóm tắt đơn hàng</h2>
      <div className="gh-tt-dong">
        <span>Đã chọn</span>
        <b>{dinhDangSo(cacKhoaDaChon.length)} khóa học</b>
      </div>
      {cacKhoaDaChon.map((k) => (
        <div key={k.id} className="gh-tt-dong">
          <span className="gh-tt-ten">{k.ten_khoa_hoc}</span>
          <span>{dinhDangTien(k.gia_ban)}</span>
        </div>
      ))}
      <div className="gh-tt-tong">
        <b>Tổng tiền</b>
        <b className="gh-tt-tien">{dinhDangTien(tongTien(cacKhoaDaChon))}</b>
      </div>
      <button type="button" className="gh-nut-mua" disabled={chuaChon} onClick={onMua}>
        Mua
      </button>
      {chuaChon && <span className="gh-tt-nhac">Hãy chọn ít nhất một khóa học</span>}
    </aside>
  )
}

export default KhungTomTatDonHang
