// Phần của trang Yêu cầu rút tiền: hộp "Xác nhận đã chuyển tiền"
// Mục 23.3, theo hộp trong thiet_ke/quan_tri_rut_tien/yeu_cau_rut_tien.html; thêm dòng "Người cung cấp: [Họ tên (tên đăng
// nhập)], [số tiền]" (kế hoạch câu U5). Ô mã giao dịch không bắt buộc, chặn gõ quá 50 ký tự (câu U9).
// onGui(maGiaoDich) do trang truyền vào: lỗi dưới ô mã thì ném lại để hộp hiện chữ đỏ.
import { useId, useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import ONhapChung from '../../../../components/bieu_mau/ONhapChung.jsx'
import { dongNguoiCungCap, MA_GIAO_DICH_TOI_DA } from '../../../../utils/quanTriRutTien.js'

function HopDaChuyenTien({ yeuCau, onGui, onDong }) {
  const idForm = useId()
  const [ma, setMa] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)

  async function gui(e) {
    e.preventDefault()
    setDangGui(true)
    try {
      await onGui(ma.trim())
    } catch (loiGoi) {
      setLoi(loiGoi.cacO?.ma_giao_dich ?? loiGoi.message)
      setDangGui(false)
    }
  }

  return (
    <HopThoai
      tieuDe="Xác nhận đã chuyển tiền"
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="submit" form={idForm} className="nut-dam" disabled={dangGui}>
            Đã chuyển
          </button>
        </>
      }
    >
      <p className="qtrt-dong-hop">{dongNguoiCungCap(yeuCau)}</p>
      <p>Bạn đã chuyển khoản cho người cung cấp này?</p>
      <form id={idForm} className="qtrt-o-hop" onSubmit={gui} noValidate>
        <ONhapChung
          nhan="Mã giao dịch ngân hàng (không bắt buộc)"
          placeholder="Ví dụ: FT26101400123"
          goiY="Người cung cấp sẽ nhìn thấy mã này trong lịch sử yêu cầu."
          loi={loi}
          maxLength={MA_GIAO_DICH_TOI_DA}
          value={ma}
          onChange={(e) => {
            setMa(e.target.value)
            setLoi('')
          }}
          autoFocus
        />
      </form>
    </HopThoai>
  )
}

export default HopDaChuyenTien
