// Hàm đếm ngược số giây còn phải chờ, dùng cho nút "Gửi lại mã" (hook của React).
import { useSyncExternalStore } from 'react'

const moiGiay = (capNhat) => {
  const hen = setInterval(capNhat, 1000)
  return () => clearInterval(hen)
}

// Đếm ngược tới mốc hetLuc (mili giây, theo Date.now()): trả số giây còn lại, cập nhật mỗi giây.
// Dùng cho "Gửi lại mã" ở trang xác nhận đăng nhập (Phần 3), đặt lại mật khẩu (Phần 4) và đổi Gmail (Phần 5).
// Luôn tính theo đồng hồ lúc vẽ; giữ giờ cũ trong state thì trễ tới 1 giây, vừa gửi mã sẽ thoáng hiện "61s".
export function useDemNguoc(hetLuc) {
  return useSyncExternalStore(moiGiay, () => Math.max(0, Math.ceil((hetLuc - Date.now()) / 1000)))
}
