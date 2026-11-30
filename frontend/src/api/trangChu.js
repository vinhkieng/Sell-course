// Gọi máy chủ cho trang chủ (Phần 9 mục 9.5), cùng tên thư mục backend/chuc_nang/trang_chu.
import client from './client.js'

// Ba con số, danh mục, khóa nổi bật, khóa mới nhất, chuyên gia
export const layTrangChu = () => client.get('/trang-chu')
// { cac_banner: [{ anh, duong_dan, chu_thay_the }] } sắp theo thứ tự
export const layBanner = () => client.get('/trang-chu/banner')
