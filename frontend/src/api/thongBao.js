// Gọi máy chủ cho chuông và trang Thông báo của người cung cấp (Phần 18 mục 18.5), cùng tên thư mục
// backend/chuc_nang/thong_bao. Mỗi thông báo: { id, loai, noi_dung, da_doc, ngay_tao }.
import client from './client.js'

// Chuông: { so_chua_doc, bay_gio, thong_bao (5 cái mới nhất) }; bay_gio là giờ máy chủ để tính "5 phút trước"
export const layChuong = () => client.get('/thong-bao')

// Trang Thông báo: { so_chua_doc, tong, trang, bay_gio, thong_bao (10 cái của trang đó) }
export const layTatCa = (trang) => client.get('/thong-bao/tat-ca', { params: { trang } })

// Đánh dấu một thông báo đã đọc: { duong_dan (trang cần mở), so_chua_doc }
export const danhDauDaDoc = (id) => client.post(`/thong-bao/${id}/da-doc`)

// Đánh dấu tất cả đã đọc: { so_chua_doc: 0 }
export const danhDauTatCa = () => client.post('/thong-bao/da-doc-tat-ca')
