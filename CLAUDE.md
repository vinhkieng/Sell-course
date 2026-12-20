# AVA - Website bán khóa học trực tuyến (đồ án tốt nghiệp)

File này dặn Claude Code cách làm việc trong thư mục Do_An. Đọc hết file này trước khi làm bất cứ việc gì.
File backend/CLAUDE.md và frontend/CLAUDE.md có quy tắc riêng cho từng bên, được đọc thêm khi làm việc trong thư mục đó.
Phần "Cách dùng file này" và C1 đến C18 bên dưới chép nguyên văn từ docs/dac_ta/phan_00_chung.md (Phần chung của đặc tả).

## Tài liệu trong thư mục này
- docs/dac_ta/phan_00_chung.md: Phần chung (giống phần dưới của file này) và Phụ lục A (bảng đối chiếu 128 màn thiết kế với tên file). Mỗi phần chức năng đã ghi đủ đường dẫn màn của phần đó, nên chỉ mở Phụ lục A khi cần tra tên màn gốc trên Claude Design.
- docs/dac_ta/phan_01_... đến phan_25_...: đặc tả từng phần chức năng. Đây là nguồn chuẩn về nghiệp vụ.
- docs/kiem_thu/phan_01_... đến phan_25_...: danh sách trường hợp kiểm thử của từng phần (cùng tên với file đặc tả).
- database/AVA_CSDL_18-11.sql: cấu trúc 23 bảng. Tên bảng, tên cột, giá trị ENUM lấy đúng từ file này.
- thiet_ke/: 128 màn thiết kế, bản mở xem được (bấm đúp là mở trong trình duyệt). Đây là nguồn chuẩn về giao diện và chữ trên giao diện. Bản này giống ảnh chụp: menu xổ, nút bấm không chạy.

## Cách làm việc với người dùng
- Luôn trả lời bằng tiếng Việt. Thuật ngữ chuyên ngành phải mở ngoặc giải thích ngắn, dễ hiểu. Người dùng làm đồ án một mình, kinh nghiệm lập trình còn ít, dùng Windows và Visual Studio Code.
- Làm đúng đặc tả và thiết kế, không tự thêm chức năng, chữ hay luật nào không có trong đặc tả. Chỗ nào đặc tả và thiết kế nói khác nhau (ngoài các chỗ đặc tả đã ghi rõ làm theo đặc tả), hoặc đặc tả không ghi, thì dừng lại hỏi người dùng trước khi làm.
- Trước khi code một phần: đọc file đặc tả của phần đó, xem các bảng liên quan trong file SQL, mở các màn thiết kế mà phần đó ghi.
- Việc lớn (nhiều file, nhiều bước) thì nêu kế hoạch ngắn trước: sẽ tạo hoặc sửa những file nào, để làm gì. Chờ người dùng đồng ý rồi mới làm.
- Khi gửi kế hoạch, chia các câu hỏi thành 3 nhóm, mỗi nhóm một tiêu đề, nhóm trống thì ghi "Không có":
  1. [NGHIỆP VỤ]: câu làm đổi luật nghiệp vụ (tiền, đơn hàng, quyền, trạng thái khóa học, tài khoản, điều kiện được hoặc không được làm gì). Không có gợi ý mặc định; người dùng tự quyết.
  2. [NGƯỜI DÙNG THẤY]: câu làm đổi điều người dùng nhìn thấy hoặc gặp phải mà đặc tả hoặc thiết kế chưa ghi (chữ, màu, vị trí, chuyển trang, trường hợp đặc biệt như tải lại trang, hết phiên).
  3. [KỸ THUẬT]: câu chỉ ảnh hưởng bên trong code (mã lỗi, dữ liệu máy chủ trả về, tên và chỗ đặt file, tách hàm dùng chung), người dùng không thấy khác gì.
  Mỗi câu ghi thêm một dòng "Người dùng có thấy khác không: Có/Không" và gợi ý của bạn (trừ nhóm NGHIỆP VỤ). Câu nào không chắc thuộc nhóm nào thì xếp vào nhóm cao hơn (NGHIỆP VỤ cao nhất).
- Một phần thường gồm cả backend (đường xử lý ở máy chủ) và frontend (trang). Làm backend trước, kiểm tra chạy đúng, rồi làm trang.
- Không xóa file hay thư mục khi chưa được đồng ý. Muốn xóa thì liệt kê trước, giải thích vì sao, chờ duyệt.
- Không cài thêm thư viện ngoài danh sách ở mục C2 khi chưa hỏi.
- Thấy chỗ chưa ổn (trong code, đặc tả hay thiết kế) thì chủ động đề xuất, nhưng không tự làm ngoài phạm vi được nhờ. Không sửa lan sang phần không liên quan tới việc đang làm.
- Không chắc thì nói là không chắc. Không bịa tên file, đường dẫn hay chức năng không có trong đặc tả.
- Làm xong một phần: viết code kiểm thử theo docs/kiem_thu của phần đó và chạy cho tới khi qua hết (mục C2); chạy npm run lint ở bên đã sửa; rồi tóm tắt ngắn đã làm gì, ở file nào, và hướng dẫn người dùng chạy thử từng bước (mở trang nào, bấm gì, thấy gì là đúng), kể cả các trường hợp có "Cách kiểm: bấm tay".
- Danh sách bấm tay còn chờ nằm ở docs/kiem_thu/cho_bam_tay.md; làm xong mỗi phần thì cập nhật file này như ghi ở đầu file.
- Trong hướng dẫn bấm tay và báo cáo, không gọi tài khoản hay khóa học bằng chữ cái (H, A, B, K...). Gọi rõ bằng vai trò hoặc tên, ví dụ "tài khoản người cung cấp chủ khóa (ví dụ ncc01)", "học viên (ví dụ hv01)", "người cung cấp khác", "khóa đang bán dùng để thử".
- Chỉ lưu code bằng Git (commit) hoặc đẩy lên GitHub khi người dùng bảo. Lời nhắn commit viết bằng tiếng Việt, ngắn, nói rõ đã làm gì. Không bao giờ đưa file backend/.env, mật khẩu hay khóa bí mật lên GitHub.
- Trên giao diện và trong tài liệu chỉ dùng gạch ngắn "-", không dùng gạch dài.

## Khung dự án đã có sẵn (không làm lại)
- Backend:
  - config.js đọc và kiểm tra backend/.env (tên biến xem backend/.env.example), database/db.js (nhóm kết nối mysql2, giờ +07:00, hàm withTransaction).
  - Mẫu lỗi { loi, ma, cac_o } (lib/httpError.js, middleware/errorHandler.js, middleware/validate.js), kiểm tiêu đề Origin (middleware/checkOrigin.js).
  - Máy trung gian loopback và TIN_MAY_TRUNG_GIAN (app.js), chuẩn hóa địa chỉ IP (lib/diaChiIp.js).
  - Cookie phiên ava_phien (lib/token.js) và kiểm phiên ở mọi đường theo C4: tài khoản bị khóa trả 401 TAI_KHOAN_BI_KHOA, học viên đăng nhập nơi khác trả 401 DANG_NHAP_NOI_KHAC (middleware/auth.js: docPhien, canDangNhap, canVaiTro).
  - Hằng số: constants/vaiTro.js, constants/trangThai.js (ENUM chép đúng file SQL), constants/nghiepVu.js (số chép đúng Phần chung; số chỉ dùng ở một phần thì phần đó thêm, lấy đúng số trong đặc tả, không tự chế).
  - Thư mục backend/luu_tru với 8 thư mục con và việc chép backend/du_lieu_mac_dinh/chinh_sach.json, banner.json cùng 3 ảnh banner khi khởi động (lib/khoiDong.js, server.js).
  - Lệnh npm run seed tạo admin (scripts/seed.js, chuc_nang/tao_admin), đường GET /api/kiem-tra-ket-noi (chuc_nang/khung_trang).
  - Ghi nhật ký tập trung, không ghi mật khẩu, mã phiên, mã 6 số, khóa VNPay, mật khẩu ứng dụng Gmail, số CCCD (lib/logger.js).
  - Tạo mã giới thiệu 8 ký tự chữ in hoa và số cho lệnh seed, Phần 2 dùng lại khi đăng ký (lib/maGioiThieu.js).
  - Lệnh npm test (scripts/kiemThu.js) và 2 file kiểm thử hạ tầng trong backend/tests.
- Frontend: api/client.js và ApiError.js (đọc mẫu lỗi { loi, ma, cac_o }), AuthProvider, useAuth, BatLoiTrang (bộ bắt lỗi, trước tên là ErrorBoundary), TuCuonTrang (trước tên là CuonTrang), utils/dinhDang.js (dinhDangTien, dinhDangNgay) kèm 1 kiểm thử, constants/vaiTro.js, styles/variables.css và base.css, router/AppRouter.jsx (hiện chỉ có trang 404 tạm).
- Gốc: GitHub Actions (.github/workflows/ci.yml) chạy đúng các bước ở mục C2.

