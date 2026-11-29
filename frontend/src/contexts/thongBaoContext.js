// Hộp chứa hàm hiện ô thông báo nhỏ góc dưới bên phải, dùng chung cho mọi trang (Context của React).
import { createContext } from 'react'

// Context của ô thông báo nhỏ. Dùng qua hook useThongBao() trong hooks/useThongBao.js
export const ThongBaoContext = createContext(null)
