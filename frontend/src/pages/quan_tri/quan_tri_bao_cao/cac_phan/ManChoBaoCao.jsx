// Phần của trang Báo cáo khóa học và trang Báo cáo đánh giá: khung chờ lúc mở trang lần đầu (Phần chung C9, dòng
// "Chuyển trang"). Các khối xám theo hình dáng ba nút lọc, dòng "Mới nhất ở trên" và các dòng bảng.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoBaoCao() {
  return (
    <div className="hop hop-bang-qt" aria-busy="true">
      <div className="nhom-nut-tab">
        {[90, 130, 110].map((rong, i) => (
          <KhoiCho key={i} rong={rong} cao={44} bo={999} />
        ))}
      </div>
      <div className="khung-bang-qt qtbc-cho-bang">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="qtbc-dong-cho">
            <KhoiCho rong="16%" cao={14} />
            <KhoiCho rong="20%" cao={14} />
            <KhoiCho rong="14%" cao={14} />
            <KhoiCho rong="16%" cao={14} />
            <KhoiCho rong={80} cao={24} bo={999} />
            <KhoiCho rong={110} cao={32} bo={999} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManChoBaoCao
