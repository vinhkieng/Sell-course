// Nút "Vào học" dùng chung (hook của React): trang chi tiết khóa học và mục "Khóa học của tôi" ở hồ sơ (Phần 14 mục 14.3).
// Hỏi máy chủ nên mở bài nào (bài mở gần nhất, chưa mở bài nào thì bài đầu) rồi mở trang học của bài đó. Khóa không khả
// dụng thì mở trang chi tiết, nơi học viên đã mua thấy màn "Khóa học không khả dụng" (kế hoạch câu U9).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { vaoHoc } from '../api/trangHoc.js'
import { duongBaiHoc } from '../utils/chiTietKhoaHoc.js'
import { useThongBao } from './useThongBao.js'

export function useVaoHoc() {
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const [dangMo, setDangMo] = useState(false)

  async function vaoHocKhoa(idKhoa) {
    setDangMo(true)
    try {
      const kq = await vaoHoc(idKhoa)
      navigate(kq.khong_kha_dung ? `/khoa-hoc/${idKhoa}` : duongBaiHoc(idKhoa, kq.id_bai_hoc))
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
    } finally {
      setDangMo(false)
    }
  }

  return { vaoHocKhoa, dangMo }
}
