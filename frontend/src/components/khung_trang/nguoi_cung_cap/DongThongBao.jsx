// Một dòng thông báo của người cung cấp, dùng ở bảng chuông và trang Thông báo (Phần 18 mục 18.3).
// Chưa đọc: chấm xanh, nền xanh nhạt, chữ đậm màu hơn. Phần in đậm là tên khóa kèm ngoặc kép hoặc số tiền (như thiết kế,
// ngoặc thẳng theo Phần chung C18). Thời điểm tương đối tính theo giờ máy chủ bayGio. Theo thiet_ke/thong_bao/.
import { hienThoiDiemTuongDoi } from '../../../utils/dinhDang.js'
import { tachPhanDam } from '../../../utils/thongBao.js'
import './DongThongBao.css'

function DongThongBao({ thongBao, bayGio, onBam }) {
  const phan = tachPhanDam(thongBao.noi_dung)

  return (
    <button
      type="button"
      className={`dong-thong-bao${thongBao.da_doc ? '' : ' chua-doc'}`}
      onClick={() => onBam(thongBao)}
    >
      <span className="dtb-cham" aria-hidden="true" />
      <span className="dtb-than">
        <span className="dtb-noi-dung">
          {phan ? (
            <>
              {phan[0]}
              <b>{phan[1]}</b>
              {phan[2]}
            </>
          ) : (
            thongBao.noi_dung
          )}
        </span>
        <span className="dtb-luc">{hienThoiDiemTuongDoi(thongBao.ngay_tao, bayGio)}</span>
      </span>
    </button>
  )
}

export default DongThongBao
