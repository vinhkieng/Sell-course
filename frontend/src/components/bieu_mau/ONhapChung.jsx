// Một ô nhập của các trang tài khoản: nhãn, ô, rồi chữ gợi ý hoặc chữ lỗi bên dưới (lỗi thay chỗ chữ gợi ý).
// Các thuộc tính còn lại (type, value, onChange...) chuyển thẳng vào thẻ input.
// vienLoi: chỉ tô viền đỏ, không hiện chữ dưới ô (câu lỗi chung hiện ở chỗ khác, ví dụ Phần 17 câu U2).
import './ONhapChung.css'

function ONhapChung({ nhan, loi, goiY, vienLoi = false, ...thuocTinh }) {
  return (
    <label className={`tk-o${loi || vienLoi ? ' co-loi' : ''}`}>
      {nhan}
      <input className="tk-o-nhap" {...thuocTinh} />
      {(loi || goiY) && <span className={`tk-goi-y${loi ? ' loi' : ''}`}>{loi || goiY}</span>}
    </label>
  )
}

export default ONhapChung
