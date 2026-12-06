// Phần của trang Người dùng (khu quản trị): hộp "Mở khóa tài khoản này?"
// Mục 21.3, theo thiet_ke/quan_tri_nguoi_dung/nguoi_dung_mo_khoa.html: dòng "Tài khoản: ..." (kế hoạch câu U3), dòng
// "Lý do đã khóa: ...", dòng "Người khóa: ...", dòng "Tài khoản sẽ đăng nhập lại được bình thường." (câu U1), nút "Hủy" và "Mở khóa".
// onGui do trang truyền vào, tự báo lỗi và đóng hộp.
import { useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'

function HopMoKhoaTaiKhoan({ tenTaiKhoan, lyDoKhoa, nguoiKhoa, onGui, onDong }) {
  const [dangGui, setDangGui] = useState(false)

  async function gui() {
    setDangGui(true)
    await onGui()
  }

  return (
    <HopThoai
      tieuDe="Mở khóa tài khoản này?"
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="button" className="nut-dam" onClick={gui} disabled={dangGui}>
            Mở khóa
          </button>
        </>
      }
    >
      <div className="qtnd-mo-khoa">
        <p className="qtnd-tai-khoan">Tài khoản: {tenTaiKhoan}</p>
        <p className="qtnd-ly-do-da-khoa">Lý do đã khóa: {lyDoKhoa}</p>
        {nguoiKhoa && <p className="qtnd-nguoi-khoa">Người khóa: {nguoiKhoa}</p>}
        <p>Tài khoản sẽ đăng nhập lại được bình thường.</p>
      </div>
    </HopThoai>
  )
}

export default HopMoKhoaTaiKhoan
