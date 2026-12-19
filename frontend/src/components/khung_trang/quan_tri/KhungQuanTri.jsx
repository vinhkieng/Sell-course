// Khung khu quản trị: đầu trang "Quản trị" và menu dọc 9 mục, không có chân trang (Phần chung C9).

// Theo thiet_ke/quan_tri_khoa_hoc/danh_sach_khoa_hoc.html.
//thanh menu dọc bên trái có 9 mục, mỗi mục có chữ, hình, số tròn (trường trong GET /api/quan-tri/so-cho-xu-ly), kiểu số tròn. Mục thứ 9 không có trong các màn thiết kế (Phần 25 mục 25.3): hình ảnh có núi và mặt trời, không có số tròn. Mục thứ 7 là "Yêu cầu rút tiền" (Phần 25 mục 25.3). Mục thứ 8 là "Chính sách" (Phần 25 mục 25.3). Mục thứ 9 là "Banner" (Phần 25 mục 25.3).
import { Suspense, useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { laySoChoXuLy } from '../../../api/khungTrang.js'
import DauTrangQuanTri from './DauTrangQuanTri.jsx'
import './KhungQuanTri.css'

// [chữ, đường dẫn, hình, tên số tròn (trường trong GET /api/quan-tri/so-cho-xu-ly), kiểu số tròn]
const MUC = [
  ['Khóa học', 'khoa-hoc', <path key="h" d="M4 5h16v11H4zM8 20h8M12 16v4" />],
  ['Báo cáo khóa học', 'bao-cao-khoa-hoc', <path key="h" d="M5 21V4M5 4h11l-2 4 2 4H5" />, 'bao_cao_khoa_hoc', 'do'],
  ['Báo cáo đánh giá', 'bao-cao-danh-gia', <path key="h" d="m12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8L3.5 9.7l5.9-.9z" />, 'bao_cao_danh_gia', 'do'],
  ['Người dùng', 'nguoi-dung', <g key="h"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></g>],
  ['Danh mục', 'danh-muc', <g key="h"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></g>],
  ['Đơn hàng', 'don-hang', <g key="h"><path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-.8L19 8H6" /><circle cx="9" cy="19.5" r="1.5" /><circle cx="17" cy="19.5" r="1.5" /></g>],
  ['Yêu cầu rút tiền', 'rut-tien', <g key="h"><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></g>, 'yeu_cau_rut_tien', 'vang'],
  ['Chính sách', 'chinh-sach', <g key="h"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></g>],
  // Mục thứ 9 không có trong các màn thiết kế (Phần 25 mục 25.3): hình ảnh có núi và mặt trời, không có số tròn
  ['Banner', 'banner', <g key="h"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="m21 16-5-5-8 8" /></g>],
]

function KhungQuanTri() {
  const { pathname } = useLocation()
  const [so, setSo] = useState({})
  // Trang con gọi demLaiSo sau khi xử lý xong ngay tại chỗ, không chuyển mục (ẩn, gỡ khóa: Phần 19 kế hoạch câu U9)
  const [lanDem, setLanDem] = useState(0)
  const demLaiSo = useCallback(() => setLanDem((n) => n + 1), [])

  // Đọc lại ba con số mỗi lần chuyển mục, để số cập nhật sau khi admin xử lý xong
  useEffect(() => {
    laySoChoXuLy().then(setSo, () => {})
  }, [pathname, lanDem])

  return (
    <div className="khung-quan-tri">
      <DauTrangQuanTri />

      <div className="kqt-than">
        <aside className="hop kqt-menu-doc">
          <nav>
            {MUC.map(([chu, duong, hinh, tenSo, kieuSo]) => (
              <NavLink key={duong} to={`/quan-tri/${duong}`} className={({ isActive }) => `kqt-muc${isActive ? ' on' : ''}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{hinh}</svg>
                <span className="kqt-muc-chu">{chu}</span>
                {so[tenSo] > 0 && <em className={`kqt-so ${kieuSo}`}>{so[tenSo]}</em>}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="kqt-giua">
          {/* Mở thẳng một mục mà code trang đó chưa tải xong thì menu vẫn hiện, phần giữa để trống (router/AppRouter.jsx) */}
          <Suspense fallback={null}>
            <Outlet context={{ demLaiSo }} />
          </Suspense>
        </main>
      </div>
    </div>
  )
}

export default KhungQuanTri
