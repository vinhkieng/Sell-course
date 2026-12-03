// Phần của trang Chi tiết khóa học: khung chờ lúc mở trang lần đầu (khối đầu, cột nội dung, khung mua)
// Phần chung C9, dòng "Chuyển trang": khối xám đúng hình dáng các khối của trang, không có chữ.
import KhoiCho from '../../../../components/hien_thi/KhoiCho.jsx'

function ManChoChiTiet() {
  return (
    <main className="trang-ctk" aria-busy="true">
      <section className="ctk-dau">
        <div className="ctk-vi-tri">
          <KhoiCho rong="45%" cao={18} />
        </div>
        <div className="ctk-dau-luoi">
          <div className="ctk-dau-chu cot-cho">
            <KhoiCho rong={130} cao={34} bo={999} />
            <KhoiCho rong="90%" cao={46} />
            <KhoiCho rong="60%" cao={46} />
            <KhoiCho rong="95%" cao={20} />
            <KhoiCho rong="80%" cao={20} />
            <KhoiCho rong="70%" cao={22} />
          </div>
          <KhoiCho className="ctk-bia" bo={28} />
        </div>
      </section>

      <section className="ctk-than">
        <div className="ctk-cot-chinh">
          {[0, 1].map((i) => (
            <div key={i} className="hop cot-cho">
              <KhoiCho rong="45%" cao={28} />
              <KhoiCho rong="95%" cao={18} />
              <KhoiCho rong="90%" cao={18} />
              <KhoiCho rong="85%" cao={18} />
              <KhoiCho rong="60%" cao={18} />
            </div>
          ))}
        </div>
        <div className="ctk-ben-phai">
          <div className="hop ctk-mua">
            <KhoiCho rong="50%" cao={44} />
            <KhoiCho cao={48} bo={999} />
            <KhoiCho cao={48} bo={999} />
            <KhoiCho rong="80%" cao={18} />
            <KhoiCho rong="70%" cao={18} />
          </div>
        </div>
      </section>
    </main>
  )
}

export default ManChoChiTiet
