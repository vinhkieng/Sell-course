# Backend AVA - quy tắc riêng

Đọc cùng với ../CLAUDE.md (Phần chung của đặc tả). File này chỉ gom lại các quy tắc của Phần chung dành cho backend, không thêm luật mới. Nghiệp vụ lấy từ ../docs/dac_ta, tên bảng và cột lấy từ ../database/AVA_CSDL_18-11.sql.

## 1. Công nghệ và lệnh (Phần chung C2)
- Node.js 24, Express 5, JavaScript, ES Modules (import ... from; package.json có "type": "module").
- Thư viện: express, mysql2 (câu SQL viết tay, pool, tham số dấu ?, không dùng ORM), zod, bcrypt, multer, nodemailer, jsonwebtoken, cookie-parser, helmet, cors, dotenv. Công cụ: oxlint, supertest; node:test có sẵn trong Node. Không dùng file-type, không dùng nodemon, không dùng ffmpeg. Không cài thêm thư viện khi chưa hỏi người dùng.
- Lệnh (gõ trong thư mục backend):
  - npm run dev: chạy máy chủ ở cổng 8000, tự chạy lại khi sửa code (node --watch).
  - npm start: chạy máy chủ không tự chạy lại.
  - npm run seed: tạo admin từ ADMIN_TEN_DANG_NHAP, ADMIN_GMAIL, ADMIN_MAT_KHAU trong .env.
  - npm test: tạo lại database ava_test rồi chạy kiểm thử (mục 6).
  - npm run lint: kiểm tra cách viết code bằng oxlint.
  - npm run thong-bao-mau, npm run xoa-thong-bao-mau: tạo hoặc xóa thông báo mẫu trên database ava để bấm tay chuông (Phần 18, kế hoạch câu K7).

## 2. Cấu trúc thư mục
```
server.js          điểm khởi động: tạo thư mục luu_tru, chép chinh_sach.json và banner trang chủ mặc định, thử kết nối MySQL, bật máy chủ; việc chạy định kỳ (C13) đặt ở đây
app.js             helmet, cors, đọc JSON (1MB), cookie, kiểm Origin, đọc phiên, gắn chuc_nang/tatCaDuongDan.js sau /api, bộ xử lý lỗi; không bật máy chủ (để kiểm thử nạp được)
config.js          đọc .env một lần, kiểm tra bằng Zod; mọi nơi lấy cấu hình từ đây
database/db.js     nhóm kết nối mysql2 (giờ +07:00, cột DATE trả chuỗi yyyy-mm-dd) và withTransaction(congViec)
chuc_nang/         mỗi chức năng một thư mục, tên theo thư mục thiết kế (xem bên dưới)
  tatCaDuongDan.js gom file .duongDan.js của mọi chức năng; chặn theo nhóm địa chỉ /quan-tri, /nguoi-cung-cap, /ho-so, /dat-hang, /don-hang, /hoc-vien, /thong-bao đặt ở đây
repositories/      toàn bộ câu SQL, mỗi bảng một file <tên bảng>Repository.js (nguoiDungRepository.js, khoaHocRepository.js...); heThongRepository.js và quanTriRepository.js không thuộc riêng bảng nào
middleware/        auth.js (docPhien, canDangNhap, canChuaDangNhap, canVaiTro), validate.js, checkOrigin.js, errorHandler.js (notFound, errorHandler)
lib/               httpError.js, token.js (cookie ava_phien), ghiNhoGioiThieu.js (cookie ava_gioi_thieu), diaChiIp.js, logger.js, maGioiThieu.js, taoMa6So.js, chuViet.js, email.js, boDem.js, luotDoiTaiKhoan.js (lượt đổi mật khẩu, đổi Gmail đang làm dở, trong bộ nhớ, gắn phiên; Phần 5), loaiFile.js, khoiDong.js, vnpay.js (ký, kiểm chữ ký, querydr, VNPay giả khi kiểm thử), maDon.js (mã đơn và mã gửi VNPay; tachMaDon tách mã đơn hiển thị để tìm đơn, Phần 22), ghiFileJson.js (đọc JSON, ghi an toàn qua file tạm rồi đổi tên, xepHang ghi lần lượt theo từng file; Phần 24, 25), lichSuNoiDung.js (lịch sử thay đổi nằm trong file: themDong, docTrang kèm tên người, gioVietNamHienTai theo giờ Node; file hỏng thì đổi tên và bắt đầu file mới; Phần 24, 25), mauTimKiem.js (mẫu LIKE của ô tìm khóa học và ô tìm người dùng: bỏ mọi dấu cách ở cả cột và từ khóa, đổi "đ" thành "d" cho cột utf8mb4_unicode_ci, thoát %, _ và \; moRongTuKhoa mở rộng từ khóa theo từ đồng nghĩa; Phần 10, 21)
constants/         vaiTro.js, trangThai.js (ENUM chép đúng file SQL), nghiepVu.js (số chép đúng đặc tả), tuDongNghia.js (nhóm từ đồng nghĩa của ô tìm khóa học, Phần 10 mục 10.4)
scripts/           seed.js, kiemThu.js, thongBaoMau.js (npm run thong-bao-mau, xoa-thong-bao-mau: thông báo mẫu để bấm tay Phần 18)
du_lieu_mac_dinh/  chinh_sach.json, banner.json và thư mục anh_banner (3 ảnh banner) mặc định (đưa lên GitHub)
luu_tru/           file người dùng tải lên, chinh_sach.json, banner.json và hai file lịch sử thay đổi của chúng đang dùng (không đưa lên GitHub, chỉ giữ 8 thư mục con)
tests/             kiểm thử backend
```
- Mỗi thư mục chức năng backend/chuc_nang/<tên> có tối đa 4 file, tên <tênChứcNăng>.<việc>.js (dang_nhap thành dangNhap.xuLy.js); chức năng không cần file nào thì không tạo file đó:
  - .duongDan.js: các địa chỉ API của chức năng, viết đủ địa chỉ (ví dụ router.post('/tai-khoan/dang-nhap', ...)); cạnh mỗi địa chỉ ghi chú ai được gọi.
  - .kiemTra.js: các schema Zod kiểm dữ liệu gửi lên.
  - .nhanYeuCau.js: nhận req, gọi xuLy, trả res; không chứa câu SQL. Phần nhận file bằng multer cũng đặt ở đây. Việc chỉ đọc database, không có luật (ví dụ menu danh mục) thì gọi thẳng repositories.
  - .xuLy.js: luật nghiệp vụ theo đặc tả; không dùng req, res.
