// Phần của trang Yêu cầu rút tiền: hộp "Từ chối yêu cầu rút tiền?"
// Mục 23.3, theo hộp trong thiet_ke/quan_tri_rut_tien/yeu_cau_rut_tien.html; thêm dòng "Người cung cấp: [Họ tên (tên đăng
// nhập)], [số tiền]" (kế hoạch câu U5). Ô "Lý do từ chối *" nhiều dòng, tối đa 255 ký tự; bỏ trống: "Vui lòng nhập lý do".
// Cùng cách của hộp ẩn, gỡ khóa (Phần 19): nút "Từ chối" luôn bấm được, lỗi hiện chữ đỏ dưới ô.
// onGui(lyDo) do trang truyền vào: lỗi dưới ô lý do thì ném lại để hộp hiện chữ đỏ.
import { useId, useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import { dongNguoiCungCap, LY_DO_TU_CHOI_TOI_DA, THIEU_LY_DO } from '../../../../utils/quanTriRutTien.js'

function HopTuChoiRutTien({ yeuCau, onGui, onDong }) {
  const idForm = useId()
  const idO = useId()
  const [lyDo, setLyDo] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)

  async function gui(e) {
    e.preventDefault()
    if (!lyDo.trim()) {
      setLoi(THIEU_LY_DO)
      return
    }
    setDangGui(true)
    try {
      await onGui(lyDo.trim())
    } catch (loiGoi) {
      setLoi(loiGoi.cacO?.ly_do ?? loiGoi.message)
      setDangGui(false)
    }
  }

  return (
    <HopThoai
      tieuDe="Từ chối yêu cầu rút tiền?"
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="submit" form={idForm} className="nut-dam nguy-hiem" disabled={dangGui}>
            Từ chối
          </button>
        </>
      }
    >
      <p className="qtrt-dong-hop">{dongNguoiCungCap(yeuCau)}</p>
      <form id={idForm} className="qtrt-o-ly-do" onSubmit={gui} noValidate>
        <label htmlFor={idO}>
          Lý do từ chối<i>*</i>
        </label>
        <textarea
          id={idO}
          rows="4"
          maxLength={LY_DO_TU_CHOI_TOI_DA}
          placeholder="Ví dụ: Số tài khoản không đúng"
          value={lyDo}
          onChange={(e) => {
            setLyDo(e.target.value)
            setLoi('')
          }}
          aria-invalid={Boolean(loi)}
          autoFocus
        />
        {loi && <span className="qtrt-loi-o">{loi}</span>}
        <span className="qtrt-nhac">Người cung cấp sẽ nhìn thấy lý do này.</span>
      </form>
      <p className="qtrt-khung-nhac">Số tiền sẽ quay lại mục có thể rút.</p>
    </HopThoai>
  )
}

export default HopTuChoiRutTien
