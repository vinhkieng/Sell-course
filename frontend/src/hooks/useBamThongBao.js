// Hàm dùng chung của chuông và trang Thông báo (Phần 18 mục 18.3): đổi số trên chuông, bấm một thông báo, đánh dấu tất cả.
// Số chưa đọc nằm ở nguoiDung.so_thong_bao_chua_doc (như số giỏ hàng, Phần 12), đổi bằng setNguoiDung; số không đổi thì
// giữ nguyên đối tượng cũ để đầu trang không vẽ lại.
// Bộ nhớ chuông: 5 thông báo của lần tải gần nhất, giữ ngoài component để bấm chuông là bảng hiện ngay, kể cả khi đầu trang
// vừa được dựng lại (kế hoạch Phần 18 câu K5). Gắn với id người dùng để không lộ sang tài khoản khác đăng nhập sau.
import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth.js'
import { useThongBao } from './useThongBao.js'
import { danhDauDaDoc, danhDauTatCa } from '../api/thongBao.js'

let boNhoChuong = null // { idNguoiDung, duLieu: { so_chua_doc, bay_gio, thong_bao } }

export function docBoNhoChuong(idNguoiDung) {
  return boNhoChuong?.idNguoiDung === idNguoiDung ? boNhoChuong.duLieu : null
}

export function ghiBoNhoChuong(idNguoiDung, duLieu) {
  boNhoChuong = { idNguoiDung, duLieu }
}

// Đánh dấu đã đọc trong bộ nhớ chuông những thông báo thỏa laThongBaoCanDoi
function docTrongBoNho(laThongBaoCanDoi) {
  if (!boNhoChuong) return
  const { duLieu } = boNhoChuong
  boNhoChuong.duLieu = {
    ...duLieu,
    thong_bao: duLieu.thong_bao.map((tb) => (laThongBaoCanDoi(tb) ? { ...tb, da_doc: true } : tb)),
  }
}

export function useBamThongBao() {
  const { setNguoiDung } = useAuth()
  const navigate = useNavigate()
  const hienThongBao = useThongBao()

  const datSoChuaDoc = useCallback(
    (so) => setNguoiDung((cu) => (cu && cu.so_thong_bao_chua_doc !== so ? { ...cu, so_thong_bao_chua_doc: so } : cu)),
    [setNguoiDung],
  )

  // Bấm một thông báo: đánh dấu đã đọc trước rồi mới mở trang liên quan (kế hoạch câu U7). Lỗi thì ô thông báo nhỏ màu
  // đỏ và đứng yên (câu U8). Trả true khi thành công.
  const bamThongBao = useCallback(
    async (thongBao) => {
      try {
        const kq = await danhDauDaDoc(thongBao.id)
        datSoChuaDoc(kq.so_chua_doc)
        docTrongBoNho((tb) => tb.id === thongBao.id)
        navigate(kq.duong_dan)
        return true
      } catch (loi) {
        hienThongBao(loi.message, 'loi')
        return false
      }
    },
    [datSoChuaDoc, navigate, hienThongBao],
  )

  // "Đánh dấu tất cả đã đọc": không hiện ô thông báo nhỏ khi thành công (câu U8). Trả true khi thành công.
  const danhDauHet = useCallback(async () => {
    try {
      await danhDauTatCa()
      datSoChuaDoc(0)
      docTrongBoNho(() => true)
      return true
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      return false
    }
  }, [datSoChuaDoc, hienThongBao])

  return { datSoChuaDoc, bamThongBao, danhDauHet }
}
