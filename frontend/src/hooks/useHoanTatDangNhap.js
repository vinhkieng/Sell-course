// Việc làm sau khi đăng nhập thành công, dùng chung cho trang đăng nhập và trang xác nhận đăng nhập (Phần 3 mục 3.3,
// Phần 12 mục 12.3): báo "Đăng nhập thành công." ở trang được chuyển tới (học viên phải nhập mã thì chỉ báo sau khi nhập
// đúng mã, vì trang đăng nhập chỉ gọi hàm này khi không cần mã), xử lý giỏ tạm của khách rồi chuyển trang.
//   Học viên có giỏ tạm: gửi lên POST /api/gio-hang/gop, xóa giỏ tạm, không báo gì. Gộp lỗi thì vẫn đi tiếp, hiện ô
//     thông báo đỏ, giữ giỏ tạm để lần đăng nhập sau gộp lại (kế hoạch Phần 12 câu U8).
//   Người cung cấp, admin có giỏ tạm hoặc đến từ nút mua (?tu=mua): xóa giỏ tạm, hiện "Tài khoản này không mua được
//     khóa học" (câu U7).
// Trang đi tiếp: utils/trangSauDangNhap.js (học viên đến từ "Mua" về /gio-hang, từ "Mua ngay" về Thông tin đơn hàng).
import { useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from './useAuth.js'
import { useGioHang } from './useGioHang.js'
import { useThongBao } from './useThongBao.js'
import { gopGioTam } from '../api/gioHang.js'
import { docGioTam } from '../utils/gioTam.js'
import { trangSauDangNhap } from '../utils/trangSauDangNhap.js'
import { VAI_TRO } from '../constants/vaiTro.js'

// Trả hàm hoanTat(thongTin): thongTin là thông tin người dùng máy chủ trả sau khi đăng nhập hoặc xác nhận mã
export function useHoanTatDangNhap() {
  const navigate = useNavigate()
  const [thamSo] = useSearchParams()
  const { setNguoiDung } = useAuth()
  const { xoaGioTam } = useGioHang()
  const hienThongBao = useThongBao()

  return useCallback(
    async (thongTin) => {
      const tuMua = thamSo.get('tu') === 'mua'
      const gioTam = docGioTam()
      let nguoiDung = thongTin
      hienThongBao('Đăng nhập thành công.')

      if (thongTin.vai_tro === VAI_TRO.HOC_VIEN) {
        if (gioTam.length > 0) {
          try {
            const kq = await gopGioTam(gioTam)
            nguoiDung = { ...thongTin, so_khoa_trong_gio: kq.so_khoa_trong_gio }
            xoaGioTam()
          } catch (loi) {
            hienThongBao(loi.message, 'loi')
          }
        }
      } else if (gioTam.length > 0 || tuMua) {
        xoaGioTam()
        hienThongBao('Tài khoản này không mua được khóa học', 'loi')
      }

      // Chuyển trang trước rồi mới lưu người dùng: trang đăng nhập thấy đã đăng nhập thì tự về trang chủ
      navigate(trangSauDangNhap(thamSo.get('quay_lai'), thongTin.vai_tro, tuMua), { replace: true })
      setNguoiDung(nguoiDung)
    },
    [thamSo, navigate, setNguoiDung, xoaGioTam, hienThongBao],
  )
}
