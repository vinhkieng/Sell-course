// Hằng số nghiệp vụ dùng ở nhiều phần, chép đúng số trong Phần chung của đặc tả
// (docs/dac_ta/phan_00_chung.md) và ràng buộc trong file SQL. Hằng số chỉ dùng ở một phần
// thì phần đó tự thêm vào đây khi làm, lấy đúng số ghi trong phần đó.

// Chia doanh thu (Phần chung C1): phần trăm người cung cấp nhận
export const MUC_CHIA_GIOI_THIEU = 90; // mua qua link giới thiệu của chính chủ khóa trong 24 giờ
export const MUC_CHIA_MAC_DINH = 60; // các trường hợp còn lại
export const HIEU_LUC_LINK_GIOI_THIEU_GIO = 24;

// Tạm giữ tiền và hoàn tiền (Phần chung C1)
export const TAM_GIU_TIEN_NGAY = 7;
export const HAN_HOAN_TIEN_NGAY = 7;
export const TIEN_DO_HOAN_TIEN_TOI_DA = 30; // phần trăm

// Đơn hàng (Phần chung C13)
export const HAN_THANH_TOAN_PHUT = 30;

// Giá bán (ràng buộc ck_khoa_hoc_gia_ban trong file SQL)
export const GIA_BAN_TOI_THIEU = 10000;
export const GIA_BAN_TOI_DA = 50000000;

// Phân trang (Phần chung C16)
export const SO_KHOA_MOI_TRANG = 9;
export const SO_DONG_QUAN_TRI_MOI_TRANG = 20;
export const SO_DONG_DOANH_THU_GAN_DAY = 5;
export const SO_DONG_LICH_SU_DON_HANG = 10;
export const SO_DONG_LICH_SU_RUT_TIEN = 10;
export const SO_DANH_GIA_DAU_TIEN = 3;
export const SO_DANH_GIA_MOI_LAN_XEM_THEM = 10;
export const SO_THONG_BAO_TRONG_CHUONG = 5;
export const SO_THONG_BAO_MOI_TRANG = 10; // trang Thông báo (Phần 18)

// Bộ đếm trong bộ nhớ (Phần chung C13)
export const SAI_THEO_TEN_TOI_DA = 5; // sai 5 lần liên tiếp theo tên đăng nhập, hoặc mật khẩu hiện tại khi đổi mật khẩu (Phần 5)
export const CHAN_THEO_TEN_PHUT = 5; // thì chặn tên đó (hoặc trang đổi mật khẩu của tài khoản đó) 5 phút
export const SAI_THEO_IP_TOI_DA = 20; // 20 lần sai theo địa chỉ IP
export const KHUNG_DEM_SAI_THEO_IP_PHUT = 15; // trong 15 phút
export const CHAN_THEO_IP_PHUT = 15; // thì chặn địa chỉ đó 15 phút
export const GUI_MA_XAC_NHAN_TOI_DA = 5; // tối đa 5 lần gửi mã xác nhận đăng nhập, hoặc mã đổi Gmail (đếm riêng, Phần 5)
export const KHUNG_GUI_MA_XAC_NHAN_GIO = 1; // trong 1 giờ

// Mã 6 chữ số gửi qua Gmail: xác nhận địa chỉ mạng (Phần 3 mục 3.4), đặt lại mật khẩu (Phần 4 mục 4.4), đổi Gmail (Phần 5 mục 5.4)
export const HIEU_LUC_MA_XAC_NHAN_PHUT = 10;
export const NHAP_MA_SAI_TOI_DA = 5;
export const GIAY_CHO_GUI_LAI_MA = 60;

// Ảnh đại diện (Phần 5 mục 5.4)
export const ANH_DAI_DIEN_TOI_DA_MB = 2;

// Đổi mật khẩu, đổi Gmail (Phần 5 mục 5.4): qua bước 1 rồi thì có 10 phút để làm bước 2
export const HAN_LAM_BUOC_2_PHUT = 10;

// Tên danh mục (Phần 6 mục 6.4, ràng buộc ck_danh_muc_ten trong file SQL)
export const TEN_DANH_MUC_TOI_THIEU = 2;
export const TEN_DANH_MUC_TOI_DA = 50;

// Tạo khóa học (Phần 7 mục 7.4, 7.5)
export const VIDEO_TOI_DA_BYTE = 314572800; // 300MB
export const TAI_LIEU_TOI_DA_BYTE = 20971520; // 20MB
export const ANH_BIA_TOI_DA_MB = 2;
export const HAN_MUC_NGUOI_CUNG_CAP_BYTE = 5368709120; // 5GB = 5 x 1024 x 1024 x 1024 byte
export const SO_BAI_TOI_THIEU = 3;
export const SO_BAI_TOI_DA = 50;
export const SO_CAU_TOI_THIEU = 5;
export const SO_CAU_TOI_DA = 50;
export const THOI_GIAN_LAM_BAI_TOI_THIEU_PHUT = 1;
export const THOI_GIAN_LAM_BAI_TOI_DA_PHUT = 180;
export const TEN_KHOA_HOC_TOI_DA = 200;
export const TEN_BAI_HOC_TOI_DA = 200;
export const NOI_DUNG_DAI_TOI_DA = 10000; // Mô tả, Bạn sẽ học được gì, Yêu cầu trước khi học, Dành cho ai
export const CAU_HOI_TOI_DA = 1000;
export const LUA_CHON_TOI_DA = 255;
export const DU_LIEU_DANG_KHOA_TOI_DA = '20mb'; // JSON gửi lên đường đăng khóa

