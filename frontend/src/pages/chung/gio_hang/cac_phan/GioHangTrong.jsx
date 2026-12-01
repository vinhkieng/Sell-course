// Phần của trang Giỏ hàng: khối giỏ trống
// Phần 12 mục 12.3, theo thiet_ke/gio_hang/gio_hang_trong.html: "Giỏ hàng của bạn đang trống", nút "Khám phá khóa học".
import { Link } from 'react-router-dom'

function GioHangTrong() {
  return (
    <div className="hop gh-trong">
      <div className="gh-trong-tron">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-1L19 8H6" /><circle cx="9" cy="19.5" r="1.5" /><circle cx="17" cy="19.5" r="1.5" /></svg>
      </div>
      <b>Giỏ hàng của bạn đang trống</b>
      <Link to="/khoa-hoc" className="nut-dam gh-kham-pha">
        Khám phá khóa học
      </Link>
    </div>
  )
}

export default GioHangTrong
