// Phần của trang Đơn hàng: hộp "Hoàn tiền khóa học này?"
// Phần 22 mục 22.5, theo hộp hoàn tiền trong thiet_ke/quan_tri_don_hang/don_hang.html; thêm dòng "Khóa học: [tên khóa], [giá]"
// (kế hoạch câu U7). Trong lúc gửi hai nút mờ, không đóng được hộp; onGui do hộp chi tiết truyền vào, tự báo kết quả và đóng hộp.
import { useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import { dongKhoaHoanTien } from '../../../../utils/quanTriDonHang.js'

function HopHoanTien({ khoa, onGui, onDong }) {
  const [dangGui, setDangGui] = useState(false)

  async function gui() {
    setDangGui(true)
    await onGui()
  }

  return (
    <HopThoai
      tieuDe="Hoàn tiền khóa học này?"
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="button" className="nut-dam" onClick={gui} disabled={dangGui}>
            Hoàn tiền
          </button>
        </>
      }
    >
      <p className="qtdh-dong-khoa-hoan">{dongKhoaHoanTien(khoa)}</p>
    </HopThoai>
  )
}

export default HopHoanTien