- Chức năng hiện có: khung_trang, chinh_sach, dang_ky, dang_nhap, dang_xuat, quen_mat_khau, ho_so, doi_mat_khau và doi_gmail (Phần 5: hai trang riêng, mỗi trang hai bước; doi_gmail dùng lại câu báo mã, cheGmail của dang_nhap và oGmail, câu trùng Gmail của dang_ky), lay_anh, quan_tri_danh_muc, tao_khoa_hoc, quan_ly_khoa_hoc, trac_nghiem (Phần 15: xem bài, bắt đầu, lưu câu, nộp; hàm chấm lượt Phần 8 dùng chung), trang_chu, danh_sach_khoa_hoc, chi_tiet_khoa_hoc, gioi_thieu (ghi nhớ link giới thiệu), gio_hang, dat_hang (xem trước đơn, tạo đơn), thanh_toan (kết quả VNPay trả về, IPN), don_hang (lịch sử, chi tiết, kiểm tra lại, chuyển đơn hết hạn; câu trả lời tra cứu có chữ ký sai hoặc không có chữ ký thì vẫn ghi sổ gắn đơn và báo "Không kết nối được", bảng 13.8), trang_hoc (vào học, mở bài, ghi vị trí video, phát video và PDF, Khóa học của tôi), danh_gia_bao_cao (Phần 16: tải thêm đánh giá, viết hoặc sửa đánh giá, báo cáo đánh giá, báo cáo khóa học), vi_rut_tien (Phần 17: ví, thông tin nhận tiền, gửi yêu cầu rút, lịch sử yêu cầu), thong_bao (Phần 18: chuông, tất cả thông báo, đánh dấu đã đọc; hàm taoThongBao và các hàm dựng câu trong thongBao.xuLy.js cho Phần 19, 21, 23 gọi trong cùng giao dịch), quan_tri_khoa_hoc (Phần 19: danh sách, chi tiết, admin xem bài, ẩn, gỡ vĩnh viễn, lịch sử thay đổi, file cũ; hàm goVinhVienTrongGiaoDich và chuTrangThai trong quanTriKhoaHoc.xuLy.js cho Phần 21 gọi lại; dùng guiFile của trang_hoc; dòng "Người xử lý" của khóa admin ẩn, hệ thống ẩn, bị gỡ dựng bằng đoạn SQL dùng chung SQL_NGUOI_XU_LY_KHOA và THAM_SO_NGUOI_XU_LY_KHOA trong repositories/lichSuKhoaHocRepository.js, dùng cho cả danh sách và chi tiết), quan_tri_bao_cao (Phần 20: danh sách báo cáo khóa học và báo cáo đánh giá đã gom thành dòng, mở mục báo cáo, xem chi tiết và ẩn đánh giá; tên người dạng "Họ tên (tên đăng nhập)" dựng bằng đoạn SQL dùng chung sqlTenKemDangNhap trong repositories/nguoiDungRepository.js, ngoại lệ của Phần chung C10), quan_tri_nguoi_dung (Phần 21: danh sách người dùng kèm người khóa, khóa và mở khóa tài khoản; dòng "Tài khoản:" và "Người khóa" dùng sqlTenKemDangNhap; dùng lại goVinhVienTrongGiaoDich, chuTrangThai của Phần 19 và taoThongBao của Phần 18; thứ tự khóa dòng: các khóa học, rồi nguoi_cung_cap, rồi nguoi_dung), quan_tri_don_hang (Phần 22: danh sách đơn kèm số đếm năm lựa chọn và tìm theo mã đơn, tên đăng nhập, Gmail; hộp chi tiết đơn; hoàn tiền từng khóa; dùng lại chuyenDonQuaHan của Phần 13, SQL_TIEN_NHAN của Phần 17, sqlTenKemDangNhap cho ô "Người hoàn tiền"; tiến độ nhiều khóa một lần bằng layTienDoNhieuKhoa trong tienDoHocRepository.js, điều kiện lượt hết giờ là đoạn SQL dùng chung SQL_LUOT_HET_GIO trong luotLamBaiRepository.js; tách mã đơn hiển thị bằng tachMaDon trong lib/maDon.js; thứ tự khóa dòng khi hoàn tiền: nguoi_cung_cap chủ khóa, rồi chi_tiet_don_hang, cùng thứ tự với Phần 17), quan_tri_rut_tien (Phần 23: danh sách yêu cầu rút kèm số đếm bốn lựa chọn, "Đã chuyển", "Từ chối"; tên người cung cấp và người xử lý dùng sqlTenKemDangNhap; thông báo bằng taoThongBao, cauDaChuyenTien, cauTuChoiRutTien của Phần 18 trong cùng giao dịch; thứ tự khóa dòng: nguoi_cung_cap, rồi yeu_cau_rut_tien, cùng thứ tự Phần 17, 21, 22; yeuCauRutTienRepo.tuChoi dùng chung với Phần 21, chỉ đổi yêu cầu còn 'Chờ duyệt'; ô lý do bắt buộc dùng chung oLyDoBatBuoc trong quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js), quan_tri_chinh_sach (Phần 24: đọc, thêm, sửa, xóa, đổi thứ tự điều kèm phien_ban, 409 khi lệch; lịch sử thay đổi trong lich_su_chinh_sach.json; đọc file chính sách qua docFileChinhSach của chinh_sach, file hỏng thì dùng file mặc định; tên người qua nguoiDungRepo.layTenKemDangNhap), quan_tri_banner (Phần 25: đọc, thêm (multer một ảnh, tối đa 2MB), xóa banner theo tên ảnh uuid; lịch sử thay đổi trong lich_su_banner.json; đọc và lọc banner.json qua docFileBanner, locBannerHopLe của trang_chu, file hỏng thì 500, không dùng file mặc định; câu ảnh sai ANH_SAI của ho_so), tao_admin (phần lệnh npm run seed dùng).
- Phần 13 chia ba thư mục dat_hang, thanh_toan, don_hang theo việc (kế hoạch Phần 13 câu K2) dù thiết kế chỉ có một thư mục dat_hang_thanh_toan; các trang ở frontend nằm chung trong pages/hoc_vien/dat_hang_thanh_toan, file api cùng tên ba thư mục backend.
- Chức năng mới: tạo backend/chuc_nang/<tên>, import file .duongDan.js vào tatCaDuongDan.js và thêm một dòng router.use. Một chức năng dùng lại phần của chức năng khác thì import thẳng từ thư mục kia (ví dụ ho_so lấy oGmail từ dang_ky/dangKy.kiemTra.js).
- Trong file .xuLy.js và .nhanYeuCau.js, trước mỗi chức năng và mỗi bước lớn có khung tiêu đề (CHỨC NĂNG:, BƯỚC <số>:, DÙNG CHUNG:) như Phần chung C2. Biến trỏ tới file trong repositories đặt tên <tên bảng>Repo, ví dụ import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js'.

