// Phần của trang Trang học: khung chờ lúc mở trang lần đầu (tên khóa, khung bài, cột bài, tên bài)
// Phần chung C9, dòng "Chuyển trang": khối đúng hình dáng khung tối kiểu rạp, không có chữ. Sang bài khác của cùng khóa thì
// trang học không dùng khung này mà giữ bài cũ hơi mờ tới khi có bài mới.
import KhoiCho from '../../../../components/hien_thi/KhoiCho.jsx'

function ManChoTrangHoc() {
  return (
    <main className="trang-hoc" aria-busy="true">
      <section className="th-vung th-dau">
        <KhoiCho rong={150} cao={22} />
        <KhoiCho rong="min(320px, 60%)" cao={22} />
      </section>

      <section className="th-vung">
        <div className="th-rap">
          <div className="th-noi-dung">
            <KhoiCho toi bo={20} className="th-cho-bai" />
          </div>
          <div className="th-cot">
            <div className="th-cot-trong th-cho-cot cot-cho">
              <KhoiCho toi rong="60%" cao={22} />
              <KhoiCho toi rong="40%" cao={34} />
              {[0, 1, 2, 3, 4].map((i) => (
                <KhoiCho key={i} toi cao={44} />
              ))}
            </div>
          </div>
          <div className="th-duoi cot-cho">
            <KhoiCho toi rong="50%" cao={34} />
            <KhoiCho toi rong="30%" cao={18} />
          </div>
        </div>
      </section>
    </main>
  )
}

export default ManChoTrangHoc
