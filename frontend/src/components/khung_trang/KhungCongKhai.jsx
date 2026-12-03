// Khung trang công khai: đầu trang + nội dung + chân trang (Phần chung C9).
// Dùng làm route cha (nội dung là <Outlet />) hoặc bọc trực tiếp (children), ví dụ trang 403 của khu quản trị.
// Danh sách danh mục của menu được đưa xuống trang con qua useOutletContext (bảng lọc của trang danh sách, Phần 10).
// khongChanTrang: trang học (Phần 14, 15) dùng đầu trang công khai nhưng không có chân trang (Phần chung C9).
// Mở thẳng một trang mà code trang đó chưa tải xong (router/AppRouter.jsx) thì đầu trang vẫn hiện, phần giữa giữ chiều cao.
import { Suspense, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { layMenuDanhMuc } from '../../api/khungTrang.js'
import DauTrang from './DauTrang.jsx'
import ChanTrang from './ChanTrang.jsx'
import './KhungCongKhai.css'

// Danh mục của lần tải gần nhất: khung bị dựng lại (đi qua trang hồ sơ, trang học) thì menu và chân trang
// có chữ ngay, không co lại rồi giãn ra (Phần chung C9); vẫn tải lại để cập nhật
let danhMucGanNhat = []

function KhungCongKhai({ children, khongChanTrang = false }) {
  const [danhMuc, setDanhMuc] = useState(danhMucGanNhat)

  useEffect(() => {
    // Lỗi mạng thì menu và chân trang giữ danh sách đang có, trang vẫn dùng được
    layMenuDanhMuc().then((ds) => {
      danhMucGanNhat = ds
      setDanhMuc(ds)
    }, () => {})
  }, [])

  return (
    <div className="khung-cong-khai">
      <DauTrang danhMuc={danhMuc} />
      <div className="khung-cong-khai-giua">
        <Suspense fallback={<div className="cho-trang" aria-busy="true" />}>
          {children ?? <Outlet context={{ danhMuc }} />}
        </Suspense>
      </div>
      {!khongChanTrang && <ChanTrang danhMuc={danhMuc} />}
    </div>
  )
}

export default KhungCongKhai
