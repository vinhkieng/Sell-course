// Phần của trang Banner trang chủ (khu quản trị): khung chờ của danh sách banner lúc mở trang lần đầu
// Phần chung C9, dòng "Chuyển trang": mỗi dòng một khối ảnh 3:1, hai khối chữ và một khối nút tròn.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoQuanTriBanner() {
  return (
    <div className="hop qtbn-danh-sach" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="qtbn-dong">
          <div className="qtbn-o-anh-cho">
            <KhoiCho rong="100%" cao="100%" bo={12} />
          </div>
          <div className="qtbn-chu cot-cho">
            <KhoiCho rong={90} cao={16} />
            <KhoiCho rong="80%" cao={14} />
          </div>
          <KhoiCho rong={60} cao={32} bo={999} />
        </div>
      ))}
    </div>
  )
}

export default ManChoQuanTriBanner
