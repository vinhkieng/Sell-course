// Phần của trang Đơn hàng: khung chờ lúc mở trang lần đầu (Phần chung C9, dòng "Chuyển trang")
// Các khối xám theo hình dáng ô tìm, năm nút lọc và các dòng bảng.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoQuanTriDonHang() {
  return (
    <div className="hop hop-bang-qt" aria-busy="true">
      <div className="qtdh-o-tim">
        <KhoiCho rong="100%" cao={48} bo={12} />
      </div>
      <div className="nhom-nut-tab">
        {[90, 140, 150, 100, 100].map((rong, i) => (
          <KhoiCho key={i} rong={rong} cao={44} bo={999} />
        ))}
      </div>
      <div className="khung-bang-qt qtdh-cho-bang">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="qtdh-dong-cho">
            <KhoiCho rong="15%" cao={14} />
            <KhoiCho rong="17%" cao={14} />
            <KhoiCho rong="11%" cao={14} />
            <KhoiCho rong="24%" cao={14} />
            <KhoiCho rong="10%" cao={14} />
            <KhoiCho rong={110} cao={26} bo={999} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManChoQuanTriDonHang
