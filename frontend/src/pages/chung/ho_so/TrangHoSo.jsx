// Trang Hồ sơ cá nhân, địa chỉ /ho-so
// Trang hồ sơ /ho-so (Phần 5), theo thiet_ke/ho_so/.
// Học viên, người cung cấp: khung công khai, có chân trang. Admin: đầu trang "Quản trị", không chân trang (Phần chung C9).
// Học viên: hai mục Khóa học của tôi và Tiến độ học dùng chung một lần gọi GET /api/hoc-vien/khoa-hoc-cua-toi (Phần 14).
// Người cung cấp: mục Ví, mục Rút tiền tự gọi máy chủ; gửi yêu cầu rút xong thì mục Ví tải lại (Phần 17).
// Đang tải hồ sơ thì cột phải hiện khung chờ (cac_phan/ManChoHoSo.jsx); các mục hiện mờ dần (Phần chung C9).
import { useEffect, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { layHoSo } from '../../../api/hoSo.js'
import { layKhoaHocCuaToi } from '../../../api/trangHoc.js'
import { VAI_TRO } from '../../../constants/vaiTro.js'
import KhungCongKhai from '../../../components/khung_trang/KhungCongKhai.jsx'
import DauTrangQuanTri from '../../../components/khung_trang/quan_tri/DauTrangQuanTri.jsx'
import KhungHoSo from '../../../components/khung_trang/KhungHoSo.jsx'
import MucThongTinCaNhan from './cac_phan/MucThongTinCaNhan.jsx'
import MucDoiMatKhau from './cac_phan/MucDoiMatKhau.jsx'
import MucHopDong from './cac_phan/quan_tri/thong_tin_hop_dong/MucHopDong.jsx'
import MucQuanLyKhoaHoc from './cac_phan/nguoi_cung_cap/quan_ly_khoa_hoc/MucQuanLyKhoaHoc.jsx'
import MucLichSuDonHang from './cac_phan/hoc_vien/lich_su_don_hang/MucLichSuDonHang.jsx'
import MucKhoaHocCuaToi from './cac_phan/hoc_vien/khoa_hoc_cua_toi/MucKhoaHocCuaToi.jsx'
import MucTienDoHoc from './cac_phan/hoc_vien/tien_do_hoc/MucTienDoHoc.jsx'
import MucVi from './cac_phan/nguoi_cung_cap/vi_rut_tien/MucVi.jsx'
import MucRutTien from './cac_phan/nguoi_cung_cap/vi_rut_tien/MucRutTien.jsx'
import ManChoHoSo from './cac_phan/ManChoHoSo.jsx'
import './TrangHoSo.css'

function TrangHoSo() {
  const { nguoiDung } = useAuth()
  const hienThongBao = useThongBao()
  // null: đang tải (khung chờ); false: tải lỗi
  const [hoSo, setHoSo] = useState(null)
  const [khoaCuaToi, setKhoaCuaToi] = useState(null)
  // Tăng lên khi vừa gửi yêu cầu rút để mục Ví tải lại bốn con số
  const [lanTaiVi, setLanTaiVi] = useState(0)
  const laHocVien = nguoiDung.vai_tro === VAI_TRO.HOC_VIEN

  useEffect(() => {
    layHoSo().then(setHoSo, (loi) => {
      setHoSo((cu) => cu ?? false)
      hienThongBao(loi.message, 'loi')
    })
  }, [hienThongBao])

  useEffect(() => {
    if (!laHocVien) return
    layKhoaHocCuaToi().then(setKhoaCuaToi, (loi) => {
      setKhoaCuaToi((cu) => cu ?? false)
      hienThongBao(loi.message, 'loi')
    })
  }, [laHocVien, hienThongBao])

  const laAdmin = nguoiDung.vai_tro === VAI_TRO.ADMIN
  const noiDung = (
    <KhungHoSo>
      {hoSo === null && <ManChoHoSo />}
      {hoSo && (
        <>
          <MucThongTinCaNhan hoSo={hoSo} setHoSo={setHoSo} />
          {laAdmin && <MucHopDong hoSo={hoSo} />}
          <MucDoiMatKhau />
          {nguoiDung.vai_tro === VAI_TRO.NGUOI_CUNG_CAP && (
            <>
              <MucQuanLyKhoaHoc hoSo={hoSo} />
              <MucVi lanTaiLai={lanTaiVi} />
              <MucRutTien onDaGuiYeuCau={() => setLanTaiVi((n) => n + 1)} />
            </>
          )}
          {laHocVien && (
            <>
              <MucKhoaHocCuaToi cacKhoa={khoaCuaToi ? khoaCuaToi.khoa_hoc_cua_toi : null} dangTai={khoaCuaToi === null} />
              <MucTienDoHoc duLieu={khoaCuaToi || null} dangTai={khoaCuaToi === null} />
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
