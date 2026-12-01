// Hàm lấy giỏ tạm của khách và số trên biểu tượng giỏ ở bất kỳ trang nào (hook của React).
import { useContext } from 'react'
import { GioHangContext } from '../contexts/gioHangContext.js'

// { soKhoaTrongGio, gioTam, themGioTam, boKhoiGioTam, xoaGioTam, datSoKhoaHocVien } (xem contexts/GioHangProvider.jsx)
export function useGioHang() {
  return useContext(GioHangContext)
}