Luồng một yêu cầu: tatCaDuongDan.js, file .duongDan.js của chức năng (kèm middleware và luật trong .kiemTra.js), .nhanYeuCau.js, .xuLy.js, repositories, MySQL.

## 3. Viết code
- Luôn dùng async/await. Express 5 tự chuyển lỗi của hàm async về bộ xử lý lỗi (middleware/errorHandler.js), không cần bọc try/catch chỉ để gọi next(err).
- Chú thích bằng tiếng Việt, chỉ chú thích chỗ không hiển nhiên. Không để lại code thừa đã tắt.
- Ghi nhật ký qua lib/logger.js. Không bao giờ ghi mật khẩu, mã phiên, mã 6 số, khóa VNPay, mật khẩu ứng dụng Gmail, số CCCD (C2), số tài khoản và tên chủ tài khoản ngân hàng (Phần 17, kế hoạch câu K6). Riêng config.js và scripts/ được in thẳng bằng console.
- Không đọc ghi file kiểu đồng bộ (readFileSync, writeFileSync) trong lúc xử lý yêu cầu.
- Câu SQL luôn có tham số dấu ?, không ghép chuỗi (C6). Nhóm thao tác phải trọn gói thì dùng withTransaction và khóa dòng bằng SELECT ... FOR UPDATE (C6).
- Mọi phép so thời gian (30 phút, 24 giờ, 7 ngày, 10 phút, 60 giây) làm trong câu SQL bằng NOW(), không trộn giờ của Node với giờ của MySQL (C10). Hai ngoại lệ: ngày cập nhật chính sách và thời điểm trong lịch sử thay đổi chính sách, banner (Phần 24, 25) và dọn file tạm quá 24 giờ (so theo giờ của file, Phần 7) (C10).
- Trạng thái và giá trị ENUM luôn lấy từ constants/trangThai.js, không gõ tay chuỗi.

