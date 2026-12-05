// Phần của trang chi tiết khóa học: khối "Khóa học cùng danh mục"
// Phần 11 mục 11.3: tối đa 4 khóa đang bán cùng danh mục, nhiều học viên nhất, dùng lại thẻ khóa của trang chủ.
// Không có khóa nào thì ẩn cả khối.
import TheKhoaHoc from '../../../../components/the_khoa_hoc/TheKhoaHoc.jsx'

function KhoiCungDanhMuc({ cacKhoa }) {
  if (cacKhoa.length === 0) return null
  return (
    <section className="ctk-cung-danh-muc">
      <h2>Khóa học cùng danh mục</h2>
      <div className="ctk-luoi-the">
        {cacKhoa.map((khoa) => (
          <TheKhoaHoc key={khoa.id} khoa={khoa} />
        ))}
      </div>
    </section>
  )
}

export default KhoiCungDanhMuc
