// Lưu người đang đăng nhập để mọi trang dùng chung (Context API).
// Lúc mở web gọi GET /api/tai-khoan/toi (Phần 1 mục 1.3). Lỗi 401 TAI_KHOAN_BI_KHOA, DANG_NHAP_NOI_KHAC
// ở bất kỳ đường nào thì chuyển về trang đăng nhập, câu báo truyền qua state (Phần chung C4).
// Trang đăng nhập (Phần 3) gọi setNguoiDung với thông tin máy chủ trả về; dangXuat dùng ở mọi nút "Đăng xuất".
import { useCallback, useEffect, useMemo, useState } from 'react'// useState ô nhớ , useEffect chạy việc sau khi vẽ, 
import { useNavigate } from 'react-router-dom'
import { AuthContext } from './authContext.js'
import { layNguoiXem } from '../api/khungTrang.js'
import { dangXuat as goiDangXuat } from '../api/dangXuat.js'
import { datXuLyBiDayRa } from '../api/client.js'
import { useThongBao } from '../hooks/useThongBao.js'

export function AuthProvider({ children }) {
  const [nguoiDung, setNguoiDung] = useState(null) // null = khách (chưa đăng nhập)
  const [dangTai, setDangTai] = useState(true) // true khi chưa biết người xem là ai
  const navigate = useNavigate()
  const hienThongBao = useThongBao()

  const taiLai = useCallback(
    () =>
      layNguoiXem()
        .then(
          (kq) => setNguoiDung(kq.dang_nhap ? kq : null),
          () => setNguoiDung(null),
        )
        .finally(() => setDangTai(false)),
    [],
  )

  useEffect(() => {
    datXuLyBiDayRa((loi) => {
      setNguoiDung(null)
      // Đang ở trang kết quả thanh toán: đăng nhập xong quay lại đúng trang đó, kể cả tham số vnp_ (Phần 13 mục 13.7)
      const { pathname, search } = window.location
      const quayLai =
        pathname === '/thanh-toan/ket-qua' ? `?quay_lai=${encodeURIComponent(pathname + search)}` : ''
      navigate(`/dang-nhap${quayLai}`, { state: { cauBao: loi.message, boQuaHoiRoiTrang: true } })
    })
    taiLai()
  }, [navigate, taiLai])

  // Đăng xuất (Phần 3 mục 3.3, 3.5): hủy phiên, về trang chủ, ô thông báo "Bạn đã đăng xuất.". Máy chủ lỗi thì trang vẫn
  // về khách. Bị buộc đăng xuất theo C4 (ở trên) thì không có câu này vì trang đăng nhập đã có câu báo riêng.
  const dangXuat = useCallback(async () => {
    try {
      await goiDangXuat()
    } catch {
      // vẫn đưa về khách
    }
    // boQuaHoiRoiTrang: đăng xuất luôn, không hỏi "Rời trang?" ở trang đang tạo khóa (Phần 7)
    navigate('/', { state: { boQuaHoiRoiTrang: true } })     
    setNguoiDung(null)
    hienThongBao('Bạn đã đăng xuất.')// dòng sẽ hiện thông báo nhỏ "Bạn đã đăng xuất." ở góc dưới bên trái màn hình
  }, [navigate, hienThongBao])

  const giaTri = useMemo(
    () => ({ nguoiDung, setNguoiDung, dangTai, taiLai, dangXuat }),
    [nguoiDung, dangTai, taiLai, dangXuat],
  )

  return <AuthContext.Provider value={giaTri}>{children}</AuthContext.Provider>
}
