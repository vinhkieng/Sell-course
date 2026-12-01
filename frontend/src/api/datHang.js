// Gọi máy chủ cho đặt hàng (Phần 13 mục 13.11), cùng tên thư mục backend/chuc_nang/dat_hang.
import client from './client.js'

// { tu: 'gio', ids } -> ?khoa=3,8; { tu: 'mua_ngay', ids: [12] } -> ?mua_ngay=12.
// Trả { nguoi_dat, ho_so_du, khoa_hoc, khoa_bi_bo, ten_cong }
export const xemTruocDon = ({ tu, ids }) =>
  client.get('/dat-hang/xem-truoc', { params: tu === 'mua_ngay' ? { mua_ngay: ids[0] } : { khoa: ids.join(',') } })

// { khoa: [{ id, gia }], ghi_chu, tu } -> { duong_dan_thanh_toan }; có thay đổi thì lỗi 409 DON_THAY_DOI
export const taoDon = (duLieu) => client.post('/don-hang', duLieu)
