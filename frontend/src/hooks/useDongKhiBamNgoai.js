// Hàm đóng một menu xổ hoặc bảng nổi khi bấm ra ngoài vùng của nó hoặc bấm phím Esc (hook của React).
// Dùng ở bảng chuông thông báo (Phần 18), ô chọn vai trò trang đăng ký, menu ảnh đại diện đầu trang "Quản trị",
// ô chọn ngân hàng (kế hoạch Phần 18 câu K6).
import { useEffect } from 'react'

// mo: đang mở hay không; dong: hàm đóng; vung: ref của phần tử bao cả nút mở lẫn phần xổ ra
export function useDongKhiBamNgoai(mo, dong, vung) {
  useEffect(() => {
    if (!mo) return undefined
    const dongKhiBamNgoai = (e) => {
      if (!vung.current?.contains(e.target)) dong()
    }
    const dongKhiEsc = (e) => {
      if (e.key === 'Escape') dong()
    }
    document.addEventListener('mousedown', dongKhiBamNgoai)
    document.addEventListener('keydown', dongKhiEsc)
    return () => {
      document.removeEventListener('mousedown', dongKhiBamNgoai)
      document.removeEventListener('keydown', dongKhiEsc)
    }
  }, [mo, dong, vung])
}
