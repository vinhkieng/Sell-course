// Phần của trang Người dùng (khu quản trị): hộp "Khóa tài khoản này?"
// Mục 21.3, theo thiet_ke/quan_tri_nguoi_dung/nguoi_dung.html: dòng "Tài khoản: ..." (kế hoạch câu U3), ô "Lý do *" một
// dòng, nút chọn nhanh điền chữ vào ô ("Khác" xóa trắng ô để tự gõ), nút "Hủy" và "Khóa tài khoản" (nền đỏ).
// Ô trống hoặc chỉ có dấu cách thì nút "Khóa tài khoản" mờ; có chữ mà sai độ dài thì bấm được, hiện chữ đỏ dưới ô (câu U2).
// onGui(lyDo) do trang truyền vào: lỗi dưới ô lý do thì ném lại để hộp hiện chữ đỏ.
import { useId, useRef, useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import { loiLyDoKhoa, LY_DO_TOI_DA } from '../../../../utils/quanTriNguoiDung.js'

const CHON_NHANH = ['Dùng chung tài khoản', 'Vi phạm bản quyền', 'Lừa đảo']

function HopKhoaTaiKhoan({ tenTaiKhoan, onGui, onDong }) {
  const idForm = useId()
  const idO = useId()
  const oNhap = useRef(null)
  const [lyDo, setLyDo] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)

  function doiLyDo(chu) {
    setLyDo(chu)
    setLoi('')
    oNhap.current.focus()
  }

  async function gui(e) {
    e.preventDefault()
    const loiO = loiLyDoKhoa(lyDo)
    if (loiO) {
      setLoi(loiO)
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
      tieuDe="Khóa tài khoản này?"
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="submit" form={idForm} className="nut-dam nguy-hiem" disabled={dangGui || !lyDo.trim()}>
            Khóa tài khoản
          </button>
        </>
      }
    >
      <p className="qtnd-tai-khoan">Tài khoản: {tenTaiKhoan}</p>
      <form id={idForm} className="qtnd-o-ly-do" onSubmit={gui} noValidate>
        <label htmlFor={idO}>
          Lý do<i>*</i>
        </label>
        <input
          ref={oNhap}
          id={idO}
          type="text"
          maxLength={LY_DO_TOI_DA}
          value={lyDo}
          onChange={(e) => doiLyDo(e.target.value)}
          aria-invalid={Boolean(loi)}
          autoFocus
        />
        {loi && <span className="qtnd-loi-o">{loi}</span>}
      </form>
      <div className="qtnd-chon-nhanh">
        {CHON_NHANH.map((chu) => (
          <button key={chu} type="button" onClick={() => doiLyDo(chu)} disabled={dangGui}>
            {chu}
          </button>
        ))}
        <button type="button" onClick={() => doiLyDo('')} disabled={dangGui}>
          Khác
        </button>
      </div>
    </HopThoai>
  )
}

export default HopKhoaTaiKhoan
