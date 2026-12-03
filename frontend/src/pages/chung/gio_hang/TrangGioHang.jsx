// Trang Giỏ hàng, địa chỉ /gio-hang
// Phần 12 mục 12.3, theo thiet_ke/gio_hang/ (5 màn). Khách và học viên cùng dùng; người cung cấp, admin thấy 403
// (bộ chặn ở router/AppRouter.jsx).
// Học viên: GET /api/gio-hang (máy chủ tự bỏ khóa đã xóa). Khách: gửi các id trong giỏ tạm lên POST /api/gio-hang/xem-tam
// để lấy thông tin hiện tại; id máy chủ không trả (khóa đã xóa) thì bỏ khỏi giỏ tạm (kế hoạch câu U9).
// Mở giỏ thì không khóa nào được tích sẵn; trạng thái tích chỉ giữ trong lúc ở trang (khác thiết kế, mục 12.3).
// Máy tính: danh sách bên trái, khung tóm tắt bên phải dính khi cuộn. Dưới 1024px: khung tóm tắt xuống dưới danh sách,
// không dính (kế hoạch câu U1). Đang tải chưa hiện gì; lỗi tải hiện ô thông báo đỏ (câu U10).
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import { useGioHang } from '../../../hooks/useGioHang.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { layGioHang, xemGioTam, xoaKhoiGio, xoaTatCaGio } from '../../../api/gioHang.js'
import { docGioTam } from '../../../utils/gioTam.js'
import { dinhDangSo } from '../../../utils/dinhDang.js'
import {
  cacKhoaTichDuoc,
  cacKhoaDaChon,
  xepTheoGioTam,
  duongMuaTuGio,
  duongDangNhapDeMua,
} from '../../../utils/gioHang.js'
import HopThoai from '../../../components/hop_thoai/HopThoai.jsx'
import DongKhoaTrongGio from './cac_phan/DongKhoaTrongGio.jsx'
import KhungTomTatDonHang from './cac_phan/KhungTomTatDonHang.jsx'
import GioHangTrong from './cac_phan/GioHangTrong.jsx'
import './TrangGioHang.css'

// Khách: thông tin hiện tại của các khóa trong giỏ tạm; id máy chủ không trả thì bỏ khỏi giỏ tạm
async function taiGioTam(boKhoiGioTam) {
  const ids = docGioTam()
  if (ids.length === 0) return []
  const { khoa_hoc: khoaHoc } = await xemGioTam(ids)
  const conLai = new Set(khoaHoc.map((k) => k.id))
  const daMat = ids.filter((id) => !conLai.has(id))
  if (daMat.length > 0) boKhoiGioTam(daMat)
  return khoaHoc
}

