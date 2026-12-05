// Phần của trang Chi tiết khóa học (quản trị): khung chờ lúc mở trang lần đầu (Phần chung C9, dòng "Chuyển trang")
// Các khối xám theo hình dáng đường dẫn trên cùng, tên khóa, hai tab, cột trái (ảnh bìa, thông tin, bài học) và cột phải.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

function ManChoChiTietKhoaHoc() {
  return (
    <div className="qtct" aria-busy="true">
      <KhoiCho rong={260} cao={14} />
      <div className="cot-cho">
        <KhoiCho rong="60%" cao={32} />
        <KhoiCho rong={280} cao={16} />
      </div>
      <div className="nhom-nut-tab">
        <KhoiCho rong={110} cao={44} bo={999} />
        <KhoiCho rong={170} cao={44} bo={999} />
      </div>
      <div className="qtct-hai-cot">
        <div className="qtct-cot-trai">
          <div className="hop qtct-khoi-anh">
            <KhoiCho rong="100%" cao="auto" bo={16} className="qtct-anh-bia" />
          </div>
          <div className="hop qtct-thong-tin cot-cho">
            <KhoiCho rong="40%" cao={22} />
            <KhoiCho rong="70%" cao={14} />
            <KhoiCho rong="90%" cao={14} />
          </div>
        </div>
        <div className="qtct-cot-phai">
          <div className="hop qtct-xu-ly">
            <KhoiCho rong="100%" cao={64} bo={14} />
            <KhoiCho rong="100%" cao={52} bo={999} />
            <KhoiCho rong="100%" cao={52} bo={999} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ManChoChiTietKhoaHoc
