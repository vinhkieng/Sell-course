// Gọi máy chủ ghi nhớ link giới thiệu (Phần 11 mục 11.5, 11.6), cùng tên thư mục backend/chuc_nang/gioi_thieu.
import client from './client.js'

// Máy chủ luôn trả 200; ghi cookie ava_gioi_thieu khi mã hợp lệ và khóa đang bán
export const ghiNhoGioiThieu = (idKhoaHoc, ma) => client.post('/gioi-thieu', { id_khoa_hoc: idKhoaHoc, ma })
