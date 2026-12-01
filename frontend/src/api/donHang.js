// Gọi máy chủ cho đơn hàng của học viên (Phần 13 mục 13.11), cùng tên thư mục backend/chuc_nang/don_hang.
import client from './client.js'

// Lịch sử đơn, 10 đơn mỗi trang: { ten_cong, don_hang, tong, trang }
export const layLichSuDon = (trang) => client.get('/don-hang', { params: { trang } })

// Chi tiết một đơn của chính học viên; đơn người khác hoặc không có thì lỗi 404
export const layChiTietDon = (id) => client.get(`/don-hang/${id}`)

// "Kiểm tra lại thanh toán": { ket_qua: 'thanh_cong', id_don_hang } hoặc { ket_qua: 'chua_ghi_nhan' | 'loi_ket_noi',
// thong_bao }; đơn không còn đủ điều kiện thì lỗi 409 KHONG_KIEM_TRA_LAI
export const kiemTraLaiThanhToan = (id) => client.post(`/don-hang/${id}/kiem-tra-lai`)