function TrangGioHang() {
  const { nguoiDung } = useAuth()
  const { gioTam, boKhoiGioTam, xoaGioTam, datSoKhoaHocVien } = useGioHang()
  const hienThongBao = useThongBao()
  const navigate = useNavigate()
  // Bộ chặn ở router chỉ cho khách và học viên vào trang này
  const laHocVien = Boolean(nguoiDung)
  const idNguoiXem = nguoiDung?.id ?? null
  // Kết quả gắn với người xem đã tải: đăng xuất ngay trên trang thì chưa hiện gì cho tới khi tải xong giỏ tạm
  const [ketQua, setKetQua] = useState({ nguoiXem: undefined, khoaHoc: null })
  const [daChon, setDaChon] = useState([])
  const [hoiXoaHet, setHoiXoaHet] = useState(false)
  const [dangGui, setDangGui] = useState(false)

  useEffect(() => {
    let conDung = true
    const tai = laHocVien
      ? layGioHang().then((kq) => {
          datSoKhoaHocVien(kq.so_khoa_trong_gio)
          return kq.khoa_hoc
        })
      : taiGioTam(boKhoiGioTam)
    tai.then(
      (khoaHoc) => {
        if (!conDung) return
        setKetQua({ nguoiXem: idNguoiXem, khoaHoc })
        setDaChon([])
      },
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [laHocVien, idNguoiXem, datSoKhoaHocVien, boKhoiGioTam, hienThongBao])

  // Đang tải: giữ chiều cao để chân trang không nhảy; có dữ liệu thì trang hiện mờ dần (Phần chung C9)
  if (ketQua.nguoiXem !== idNguoiXem || !ketQua.khoaHoc) return <div className="cho-trang" aria-busy="true" />

  // Khách: thứ tự và việc xóa theo giỏ tạm; học viên: theo danh sách máy chủ trả
  const khoaHoc = laHocVien ? ketQua.khoaHoc : xepTheoGioTam(ketQua.khoaHoc, gioTam)
  const tichDuoc = cacKhoaTichDuoc(khoaHoc)
  const daChonKhoa = cacKhoaDaChon(khoaHoc, daChon)
  const chonHet = tichDuoc.length > 0 && daChonKhoa.length === tichDuoc.length

  const doiChon = (id) => setDaChon((cu) => (cu.includes(id) ? cu.filter((x) => x !== id) : [...cu, id]))
  const doiChonHet = () => setDaChon(chonHet ? [] : tichDuoc.map((k) => k.id))

  // Gọi máy chủ xóa (học viên), cập nhật danh sách và số trên biểu tượng giỏ
  async function xoaTrenMayChu(goi, conLai) {
    setDangGui(true)
    try {
      const kq = await goi()
      datSoKhoaHocVien(kq.so_khoa_trong_gio)
      setKetQua((cu) => ({ ...cu, khoaHoc: cu.khoaHoc.filter(conLai) }))
      return true
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      return false
    } finally {
      setDangGui(false)
    }
  }

  async function xoaMot(id) {
    if (!laHocVien) boKhoiGioTam([id])
    else if (!(await xoaTrenMayChu(() => xoaKhoiGio(id), (k) => k.id !== id))) return
    setDaChon((cu) => cu.filter((x) => x !== id))
  }

  async function xoaHet() {
    if (!laHocVien) xoaGioTam()
    else if (!(await xoaTrenMayChu(xoaTatCaGio, () => false))) return
    setDaChon([])
    setHoiXoaHet(false)
  }

  // Khách bấm "Mua": không tạo gì, sang đăng nhập, giỏ tạm giữ nguyên (mục 12.3)
  const mua = () =>
    navigate(laHocVien ? duongMuaTuGio(daChonKhoa.map((k) => k.id)) : duongDangNhapDeMua('/gio-hang'))

  return (
    <main className="trang-gio-hang hien-dan">
      <h1>Giỏ hàng</h1>
      <p className="gh-so-khoa">Bạn có {dinhDangSo(khoaHoc.length)} khóa học trong giỏ hàng.</p>

      {khoaHoc.length === 0 ? (
        <GioHangTrong />
      ) : (
        <div className="gh-than">
          <div className="hop gh-danh-sach">
            <div className="gh-dau-ds">
              <label className="gh-chon-het">
                <input type="checkbox" checked={chonHet} disabled={tichDuoc.length === 0} onChange={doiChonHet} />
                Chọn tất cả ({dinhDangSo(tichDuoc.length)})
              </label>
              <button type="button" className="gh-nut-xoa" disabled={dangGui} onClick={() => setHoiXoaHet(true)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" /></svg>
                Xóa tất cả
              </button>
            </div>
            {khoaHoc.map((k) => (
              <DongKhoaTrongGio
                key={k.id}
                khoa={k}
                daChon={daChon.includes(k.id)}
                onChon={doiChon}
                onXoa={xoaMot}
                dangGui={dangGui}
              />
            ))}
          </div>
          <KhungTomTatDonHang cacKhoaDaChon={daChonKhoa} onMua={mua} />
        </div>
      )}

      {hoiXoaHet && (
        <HopThoai
          tieuDe="Xóa tất cả khóa học khỏi giỏ hàng?"
          gon
          dangGui={dangGui}
          onDong={() => setHoiXoaHet(false)}
          cacNut={
            <>
              <button type="button" className="nut-dam nguy-hiem" disabled={dangGui} onClick={xoaHet}>
                Xóa
              </button>
              <button type="button" className="nut-vien" disabled={dangGui} onClick={() => setHoiXoaHet(false)}>
                Hủy
              </button>
            </>
          }
        />
      )}
    </main>
  )
}

export default TrangGioHang
