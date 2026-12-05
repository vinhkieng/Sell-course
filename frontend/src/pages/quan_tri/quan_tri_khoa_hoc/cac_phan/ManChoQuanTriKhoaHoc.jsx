// Phần của trang Khóa học (khu quản trị): khung chờ lúc mở trang lần đầu (Phần chung C9, dòng "Chuyển trang")
// Các khối xám theo hình dáng bốn nút lọc và các dòng bảng (ảnh bìa nhỏ, tên khóa, các cột chữ).
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoQuanTriKhoaHoc() {
  return (
    <div className="hop hop-bang-qt" aria-busy="true">
      <div className="nhom-nut-tab">
        {[90, 110, 90, 170].map((rong, i) => (
          <KhoiCho key={i} rong={rong} cao={44} bo={999} />
        ))}
      </div>
      <div className="khung-bang-qt qtkh-cho-bang">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="qtkh-dong-cho">
            <KhoiCho rong={64} cao={44} bo={10} />
            <KhoiCho rong="30%" cao={14} />
            <KhoiCho rong="15%" cao={14} />
            <KhoiCho rong="12%" cao={14} />
            <KhoiCho rong={80} cao={24} bo={999} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManChoQuanTriKhoaHoc
