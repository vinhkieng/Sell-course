// Đầu trang "Quản trị": dùng ở khu quản trị (KhungQuanTri) và trang hồ sơ của admin (Phần chung C9).
// Menu ảnh đại diện bấm thì mở, bấm ra ngoài, phím Esc hoặc bấm một mục thì đóng, giống đầu trang công khai
// (kế hoạch Phần 18, việc thêm).
// bấm vào avataer của quản trị viên thì mở menu, bấm ra ngoài, phím Esc hoặc bấm một mục thì đóng. Menu có các mục: Trang quản trị, Hồ sơ, Đăng xuất.
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDongKhiBamNgoai } from '../../../hooks/useDongKhiBamNgoai.js'
import { useAuth } from '../../../hooks/useAuth.js'
import Logo from '../Logo.jsx'
import AnhDaiDien from '../../anh/AnhDaiDien.jsx'
import './DauTrangQuanTri.css'

function DauTrangQuanTri() {
  const { nguoiDung, dangXuat } = useAuth()
  const [mo, setMo] = useState(false)
  const oTaiKhoan = useRef(null)
  const dong = useCallback(() => setMo(false), [])
  useDongKhiBamNgoai(mo, dong, oTaiKhoan)

  return (
    <header className="kqt-dau">
      <div className="kqt-dau-ruot">
        <Logo />
        <span className="nhan kqt-nhan">Quản trị</span>
        <div className="kqt-tai-khoan" ref={oTaiKhoan}>
          <button
            type="button"
            className="kqt-nut-tai-khoan"
            aria-label="Tài khoản admin"
            aria-expanded={mo}
            onClick={() => setMo(!mo)}
          >
            <AnhDaiDien nguoiDung={nguoiDung} co={40} />
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          {mo && (
            <div className="kqt-xo">
              <div className="kqt-menu">
                <Link to="/quan-tri/khoa-hoc" onClick={dong}>Trang quản trị</Link>
                <Link to="/ho-so" onClick={dong}>Hồ sơ</Link>
                <button type="button" className="kqt-dang-xuat" onClick={dangXuat}>Đăng xuất</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default DauTrangQuanTri
