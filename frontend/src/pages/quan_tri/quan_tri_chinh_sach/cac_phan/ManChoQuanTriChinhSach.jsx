// Phần của trang Chính sách và điều khoản (khu quản trị): khung chờ của danh sách các điều lúc mở trang lần đầu
// Phần chung C9, dòng "Chuyển trang": mỗi dòng một khối chữ "Điều N. <tên>" và bốn khối nút tròn.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoQuanTriChinhSach() {
  return (
    <div className="hop qtcs-danh-sach" aria-busy="true">
      {['45%', '20%', '35%', '50%', '25%', '40%'].map((rong, i) => (
        <div key={i} className="qtcs-dong">
          <KhoiCho rong={rong} cao={18} />
          <div className="qtcs-cac-nut">
            {[48, 64, 52, 50].map((r, j) => (
              <KhoiCho key={j} rong={r} cao={32} bo={999} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ManChoQuanTriChinhSach
