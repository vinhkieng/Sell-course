// Phần của trang Danh sách khóa học: hàng nhãn bộ lọc đang dùng dưới tiêu đề ("Từ khóa: python", "Danh mục: Lập Trình", "Giá: ...").
// Theo thiet_ke/danh_sach_khoa_hoc/dang_loc.html; bấm ✕ thì bỏ ngay mục đó (kế hoạch Phần 10 câu U5).
// Nhãn từ khóa không có trong thiết kế, thêm theo kế hoạch tìm kiếm (câu U1, U2): đứng đầu hàng, dài thì cắt bằng dấu ba chấm.
import { Link } from 'react-router-dom'
import { cacNhanBoLoc } from '../../../../utils/danhSachKhoaHoc.js'

function NhanBoLoc({ boLoc, danhMuc }) {
  const cacNhan = cacNhanBoLoc(boLoc, danhMuc)
  if (!cacNhan.length) return null
  return (
    <div className="dsk-nhan-hang">
      {cacNhan.map((nhan) => (
        <span key={nhan.khoa} className={`dsk-nhan${nhan.khoa === 'tu-khoa' ? ' tu-khoa' : ''}`}>
          <span className="dsk-nhan-chu">{nhan.chu}</span>
          <Link to={nhan.bo} aria-label={`Bỏ bộ lọc ${nhan.chu}`}>
            ✕
          </Link>
        </span>
      ))}
    </div>
  )
}

export default NhanBoLoc
