// Phần của trang Báo cáo đánh giá: hộp "Ẩn đánh giá này?"
// Mục 20.5, theo hộp .dh của thiet_ke/quan_tri_bao_cao/bao_cao_danh_gia.html: đoạn giải thích, ô "Lý do ẩn *" nhiều
// dòng (bắt buộc, tối đa 255 ký tự; bỏ trống "Vui lòng nhập lý do"), dòng "Lý do chỉ để quản trị viên tra cứu lại...",
// nút "Hủy" và nút đỏ "Ẩn đánh giá". onGui(lyDo) do trang truyền vào: lỗi dưới ô lý do thì ném lại để hộp hiện chữ đỏ;
// lỗi khác trang tự báo và đóng hộp (kế hoạch câu K1: hộp viết riêng, không dùng chung hộp ẩn khóa của Phần 19).
import { useId, useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'

const LY_DO_TOI_DA = 255 // mục 20.5
const THIEU_LY_DO = 'Vui lòng nhập lý do'

function HopAnDanhGia({ onGui, onDong }) {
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
      tieuDe="Ẩn đánh giá này?"
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="submit" form={idForm} className="nut-dam nguy-hiem" disabled={dangGui}>
            Ẩn đánh giá
          </button>
        </>
      }
    >
      <p className="qtbcdg-giai-thich">
        Đánh giá sẽ bị ẩn khỏi trang khóa học. Các báo cáo của đánh giá này sẽ chuyển sang kết quả Ẩn đánh giá.
      </p>
      <form id={idForm} className="qtbcdg-o-ly-do" onSubmit={gui} noValidate>
        <label htmlFor={idO}>
          Lý do ẩn
          <i>*</i>
        </label>
        <textarea
          id={idO}
          rows="4"
          maxLength={LY_DO_TOI_DA}
          placeholder="Ví dụ: Nhận xét chứa đường link quảng cáo"
          value={lyDo}
          onChange={(e) => {
            setLyDo(e.target.value)
            setLoi('')
          }}
          aria-invalid={Boolean(loi)}
          autoFocus
        />
        {loi && <span className="qtbcdg-loi-o">{loi}</span>}
        <span className="qtbcdg-nhac">Lý do chỉ để quản trị viên tra cứu lại, không hiển thị cho người dùng.</span>
      </form>
    </HopThoai>
  )
}

export default HopAnDanhGia
