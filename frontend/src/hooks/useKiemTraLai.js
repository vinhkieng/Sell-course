// Bấm "Kiểm tra lại thanh toán" (Phần 13 mục 13.8): mục Lịch sử đơn hàng ở hồ sơ và trang "Đơn hàng đã hết hạn" dùng chung.
// Thành công thì chuyển sang /thanh-toan/ket-qua?don=<id> ("Thanh toán thành công"). Chưa ghi nhận hoặc lỗi kết nối thì
// giữ câu máy chủ trả để hiện ở dải báo, rồi gọi khiXong (lịch sử tải lại danh sách, kế hoạch câu U7).
// Đơn không còn đủ điều kiện (409 KHONG_KIEM_TRA_LAI): không hiện câu, chỉ gọi khiXong (câu U5).
// dangKiem: đang chờ máy chủ, nơi dùng làm mờ mọi nút kiểm tra lại (câu N3).
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useThongBao } from './useThongBao.js'
import { kiemTraLaiThanhToan } from '../api/donHang.js'

export function useKiemTraLai(khiXong) {
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const [dangKiem, setDangKiem] = useState(false)
  // { ket_qua: 'chua_ghi_nhan' | 'loi_ket_noi', thong_bao } của lần kiểm tra gần nhất
  const [ketQua, setKetQua] = useState(null)

  const kiemTra = useCallback(
    async (idDon) => {
      setDangKiem(true)
      setKetQua(null)
      try {
        const kq = await kiemTraLaiThanhToan(idDon)
        if (kq.ket_qua === 'thanh_cong') {
          navigate(`/thanh-toan/ket-qua?don=${idDon}`)
          return
        }
        setKetQua(kq)
        khiXong?.()
      } catch (loi) {
        if (loi.ma === 'KHONG_KIEM_TRA_LAI') khiXong?.()
        else hienThongBao(loi.message, 'loi')
      } finally {
        setDangKiem(false)
      }
    },
    [navigate, hienThongBao, khiXong],
  )

  return { dangKiem, ketQua, kiemTra }
}