## Phần nào làm phần hạ tầng nào của Phần chung
- Phần 1: khung trang dùng chung (đầu trang, chân trang, ô thông báo nhỏ, khung khu quản trị), hàm định dạng tiền, ngày, ngày giờ, mã đơn, chữ trạng thái (Phần 1 mục 1.1), trang Chính sách, trang 403, 404 (thay trang 404 tạm).
- Phần 3: bộ đếm trong bộ nhớ (C13), gửi email bằng nodemailer kèm hộp thư giả khi kiểm thử (C14); Phần 4, 5 dùng lại.
- Phần 5: kiểm loại file bằng byte đầu (C12) và đường GET /api/anh (C12) cho ảnh đại diện; Phần 7 dùng lại cho ảnh bìa, video, tài liệu.
- Phần 7: việc chạy mỗi giờ xóa file tạm quá 24 giờ (C13), giới hạn 20MB cho đường đăng khóa; Phần 8 dùng lại.
- Phần 13: việc chạy mỗi phút chuyển đơn quá 30 phút sang "Hết hạn" (C13), VNPay giả khi kiểm thử.
- Phần 24: ghi file JSON an toàn (ghi file tạm rồi đổi tên, xếp hàng ghi lần lượt) và ghi, đọc lịch sử thay đổi trong file (lib/ghiFileJson.js, lib/lichSuNoiDung.js), khối "Lịch sử thay đổi" ba cột ở trang (frontend/src/components/khung_trang/quan_tri/MucLichSuQuanTri.jsx); Phần 25 dùng lại.
- Việc chạy định kỳ đặt trong backend/server.js, không đặt trong app.js.


