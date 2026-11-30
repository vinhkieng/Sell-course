// Phần của trang Danh sách khóa học: thanh phân trang dưới lưới thẻ ("Trang trước", số trang, "Trang tiếp theo",
// dòng "Trang x trên y"). Theo thiet_ke/danh_sach_khoa_hoc/, bỏ mũi tên của thiết kế (Phần chung C18). Nhiều trang
// thì lược bằng "..." như phân trang khu quản trị (utils/phanTrang.js).
import { Link } from 'react-router-dom'
import { cacSoTrang } from '../../../../utils/phanTrang.js'

// duongDanTrang(so): đường dẫn của trang số so (giữ nguyên các bộ lọc)
function PhanTrangDanhSach({ trang, soTrang, duongDanTrang }) {
  return (
    <nav className="dsk-phan-trang" aria-label="Phân trang">
      <div className="dsk-phan-trang-hang">
        {trang > 1 ? (
          <Link to={duongDanTrang(trang - 1)} className="dsk-nut-trang">
            Trang trước
          </Link>
        ) : (
          <span className="dsk-nut-trang mo">Trang trước</span>
        )}
        {cacSoTrang(trang, soTrang).map((so, i) =>
          so === null ? (
            <span key={`luoc${i}`} className="dsk-so-trang luoc">
              ...
            </span>
          ) : (
            <Link
              key={so}
              to={duongDanTrang(so)}
              className={`dsk-so-trang${so === trang ? ' dang-xem' : ''}`}
              aria-current={so === trang ? 'page' : undefined}
            >
              {so}
            </Link>
          ),
        )}
        {trang < soTrang ? (
          <Link to={duongDanTrang(trang + 1)} className="dsk-nut-trang">
            Trang tiếp theo
          </Link>
        ) : (
          <span className="dsk-nut-trang mo">Trang tiếp theo</span>
        )}
      </div>
      <span className="dsk-phan-trang-mo-ta">
        Trang {trang} trên {soTrang}
      </span>
    </nav>
  )
}

export default PhanTrangDanhSach
