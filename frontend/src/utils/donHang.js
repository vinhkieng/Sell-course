// Hàm thuần của đặt hàng, thanh toán (Phần 13): đọc tham số trên đường dẫn, câu báo khóa bị bỏ và đổi giá, nơi quay về.
import { dinhDangTien } from './dinhDang.js'

const SO_ID = /^[1-9]\d{0,9}$/

// /thong-tin-don-hang?khoa=3,8 hoặc ?mua_ngay=12 (mục 13.3) -> { tu: 'gio' | 'mua_ngay', ids }; bỏ id trùng, giữ thứ tự.
// Sai dạng, rỗng hoặc có cả hai thì null (trang coi như không còn khóa nào, kế hoạch câu U7).
export function docThamSoDatHang(chuoiTimKiem) {
  const thamSo = new URLSearchParams(chuoiTimKiem)
  const khoa = thamSo.get('khoa')
  const muaNgay = thamSo.get('mua_ngay')
  if (khoa !== null && muaNgay === null) {
    const ids = khoa.split(',')
    return ids.every((id) => SO_ID.test(id)) ? { tu: 'gio', ids: [...new Set(ids.map(Number))] } : null
  }
  if (muaNgay !== null && khoa === null && SO_ID.test(muaNgay)) return { tu: 'mua_ngay', ids: [Number(muaNgay)] }
  return null
}

// Hết khóa mua được thì quay về: từ "Mua ngay" về trang chi tiết khóa đó, còn lại về giỏ (mục 13.3)
export const duongQuayVe = (datHang) => (datHang?.tu === 'mua_ngay' ? `/khoa-hoc/${datHang.ids[0]}` : '/gio-hang')

// Câu báo khóa bị bỏ khỏi đơn (mục 13.4, 13.13); lý do máy chủ trả: 'khong_con_ban' hoặc 'da_so_huu'
export function cauBoKhoa({ ten_khoa_hoc: ten, ly_do: lyDo }) {
  return lyDo === 'da_so_huu'
    ? `Bạn đã sở hữu khóa "${ten}" nên khóa này đã được bỏ khỏi đơn.`
    : `Khóa "${ten}" không còn bán nên đã được bỏ khỏi đơn.`
}

export const cauDoiGia = (giaCu, giaMoi) => `Giá đã đổi từ ${dinhDangTien(giaCu)} thành ${dinhDangTien(giaMoi)}.`

// Gộp các khóa bị bỏ lúc mở trang và sau lần "Thanh toán" bị báo thay đổi, mỗi khóa một câu (khóa báo sau thay khóa cũ)
export function gopKhoaBiBo(cu, moi) {
  const theoId = new Map(cu.map((k) => [k.id, k]))
  for (const k of moi) theoId.set(k.id, k)
  return [...theoId.values()]
}

// /thanh-toan/ket-qua?vnp_...: { loai: 'vnpay' } (gửi nguyên chuỗi lên máy chủ); ?don=12: { loai: 'don', id: 12 };
// còn lại null (trang 404, kế hoạch câu U7)
export function docThamSoKetQua(chuoiTimKiem) {
  const thamSo = new URLSearchParams(chuoiTimKiem)
  if ([...thamSo.keys()].some((ten) => ten.startsWith('vnp_'))) return { loai: 'vnpay' }
  const don = thamSo.get('don')
  return don !== null && SO_ID.test(don) ? { loai: 'don', id: Number(don) } : null
}

// Trạng thái đơn -> trường hợp của trang kết quả (mục 13.7); 'Chờ thanh toán' không có trang kết quả (null)
const KET_QUA_THEO_TRANG_THAI = {
  'Đã thanh toán': 'thanh_cong',
  'Thất bại': 'that_bai',
  'Hết hạn': 'het_han',
}
export const ketQuaTheoTrangThai = (trangThai) => KET_QUA_THEO_TRANG_THAI[trangThai] ?? null
