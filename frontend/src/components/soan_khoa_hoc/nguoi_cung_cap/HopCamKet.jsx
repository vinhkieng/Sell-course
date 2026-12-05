// Thành phần dùng chung của trang tạo khóa học và trang quản lý khóa học: hộp cam kết khi bấm "Đăng"
// Hộp không tiêu đề (thiet_ke/tao_khoa_hoc/buoc_2_hop_dang.html): tích ô cam kết mới bấm được "Đăng".
// Dùng khi đăng khóa, đăng thay đổi (bước 2) và đăng lại khóa đang tự ẩn (Phần 8 mục 8.3).
// onDang: hàm async; đang gửi thì không đóng được hộp. Đăng xong (thành công hay lỗi) nơi gọi tự đóng hộp.
import { useState } from 'react'
import HopThoai from '../../hop_thoai/HopThoai.jsx'

const CAM_KET =
  'Tôi cam kết có quyền sử dụng toàn bộ video, tài liệu và hình ảnh trong khóa học này, và chịu trách nhiệm nếu vi phạm bản quyền.'

function HopCamKet({ onDang, onDong }) {
  const [daCamKet, setDaCamKet] = useState(false)
  const [dangGui, setDangGui] = useState(false)

  async function dang() {
    setDangGui(true)
    try {
      await onDang()
    } finally {
      setDangGui(false)
    }
  }

  return (
    <HopThoai
      gon
      dangGui={dangGui}
      onDong={onDong}
      cacNut={
        <>
          <button type="button" className="nut-dam" disabled={!daCamKet || dangGui} onClick={dang}>Đăng</button>
          <button type="button" className="nut-vien" disabled={dangGui} onClick={onDong}>Hủy</button>
        </>
      }
    >
      <label className="tkh-cam-ket">
        <input type="checkbox" checked={daCamKet} onChange={(e) => setDaCamKet(e.target.checked)} />
        {CAM_KET}
      </label>
    </HopThoai>
  )
}

export default HopCamKet
