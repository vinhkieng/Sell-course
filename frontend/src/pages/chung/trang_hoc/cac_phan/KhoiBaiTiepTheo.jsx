// Phần của trang Trang học: khối "Bài tiếp theo" và hai nút "Bài trước", "Học bài tiếp theo" dưới khung tối
// Phần 14 mục 14.4 (kế hoạch câu U2). Khối chỉ để xem, không bấm được; không có bài kế thì ẩn khối. Bài đầu thì nút "Bài
// trước" mờ, bài cuối thì nút "Học bài tiếp theo" mờ. Học thử: chỉ có khối, không có hai nút (như thiết kế).
// Hình nhỏ bên trái là khối màu trang trí cố định như thiết kế (câu U10).
import { Link } from 'react-router-dom'
import { duongBaiHoc } from '../../../../utils/chiTietKhoaHoc.js'
import { CHE_DO, nhanLoaiBaiHoc, tieuDeBai } from '../../../../utils/trangHoc.js'

function NutChuyenBai({ idKhoa, bai, className, children }) {
  if (!bai) {
    return (
      <span className={`${className} mo`} aria-disabled="true">
        {children}
      </span>
    )
  }
  return (
    <Link className={className} to={duongBaiHoc(idKhoa, bai.id)}>
      {children}
    </Link>
  )
}

function KhoiBaiTiepTheo({ idKhoa, cheDo, baiTruoc, baiKe, diemCaoNhat }) {
  const hocThu = cheDo === CHE_DO.HOC_THU
  if (hocThu && !baiKe) return null

  return (
    <section className="th-vung th-vung-cuoi">
      <div className="hop th-tiep-theo">
        {baiKe && (
          <>
            <div className="th-tiep-theo-hinh" aria-hidden="true">
              <span className="tron" />
              <span className="vuong" />
            </div>
            <div className="th-tiep-theo-chu">
              <div className="th-tiep-theo-nhan">Bài tiếp theo</div>
              <div className="th-tiep-theo-ten">{tieuDeBai(baiKe)}</div>
              <div className="th-tiep-theo-loai">{nhanLoaiBaiHoc(baiKe, diemCaoNhat?.[baiKe.id])}</div>
            </div>
          </>
        )}
        {!hocThu && (
          <div className="th-tiep-theo-nut">
            <NutChuyenBai idKhoa={idKhoa} bai={baiTruoc} className="th-nut-vien">
              Bài trước
            </NutChuyenBai>
            <NutChuyenBai idKhoa={idKhoa} bai={baiKe} className="th-nut-chinh">
              Học bài tiếp theo
            </NutChuyenBai>
          </div>
        )}
      </div>
    </section>
  )
}

export default KhoiBaiTiepTheo
