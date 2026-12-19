// Trang Chi tiết đơn hàng, địa chỉ /don-hang/:id
// Phần 13 mục 13.10, theo thiet_ke/dat_hang_thanh_toan/chi_tiet_don_hang.html và chi_tiet_don_hang_chua_thanh_toan.html.
// Chỉ học viên (bộ chặn ở router/AppRouter.jsx); đơn của người khác hoặc không có thì trang 404.
// Mã đơn, Trạng thái, Ngày đặt, Ngày thanh toán ("Chưa thanh toán"), Phương thức, "Mã giao dịch VNPay" ("Chưa có"),
// "Thông tin người đặt" lấy từ hồ sơ hiện tại (ghi chú hiện đủ, kế hoạch câu U7), các khóa kèm giá lúc mua và nhãn
// "Đã hoàn tiền", "Tổng tiền", nút "Quay lại lịch sử đơn hàng". Không có nguồn bán và mức chia.
// là trang bấm từ lịch sử đơn hàng/chi tiết xem chi tiết đơn hàng đã giao dịch du thành công hay thất bại hay hết hạn
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { layChiTietDon } from '../../../api/donHang.js'
import { dinhDangNgayGio } from '../../../utils/dinhDang.js'
import NhanTrangThaiDon from '../../../components/nhan/NhanTrangThaiDon.jsx'
import TrangLoi from '../../chung/chinh_sach_loi/TrangLoi.jsx'
import KhungThongTinDon from './cac_phan/KhungThongTinDon.jsx'
import DongThongTin from './cac_phan/DongThongTin.jsx'
import './TrangChiTietDonHang.css'

function TrangChiTietDonHang() {
  const { id } = useParams()
  const hienThongBao = useThongBao()
  const idHopLe = /^[1-9]\d{0,9}$/.test(id)
  // ketQua: { id, don } hoặc { id, khongCo: true }, gắn với id đã tải
  const [ketQua, setKetQua] = useState(null)

  useEffect(() => {
    if (!idHopLe) return undefined
    let conDung = true
    layChiTietDon(id).then(
      (don) => conDung && setKetQua({ id, don }),
      (loi) => {
        if (!conDung) return
        if (loi.status === 404) setKetQua({ id, khongCo: true })
        else hienThongBao(loi.message, 'loi')
      },
    )
    return () => {
      conDung = false
    }
  }, [id, idHopLe, hienThongBao])

  if (!idHopLe) return <TrangLoi ma={404} />
  // Đang tải: giữ chiều cao để chân trang không nhảy; có dữ liệu thì trang hiện mờ dần (Phần chung C9)
  if (!ketQua || ketQua.id !== id) return <div className="cho-trang" aria-busy="true" />
  if (ketQua.khongCo) return <TrangLoi ma={404} />

  const { don } = ketQua
  return (
    <main className="ctdh hien-dan">
      <div className="hop ctdh-hop">
        <h1>Chi tiết đơn hàng</h1>
        <KhungThongTinDon khoaHoc={don.khoa_hoc} tongTien={don.tong_tien}>
          <DongThongTin nhan="Mã đơn">{don.ma_don}</DongThongTin>
          <DongThongTin nhan="Trạng thái">
            <NhanTrangThaiDon trangThai={don.trang_thai} />
          </DongThongTin>
          <DongThongTin nhan="Ngày đặt">{dinhDangNgayGio(don.ngay_tao)}</DongThongTin>
          <DongThongTin nhan="Ngày thanh toán" khiTrong="Chưa thanh toán">
            {don.ngay_thanh_toan && dinhDangNgayGio(don.ngay_thanh_toan)}
          </DongThongTin>
          <DongThongTin nhan="Phương thức">{don.ten_cong}</DongThongTin>
          <DongThongTin nhan={`Mã giao dịch ${don.ten_cong}`}>{don.ma_giao_dich_cong}</DongThongTin>
          <div className="dh-nhom">
            <div className="dh-nhom-tieu-de">Thông tin người đặt</div>
            <DongThongTin nhan="Họ và tên">{don.nguoi_dat.ho_ten?.trim()}</DongThongTin>
            <DongThongTin nhan="Gmail">{don.nguoi_dat.gmail}</DongThongTin>
            <DongThongTin nhan="Số điện thoại">{don.nguoi_dat.so_dien_thoai}</DongThongTin>
            {don.ghi_chu && <DongThongTin nhan="Ghi chú">{don.ghi_chu}</DongThongTin>}
          </div>

        </KhungThongTinDon>
        
        <div className="ctdh-nut">
          <Link to="/ho-so#lich-su-don-hang" className="nut-vien">
            Quay lại lịch sử đơn hàng
          </Link>
        </div>
      </div>
    </main>
  )
}

export default TrangChiTietDonHang