## 4. Phản hồi và lỗi (Phần chung C6)
- Thành công trả thẳng dữ liệu, không bọc { data }. Ví dụ { "dang_nhap": false }. Riêng đường IPN của VNPay trả đúng { "RspCode", "Message" } (Phần 13 mục 13.7).
- Lỗi: throw HttpError hoặc các hàm tắt loi400, loi401, loi403, loi404, loi409, loi413, loi429 trong lib/httpError.js. Phản hồi có dạng { "loi": "câu thông báo", "ma": "MA_LOI_NEU_CO", "cac_o": { "ten_o": "câu lỗi dưới ô" } }. Cần trả thêm thông tin thì truyền them, ví dụ loi409('...', { them: { vi_tri_bai: 3 } }); các trường này đứng cùng cấp với loi.
- Mã trạng thái: 400 dữ liệu sai, 401 chưa đăng nhập hoặc phiên hết hiệu lực, 403 sai vai trò hoặc thao tác bị cấm với tài khoản đích, 404 không tìm thấy hoặc không đủ quyền xem, 409 trùng hoặc trạng thái vừa đổi, 413 quá lớn, 429 làm quá nhiều lần. Lỗi không lường trước trả 500 với câu chung.
- Mở dữ liệu của người khác thì trả 404, không trả 403 (C5).

