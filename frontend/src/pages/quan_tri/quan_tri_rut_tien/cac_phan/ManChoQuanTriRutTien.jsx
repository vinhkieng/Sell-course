// Phần của trang Yêu cầu rút tiền: khung chờ lúc mở trang lần đầu (Phần chung C9, dòng "Chuyển trang")
// Các khối xám theo hình dáng bốn nút lọc và các dòng bảng.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoQuanTriRutTien() {
  return (
    <div className="hop hop-bang-qt" aria-busy="true">
      <div className="nhom-nut-tab">
        {[90, 130, 130, 110].map((rong, i) => (
          <KhoiCho key={i} rong={rong} cao={44} bo={999} />
        ))}
      </div>
      <div className="khung-bang-qt qtrt-cho-bang">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="qtrt-dong-cho">
            <KhoiCho rong="14%" cao={14} />
            <KhoiCho rong="11%" cao={14} />
            <div className="cot-cho qtrt-cot-cho-rong">
              <KhoiCho rong="40%" cao={14} />
              <KhoiCho rong="65%" cao={12} />
              <KhoiCho rong="55%" cao={12} />
            </div>
            <KhoiCho rong="10%" cao={14} />
            <KhoiCho rong={90} cao={26} bo={999} />
            <KhoiCho rong={112} cao={32} bo={999} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManChoQuanTriRutTien
