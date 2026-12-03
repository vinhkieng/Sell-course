// Thẻ khóa học dạng chờ (Phần chung C9): cùng khung và cỡ với TheKhoaHoc (thẻ dọc hoặc ngang), chữ thay bằng khối xám.
// Dùng ở khung chờ của trang chủ và trang danh sách khóa học.
import KhoiCho from '../hien_thi/KhoiCho.jsx'
import './TheKhoaHoc.css'

function TheKhoaHocCho({ kieu = 'doc' }) {
  return (
    <div className={`the-khoa ${kieu}`} aria-hidden="true">
      <KhoiCho className="the-khoa-bia" bo={0} />
      <div className="the-khoa-than">
        <KhoiCho rong="40%" cao={16} />
        <KhoiCho rong="95%" cao={20} />
        <KhoiCho rong="70%" cao={20} />
        <KhoiCho rong="85%" cao={16} />
        <KhoiCho rong="35%" cao={16} />
        <KhoiCho rong="30%" cao={24} className="the-khoa-gia" />
      </div>
    </div>
  )
}

export default TheKhoaHocCho
