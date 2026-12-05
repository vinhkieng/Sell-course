// Phần của trang Hồ sơ cá nhân: mục Quản lý khóa học (chỉ người cung cấp thấy)
// Mục "Quản lý khóa học" ở hồ sơ người cung cấp (Phần 7 mục 7.3, Phần 8 mục 8.3, thiet_ke/ho_so/ho_so_nguoi_cung_cap.html).
// Thiếu họ tên hoặc số điện thoại thì nút "+ Tạo khóa học mới" mờ kèm dòng nhắc. Bên dưới là thẻ các khóa chưa xóa
// của mình, mới tạo ở trên; chưa có khóa nào thì chỉ có tiêu đề và nút (kế hoạch Phần 8 câu T5).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useThongBao } from '../../../../../../hooks/useThongBao.js'
import { layKhoaCuaToi } from '../../../../../../api/quanLyKhoaHoc.js'
import TheKhoaQuanLy from './TheKhoaQuanLy.jsx'
import KhoiCho from '../../../../../../components/cho_tai/KhoiCho.jsx'

function MucQuanLyKhoaHoc({ hoSo }) {
  const hienThongBao = useThongBao()
  const [cacKhoa, setCacKhoa] = useState(null) // null: đang tải (thẻ chờ, Phần chung C9)

  useEffect(() => {
    layKhoaCuaToi().then(
      (kq) => setCacKhoa(kq.khoa_hoc),
      (loi) => {
        setCacKhoa((cu) => cu ?? [])
        hienThongBao(loi.message, 'loi')
      },
    )
  }, [hienThongBao])

  const thieuThongTin = !hoSo.ho_ten || !hoSo.so_dien_thoai
  return (
    <section id="quan-ly-khoa-hoc" className="hop ho-so-muc">
      <div className="hs-dau-muc">
        <h2>Quản lý khóa học</h2>
        {thieuThongTin ? (
          <button type="button" className="nut-dam" disabled>+ Tạo khóa học mới</button>
        ) : (
          <Link to="/nguoi-cung-cap/tao-khoa-hoc" className="nut-dam">+ Tạo khóa học mới</Link>
        )}
      </div>
      {thieuThongTin && (
        <p className="hs-ghi-chu">Hãy cập nhật họ tên và số điện thoại trong hồ sơ trước khi tạo khóa học.</p>
      )}
      {cacKhoa === null && (
        <div className="cot-cho">
          {[0, 1].map((i) => (
            <KhoiCho key={i} cao={130} bo={16} />
          ))}
        </div>
      )}
      {cacKhoa?.map((khoa) => (
        <TheKhoaQuanLy key={khoa.id} khoa={khoa} />
      ))}
    </section>
  )
}

export default MucQuanLyKhoaHoc
