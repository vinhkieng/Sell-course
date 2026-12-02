// Trang Hồ sơ cá nhân, địa chỉ /ho-so
// Trang hồ sơ /ho-so (Phần 5), theo thiet_ke/ho_so/.
// Học viên, người cung cấp: khung công khai, có chân trang. Admin: đầu trang "Quản trị", không chân trang (Phần chung C9).
// Học viên: hai mục Khóa học của tôi và Tiến độ học dùng chung một lần gọi GET /api/hoc-vien/khoa-hoc-cua-toi (Phần 14).
import { useEffect, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { layHoSo } from '../../../api/hoSo.js'
import { layKhoaHocCuaToi } from '../../../api/trangHoc.js'
import { VAI_TRO } from '../../../constants/vaiTro.js'
import KhungCongKhai from '../../../components/khung_trang/KhungCongKhai.jsx'
import DauTrangQuanTri from '../../../components/khung_trang/DauTrangQuanTri.jsx'
import KhungHoSo from '../../../components/khung_trang/KhungHoSo.jsx'
import MucThongTinCaNhan from './cac_phan/MucThongTinCaNhan.jsx'
import MucDoiMatKhau from './cac_phan/MucDoiMatKhau.jsx'
import MucHopDong from './cac_phan/MucHopDong.jsx'
import MucQuanLyKhoaHoc from './cac_phan/MucQuanLyKhoaHoc.jsx'
import MucLichSuDonHang from './cac_phan/MucLichSuDonHang.jsx'
import MucKhoaHocCuaToi from './cac_phan/MucKhoaHocCuaToi.jsx'
import MucTienDoHoc from './cac_phan/MucTienDoHoc.jsx'
import './TrangHoSo.css'

// tạm: các mục của phần sau mới có khung và tiêu đề; Phần 17 thay bằng mục thật
const MUC_PHAN_SAU = {
  [VAI_TRO.HOC_VIEN]: [],
  [VAI_TRO.NGUOI_CUNG_CAP]: [
    ['vi', 'Ví'],
    ['rut-tien', 'Rút tiền'],
  ],
  [VAI_TRO.ADMIN]: [],
}

function TrangHoSo() {
  const { nguoiDung } = useAuth()
  const hienThongBao = useThongBao()
  const [hoSo, setHoSo] = useState(null)
  const [khoaCuaToi, setKhoaCuaToi] = useState(null)
  const laHocVien = nguoiDung.vai_tro === VAI_TRO.HOC_VIEN

  useEffect(() => {
    layHoSo().then(setHoSo, (loi) => hienThongBao(loi.message, 'loi'))
  }, [hienThongBao])

  useEffect(() => {
    if (laHocVien) layKhoaHocCuaToi().then(setKhoaCuaToi, (loi) => hienThongBao(loi.message, 'loi'))
  }, [laHocVien, hienThongBao])

  const laAdmin = nguoiDung.vai_tro === VAI_TRO.ADMIN
  const noiDung = (
    <KhungHoSo>
      {hoSo && (
        <>
          <MucThongTinCaNhan hoSo={hoSo} setHoSo={setHoSo} />
          {laAdmin && <MucHopDong hoSo={hoSo} />}
          <MucDoiMatKhau />
          {nguoiDung.vai_tro === VAI_TRO.NGUOI_CUNG_CAP && <MucQuanLyKhoaHoc hoSo={hoSo} />}
          {MUC_PHAN_SAU[nguoiDung.vai_tro].map(([neo, tieuDe]) => (
            <section key={neo} id={neo} className="hop ho-so-muc">
              <h2>{tieuDe}</h2>
            </section>
          ))}
          {laHocVien && (
            <>
              <MucKhoaHocCuaToi cacKhoa={khoaCuaToi?.khoa_hoc_cua_toi ?? null} />
              <MucTienDoHoc duLieu={khoaCuaToi} />
              <MucLichSuDonHang />
            </>
          )}
        </>
      )}
    </KhungHoSo>
  )

  if (laAdmin) {
    return (
      <>
        <DauTrangQuanTri />
        {noiDung}
      </>
    )
  }
  return <KhungCongKhai>{noiDung}</KhungCongKhai>
}

export default TrangHoSo
