// Phần của trang Chi tiết khóa học (quản trị): hộp "Ẩn khóa học này?" và hộp "Gỡ vĩnh viễn khóa học này?"
// Mục 19.5, theo thiet_ke/quan_tri_khoa_hoc/khoa_dang_ban.html và khoa_dang_ban_hop_go_vinh_vien.html: ô "Lý do ẩn *" hoặc
// "Lý do gỡ *" nhiều dòng, tối đa 255 ký tự (chữ mờ "Ví dụ: Mô tả không đúng nội dung khóa học" chỉ ở hộp ẩn như thiết
// kế), dòng "Người cung cấp sẽ nhìn thấy lý do này.", nút "Hủy" và nút đỏ. Bỏ trống: "Vui lòng nhập lý do".
// onGui(lyDo) do trang truyền vào: lỗi dưới ô lý do thì ném lại để hộp hiện chữ đỏ.
import { useId, useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'

const LY_DO_TOI_DA = 255 // mục 19.5
const THIEU_LY_DO = 'Vui lòng nhập lý do'

const CHU = {
  an: { tieuDe: 'Ẩn khóa học này?', nhan: 'Lý do ẩn', nut: 'Ẩn khóa học', goiY: 'Ví dụ: Mô tả không đúng nội dung khóa học' },
  go: { tieuDe: 'Gỡ vĩnh viễn khóa học này?', nhan: 'Lý do gỡ', nut: 'Gỡ vĩnh viễn', goiY: undefined },
}

function HopAnGoKhoa({ loai, onGui, onDong }) {
  const idForm = useId()
  const idO = useId()
  const chu = CHU[loai]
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
      tieuDe={chu.tieuDe}
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="submit" form={idForm} className="nut-dam nguy-hiem" disabled={dangGui}>
            {chu.nut}
          </button>
        </>
      }
    >
      <form id={idForm} className="qtct-o-ly-do" onSubmit={gui} noValidate>
        <label htmlFor={idO}>
          {chu.nhan}
          <i>*</i>
        </label>
        <textarea
          id={idO}
          rows="4"
          maxLength={LY_DO_TOI_DA}
          placeholder={chu.goiY}
          value={lyDo}
          onChange={(e) => {
            setLyDo(e.target.value)
            setLoi('')
          }}
          aria-invalid={Boolean(loi)}
          autoFocus
        />
        {loi && <span className="qtct-loi-o">{loi}</span>}
        <span className="qtct-nhac">Người cung cấp sẽ nhìn thấy lý do này.</span>
      </form>
    </HopThoai>
  )
}

export default HopAnGoKhoa