## 5. Phiên, quyền và dữ liệu gửi lên
- docPhien chạy ở mọi đường (gắn trong app.js) và đặt req.nguoiDung (null là khách). Có sẵn id_hoc_vien, id_nguoi_cung_cap, id_quan_tri_vien, dia_chi_ip để dùng ở các bảng nghiệp vụ (C4).
- Ngoại lệ C4 duy nhất (Phần 13 mục 13.7): ở đường /api/thanh-toan/vnpay-tra-ve, phiên bị khóa hoặc đã xác nhận đăng nhập nơi khác thì docPhien vẫn xóa cookie nhưng coi là khách (danh sách DUONG_PHIEN_HONG_LA_KHACH trong middleware/auth.js); đường này xử lý đơn trước rồi trả 401.
- Đường cần đăng nhập gắn canDangNhap; đường theo vai trò gắn canVaiTro(VAI_TRO.HOC_VIEN) chẳng hạn. Mọi đường đều kiểm tra, không dựa vào việc ẩn nút (C5).
- Tạo phiên bằng datPhien(res, nguoiDung, ipDaXacNhan) trong lib/token.js; với học viên truyền địa chỉ IP đã chuẩn hóa (lib/diaChiIp.js, hàm layIp).
- Mọi dữ liệu từ req.body, req.query, req.params qua validate({ body, query, params }) (middleware/validate.js) với schema Zod. Dữ liệu đã kiểm nằm ở req.validated. Câu báo lỗi trong schema đúng nguyên văn đặc tả. Zod 4: ô bị thiếu hẳn thì đặt câu cho cả trường hợp này, ví dụ z.string({ error: 'Vui lòng nhập tên đăng nhập' }).trim().min(1, 'Vui lòng nhập tên đăng nhập'). Chữ người dùng gõ thì trim trước khi kiểm, trừ mật khẩu.
- Thao tác ghi dữ liệu (POST, PUT, PATCH, DELETE) chỉ nhận khi tiêu đề Origin đúng bằng CLIENT_ORIGIN (C6), middleware/checkOrigin.js đã làm sẵn.

## 6. Kiểm thử (Phần chung C2)
- npm test (scripts/kiemThu.js) làm lần lượt: đặt NODE_ENV=test, DB_NAME=ava_test, DUONG_DAN_CHINH_SACH trỏ tới một file tạm, THU_MUC_LUU_TRU trỏ tới một thư mục tạm (chạy xong thì xóa); xóa và tạo lại database ava_test từ file SQL; tạo admin kiểm thử (tests/duLieuKiemThu.js); chạy mọi file *.test.js trong tests, lần lượt từng file. Database ava không bị đụng tới.
- Mỗi phần một file: tests/phan_XX_<tên>.test.js (cùng tên với docs/kiem_thu/phan_XX_<tên>.md), mỗi trường hợp tự động trong danh sách là một test, ghi mã trường hợp ở đầu tên test, ví dụ test('P02-01 Đăng ký học viên hợp lệ', ...).
- Dùng supertest gửi yêu cầu vào app.js. Yêu cầu ghi dữ liệu phải set('Origin', ORIGIN_HOP_LE). Cuối mỗi file gọi pool.end() trong after(), như tests/khung_kiem_tra_ket_noi.test.js.
- Kiểm thử không gửi email thật, không gọi VNPay thật: dùng hộp thư giả và VNPay giả khi NODE_ENV=test (C2).
- Các file tests/khung_*.test.js là kiểm thử hạ tầng của khung dự án, giữ nguyên.
- Kiểm thử Phần 20 xóa sạch hai bảng bao_cao_khoa_hoc và bao_cao_danh_gia ở đầu mỗi ca. Kiểm thử các phần sau (nhất là Phần 21, khóa tài khoản xử lý phiếu chưa xử lý) phải tự tạo phiếu báo cáo của riêng mình, không dựa vào phiếu có sẵn từ file chạy trước.

## 7. Cấu hình (.env)
- Tên biến xem .env.example. Giá trị công khai điền sẵn, giá trị bí mật để trống (C2). Không bao giờ in giá trị bí mật ra màn hình hay ghi vào nhật ký.
- Chưa điền cấu hình Gmail hoặc VNPay mà dùng tới chức năng cần nó thì báo lỗi rõ thiếu dòng nào trong .env (C2).
- DUONG_DAN_CHINH_SACH và THU_MUC_LUU_TRU chỉ dùng khi kiểm thử, không ghi trong .env.example (Phần 1 mục 1.4, Phần 7).
