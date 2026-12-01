// Hộp chứa giỏ tạm của khách và số trên biểu tượng giỏ, dùng chung cho mọi trang (Context của React).
import { createContext } from 'react'

// Dùng qua hook useGioHang() trong hooks/useGioHang.js
export const GioHangContext = createContext(null)
