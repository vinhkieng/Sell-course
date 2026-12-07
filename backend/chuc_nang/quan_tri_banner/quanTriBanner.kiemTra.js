// Luật kiểm dữ liệu gửi lên của khu quản trị Banner (Phần 25 mục 25.4, 25.5).
import { oBatBuoc } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { schemaTrang } from '../quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js';
import { MO_TA_BANNER_TOI_DA } from '../../constants/nghiepVu.js';

// ?trang= của bảng lịch sử, cùng luật với lịch sử khóa học (Phần 19) và lịch sử chính sách (Phần 24)
export { schemaTrang };

// Ô chu_thay_the của multipart thêm banner: bắt buộc, bỏ dấu cách đầu cuối, 1 đến 300 ký tự.
// Kiểm trong quanTriBanner.xuLy.js cùng lúc với ảnh để trả lỗi hai ô một lần.
export const oMoTaBanner = oBatBuoc('Vui lòng nhập mô tả ảnh', MO_TA_BANNER_TOI_DA);