## Cách dùng file này
- File gồm "Phần chung" và 25 phần chức năng, đánh số theo thứ tự nên làm. Phần 1 đến Phần 23 theo luận văn. Phần 24 (quản trị trang Chính sách) và Phần 25 (quản trị banner trang chủ) là chức năng thêm, không có trong luận văn.
- Nội dung file này cũng nằm sẵn trong thư mục dự án Do_An: Phần chung là docs/dac_ta/phan_00_chung.md, mỗi phần chức năng là một file docs/dac_ta/phan_XX_<tên>.md (ví dụ docs/dac_ta/phan_13_dat_hang_thanh_toan.md). docs/dac_ta/*.md là bản đặc tả gốc, mới nhất. File Word AVA_Dac_ta_cho_Claude_Code.docx (ngoài thư mục Do_An) sẽ được viết lại từ docs/dac_ta khi cần; không nhắc người dùng chép câu sang file Word.
- Phần chung đã được chép vào file CLAUDE.md ở thư mục gốc Do_An. Claude Code tự đọc file CLAUDE.md mỗi lần làm việc nên mọi phần chức năng đều dùng được các quy tắc chung này. Hai file backend/CLAUDE.md và frontend/CLAUDE.md ghi lại các quy tắc của Phần chung dành riêng cho backend và cho frontend.
- Mỗi lần làm một chức năng: mở Claude Code trong thư mục Do_An và gõ, ví dụ, "Làm Phần 13 theo docs/dac_ta/phan_13_dat_hang_thanh_toan.md" (hoặc dán đúng một phần chức năng, từ dòng tiêu đề của phần đó tới trước tiêu đề phần kế tiếp). Phần đó đã ghi đủ màn thiết kế cần xem, quy tắc, đường xử lý ở máy chủ, bảng dữ liệu, câu thông báo và cách kiểm tra.
- Mỗi phần có một danh sách kiểm thử cùng tên trong thư mục docs/kiem_thu (ví dụ docs/kiem_thu/phan_13_dat_hang_thanh_toan.md). Làm xong một phần thì Claude Code viết code kiểm thử của đúng phần đó theo danh sách này rồi chạy kiểm thử (xem C2).
- Nguồn nghiệp vụ gốc là Chương 2 của luận văn bản ngày 16/11/2026. Chỗ nào file này ghi chi tiết hơn Chương 2 là phần đã được sinh viên chốt thêm để lập trình.

# PHẦN CHUNG (chép vào CLAUDE.md)


## C1. Giới thiệu hệ thống
- AVA là sàn bán khóa học trực tuyến có thu phí, nhiều người cung cấp cùng bán trên một nền tảng. Có bốn nhóm người dùng: khách (chưa đăng nhập), học viên, người cung cấp khóa học (gọi tắt là người cung cấp) và quản trị viên (gọi tắt là admin).
- Người cung cấp tạo khóa học, bấm "Đăng" là khóa lên bán ngay, không có bước admin duyệt. Admin kiểm soát sau khi đăng: xem báo cáo vi phạm của học viên, ẩn hoặc gỡ vĩnh viễn khóa vi phạm.
- Học viên mua khóa qua cổng thanh toán (hiện dùng VNPay ở môi trường thử sandbox, không trừ tiền thật), học bài video, tài liệu PDF và bài trắc nghiệm, đánh giá và báo cáo vi phạm.
- Doanh thu chia theo hai mức cố định: người cung cấp nhận 90% khi học viên mua qua link giới thiệu của chính chủ khóa trong 24 giờ, các trường hợp còn lại nhận 60%. Tiền bán được tạm giữ 7 ngày rồi mới rút được. Học viên được hoàn tiền trong 7 ngày nếu chưa học quá 30% (admin xét).
- Mọi chữ hiển thị trên website là tiếng Việt.

## C2. Công nghệ, thư mục và kiểm thử
- Máy của sinh viên: Windows, Node.js 24 (file .nvmrc ghi 24), MySQL 8.4 chạy trong Laragon. Dự án gồm hai thư mục frontend và backend, nằm chung trong thư mục Do_An. Backend chạy ở cổng 8000, frontend chạy ở cổng 5173.
- Frontend: React tạo bằng Vite, viết JavaScript (không dùng TypeScript), React Router để chuyển trang, gọi máy chủ bằng Axios (không dùng fetch) có gửi kèm cookie (withCredentials). Riêng thẻ video phát thẳng từ đường GET /api/bai-hoc/:id/video và pdfjs-dist tự tải file PDF theo đường dẫn (Phần 14). Vite chuyển mọi đường bắt đầu bằng /api sang backend ở cổng 8000. Hiện tài liệu PDF bằng pdfjs-dist. Giao diện viết CSS theo đúng file thiết kế, không dùng thư viện giao diện có sẵn.
- Đầu trang, chân trang, khung hồ sơ (menu bên trái) và khung khu quản trị (menu dọc 9 mục) chỉ viết một lần thành thành phần dùng chung rồi gọi lại ở các trang, không chép lại ở từng trang.
- Thư mục trang (frontend/src/pages): có bốn thư mục vai trò là chung (trang ai cũng vào được hoặc dùng chung nhiều vai trò), hoc_vien, nguoi_cung_cap và quan_tri; mỗi trang nằm trong một thư mục con đặt tên theo thư mục thiết kế tương ứng. Ngay trong thư mục trang chỉ để file trang chính (tên bắt đầu bằng "Trang", là file router/AppRouter.jsx gọi tới) và file .css của nó; thư mục có nhiều trang chính (ví dụ chinh_sach_loi có TrangChinhSach và TrangLoi) thì để tất cả trang chính bên ngoài. Các file là một phần của trang (mảnh giao diện, hộp thoại, mục) đặt trong thư mục con cac_phan; thư mục trang chưa có file phần thì không tạo cac_phan. Chỉ file trang chính được đặt tên bắt đầu bằng "Trang"; file phần không có địa chỉ riêng thì đặt tên khác (ví dụ ManSoanBai.jsx, HopTenDanhMuc.jsx).
- Dòng đầu mỗi file .jsx trong frontend/src/pages là một câu chú thích tiếng Việt: file trang chính ghi "Trang <tên trang>, địa chỉ <địa chỉ>", file phần ghi "Phần của trang <tên trang>: <khu nào trên màn hình>". Tên trang lấy theo tiêu đề lớn trên màn hình. Chú thích cũ (mục đặc tả, màn thiết kế) để ở các dòng bên dưới.
- Mỗi chức năng một thư mục, cùng tên ở backend và frontend. Tên chức năng lấy theo thư mục thiết kế (thiet_ke/<tên>), viết thường không dấu nối bằng gạch dưới, ví dụ dang_nhap, quan_tri_danh_muc. Chức năng không có màn thiết kế riêng thì đặt tên theo việc nó làm, ví dụ khung_trang, lay_anh.
  - Backend: thư mục backend/chuc_nang/<tên> gồm các file <tênChứcNăng>.duongDan.js (các địa chỉ API của chức năng), <tênChứcNăng>.kiemTra.js (luật kiểm dữ liệu gửi lên), <tênChứcNăng>.nhanYeuCau.js (nhận yêu cầu, gọi xử lý, trả kết quả) và <tênChứcNăng>.xuLy.js (luật nghiệp vụ). <tênChứcNăng> là tên thư mục bỏ gạch dưới, viết liền, từ thứ hai trở đi viết hoa chữ đầu, ví dụ dang_nhap thành dangNhap. Chức năng không cần file nào thì không tạo file đó. Ví dụ: backend/chuc_nang/dang_nhap/dangNhap.xuLy.js.
  - File .duongDan.js của mỗi chức năng được gắn vào backend/chuc_nang/tatCaDuongDan.js, giữ nguyên địa chỉ đầy đủ (ví dụ /tai-khoan/dang-nhap). Việc chặn theo nhóm địa chỉ (/quan-tri chỉ admin, /nguoi-cung-cap chỉ người cung cấp, /ho-so cần đăng nhập) đặt một lần ở tatCaDuongDan.js; cạnh mỗi địa chỉ trong file .duongDan.js ghi một dòng chú thích ai được gọi.
  - Câu SQL nằm trong backend/repositories/<tên bảng>Repository.js; câu SQL không thuộc riêng bảng nào đặt tên theo việc. Phần kiểm tra dùng cho mọi đường (phiên đăng nhập, dữ liệu gửi lên, nguồn gửi, xử lý lỗi) nằm trong backend/middleware.
  - Frontend: thư mục trang cùng tên trong frontend/src/pages/<vai trò>/<tên>, và file gọi máy chủ frontend/src/api/<tênChứcNăng>.js, ví dụ api/dangNhap.js.
- Tên file = Loại + Nội dung, tiếng Việt không dấu, đọc lên là hiểu. Loại hay dùng ở frontend: Trang, Khung, Hop, ONhap, Muc, Buoc (kèm số, ví dụ Buoc1ThongTinKhoaHoc), Man. Đây là ví dụ hay dùng, không phải danh sách đóng: được dùng thêm động từ hoặc tên mô tả rõ như Chon (ChonAnhBia), Soan (SoanTracNghiem), Thanh (ThanhBuoc), DauTrang, ChanTrang, miễn đọc lên là hiểu file là gì. Không đặt tên tiếng Anh, trừ "use", "Provider", "Context" do React bắt buộc.
- Dòng đầu mọi file code tự viết ở frontend/src và backend (trừ file json, package và file kiểm thử) là một câu chú thích tiếng Việt nói file đó là gì; file trong frontend/src/pages theo mẫu ở mục trên. Trong file .xuLy.js và .nhanYeuCau.js, trước mỗi chức năng và mỗi bước lớn có một khung tiêu đề:
  ```
  // ==========================================
  // CHỨC NĂNG: ĐĂNG NHẬP (Phần 3)
  // Một đến ba câu nói đoạn dưới làm gì bằng lời thường, kèm câu báo lỗi nếu có.
  // ==========================================
  ```
  Bước lớn ghi "BƯỚC <số>: <việc>", ví dụ "BƯỚC 3: SO MẬT KHẨU". Câu báo hoặc hàm phụ dùng chung trong file ghi "DÙNG CHUNG: <việc>", ví dụ "DÙNG CHUNG: CÂU BÁO".
- Backend: Node.js với Express 5. Đọc ghi MySQL bằng câu SQL viết tay qua thư viện mysql2 (dùng pool và câu lệnh có tham số dấu ?), không dùng ORM (thư viện tự sinh câu SQL). Kiểm tra dữ liệu gửi lên bằng Zod. Băm mật khẩu và mã 6 số bằng bcrypt. Nhận file tải lên bằng multer. Gửi email bằng nodemailer qua Gmail dùng mật khẩu ứng dụng. Phiên đăng nhập dùng jsonwebtoken, đọc cookie bằng cookie-parser, thêm tiêu đề bảo mật bằng helmet, cho phép frontend gọi bằng cors, đọc file .env bằng dotenv.
- Kiểm tra cách viết code bằng oxlint ở cả frontend và backend. Không dùng thư viện file-type (loại file tự kiểm bằng mấy byte đầu, xem C12). Frontend có thêm gói @vitejs/plugin-react (gói đi kèm khi tạo React bằng Vite). Backend tự chạy lại khi sửa code bằng lệnh node --watch có sẵn trong Node, không cài nodemon. Ngoài các thư viện ghi trong mục này không cài thêm thư viện nào khác.
- Cơ sở dữ liệu MySQL tên ava, tạo từ file database/AVA_CSDL_18-11.sql ở thư mục gốc Do_An (23 bảng). Khi cần biết kiểu dữ liệu, độ dài hay ràng buộc chính xác của một cột thì mở file SQL này ra xem. Không tự đổi tên bảng hay tên cột. File SQL đã đúng, không cần sửa trước khi code.
- Tài khoản admin không đăng ký được trên website mà được tạo bằng lệnh npm run seed:
  - Tên đăng nhập, Gmail và mật khẩu của admin lấy từ ba dòng ADMIN_TEN_DANG_NHAP, ADMIN_GMAIL, ADMIN_MAT_KHAU trong backend/.env. Sinh viên tự điền ba dòng này. Mật khẩu admin cũng đúng 6 chữ số. Gmail phải đúng mẫu kiểm tra (CHECK) của cột Gmail trong file SQL.
  - Lệnh tạo một dòng nguoi_dung (vai_tro = 1) và một dòng quan_tri_vien kèm thông tin hợp đồng mẫu: số CCCD 079200001234, ngày cấp 01/05/2021, nơi cấp "Cục Cảnh sát quản lý hành chính về trật tự xã hội", số hợp đồng HD-2026-001, ngày bắt đầu hợp đồng 02/01/2026. Hai dòng được tạo trong một giao dịch.
  - Chạy lại lệnh được: tài khoản đã có (trùng tên đăng nhập hoặc Gmail) thì bỏ qua, không báo lỗi. Điền giá trị khác vào ba dòng trên rồi chạy lại thì tạo thêm một admin thứ hai. Từ admin thứ hai trở đi, số CCCD và số hợp đồng mẫu tự tăng thêm 1 (admin thứ hai là 079200001235 và HD-2026-002, admin thứ ba là 079200001236 và HD-2026-003), vì file SQL không cho hai admin trùng hai số này.
  - Số CCCD chỉ admin xem được và không bao giờ được ghi vào nhật ký.
- Kiểm thử: mỗi phần làm xong phải có kiểm thử.
  - Backend dùng node:test (có sẵn trong Node) cùng supertest, gửi yêu cầu vào từng đường API rồi so kết quả với đặc tả. Kiểm thử chạy trên database riêng tên ava_test: mỗi lần chạy thì xóa và tạo lại ava_test từ file database/AVA_CSDL_18-11.sql rồi tạo admin. Database ava không bị đụng tới.
  - Frontend dùng vitest, chỉ kiểm các hàm thuần tính toán và định dạng, ví dụ "1.250.000đ", "4,7", "8,00/10" và mã đơn.
  - Danh sách các trường hợp cần kiểm của mỗi phần nằm ở docs/kiem_thu/phan_XX_<tên>.md. Làm xong phần nào thì viết code kiểm thử của phần đó vào backend/tests (và frontend nếu có hàm thuần) theo đúng danh sách, rồi chạy cho tới khi qua hết.
  - Kiểm thử không gửi email thật và không gọi VNPay thật: dùng hộp thư giả và VNPay giả.
  - GitHub Actions chạy mỗi lần đẩy code lên GitHub: kiểm tra cách viết code (oxlint) và dựng thử frontend; bật một MySQL 8.4 tạm, nạp file SQL, chạy lệnh tạo admin, rồi chạy kiểm thử backend; chạy kiểm thử vitest của frontend. Chỉ chạy các kiểm thử đã có.
- Các thông số cấu hình nằm trong file backend/.env. File này không bao giờ được đưa lên GitHub. Có file backend/.env.example (được đưa lên GitHub) ghi tên mọi biến:
  - Giá trị công khai được điền sẵn trong .env.example, ví dụ cổng máy chủ 8000, CLIENT_ORIGIN = http://localhost:5173 (địa chỉ frontend), máy và tên database (localhost, ava), các đường dẫn VNPay sandbox.
  - Giá trị bí mật để trống trong .env.example, sinh viên tự điền vào .env, và không bao giờ in ra màn hình hay ghi vào nhật ký: mật khẩu MySQL, khóa ký phiên đăng nhập, khóa ký cookie (COOKIE_SECRET), Gmail và mật khẩu ứng dụng Gmail, mã website VNPay (vnp_TmnCode), khóa bí mật VNPay (vnp_HashSecret), mật khẩu admin.
  - Chưa điền cấu hình Gmail hoặc VNPay mà dùng tới chức năng cần nó thì máy chủ báo lỗi rõ ràng là đang thiếu dòng nào trong .env.

## C3. Hai cột da_xoa và khong_chan_ma_bam của bài học
- File SQL 18-11 đã có sẵn cột khong_chan_ma_bam trong bảng bai_hoc và cột tự tính ma_bam_dang_dung = IF(da_xoa = 0 AND khong_chan_ma_bam = 0, ma_bam_file, NULL). Cột ma_bam_dang_dung có ràng buộc không trùng, nên một file (cùng mã băm) chỉ được dùng ở một bài đang có hiệu lực.
- da_xoa = 1 nghĩa là người cung cấp đã xóa bài đó hoặc đã xóa cả khóa học. Bài đã xóa không còn chặn người khác đăng cùng file.
- khong_chan_ma_bam = 1 nghĩa là khóa học của bài đó đã bị gỡ vĩnh viễn. Bài vẫn còn (da_xoa vẫn là 0, admin vẫn xem được), nhưng không còn chặn người khác đăng lại cùng file (đúng Chương 2).
- Khi khóa chuyển "Bị gỡ vĩnh viễn" (do admin gỡ, do ẩn lần thứ hai, hoặc do khóa tài khoản người cung cấp ở lần ẩn thứ hai) thì đặt khong_chan_ma_bam = 1 cho mọi bài của khóa đó trong cùng một giao dịch.
- Cột bi_an_boi của bảng khoa_hoc dùng giá trị 'Hệ thống - khóa tài khoản' (gạch ngắn), đúng như file SQL.

## C4. Vai trò và phiên đăng nhập
- Cột nguoi_dung.vai_tro: 1 = admin, 2 = học viên, 3 = người cung cấp. Mỗi tài khoản đúng một vai trò. Học viên có thêm một dòng trong hoc_vien, người cung cấp có một dòng trong nguoi_cung_cap, admin có một dòng trong quan_tri_vien (cột id_nguoi_dung trỏ về nguoi_dung). Các bảng nghiệp vụ trỏ về bảng con (id_hoc_vien, id_nguoi_cung_cap, id_quan_tri_vien), riêng lich_su_khoa_hoc.id_nguoi_dung trỏ về nguoi_dung.
- Phiên đăng nhập là một mã có chữ ký (JWT) cất trong cookie tên ava_phien: httpOnly (mã JavaScript của trang không đọc được), SameSite=Lax, có hạn 7 ngày. Trong mã có id người dùng, vai trò, thời điểm hết hạn, và với học viên thì có thêm địa chỉ IP đã xác nhận lúc đăng nhập. Không có bảng phiên trong cơ sở dữ liệu.
- Mỗi yêu cầu có gửi kèm cookie ava_phien, ở bất kỳ đường nào kể cả đường công khai không cần đăng nhập, máy chủ đọc lại dòng nguoi_dung:
  - khoa = 1 thì xóa cookie, trả lỗi 401 kèm mã TAI_KHOAN_BI_KHOA và lý do khóa. Frontend chuyển về trang đăng nhập với dòng "Tài khoản đã bị khóa. Lý do: [lý do]. Liên hệ hỗ trợ nếu bạn cho rằng có nhầm lẫn."
  - Học viên mà địa chỉ IP trong mã khác hoc_vien.dia_chi_ip (nghĩa là đã xác nhận đăng nhập ở nơi khác) thì xóa cookie, trả 401 kèm mã DANG_NHAP_NOI_KHAC. Frontend chuyển về trang đăng nhập với dòng "Tài khoản của bạn vừa đăng nhập ở một địa chỉ mạng khác."
  - Ngoại lệ duy nhất (Phần 13 mục 13.7): đường GET /api/thanh-toan/vnpay-tra-ve (trình duyệt quay về từ VNPay) gặp hai trường hợp trên thì vẫn xóa cookie nhưng coi là khách, xử lý kết quả thanh toán trước rồi trả 401 không kèm hai mã trên, để đơn đã trả tiền không kẹt ở "Chờ thanh toán" chỉ vì cookie. Frontend đang ở trang /thanh-toan/ket-qua mà bị chuyển về trang đăng nhập thì giữ đường dẫn quay lại trang đó (kể cả các tham số vnp_). Các đường khác giữ nguyên luật trên.
- Đổi mật khẩu hoặc đặt lại mật khẩu không đăng xuất các nơi khác (hạn chế đã biết).
- Địa chỉ IP lấy từ yêu cầu và quy về một dạng trước khi so: "::1" và "::ffff:127.0.0.1" đổi thành "127.0.0.1", bỏ phần "::ffff:" ở đầu các địa chỉ IPv4.
- Máy trung gian: Express luôn tin địa chỉ do máy trung gian chạy ngay trên máy mình (loopback, tức Vite) chuyển tới. Vite được đặt để mở cho các máy khác trong cùng mạng wifi (mạng LAN) và chuyển kèm địa chỉ thật của máy gửi yêu cầu (tùy chọn xfwd). Biến môi trường TIN_MAY_TRUNG_GIAN (mặc định tắt) chỉ dùng khi đưa website lên máy chủ thật có máy trung gian khác đứng trước.
- Thử luồng "địa chỉ mạng mới" bằng điện thoại trên máy cá nhân: chỉ đổi một dòng CLIENT_ORIGIN trong backend/.env thành địa chỉ wifi của máy tính (ví dụ http://192.168.1.5:5173), chạy lại backend và frontend, rồi mở địa chỉ đó trên điện thoại dùng chung wifi. Máy chủ sẽ thấy địa chỉ 192.168.x.x của điện thoại. Khi đưa lên tên miền thật thì điện thoại dùng bình thường, không cần làm bước này.

## C5. Phân quyền
Mọi đường xử lý ở máy chủ đều kiểm tra đăng nhập và vai trò, không chỉ dựa vào việc ẩn nút trên giao diện.
| Chức năng | Khách | Học viên | Người cung cấp | Admin |
| --- | --- | --- | --- | --- |
| Xem trang chủ, danh sách và chi tiết khóa học đang bán; tìm kiếm, lọc, sắp xếp; xem bài học thử | Có | Có | Có | Có |
| Đăng ký, đăng nhập, quên mật khẩu | Có | Không | Không | Không |
| Đăng xuất, xem và sửa hồ sơ, đổi mật khẩu, đổi Gmail | Không | Có | Có | Có |
| Giỏ hàng | Có (giỏ tạm trong trình duyệt) | Có | Không | Không |
| Thanh toán, lịch sử và chi tiết đơn hàng, kiểm tra lại thanh toán | Phải đăng nhập bằng tài khoản học viên | Đơn của mình | Không | Không |
| Vào học, làm bài trắc nghiệm, tiến độ học | Chỉ bài học thử, không có tiến độ | Khóa có quyền học (có tiến độ); khóa khác chỉ bài học thử | Khóa của mình, không tạo tiến độ | Mọi khóa, không tạo tiến độ |
| Đánh giá khóa học | Không | Khóa có quyền học và đã học xong ít nhất 1 bài | Không | Không |
| Xem đánh giá; báo cáo đánh giá vi phạm | Chỉ xem | Xem; báo cáo khi đang có quyền học khóa đó (trừ đánh giá của chính mình) | Chỉ xem | Chỉ xem |
| Báo cáo khóa học vi phạm | Không | Khi đang có quyền học: phần giới thiệu khóa và mọi bài | Không | Không |
| Chia sẻ link khóa học đang bán | Có (link thường, không có mã) | Có (link kèm mã giới thiệu) | Khóa của người khác: link kèm mã; khóa của mình: nút "Sao chép link giới thiệu" ở hồ sơ | Không |
| Tạo, đăng, sửa, ẩn, đăng lại, xóa khóa học và bài học; ví, rút tiền; nhận thông báo | Không | Không | Khóa và ví của mình | Không |
| Ẩn, gỡ vĩnh viễn khóa học; xử lý báo cáo; quản lý người dùng và danh mục; xem đơn hàng và hoàn tiền; duyệt rút tiền; xem lịch sử khóa học | Không | Không | Không | Có |
| Xem trang Chính sách và điều khoản | Có | Có | Có | Có |
| Thêm, sửa, xóa, đổi thứ tự các điều của chính sách; thêm, xóa ảnh banner trang chủ; xem lịch sử thay đổi của hai mục này (Phần 24 và 25, chức năng thêm, không có trong luận văn) | Không | Không | Không | Có |

- Chưa đăng nhập mà vào trang cần đăng nhập thì chuyển sang trang đăng nhập, đăng nhập xong quay lại đúng trang đó (chỉ nhận đường dẫn quay lại là đường dẫn nội bộ bắt đầu bằng "/", không nhận địa chỉ trang khác để chống chuyển hướng sang trang lạ).
- Sai vai trò thì hiện trang lỗi 403 "Bạn không có quyền truy cập" ngay tại đường dẫn đang mở, không chuyển sang đường dẫn khác (không có đường /khong-co-quyen). Trang không tồn tại hoặc người xem không đủ quyền xem nội dung đó thì hiện trang lỗi 404.
- Người cung cấp chỉ thao tác trên khóa học, bài học và ví của mình; học viên chỉ xem giỏ hàng, đơn hàng, tiến độ của mình. Mở dữ liệu của người khác thì trả 404.
- Quyền học (dùng ở nhiều phần): học viên được học một khóa khi cả bốn điều sau đúng: có ít nhất một dòng chi_tiet_don_hang của khóa đó thuộc một don_hang của chính học viên có trang_thai 'Đã thanh toán' và da_hoan_tien = 0; khóa không 'Bị gỡ vĩnh viễn' và chưa bị xóa; tài khoản học viên không bị khóa; tài khoản người cung cấp chủ khóa không bị khóa. Không có bảng ghi danh, quyền học luôn được tính lại từ đơn hàng. Khóa đang "Bị ẩn" thì học viên đã mua vẫn học bình thường.
- "Học viên đã mua" (dùng cho trang "Khóa học không khả dụng" và nhãn "Không khả dụng"): học viên có ít nhất một dòng chi_tiet_don_hang của khóa đó trong đơn 'Đã thanh toán' của chính mình với da_hoan_tien = 0, không xét trạng thái khóa và tài khoản người cung cấp.

## C6. Quy ước đường xử lý ở máy chủ (API)
- Mọi đường bắt đầu bằng /api, nhận và trả dữ liệu dạng JSON (trừ tải file lên và phát file).
- Thành công thì trả thẳng dữ liệu, không bọc trong { data }, ví dụ { "dang_nhap": false }. Riêng đường IPN (máy chủ VNPay gọi tới) trả đúng { "RspCode", "Message" } như VNPay yêu cầu (Phần 13 mục 13.7); đường trình duyệt quay về từ VNPay trả dữ liệu như mọi đường khác.
- Lỗi trả theo mẫu: mã trạng thái HTTP kèm nội dung { "loi": "câu thông báo hiện cho người dùng", "ma": "MA_LOI_NEU_CO", "cac_o": { "ten_o": "câu lỗi dưới ô đó" } }. Chỗ nào phần chức năng cần trả thêm thông tin thì thêm trường cùng cấp với loi, ma, cac_o (ví dụ vi_tri_bai khi trùng file, số giây còn lại khi bị chặn).
- Dùng 400 khi dữ liệu sai, 401 khi chưa đăng nhập hoặc phiên hết hiệu lực, 403 khi sai vai trò (ví dụ người cung cấp gọi API giỏ hàng) hoặc khi thao tác bị cấm với tài khoản đích (admin khóa tài khoản admin, Phần 21), 404 khi không tìm thấy hoặc không đủ quyền xem, 409 khi trùng hoặc trạng thái vừa đổi, 413 khi file hoặc dữ liệu gửi lên quá lớn, 429 khi bị chặn do làm quá nhiều lần.
- Mọi thao tác làm thay đổi dữ liệu dùng POST, PUT, PATCH hoặc DELETE và chỉ nhận khi tiêu đề Origin đúng bằng CLIENT_ORIGIN (chống trang web lạ lợi dụng cookie đăng nhập, gọi là CSRF). Ngoại lệ: hai đường nhận kết quả từ cổng thanh toán (Phần 13).
- Dữ liệu gửi lên luôn được kiểm tra lại ở máy chủ bằng Zod (độ dài, định dạng, giá trị cho phép), kể cả khi trang đã kiểm tra trước.
- Câu SQL luôn có tham số, không ghép chuỗi. Nội dung người dùng gõ khi hiển thị phải được thoát ký tự (React tự làm; không dùng dangerouslySetInnerHTML) để chống chèn mã script (XSS).
- Nhóm thao tác phải "trọn gói hoặc không gì cả" thì chạy trong một giao dịch cơ sở dữ liệu (transaction) và khóa dòng cần thiết bằng SELECT … FOR UPDATE.
- Đường GET /api/kiem-tra-ket-noi (có sẵn trong khung dự án) trả { "server": "ok", "database": "ok" } khi máy chủ chạy và kết nối được MySQL. Đường này dùng để kiểm tra máy chủ còn chạy, kể cả trong GitHub Actions.

## C7. Đường dẫn các trang (frontend)
- / trang chủ; /khoa-hoc danh sách khóa học (nhận ?tu_khoa=, ?danh_muc=, ?gia=, ?sap_xep=, ?trang=); /khoa-hoc/:id chi tiết khóa học (đường dẫn dùng số id của khóa, không dùng chữ không dấu; chữ "ava.vn/khoa-hoc/lap-trinh-web" trong thiết kế chỉ là minh họa); /khoa-hoc/:id/hoc/:idBai trang học.
- /dang-ky, /dang-nhap, /xac-nhan-dang-nhap, /quen-mat-khau, /dat-lai-mat-khau.
- /gio-hang, /thong-tin-don-hang, /thanh-toan/ket-qua (trang kết quả sau khi cổng thanh toán đưa về), /don-hang/:id (chi tiết đơn của học viên).
- /ho-so (trang hồ sơ dài, menu trái bấm thì cuộn tới mục). Các mục: #thong-tin-ca-nhan; học viên thêm #khoa-hoc-cua-toi, #tien-do-hoc, #lich-su-don-hang; người cung cấp thêm #quan-ly-khoa-hoc, #vi, #rut-tien; admin thêm #thong-tin-hop-dong.
- /doi-mat-khau (đổi mật khẩu), /doi-gmail (đổi Gmail): hai trang riêng, phải đăng nhập, dùng cho học viên, người cung cấp và admin (Phần 5).
- /nguoi-cung-cap/tao-khoa-hoc (tạo khóa), /nguoi-cung-cap/khoa-hoc/:id (quản lý khóa), /thong-bao (tất cả thông báo của người cung cấp).
- /chinh-sach: mỗi điều có neo #dieu-<số thứ tự của điều>, ví dụ #dieu-1 là Điều 1.
- Khu quản trị: /quan-tri/khoa-hoc (trang mở đầu khi admin đăng nhập), /quan-tri/khoa-hoc/:id, /quan-tri/bao-cao-khoa-hoc, /quan-tri/bao-cao-danh-gia, /quan-tri/nguoi-dung, /quan-tri/danh-muc, /quan-tri/don-hang, /quan-tri/rut-tien, /quan-tri/chinh-sach, /quan-tri/banner.

## C8. Dùng thiết kế
- Thiết kế nằm ở thư mục thiet_ke/ trong Do_An, mỗi chức năng một thư mục con, mỗi màn một file HTML. Mỗi phần chức năng ghi rõ đường dẫn các file cần xem. Phụ lục A cuối file là bảng đối chiếu tên màn với tên file.
- File thiết kế là chuẩn cho bố cục, màu, cỡ chữ, khoảng cách, chữ trên nút, nhãn, chữ gợi ý trong ô. Làm giống hệt. Font chữ Be Vietnam Pro.
- Số liệu, tên người, tên khóa trong thiết kế chỉ là dữ liệu mẫu; trang thật lấy dữ liệu từ cơ sở dữ liệu. Chữ có dạng [Số], [Tên người dùng], [Năm] là chỗ điền dữ liệu thật.
- Một màn thiết kế thường chỉ vẽ một trạng thái (ví dụ đang báo lỗi). Trang thật là một trang duy nhất, hiện trạng thái tương ứng tùy dữ liệu và người xem.
- Chỗ nào phần chức năng ghi khác thiết kế thì làm theo phần chức năng.
- Trang "Trang thanh toán VNPay (minh họa)" là trang của VNPay, AVA không làm trang này.
- Giao diện điện thoại: mọi trang phải hiển thị tốt ở ba độ rộng 1280px (máy tính), 768px (máy tính bảng) và 375px (điện thoại), không vỡ bố cục, không phải kéo ngang. Thiết kế chỉ có bản máy tính. Ở độ rộng nhỏ, Claude Code tự xếp lại bố cục nhưng giữ cùng màu, chữ, kiểu nút của thiết kế, ví dụ menu thành nút ba gạch, các cột xếp chồng lên nhau.

## C9. Đầu trang, chân trang, thông báo nhỏ
- Đầu trang công khai có bốn kiểu theo người xem (xem thiet_ke/chung/):
  - Khách: logo AVA, nút "Danh mục" (menu xổ), "Khóa học nổi bật", "Chính sách", ô tìm kiếm, biểu tượng giỏ hàng, "Đăng nhập", "Đăng ký".
  - Học viên: như khách nhưng thay "Đăng nhập", "Đăng ký" bằng ảnh đại diện; bấm ảnh đại diện mở menu "Hồ sơ cá nhân", "Khóa học của tôi", "Lịch sử đơn hàng", "Đăng xuất".
  - Người cung cấp: thêm mục "Tạo khóa học" trên thanh, chuông thông báo có số chưa đọc, không có giỏ; menu ảnh đại diện có "Hồ sơ cá nhân", "Quản lý khóa học", "Rút tiền", "Đăng xuất".
  - Admin xem trang công khai: không giỏ, không chuông; menu ảnh đại diện có "Trang quản trị", "Hồ sơ", "Đăng xuất".
  - Màn hẹp (dưới 1024px): đầu trang luôn nằm một hàng, không bao giờ phải kéo ngang. Logo sát trái; bên phải theo thứ tự: với khách là giỏ hàng, chữ "Đăng nhập", nút "Đăng ký" (cỡ nhỏ), nút ba gạch; với người đã đăng nhập là giỏ hàng (học viên) hoặc chuông (người cung cấp), ảnh đại diện, nút ba gạch (admin không có giỏ, không có chuông). "Đăng nhập" và "Đăng ký" luôn hiện trên đầu trang, không giấu vào menu ba gạch. Menu ba gạch chứa "Danh mục", "Khóa học nổi bật", "Tạo khóa học" (chỉ người cung cấp), "Chính sách" và ô tìm kiếm. Màn rất hẹp (dưới 360px) thì ẩn chữ "AVA" cạnh logo, chỉ giữ hình logo.
- Ảnh đại diện: có ảnh thì hiện ảnh, chưa có thì hiện chữ cái đầu của họ tên (họ tên trống thì chữ cái đầu của tên đăng nhập), in hoa.
- Menu "Danh mục" mở khi bấm nút "Danh mục" (rê chuột lên nút không mở); bấm lại nút, bấm ra ngoài hoặc bấm Esc thì đóng; chuột ra khỏi menu thì menu không đóng. Mới mở thì menu chỉ có cột 1; đóng rồi mở lại thì cũng về như vậy.
  - Cột 1 liệt kê danh mục đang có ít nhất một khóa "Đang bán" (chưa xóa), sắp theo tên; mỗi danh mục có mũi nhọn nhỏ bên phải (hình vẽ, không dùng ký tự). Cuối cột có "Xem tất cả khóa học" mở /khoa-hoc.
  - Máy có chuột (trình duyệt báo rê chuột được và con trỏ chính xác) và màn từ 1024px: rê chuột vào một danh mục ở cột 1 (chuột dừng trên danh mục khoảng 0,15 giây mới đổi, để kéo chuột chéo sang cột 2 không nhảy sang danh mục khác) hoặc dùng phím Tab tới danh mục đó thì danh mục được tô như đang chọn và cột 2 mở bên phải; chuột ra khỏi menu thì cột 2 giữ danh mục vừa xem. Bấm vào danh mục (hoặc Enter khi đang ở danh mục đó) thì mở /khoa-hoc?danh_muc=<id> và đóng menu.
  - Cột 2 có tiêu đề nhỏ in hoa "Khóa học <tên danh mục>", tối đa 6 khóa của danh mục theo đúng luật khóa hiện ở trang danh sách (Phần 10 mục 10.4), nhiều học viên nhất ở trên (bằng nhau thì khóa mới hơn đứng trước). Mỗi dòng chỉ có tên khóa, cùng kiểu chữ với dòng danh mục ở cột 1 (không có ảnh bìa, không hiện giá; tên dài quá 2 dòng thì cắt bằng dấu ba chấm), bấm thì mở /khoa-hoc/<id> và đóng menu. Cuối cột có "Xem tất cả khóa học <tên danh mục>" mở /khoa-hoc?danh_muc=<id>.
  - Khóa của cột 2 được tải khi danh mục được chọn lần đầu; đang tải thì cột 2 hiện khung chờ (3 thanh xám); đã tải thì chọn lại danh mục đó (rê qua lại) không tải lại cho tới khi đóng menu. Không tải được thì hiện ô thông báo nhỏ với câu lỗi của máy chủ, cột 2 chỉ còn tiêu đề. Danh mục không còn khóa nào hiện được (ví dụ khóa vừa bị ẩn) thì cột 2 có tiêu đề và dòng "Danh mục này chưa có khóa học nào", không có liên kết "Xem tất cả" ở cuối.
  - Máy không có chuột (điện thoại, máy tính bảng, kể cả khi xoay ngang rộng từ 1024px) và màn hẹp (dưới 1024px): không xếp hai cột cạnh nhau, rê chuột không chọn danh mục; chạm (bấm) danh mục thì không đổi trang mà danh sách danh mục được thay bằng danh sách khóa của danh mục đó, phía trên có nút "Quay lại" về danh sách danh mục.
  - Độ rộng quyết định chỗ đặt menu: từ 1024px menu xổ ngay dưới nút "Danh mục"; dưới 1024px menu nằm trong nút ba gạch, đóng menu ba gạch thì lần mở sau về danh sách danh mục.
- Ô tìm kiếm: gõ rồi bấm Enter thì mở /khoa-hoc?tu_khoa=<chữ đã gõ>. Ô để trống (hoặc chỉ có dấu cách) mà bấm Enter thì không làm gì, vẫn ở trang đó.
- Bấm logo AVA ở mọi trang (kể cả khu quản trị) về trang chủ.
- Chân trang lấy chân trang của màn Trang chủ làm chuẩn, giống hệt nhau ở mọi trang có chân trang:
  - Logo AVA, câu "Học từng bài, mỗi ngày tiến thêm một bước." và ba biểu tượng mạng xã hội.
  - Cột "Danh mục": tối đa 5 danh mục có nhiều khóa đang bán nhất.
  - Cột "Về chúng tôi": "Về AVA" mở /chinh-sach#dieu-1 (cuộn tới Điều 1); "Chính sách và điều khoản" mở /chinh-sach từ đầu trang.
  - Cột "Hỗ trợ": chỉ có dòng "avahotro@gmail.com", bấm vào thì mở ứng dụng thư (liên kết mailto:avahotro@gmail.com).
  - Khối "Liên hệ hỗ trợ": "Gmail: avahotro@gmail.com", "Điện thoại: 028 7300 8899", "Giờ làm việc: 8:00 - 17:00, thứ Hai đến thứ Sáu".
  - Dòng cuối: "© [Năm] AVA. Bảo lưu mọi quyền." (điền năm hiện tại). Chân trang không có dòng "Thanh toán an toàn qua ..."; màn thiet_ke/trang_chu/trang_chu.html (và các màn khác có vẽ chân trang) vẫn còn dòng này nhưng không làm.
- Trang có chân trang: mọi trang dùng đầu trang công khai (trừ trang học và trang làm bài trắc nghiệm), gồm trang chủ, danh sách khóa học, chi tiết khóa học, giỏ hàng, thông tin đơn hàng, kết quả thanh toán, chi tiết đơn hàng, hồ sơ, trang Thông báo, tạo khóa học, quản lý khóa học (kể cả thêm và sửa bài), Chính sách, trang lỗi 403 và 404. Nhiều màn thiết kế của các trang này không vẽ chân trang, nhưng trang thật vẫn có.
- Trang không có chân trang: các trang tài khoản không dùng đầu trang công khai (đăng nhập, xác nhận đăng nhập, đăng ký, quên mật khẩu, đặt lại mật khẩu, đổi mật khẩu, đổi Gmail), trang học, trang làm bài trắc nghiệm và mọi trang dùng đầu trang "Quản trị" (toàn bộ khu quản trị và trang hồ sơ của admin).
- Khu quản trị có đầu trang gọn chữ "Quản trị" và menu dọc 9 mục: Khóa học, Báo cáo khóa học, Báo cáo đánh giá, Người dùng, Danh mục, Đơn hàng, Yêu cầu rút tiền, Chính sách, Banner (mục "Banner" không có trong các màn thiết kế, Phần 25). Ba mục có số tròn: "Báo cáo khóa học" = số dòng đang chưa xử lý (cách gom dòng ở Phần 20), "Báo cáo đánh giá" = số đánh giá đang có phiếu chưa xử lý, "Yêu cầu rút tiền" = số yêu cầu "Chờ duyệt". Số bằng 0 thì không hiện. Hai mục "Chính sách" và "Banner" không có số tròn.
- Thông báo sau khi làm xong một việc hoặc sau khi chuyển trang (ví dụ "Đã thêm vào giỏ hàng") hiện thành ô nhỏ ở giữa, phía trên, ngay dưới đầu trang (trang không có đầu trang thì sát phía trên), tự tắt sau khoảng 5 giây. Lỗi dưới ô nhập thì hiện chữ đỏ ngay dưới ô.
- Chuyển trang: trang đang tải dữ liệu hiện khung chờ (các khối xám đúng hình dáng nội dung, không có chữ) thay cho chỗ trống; có dữ liệu thì nội dung hiện mờ dần khoảng 150 đến 200ms. Chuyển giữa hai trang cùng loại (bài này sang bài khác, khóa này sang khóa khác, đổi bộ lọc) thì giữ nội dung cũ tới khi có nội dung mới. Chỗ ảnh luôn được giữ sẵn đúng kích thước. Máy bật chế độ giảm chuyển động thì tắt hiệu ứng mờ dần và nhấp nháy, khung chờ đứng yên; riêng vòng xoay báo đang xử lý (ví dụ cạnh "Đang kiểm tra với VNPay") vẫn quay, chậm hơn, vì đứng yên trông như web bị treo.

## C10. Định dạng chung
- Giờ: mọi mốc thời gian tính theo giờ Việt Nam (+07:00). Kết nối mysql2 đặt timezone '+07:00' và chạy SET time_zone = '+07:00' cho mỗi kết nối. Mọi phép so thời gian (30 phút, 24 giờ, 7 ngày, 10 phút, 60 giây) làm trong câu SQL bằng NOW() của MySQL, không trộn giờ của Node với giờ của MySQL. Ngoại lệ thứ nhất: ngày "Cập nhật lần cuối" của trang Chính sách và thời điểm trong lịch sử thay đổi của chính sách và banner lấy theo giờ Node ở múi giờ Asia/Ho_Chi_Minh, vì các nội dung này nằm trong file, không nằm trong MySQL (Phần 24 mục 24.4, Phần 25 mục 25.4). Ngoại lệ thứ hai: dọn file tạm quá 24 giờ so theo giờ của file trên máy chủ, vì file tạm không nằm trong MySQL. Ngoại lệ thứ ba: các bộ đếm, lượt đổi mật khẩu và lượt đổi Gmail ở mục C13 so theo giờ của Node, vì nằm trong bộ nhớ máy chủ, không nằm trong MySQL.
- Ngày hiển thị dạng dd/mm/yyyy, ngày giờ dạng dd/mm/yyyy HH:mm. Thời điểm trong chuông thông báo hiện kiểu "5 phút trước", "2 giờ trước", "Hôm qua", "3 ngày trước", quá 7 ngày thì hiện ngày.
- Tiền là số nguyên đồng, hiện có dấu chấm ngăn nghìn và chữ đ liền sau, ví dụ 349.000đ.
- Điểm, phần trăm: điểm trung bình đánh giá làm tròn 1 chữ số thập phân, dùng dấu phẩy (4,7); tỷ lệ từng mức sao làm tròn thành số nguyên phần trăm; điểm trắc nghiệm làm tròn 2 chữ số thập phân, hiện dạng 8,00/10; tiến độ khóa làm tròn xuống thành số nguyên phần trăm; phần tiền người cung cấp nhận làm tròn xuống đồng, phần AVA nhận = giá trừ phần người cung cấp.
- Mã đơn hiển thị dạng AVA-yymmdd-nnnn, ghép từ don_hang.ngay_tao (yymmdd) và don_hang.id đệm số 0 bên trái cho đủ ít nhất 4 chữ số (vượt 9999 thì để nguyên số chữ số). Mã đơn không lưu thành cột. Khi nhận mã đơn từ ngoài vào, tách phần số để tìm đơn theo id rồi so lại phần ngày với ngay_tao. Lưu ý khi chạy thử: không xóa và tạo lại database ava trong cùng một ngày (id quay về 1 sẽ trùng mã đơn đã gửi VNPay). Luật này chỉ áp cho database ava; database kiểm thử ava_test dùng VNPay giả nên được xóa và tạo lại mỗi lần chạy kiểm thử.
- Tên hiện ở trang công khai (người cung cấp, người viết đánh giá) là họ tên; họ tên trống thì hiện "Học viên AVA". Khu quản trị hiện tên đăng nhập, trừ tên người ở tab "Lịch sử thay đổi" và dòng "Người xử lý" (Phần 19 mục 19.3, 19.4, 19.7), ở hai trang "Báo cáo khóa học", "Báo cáo đánh giá" (Phần 20), các dòng "Tài khoản:", "Người khóa" ở trang Người dùng (Phần 21), ô "Người hoàn tiền" của khóa đã hoàn tiền trong hộp chi tiết đơn hàng (Phần 22 mục 22.4), cột "Người cung cấp", dòng "Người xử lý", dòng "Người cung cấp:" trong hai hộp ở trang Yêu cầu rút tiền (Phần 23 mục 23.3), và cột "Người thực hiện" của khối "Lịch sử thay đổi" ở hai trang Chính sách, Banner của khu quản trị (Phần 24 mục 24.3, Phần 25 mục 25.3): ở đó hiện họ tên kèm tên đăng nhập trong ngoặc, ví dụ "Nguyễn Văn An (anv01)"; họ tên trống thì chỉ hiện tên đăng nhập.
- Trên giao diện chỉ dùng gạch ngắn "-", không dùng gạch dài.

## C11. Đổi giá trị lưu sang chữ hiển thị
- khoa_hoc.trang_thai và bi_an_boi: 'Đang bán' → "Đang bán"; 'Bị ẩn' + 'Tự ẩn' → "Bị ẩn (tự ẩn)"; 'Bị ẩn' + 'Admin ẩn' → "Bị ẩn (admin ẩn)"; 'Bị ẩn' + 'Hệ thống - khóa tài khoản' → "Bị ẩn (hệ thống - khóa tài khoản)"; 'Bị gỡ vĩnh viễn' → "Bị gỡ vĩnh viễn".
- bao_cao_khoa_hoc.bien_phap_xu_ly: NULL → "Chưa xử lý"; 'Không vi phạm' → "Không vi phạm"; 'Ẩn khóa' → "Đã ẩn khóa"; 'Gỡ vĩnh viễn' → "Đã gỡ vĩnh viễn".
- bao_cao_danh_gia.bien_phap_xu_ly: NULL → "Chưa xử lý"; 'Không vi phạm' → "Không vi phạm"; 'Ẩn đánh giá' → "Đã ẩn đánh giá".
- giao_dich_thanh_toan.nguon_den: 'Trình duyệt' → "Trình duyệt"; 'Máy chủ cổng thanh toán' → "Máy chủ " + tên cổng (ví dụ "Máy chủ VNPay"); 'Kiểm tra lại' → "Kiểm tra lại".
- Tên cổng thanh toán (chữ "VNPay" trên giao diện) lấy từ cong_thanh_toan.ten, không viết cứng trong code. Riêng nội dung các điều của chính sách là chữ thường do admin gõ: bản mặc định chỉ ghi "cổng thanh toán", không ghi tên cổng; admin gõ tên cổng (ví dụ "VNPay") vào đó thì đổi cổng phải tự sửa (Phần 24).

## C12. Lưu file
- Mọi file nằm trong thư mục backend/luu_tru (không công khai, không phục vụ trực tiếp), tên file trên máy chủ là chuỗi ngẫu nhiên (uuid) kèm đuôi: luu_tru/video, luu_tru/tai_lieu, luu_tru/anh_bia, luu_tru/anh_dai_dien, luu_tru/anh_banner (ảnh banner trang chủ, Phần 9 và 25), luu_tru/tam/<id_nguoi_cung_cap> (file tạm lúc tạo hoặc sửa khóa), luu_tru/kho_luu_tru (file cũ giữ làm bằng chứng), luu_tru/noi_dung (file chinh_sach.json chứa nội dung trang Chính sách, Phần 24; file banner.json chứa danh sách banner trang chủ, Phần 9 và 25; hai file lich_su_chinh_sach.json và lich_su_banner.json ghi lịch sử thay đổi của hai file đó). Riêng các file mặc định trong backend/du_lieu_mac_dinh (chinh_sach.json, banner.json và 3 ảnh banner trong thư mục anh_banner) nằm ngoài luu_tru và được đưa lên GitHub (Phần 1 mục 1.3, Phần 9 mục 9.5).
- Cột lưu file trong database ghi đường dẫn tương đối tính từ luu_tru, ví dụ anh_bia/3f2a....jpg.
- Kiểm tra loại file thật bằng mấy byte đầu file, không tin phần đuôi tên file: MP4 có chữ "ftyp" ở vị trí byte thứ 4; PDF bắt đầu bằng "%PDF-"; JPG bắt đầu bằng FF D8 FF; PNG bắt đầu bằng 89 50 4E 47.
- Video và tài liệu chỉ lấy được qua đường có kiểm tra quyền (Phần 14). Video trả về theo từng đoạn (HTTP Range, trình duyệt xin từng phần của file) để tua được.
- Ảnh bìa, ảnh đại diện và ảnh banner trang chủ lấy qua ba đường công khai (không cần đăng nhập): GET /api/anh/anh_bia/<tên file>, GET /api/anh/anh_dai_dien/<tên file> và GET /api/anh/anh_banner/<tên file>. Đường này chỉ cho lấy trong ba thư mục anh_bia, anh_dai_dien và anh_banner, tên file phải đúng mẫu uuid kèm đuôi; sai thì trả 404.
- Dấu vân tay của file (mã băm SHA-256 viết chữ thường 64 ký tự) do máy chủ tự tính sau khi nhận đủ file.
- Thời lượng video do trình duyệt đọc được khi phát thử và gửi lên (giây, số nguyên làm tròn lên); máy chủ chỉ kiểm tra trong khoảng 1 đến 21600 giây (1 giây đến 6 giờ). Không dùng ffmpeg.

## C13. Bộ đếm trong bộ nhớ máy chủ và việc chạy định kỳ
- Các bộ đếm và lượt đang làm dở sau lưu trong bộ nhớ của máy chủ Node (một Map), không lưu cơ sở dữ liệu; khởi động lại máy chủ thì về 0 (hạn chế đã biết):
  - Số lần đăng nhập sai liên tiếp theo tên đăng nhập (viết thường): sai 5 lần liên tiếp thì chặn tên đó 5 phút.
  - Số lần đăng nhập sai theo địa chỉ IP: 20 lần sai trong 15 phút thì chặn địa chỉ đó 15 phút.
  - Số lần gửi mã xác nhận đăng nhập theo từng học viên: tối đa 5 lần trong 1 giờ.
  - Số lần nhập sai mật khẩu hiện tại liên tiếp ở trang đổi mật khẩu theo từng tài khoản (Phần 5): sai 5 lần liên tiếp thì chặn bước đó 5 phút, không chặn đăng nhập.
  - Số lần gửi mã đổi Gmail theo từng tài khoản (Phần 5): tối đa 5 lần trong 1 giờ, đếm riêng, không chung với mã xác nhận đăng nhập.
  - Lượt đổi mật khẩu và lượt đổi Gmail đang làm dở (Phần 5): mỗi tài khoản tối đa một lượt mỗi loại, gắn với đúng phiên đăng nhập đã làm bước 1. Lượt đổi Gmail giữ bản băm của mã 6 số, thời điểm gửi mã và số lần nhập sai.
- Việc chạy định kỳ trong máy chủ:
  - Mỗi phút: chuyển mọi đơn "Chờ thanh toán" có ngay_tao quá 30 phút sang "Hết hạn".
  - Mỗi giờ: xóa file tạm (và file mô tả kèm theo) trong luu_tru/tam có thời điểm tải lên quá 24 giờ.

## C14. Email
- Website chỉ gửi email ở ba chỗ: mã đặt lại mật khẩu (Phần 4), mã xác nhận đăng nhập khi học viên đăng nhập từ địa chỉ IP mới (Phần 3) và mã xác nhận đổi Gmail gửi tới Gmail hiện tại (Phần 5; không gửi thư nào tới Gmail mới). Gửi bằng một Gmail riêng của website dùng mật khẩu ứng dụng. Không gửi email ở bất kỳ chỗ nào khác.
- Chưa điền Gmail hoặc mật khẩu ứng dụng trong backend/.env mà dùng tới chức năng gửi email thì máy chủ báo lỗi rõ ràng là đang thiếu dòng nào. Khi chạy kiểm thử thì dùng hộp thư giả, không gửi thư thật.

## C15. Lịch sử khóa học (dùng ở nhiều phần)
- Mọi thay đổi của khóa, dù nhỏ nhất, ghi thêm một dòng vào lich_su_khoa_hoc; không bao giờ sửa hay xóa dòng lịch sử. Mỗi dòng có: id_khoa_hoc, id_bai_hoc (nếu thay đổi một bài), id_nguoi_dung (người thực hiện; việc do hệ thống tự làm thì ghi admin đã gây ra việc đó), hanh_dong (một trong 19 giá trị trong file SQL), noi_dung_thay_doi (mô tả ngắn, ví dụ "Sửa thông tin khóa - Mô tả" hoặc "Xóa bài - Bài 07 Bảng màu cơ bản"), gia_tri_cu, gia_tri_moi, duong_dan_file_cu (với "Thay file", "Xóa bài", "Đổi ảnh bìa"), ghi_chu (lý do xóa bài, lý do ẩn, lý do gỡ), ngay_tao.
- Số lần khóa đã bị ẩn (dùng cho luật hai lần) đếm số dòng có hanh_dong là 'Quản trị viên ẩn khóa' hoặc 'Hệ thống ẩn do khóa tài khoản'. Người cung cấp tự ẩn không tính.

## C16. Phân trang
- Danh sách khóa học 9 khóa mỗi trang. Mọi bảng ở khu quản trị 20 dòng mỗi trang. Bảng "Doanh thu gần đây" ở ví 5 dòng mỗi trang. Lịch sử đơn hàng và lịch sử yêu cầu rút tiền 10 dòng mỗi trang. Đánh giá ở trang chi tiết hiện 3 cái đầu, mỗi lần bấm "Xem thêm đánh giá" tải thêm 10. Chuông thông báo hiện 5 thông báo mới nhất; trang Thông báo 10 thông báo mỗi trang.

## C17. Hạn chế đã biết (không cần xử lý)
- Không dùng chống sao chép nội dung số (DRM): học viên đã mua vẫn có thể quay màn hình hoặc tải video qua trình duyệt.
- Máy chủ tin thời lượng video do trình duyệt gửi lên.
- Bộ đếm sai mật khẩu, chặn địa chỉ IP và số lần gửi mã mất khi khởi động lại máy chủ. Lượt đổi mật khẩu, đổi Gmail đang làm dở cũng mất, người dùng làm lại từ bước 1 (Phần 5).
- Gmail không được xác minh lúc đăng ký.
- Đổi Gmail không xác minh Gmail mới, chỉ xác minh Gmail hiện tại: gõ nhầm Gmail mới thì các mã sau này (đặt lại mật khẩu, xác nhận đăng nhập, đổi Gmail) gửi tới hộp thư sai (Phần 5).
- Người không còn mở được Gmail hiện tại thì không tự đổi Gmail được, vì phải nhập mã gửi tới Gmail đó (Phần 5).
- Lượt làm bài trắc nghiệm bỏ dở mà học viên không mở lại bài thì nằm lại trong bảng.
- Không lưu đề cũ khi người cung cấp sửa bài trắc nghiệm; chỉ lưu điểm cao nhất, không lưu lịch sử từng lần làm.
- Đơn được hoàn tất nhờ "Kiểm tra lại thanh toán" có thời điểm thanh toán là lúc AVA nhận được câu trả lời, muộn hơn lúc học viên trả tiền thật.
- VNPay sandbox hiện trả mã 99 "Unexpected error" không kèm chữ ký cho mọi yêu cầu tra cứu giao dịch (querydr), kể cả đơn đã thanh toán thật, nên nút "Kiểm tra lại thanh toán" không xác nhận được đơn khi chạy thử với sandbox; học viên thấy câu "Không kết nối được với VNPay" (Phần 13 mục 13.8). Lỗi nằm ở phía VNPay (chức năng tra cứu có thể chưa được bật cho tài khoản sandbox), yêu cầu AVA gửi đi đã đúng tài liệu; đường đã có kiểm thử tự động bằng VNPay giả (P13-19, P13-20).
- Dòng trong sổ kết quả thanh toán không gắn với đơn nào (chữ ký sai, không tìm thấy đơn) không có trang xem riêng, admin xem trực tiếp trong cơ sở dữ liệu.
- Đổi mật khẩu không đăng xuất các nơi khác.
- Chuyển tiền khi rút tiền và khi hoàn tiền chỉ là mô phỏng.
- Trang Chính sách không lưu nội dung các bản cũ khi admin sửa, chỉ ghi lịch sử ai làm, lúc nào, làm gì (Phần 24). Banner cũng vậy (Phần 25).
- Lịch sử thay đổi của chính sách và banner nằm trong file, không nằm trong MySQL. Máy chủ tắt đúng lúc đã ghi xong nội dung mà chưa kịp ghi lịch sử thì mất dòng lịch sử của lần đó (Phần 24, 25).
- Học viên gửi báo cáo đúng lúc admin khóa tài khoản của học viên đó thì phiếu có thể vẫn được thêm ngay sau khi các phiếu chờ của học viên đã bị xóa; admin xử lý phiếu đó như mọi phiếu khác (Phần 21).
- Người cung cấp bấm "Đăng" để đăng lại khóa đang ẩn (Phần 8) đúng lúc admin khóa tài khoản của người đó thì khóa có thể về "Đang bán" ngay sau khi tài khoản bị khóa; trang công khai vẫn không hiện khóa này vì tài khoản người cung cấp đang bị khóa (Phần 21).
- Không lưu ngày giờ khóa tài khoản và không lưu admin nào đã mở khóa: mở khóa thì nguoi_dung.id_quan_tri_vien về NULL (Phần 21 mục 21.5), nên trang Người dùng chỉ hiện người khóa của lần khóa đang có hiệu lực.
- Không lưu ngày giờ hoàn tiền (không thêm cột): hộp chi tiết đơn hàng ở khu quản trị chỉ hiện admin đã bấm hoàn tiền (chi_tiet_don_hang.id_quan_tri_vien), không hiện lúc nào (Phần 22 mục 22.4).

## C18. Ký hiệu trên giao diện
- Mọi chữ người dùng thấy (trang, nút, liên kết, câu báo, chữ mờ trong ô, thư gửi qua Gmail) chỉ dùng chữ và dấu câu gõ được từ bàn phím, không dùng ký hiệu trang trí.
- Không dùng mũi tên ←, →, ‹, ›, ↑, ↓. Liên kết và nút ghi chữ thường, ví dụ "Quay lại đăng nhập", "Quay lại khóa học", "Quay lại", "Bài trước", "Học bài tiếp theo", "Xem tất cả khóa học", "Xem tất cả thông báo", "Trước", "Sau", "Trang trước", "Trang tiếp theo"; nút thu cột ở trang học ghi "Ẩn". Nút đổi thứ tự ghi "Lên", "Xuống"; nút về đầu trang ghi "Lên đầu trang".
- Không dùng dấu chấm giữa "·" để ngăn thông tin, thay bằng dấu phẩy, ví dụ "Trần Thị Bích, 16 bài, 120 học viên", "24 bài, 299.000đ", "Trắc nghiệm, 5 câu, 10 phút", "8,00/10, trắc nghiệm, 5 câu, 10 phút". Liên kết đứng sau một thông tin (ví dụ "Nhập lại Gmail" đứng sau Gmail đã nhập) thì cách ra bằng khoảng trống, không có dấu ngăn.
- Không dùng ký tự ba chấm liền "…". Chữ mờ trong ô không có dấu ba chấm, ví dụ "Tìm khóa học". Chữ quá dài bị cắt thì để CSS tự thêm dấu ba chấm.
- Ngoặc kép dùng ngoặc thẳng ", không dùng ngoặc cong “ ” ‘ ’.
- Không dùng biểu tượng cảm xúc (emoji), không dùng gạch dài.
- Được giữ: nút ✕ để đóng hộp và ô thông báo nhỏ; sao ★ ở đánh giá và hàng sao khi chấm; dấu © ở dòng cuối chân trang; nút − và + phóng to, thu nhỏ khi xem tài liệu.
- Thiết kế trong thiet_ke/ còn các ký hiệu bị cấm ở trên thì không sửa file thiết kế; khi code thì làm theo quy tắc này.
