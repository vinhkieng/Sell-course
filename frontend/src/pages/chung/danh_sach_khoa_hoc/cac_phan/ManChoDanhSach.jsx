// Phần của trang Danh sách khóa học: khung chờ của vùng thẻ khóa lúc mở trang lần đầu
// Phần chung C9, dòng "Chuyển trang": dòng đếm số khóa và lưới thẻ khóa dạng chờ. Đổi bộ lọc thì không dùng khung này
// mà giữ danh sách cũ hơi mờ tới khi có danh sách mới.
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'
import TheKhoaHocCho from '../../../../components/the_khoa_hoc/TheKhoaHocCho.jsx'

function ManChoDanhSach() {
  return (
    <>
      <div className="dsk-thanh">
        <KhoiCho rong={190} cao={22} />
      </div>
      <div className="dsk-luoi">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <TheKhoaHocCho key={i} />
        ))}
      </div>
    </>
  )
}

export default ManChoDanhSach
