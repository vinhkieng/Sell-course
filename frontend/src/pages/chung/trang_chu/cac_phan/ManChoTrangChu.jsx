// Phần của trang Trang chủ: khung chờ lúc đang tải (ba con số, danh mục, khóa học nổi bật, khóa học mới nhất, chuyên gia)
// Phần chung C9, dòng "Chuyển trang": khối xám đúng hình dáng các khối của trang, không có chữ.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'
import TheKhoaHocCho from '../../../../components/the_khoa_hoc/TheKhoaHocCho.jsx'
import KhoiChuyenGia from './KhoiChuyenGia.jsx'

function ManChoTrangChu() {
  return (
    <>
      <section className="tc-khoi tc-so-lieu">
        <div className="tc-so-lieu-luoi">
          {[0, 1, 2].map((i) => (
            <div key={i} className="cot-cho tc-cho-so">
              <KhoiCho rong="50%" cao={58} />
              <KhoiCho rong="70%" cao={18} />
            </div>
          ))}
        </div>
      </section>

      <section className="tc-khoi tc-danh-muc">
        <KhoiCho rong="min(560px, 90%)" cao={50} className="tc-cho-tieu-de" />
        <div className="tc-danh-muc-hang">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <KhoiCho key={i} bo={24} className="tc-cho-o-danh-muc" />
          ))}
        </div>
      </section>

      <section className="tc-khoi">
        <div className="tc-dau-khoi">
          <KhoiCho rong={260} cao={36} />
        </div>
        <div className="tc-luoi-doc">
          {[0, 1, 2, 3].map((i) => (
            <TheKhoaHocCho key={i} />
          ))}
        </div>
      </section>

      <section className="tc-khoi">
        <div className="tc-dau-khoi">
          <KhoiCho rong={260} cao={36} />
        </div>
        <div className="tc-luoi-ngang">
          {[0, 1, 2, 3].map((i) => (
            <TheKhoaHocCho key={i} kieu="ngang" />
          ))}
        </div>
      </section>

      <KhoiChuyenGia cacChuyenGia={null} />
    </>
  )
}

export default ManChoTrangChu
