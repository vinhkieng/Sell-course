// Phần của trang Trang học: dải vàng "Bạn đang xem thử miễn phí bài đầu tiên." phía trên bài học thử
// Phần 14 mục 14.4, theo thiet_ke/trang_hoc/bai_hoc_thu_chua_mua.html. Khách, học viên chưa mua: câu đủ kèm "Mua ngay" và
// "Thêm vào giỏ hàng" (hành vi như Phần 12, dùng chung hooks/useMuaKhoaHoc.js). Người cung cấp khác: chỉ câu đầu.
import { Link } from 'react-router-dom'
import { useMuaKhoaHoc } from '../../../../hooks/useMuaKhoaHoc.js'
import { cauDaiHocThu, coNutMua } from '../../../../utils/trangHoc.js'

function DaiHocThu({ idKhoa, vaiTro, soBai, coTrongGio, onTaiLai }) {
  const { daCoTrongGio, dangGui, themVaoGioHang, muaNgay } = useMuaKhoaHoc({ idKhoa, vaiTro, coTrongGio, onTaiLai })

  return (
    <div className="th-dai-thu">
      <b>{cauDaiHocThu(vaiTro, soBai)}</b>
      {coNutMua(vaiTro) && (
        <>
          <button type="button" className="th-nut-chinh nho" onClick={muaNgay}>
            Mua ngay
          </button>
          {daCoTrongGio ? (
            <Link className="th-nut-vien nho" to="/gio-hang">
              Đã có trong giỏ - Xem giỏ hàng
            </Link>
          ) : (
            <button type="button" className="th-nut-vien nho" onClick={themVaoGioHang} disabled={dangGui}>
              Thêm vào giỏ hàng
            </button>
          )}
        </>
      )}
    </div>
  )
}

export default DaiHocThu
