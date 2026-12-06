// Phần của trang Người dùng (khu quản trị): khung chờ lúc mở trang lần đầu (Phần chung C9, dòng "Chuyển trang")
// Các khối xám theo hình dáng ô tìm, bốn nút lọc vai trò và các dòng bảng.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoQuanTriNguoiDung() {
  return (
    <div className="hop hop-bang-qt" aria-busy="true">
      <div className="qtnd-cong-cu">
        <div className="qtnd-o-tim">
          <KhoiCho rong="100%" cao={48} bo={12} />
        </div>
        <div className="qtnd-loc">
          {[60, 80, 90, 130, 80].map((rong, i) => (
            <KhoiCho key={i} rong={rong} cao={i === 0 ? 16 : 40} bo={i === 0 ? 6 : 999} />
          ))}
        </div>
      </div>
      <div className="khung-bang-qt qtnd-cho-bang">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="qtnd-dong-cho">
            <KhoiCho rong="14%" cao={14} />
            <KhoiCho rong="16%" cao={14} />
            <KhoiCho rong="22%" cao={14} />
            <KhoiCho rong={90} cao={24} bo={999} />
            <KhoiCho rong={84} cao={24} bo={999} />
            <KhoiCho rong={64} cao={32} bo={999} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManChoQuanTriNguoiDung
