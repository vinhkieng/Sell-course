// Phần của trang Danh sách khóa học: hàng nhãn bộ lọc đang dùng dưới tiêu đề ("Danh mục: Lập Trình", "Giá: ...").
// Theo thiet_ke/danh_sach_khoa_hoc/dang_loc.html; bấm ✕ thì bỏ ngay bộ lọc đó (kế hoạch Phần 10 câu U5).
// Từ khóa không có nhãn vì tiêu đề đã ghi; id danh mục không có trong danh sách thì không có nhãn.
import { Link } from 'react-router-dom'
import { nhanGia, taoDuongDan } from '../../../../utils/danhSachKhoaHoc.js'

function NhanBoLoc({ boLoc, danhMuc }) {
  // Bỏ một bộ lọc thì về trang 1
  const cacNhan = boLoc.danhMuc
    .map((id) => danhMuc.find((dm) => dm.id === id))
    .filter(Boolean)
    .map((dm) => ({
      khoa: `dm${dm.id}`,
      chu: `Danh mục: ${dm.ten}`,
      bo: taoDuongDan({ ...boLoc, danhMuc: boLoc.danhMuc.filter((id) => id !== dm.id), trang: 1 }),
    }))
  const chuGia = nhanGia(boLoc.gia)
  if (chuGia) cacNhan.push({ khoa: 'gia', chu: chuGia, bo: taoDuongDan({ ...boLoc, gia: '', trang: 1 }) })

  if (!cacNhan.length) return null
  return (
    <div className="dsk-nhan-hang">
      {cacNhan.map((nhan) => (
        <span key={nhan.khoa} className="dsk-nhan">
          {nhan.chu}
          <Link to={nhan.bo} aria-label={`Bỏ bộ lọc ${nhan.chu}`}>
            ✕
          </Link>
        </span>
      ))}
    </div>
  )
}

export default NhanBoLoc
