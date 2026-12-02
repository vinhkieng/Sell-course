// Nút "Mua ngay" và "Thêm vào giỏ hàng" dùng chung (hook của React): khung mua ở trang chi tiết (Phần 11, 12) và dải
// học thử ở trang học (Phần 14 mục 14.4, kế hoạch câu K7).
// Phần 12 mục 12.3: học viên lưu vào giỏ của tài khoản, khách lưu vào giỏ tạm; "Mua ngay" không đụng tới giỏ (học viên
// sang Thông tin đơn hàng của đúng khóa này, khách sang đăng nhập). Thêm lỗi thì hiện ô thông báo đỏ; máy chủ báo đã có
// trong giỏ thì đổi nút, báo đã sở hữu thì tải lại trang (kế hoạch Phần 12 câu U4).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { NGUOI_XEM } from '../utils/chiTietKhoaHoc.js'
import { duongMuaNgay, duongDangNhapDeMua } from '../utils/gioHang.js'
import { themVaoGio } from '../api/gioHang.js'
import { useGioHang } from './useGioHang.js'
import { useThongBao } from './useThongBao.js'

export function useMuaKhoaHoc({ idKhoa, vaiTro, coTrongGio, onTaiLai }) {
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const { gioTam, themGioTam, datSoKhoaHocVien } = useGioHang()
  const [daThem, setDaThem] = useState(false)
  const [dangGui, setDangGui] = useState(false)
  const laKhach = vaiTro === NGUOI_XEM.KHACH
  const daCoTrongGio = laKhach ? gioTam.includes(idKhoa) : coTrongGio || daThem

  async function themVaoGioHang() {
    if (laKhach) {
      themGioTam(idKhoa)
      hienThongBao('Đã thêm vào giỏ hàng')
      return
    }
    setDangGui(true)
    try {
      const kq = await themVaoGio(idKhoa)
      datSoKhoaHocVien(kq.so_khoa_trong_gio)
      setDaThem(true)
      hienThongBao('Đã thêm vào giỏ hàng')
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      if (loi.ma === 'DA_CO_TRONG_GIO') setDaThem(true)
      else if (loi.ma === 'DA_SO_HUU') onTaiLai()
    } finally {
      setDangGui(false)
    }
  }

  const muaNgay = () => navigate(laKhach ? duongDangNhapDeMua(duongMuaNgay(idKhoa)) : duongMuaNgay(idKhoa))

  return { daCoTrongGio, dangGui, themVaoGioHang, muaNgay }
}
