// Trang Quản lý khóa học, địa chỉ /nguoi-cung-cap/khoa-hoc/:id
// Trang quản lý một khóa của người cung cấp (Phần 8 mục 8.3, thiet_ke/quan_ly_khoa_hoc/). Dùng lại bước 1, bước 2,
// màn thêm và sửa bài của trang tạo khóa (components/khoa_hoc). Khóa của người khác hoặc đã xóa: trang 404.
// Mở trang thì xóa mọi file tạm cũ của người này (như trang tạo khóa).
// Khóa bị admin ẩn, hệ thống ẩn hoặc bị gỡ: hiện "Lý do: ..." dưới tiêu đề. Khóa bị gỡ: chỉ xem, mọi nút mờ.
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { layTatCaDanhMuc, xoaTatCaFileTam } from '../../../api/taoKhoaHoc.js'
import { dangLaiKhoa, layChiTietKhoa, tuAnKhoa, xoaKhoa } from '../../../api/quanLyKhoaHoc.js'
import { TRANG_THAI_KHOA, TU_AN, anhBiaTuMayChu, laBiGo, thongTinTuMayChu } from '../../../utils/quanLyKhoaHoc.js'
import TrangLoi from '../../chung/chinh_sach_loi/TrangLoi.jsx'
import ThanhBuoc from '../../../components/khoa_hoc/ThanhBuoc.jsx'
import Buoc1ThongTinKhoaHoc from '../../../components/khoa_hoc/Buoc1ThongTinKhoaHoc.jsx'
import NhanTrangThaiKhoa from '../../../components/khoa_hoc/NhanTrangThaiKhoa.jsx'
import KhoiAnXoaKhoaHoc from './cac_phan/KhoiAnXoaKhoaHoc.jsx'
import '../../../components/khoa_hoc/SoanKhoaHoc.css'
import './TrangQuanLyKhoaHoc.css'

const VE_QUAN_LY = '/ho-so#quan-ly-khoa-hoc'

function TrangQuanLyKhoaHoc() {
  const { id } = useParams()
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const [khoa, setKhoa] = useState(null) // chi tiết khóa máy chủ trả
  const [khongThay, setKhongThay] = useState(false)
  const [danhMuc, setDanhMuc] = useState([])
  const [thongTin, setThongTin] = useState(null)
  const [anhBia, setAnhBia] = useState(null)
  const [loi1, setLoi1] = useState({})

  const taiKhoa = useCallback(async () => {
    const ct = await layChiTietKhoa(id)
    setKhoa(ct)
    return ct
  }, [id])

  // Xóa file tạm cũ xong mới hiện form, để file tải lên sau đó không bị xóa nhầm
  useEffect(() => {
    Promise.all([layChiTietKhoa(id), xoaTatCaFileTam().catch(() => {})]).then(
      ([ct]) => {
        setKhoa(ct)
        setThongTin(thongTinTuMayChu(ct))
        setAnhBia(anhBiaTuMayChu(ct))
      },
      (loi) => {
        if (loi.status === 404 || loi.status === 400) setKhongThay(true)
        else hienThongBao(loi.message, 'loi')
      },
    )
    layTatCaDanhMuc().then(setDanhMuc, () => {})
  }, [id, hienThongBao])

  // Ẩn, đăng lại: chỉ đổi trạng thái khóa, các ô trên trang giữ nguyên (kế hoạch Phần 8 câu T8).
  // Máy chủ từ chối (trạng thái vừa đổi ở nơi khác) thì báo lỗi rồi tải lại trạng thái khóa.
  async function doiTrangThai(goi, cauXong, trangThaiMoi) {
    try {
      await goi(id)
      hienThongBao(cauXong)
      setKhoa((cu) => ({ ...cu, ...trangThaiMoi }))
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      taiKhoa().catch(() => {})
    }
  }

  async function xoa() {
    try {
      await xoaKhoa(id)
      hienThongBao('Đã xóa khóa học')
      navigate(VE_QUAN_LY, { state: { boQuaHoiRoiTrang: true } })
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      taiKhoa().catch(() => {})
    }
  }

  if (khongThay) return <TrangLoi ma={404} />
  if (!khoa || !thongTin) return null

  return (
    <main className="tkh-trang">
      <nav className="tkh-vi-tri" aria-label="Vị trí">
        <Link to="/ho-so">Hồ sơ</Link>
        <span>/</span>
        <Link to={VE_QUAN_LY}>Quản lý khóa học</Link>
        <span>/</span>
        <b>Khóa học</b>
      </nav>
      {/* tạm: đợt 2 chưa sang được bước 2; đợt 3 thêm onSangBuoc2 (kế hoạch Phần 8 câu T16) */}
      <ThanhBuoc buoc={1} soBai={khoa.bai_hoc.length} />
      <div className="qlk-dau">
        <h1 className="tkh-tieu-de">Quản lý khóa học</h1>
        <NhanTrangThaiKhoa trangThai={khoa.trang_thai} biAnBoi={khoa.bi_an_boi} lon />
      </div>
      {khoa.ly_do_an && (
        <div className="qlk-ly-do">
          <b>Lý do:</b> {khoa.ly_do_an}
        </div>
      )}
      {/* tạm: đợt 2 các ô chỉ xem và nút "Tiếp tục" mờ; đợt 3 bật sửa (chỉ khóa bị gỡ là chỉ xem) */}
      <Buoc1ThongTinKhoaHoc
        thongTin={thongTin}
        doi={(ten, giaTri) => setThongTin((cu) => ({ ...cu, [ten]: giaTri }))}
        loi={loi1}
        setLoi={setLoi1}
        lanBaoLoi={0}
        danhMuc={danhMuc}
        anhBia={anhBia}
        setAnhBia={setAnhBia}
        onTiepTuc={() => {}}
        onHuy={() => navigate(VE_QUAN_LY)}
        chiXem
        tiepTucMo
        huyMo={laBiGo(khoa)}
      />
      <KhoiAnXoaKhoaHoc
        khoa={khoa}
        onAn={() => doiTrangThai(tuAnKhoa, 'Đã ẩn khóa học', { trang_thai: TRANG_THAI_KHOA.BI_AN, bi_an_boi: TU_AN })}
        onDangLai={() =>
          doiTrangThai(dangLaiKhoa, 'Đã đăng lại khóa học', { trang_thai: TRANG_THAI_KHOA.DANG_BAN, bi_an_boi: null })
        }
        onXoa={xoa}
      />
    </main>
  )
}

export default TrangQuanLyKhoaHoc
