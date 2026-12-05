// Phần của trang Thông báo: khung chờ của danh sách lúc mở trang lần đầu (Phần chung C9, dòng "Chuyển trang")
// Các khối xám theo hình dáng một dòng thông báo: hai dòng chữ và dòng thời điểm.
import KhoiCho from '../../../../components/hien_thi/KhoiCho.jsx'

function ManChoThongBao() {
  return (
    <div className="hop ttb-danh-sach" aria-busy="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="cot-cho ttb-dong-cho">
          <KhoiCho rong="85%" cao={14} />
          <KhoiCho rong="55%" cao={14} />
          <KhoiCho rong={80} cao={10} />
        </div>
      ))}
    </div>
  )
}

export default ManChoThongBao