// File (Phần chung C12, C13)
export const THOI_LUONG_VIDEO_TOI_THIEU_GIAY = 1;
export const THOI_LUONG_VIDEO_TOI_DA_GIAY = 21600; // 6 giờ
export const FILE_TAM_HET_HAN_GIO = 24;

// Quản lý khóa học (Phần 8 mục 8.4)
export const DOI_GIA_CACH_GIO = 24; // giá chỉ đổi được 1 lần mỗi 24 giờ
export const DON_CHUA_XONG_CHAN_XOA_GIO = 24; // đơn chưa thanh toán tạo trong 24 giờ qua chặn xóa khóa
export const LY_DO_XOA_BAI_TOI_DA = 255;

// Trang chủ (Phần 9 mục 9.3)
export const SO_KHOA_TRANG_CHU = 4; // "Khóa học nổi bật" và "Khóa học mới nhất" mỗi khối 4 khóa
export const SO_CHUYEN_GIA_TRANG_CHU = 6;

// Chi tiết khóa học (Phần 11 mục 11.3)
export const SO_KHOA_CUNG_DANH_MUC = 4; // khối "Khóa học cùng danh mục"

// Giỏ hàng (Phần 12, kế hoạch câu N1): không giới hạn số khóa trong giỏ; mỗi lần gửi danh sách id tối đa 200 id
export const SO_ID_GIO_TOI_DA = 200;

// Đặt hàng, thanh toán (Phần 13 mục 13.3, 13.8)
export const GHI_CHU_DON_TOI_DA = 500; // ô "Ghi chú (không bắt buộc)", cột don_hang.ghi_chu
export const HAN_KIEM_TRA_LAI_GIO = 24; // nút "Kiểm tra lại thanh toán" chỉ có với đơn tạo chưa quá 24 giờ
export const CHO_VNPAY_GIAY = 10; // chờ VNPay trả lời tra cứu giao dịch tối đa 10 giây

// Trang học (Phần 14 mục 14.5)
export const KHOANG_XEM_LIEN_MACH_GIAY = 15; // vị trí mới cách mốc không quá 15 giây thì nâng mốc
export const NGUONG_HOC_XONG_VIDEO_PHAN_TRAM = 90; // mốc đạt 90% thời lượng thì bài video học xong

// Đánh giá, báo cáo (Phần 16 mục 16.5, 16.6, 16.7; cột danh_gia.nhan_xet, ghi_chu của hai bảng báo cáo)
export const NHAN_XET_DANH_GIA_TOI_DA = 1000;
export const GHI_CHU_BAO_CAO_TOI_DA = 500;

// Ví và rút tiền (Phần 17 mục 17.4, 17.5; cột so_tien DECIMAL(12,0), chu_tai_khoan VARCHAR(100) trong file SQL)
export const SO_TIEN_RUT_TOI_THIEU = 100000;
export const SO_TIEN_RUT_TOI_DA_CHU_SO = 12;
export const CHU_TAI_KHOAN_TOI_DA = 100;
// Frontend có bản giống hệt ở frontend/src/constants/nganHang.js
export const CAC_NGAN_HANG = Object.freeze([
  'Vietcombank',
  'VietinBank',
  'BIDV',
  'Agribank',
  'Techcombank',
  'MB Bank',
  'ACB',
  'VPBank',
  'Sacombank',
  'TPBank',
  'HDBank',
  'VIB',
  'SHB',
  'OCB',
  'MSB',
]);

// Quản trị khóa học (Phần 19 mục 19.5)
export const LY_DO_AN_TOI_DA = 255; // lý do ẩn, lý do gỡ vĩnh viễn (cột khoa_hoc.ly_do_an)

// Quản trị người dùng (Phần 21 mục 21.3; cột nguoi_dung.ly_do_khoa VARCHAR(255), CHECK 5 đến 255 ký tự)
export const LY_DO_KHOA_TOI_THIEU = 5;
export const LY_DO_KHOA_TOI_DA = 255;

// Quản trị yêu cầu rút tiền (Phần 23 mục 23.3; cột yeu_cau_rut_tien.ly_do_tu_choi VARCHAR(255),
// ma_giao_dich_ngan_hang VARCHAR(50))
export const LY_DO_TU_CHOI_RUT_TOI_DA = 255;
export const MA_GIAO_DICH_TOI_DA = 50;

// Quản trị chính sách (Phần 24 mục 24.4)
export const TEN_DIEU_TOI_DA = 200;
export const NOI_DUNG_DIEU_TOI_DA = 20000;
export const SO_DIEU_TOI_DA = 50;

// Quản trị banner trang chủ (Phần 25 mục 25.4)
export const ANH_BANNER_TOI_DA_MB = 2;
export const MO_TA_BANNER_TOI_DA = 300;
export const SO_BANNER_TOI_THIEU = 1;
export const SO_BANNER_TOI_DA = 5;
