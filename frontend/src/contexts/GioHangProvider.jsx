// Giữ giỏ tạm của khách và số trên biểu tượng giỏ ở đầu trang (Phần 12 mục 12.3).
// Khách: số = số id trong giỏ tạm (localStorage, utils/gioTam.js); mở nhiều thẻ trình duyệt thì số tự khớp nhờ sự kiện
// storage (kế hoạch Phần 12 câu U9). Học viên: số = so_khoa_trong_gio của người đang đăng nhập; các đường giỏ hàng trả
// số mới, trang gọi datSoKhoaHocVien để đổi ngay (câu K1). Người cung cấp, admin không có giỏ.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { GioHangContext } from './gioHangContext.js'
import { useAuth } from '../hooks/useAuth.js'
import { VAI_TRO } from '../constants/vaiTro.js'
import {
  KHOA_GIO_TAM,
  docGioTam,
  ghiGioTam,
  themVaoGioTam,
  boKhoiGioTam as boKhoi,
} from '../utils/gioTam.js'

export function GioHangProvider({ children }) {
  const { nguoiDung, setNguoiDung } = useAuth()
  const [gioTam, setGioTam] = useState(docGioTam)

  // Thẻ khác đổi giỏ tạm (e.key null là thẻ khác xóa hết localStorage)
  useEffect(() => {
    const nghe = (e) => {
      if (e.key === KHOA_GIO_TAM || e.key === null) setGioTam(docGioTam())
    }
    window.addEventListener('storage', nghe)
    return () => window.removeEventListener('storage', nghe)
  }, [])

  // Luôn đọc lại từ localStorage trước khi đổi để không ghi đè thay đổi của thẻ khác
  const doiGioTam = useCallback((doi) => {
    const moi = doi(docGioTam())
    ghiGioTam(moi)
    setGioTam(moi)
  }, [])

  const themGioTam = useCallback((id) => doiGioTam((cu) => themVaoGioTam(cu, id)), [doiGioTam])
  const boKhoiGioTam = useCallback((cacId) => doiGioTam((cu) => boKhoi(cu, cacId)), [doiGioTam])
  const xoaGioTam = useCallback(() => doiGioTam(() => []), [doiGioTam])

  const datSoKhoaHocVien = useCallback(
    (so) => setNguoiDung((cu) => (cu ? { ...cu, so_khoa_trong_gio: so } : cu)),
    [setNguoiDung],
  )

  let soKhoaTrongGio = 0
  if (!nguoiDung) soKhoaTrongGio = gioTam.length
  else if (nguoiDung.vai_tro === VAI_TRO.HOC_VIEN) soKhoaTrongGio = nguoiDung.so_khoa_trong_gio ?? 0

  const giaTri = useMemo(
    () => ({ soKhoaTrongGio, gioTam, themGioTam, boKhoiGioTam, xoaGioTam, datSoKhoaHocVien }),
    [soKhoaTrongGio, gioTam, themGioTam, boKhoiGioTam, xoaGioTam, datSoKhoaHocVien],
  )

  return <GioHangContext.Provider value={giaTri}>{children}</GioHangContext.Provider>
}
