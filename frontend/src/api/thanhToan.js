// Gọi máy chủ nhận kết quả thanh toán (Phần 13 mục 13.7), cùng tên thư mục backend/chuc_nang/thanh_toan.
import client from './client.js'

// Gửi nguyên chuỗi tham số VNPay đưa về (?vnp_...). Trả { ket_qua, don_hang }; khách 401, người cung cấp, admin 403,
// học viên không phải chủ đơn 404 (đơn vẫn đã được xử lý).
export const guiKetQuaVnpay = (chuoiTimKiem) => client.get(`/thanh-toan/vnpay-tra-ve${chuoiTimKiem}`)
