// Hộp chứa hàm hiện ô thông báo nhỏ giữa, phía trên, ngay dưới đầu trang, dùng chung cho mọi trang (Context của React).
import { createContext } from 'react'

// Context của ô thông báo nhỏ. Dùng qua hook useThongBao() trong hooks/useThongBao.js
export const ThongBaoContext = createContext(null)
