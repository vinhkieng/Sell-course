# Frontend AVA - quy tắc riêng

Đọc cùng với ../CLAUDE.md (Phần chung của đặc tả). File này chỉ gom lại các quy tắc của Phần chung dành cho frontend, không thêm luật mới. Giao diện và chữ theo ../thiet_ke; nghiệp vụ theo ../docs/dac_ta.

## 1. Công nghệ và lệnh (Phần chung C2)
- React 19 tạo bằng Vite, viết JavaScript (không dùng TypeScript). File có giao diện đuôi .jsx, file không có giao diện đuôi .js.
- Thư viện: react, react-dom, react-router-dom (chuyển trang), axios (gọi máy chủ, gửi kèm cookie), pdfjs-dist (hiện PDF). Công cụ: vite, @vitejs/plugin-react, oxlint, vitest. Không dùng thư viện giao diện có sẵn (Bootstrap, Tailwind...), không dùng fetch. Không cài thêm thư viện khi chưa hỏi người dùng.
- Phông Be Vietnam Pro nạp từ Google Fonts trong index.html (cỡ 400, 500, 600, 800 như thiết kế).
- Lệnh (gõ trong thư mục frontend):
  - npm run dev: chạy ở http://localhost:5173. Vite chuyển mọi đường /api sang backend cổng 8000, mở cho máy cùng wifi và chuyển kèm địa chỉ thật của máy gửi (C4).
  - npm test: chạy kiểm thử vitest (không có file kiểm thử nào thì vẫn tính là đạt).
  - npm run lint: oxlint. npm run build: dựng thử bản chạy thật.

## 2. Cấu trúc thư mục (trong src/)
```
main.jsx, App.jsx     điểm khởi động: CSS chung, bộ chuyển trang, TuCuonTrang, ThongBaoProvider (bọc ngoài để AuthProvider hiện được "Bạn đã đăng xuất."), AuthProvider, GioHangProvider, BatLoiTrang, AppRouter
api/client.js         Axios dùng chung (baseURL '/api', withCredentials); thành công trả thẳng dữ liệu, lỗi đổi thành ApiError
api/ApiError.js       lỗi: status, message (câu loi), ma, cacO ({ ten_o: câu lỗi }), them (các trường khác)
api/<tênChứcNăng>.js  mỗi chức năng một file, cùng tên thư mục backend/chuc_nang/<tên>: khungTrang, chinhSach, dangKy, dangNhap, dangXuat, quenMatKhau, hoSo, quanTriDanhMuc, taoKhoaHoc, quanLyKhoaHoc, trangChu, danhSachKhoaHoc, chiTietKhoaHoc, gioiThieu, gioHang, datHang, thanhToan, donHang, trangHoc, tracNghiem, danhGiaBaoCao, viRutTien, thongBao
contexts/, hooks/     authContext.js, AuthProvider.jsx (nguoiDung, null là khách), useAuth.js; GioHangProvider.jsx, useGioHang.js (giỏ tạm của khách, số trên biểu tượng giỏ); useHoanTatDangNhap.js (việc sau khi đăng nhập); useKiemTraLai.js (nút "Kiểm tra lại thanh toán", Phần 13); useMuaKhoaHoc.js (nút "Mua ngay", "Thêm vào giỏ hàng" của trang chi tiết và dải học thử), useVaoHoc.js (nút "Vào học"), Phần 14; useBamThongBao.js (bấm thông báo, đánh dấu tất cả, đổi số trên chuông, Phần 18); useDongKhiBamNgoai.js (đóng menu xổ hoặc bảng nổi khi bấm ra ngoài hoặc phím Esc; ô chọn xổ mới dùng hook này)
components/           thành phần dùng chung từ hai nơi trở lên, chia thư mục con theo công dụng (xem luật bên dưới)
router/AppRouter.jsx  khai báo đường dẫn (C7); trang mới khai báo tải khi cần bằng taiKhiCan (mỗi trang một gói, tự tải trước lúc rảnh), trừ trang chủ, danh sách, chi tiết khóa học, Chính sách, trang lỗi nằm trong gói chính
pages/                chung/ (dùng chung nhiều vai trò), hoc_vien/, nguoi_cung_cap/, quan_tri/; trang ai cũng vào được (công khai, tài khoản, trang lỗi) đặt trong pages/chung/; mỗi vai trò chia tiếp thư mục con theo thiet_ke/
utils/dinhDang.js     hàm định dạng (C10): dinhDangTien, dinhDangNgay; Phần 1 thêm hàm định dạng ngày giờ, mã đơn, chữ trạng thái (Phần 1 mục 1.1); các hàm khác phần nào dùng thì phần đó thêm
constants/vaiTro.js   VAI_TRO (1 admin, 2 học viên, 3 người cung cấp); constants/nganHang.js: 15 ngân hàng (Phần 17, bản giống backend/constants/nghiepVu.js)
styles/               variables.css (màu, phông theo thiết kế), base.css (CSS chung)
```
- Mỗi file một component, tên file trùng tên component. Phần chỉ một trang dùng thì để trong thư mục cac_phan của trang đó (xem luật thư mục trang bên dưới).
- components/ chia theo công dụng, tên thư mục con viết thường không dấu nối bằng gạch dưới: khung_trang/ (khung bao trang, đầu trang, chân trang, logo), bieu_mau/ (ô nhập, phần của biểu mẫu, ví dụ ONhapChung), hop_thoai/ (hộp thoại, thông báo bật lên), hien_thi/ (chỉ để hiện dữ liệu), he_thong/ (chạy ngầm, không có giao diện riêng, ví dụ BatLoiTrang, ChanTheoVaiTro, TuCuonTrang). Thành phần mới đặt vào thư mục con đúng công dụng; .jsx và .css của cùng thành phần nằm chung thư mục. Các thành phần dùng chung cho khóa học ở Phần 8 đặt trong components/khoa_hoc/.
- Trang mới đặt trong pages/<vai trò>/<tên thư mục thiết kế>/ (vai trò là chung, hoc_vien, nguoi_cung_cap hoặc quan_tri), tên thư mục con trùng tên thư mục thiết kế tương ứng trong ../thiet_ke (ví dụ pages/chung/dang_nhap/ chứa TrangDangNhap và TrangXacNhanDangNhap). File .jsx và .css của trang đặt cùng thư mục. Các mục của trang hồ sơ ở phần sau (Phần 8, 13, 14, 17) đặt trong pages/chung/ho_so/cac_phan/. Hộp báo cáo dùng chung của Phần 16 (báo cáo đánh giá ở trang chi tiết, báo cáo bài học ở trang học) đặt ở components/hop_thoai/HopBaoCao.jsx. Phần 13: các trang đặt hàng, kết quả thanh toán, chi tiết đơn nằm chung trong pages/hoc_vien/dat_hang_thanh_toan/ (tên thư mục thiết kế), còn file api tách theo ba thư mục backend dat_hang, thanh_toan, don_hang (kế hoạch Phần 13 câu K2).
- Luật thư mục trang (Phần chung C2):
  - Ngay trong thư mục trang chỉ để file trang chính (tên bắt đầu bằng "Trang", là file router/AppRouter.jsx gọi tới) và file .css của nó. Thư mục có nhiều trang chính (ví dụ chinh_sach_loi có TrangChinhSach và TrangLoi) thì để tất cả trang chính bên ngoài.
  - Các file là một phần của trang (mảnh giao diện, hộp thoại, mục) đặt trong thư mục con cac_phan, ví dụ pages/quan_tri/quan_tri_danh_muc/cac_phan/HopTenDanhMuc.jsx. Thư mục trang chưa có file phần thì không tạo cac_phan.
  - Chỉ file trang chính được đặt tên bắt đầu bằng "Trang"; file phần không có địa chỉ riêng thì đặt tên khác (ví dụ ManSoanBai.jsx, HopTenDanhMuc.jsx).
  - Dòng đầu mỗi file .jsx trong pages là một câu chú thích tiếng Việt: trang chính ghi "Trang <tên trang>, địa chỉ <địa chỉ>", file phần ghi "Phần của trang <tên trang>: <khu nào trên màn hình>". Tên trang lấy theo tiêu đề lớn trên màn hình. Chú thích cũ (mục đặc tả, màn thiết kế) để ở các dòng bên dưới.
- Tên file = Loại + Nội dung, tiếng Việt không dấu, đọc lên là hiểu (Phần chung C2). Loại hay dùng: Trang, Khung, Hop, ONhap, Muc, Buoc (kèm số, ví dụ Buoc1ThongTinKhoaHoc), Man; được dùng thêm động từ hoặc tên mô tả rõ như Chon (ChonAnhBia), Soan (SoanTracNghiem), Thanh (ThanhBuoc), DauTrang, ChanTrang. Không đặt tên tiếng Anh, trừ "use", "Provider", "Context" do React bắt buộc. Các mục của trang hồ sơ tên Muc..., ví dụ MucThongTinCaNhan.
- Dòng đầu mọi file .js, .jsx, .css tự viết trong src (trừ file kiểm thử) là một câu chú thích tiếng Việt nói file đó là gì; file trong pages theo mẫu ở trên.
- Một màn thiết kế thường chỉ vẽ một trạng thái; trang thật là một trang duy nhất, hiện trạng thái tương ứng tùy dữ liệu và người xem (C8).

## 3. Khung dùng chung chỉ viết một lần (Phần chung C2, C9)
- Đầu trang công khai (4 kiểu theo người xem), chân trang, khung hồ sơ (menu bên trái), khung khu quản trị (đầu trang "Quản trị" và menu dọc 8 mục) mỗi thứ chỉ viết một lần rồi gọi lại ở các trang, không chép lại ở từng trang. Gắn khung bằng route lồng nhau của React Router và <Outlet />.
- Trang có chân trang và trang không có chân trang theo đúng danh sách ở C9.
- Thông báo sau khi làm xong một việc hiện thành ô nhỏ ở giữa, phía trên, ngay dưới đầu trang, tự tắt sau khoảng 5 giây; lỗi dưới ô nhập hiện chữ đỏ ngay dưới ô (C9).

## 4. Giao diện (Phần chung C8, C10)
- Làm giống hệt file thiết kế: bố cục, màu, cỡ chữ, khoảng cách, chữ trên nút, nhãn, chữ gợi ý trong ô. Chỗ nào phần chức năng ghi khác thiết kế thì làm theo phần chức năng.
- Viết CSS thuần theo thiết kế; màu và phông dùng biến trong styles/variables.css, không ghi mã màu rải rác.
- Mỗi component hoặc trang có kiểu riêng thì kèm một file .css cùng tên đặt ngay cạnh file .jsx (ví dụ DauTrang.jsx và DauTrang.css); kiểu dùng chung nhiều nơi để ở styles/base.css; màu và phông dùng biến trong styles/variables.css.
- Mọi trang hiển thị tốt ở 1280px, 768px và 375px, không vỡ bố cục, không phải kéo ngang (C8).
- Chỉ dùng gạch ngắn "-". Số liệu, tên trong thiết kế chỉ là dữ liệu mẫu; trang thật lấy từ máy chủ.
- Ngày theo giờ Việt Nam, dạng dd/mm/yyyy; tiền dạng 349.000đ (C10). Không dùng dangerouslySetInnerHTML (C6).
- Chuyển trang mượt theo dòng "Chuyển trang" ở C9: khung chờ, nội dung mới hiện mờ dần (lớp .hien-dan trong styles/base.css), giữ nội dung cũ khi chuyển giữa hai trang cùng loại, máy bật giảm chuyển động thì tắt hiệu ứng (đã đặt sẵn một lần trong styles/base.css), riêng vòng xoay báo đang xử lý vẫn quay chậm hơn: mọi vòng xoay dùng lớp .vong-xoay trong styles/base.css, không tự viết hiệu ứng xoay riêng. Ảnh từ máy chủ dùng components/hien_thi/AnhGiuCho.jsx thay cho thẻ img (nền giữ chỗ lúc tải, tải xong mờ dần). Khung chờ ghép từ components/hien_thi/KhoiCho.jsx (một khối xám, lớp .cot-cho xếp dọc) và components/khoa_hoc/TheKhoaHocCho.jsx; trang chính đặt khung chờ trong cac_phan/ManCho<Tên trang>.jsx; trang không có khung chờ riêng thì lúc tải trả <div className="cho-trang" /> (giữ chiều cao); nội dung cũ đang chờ thay dùng lớp .dang-tai-moi kèm thuộc tính inert. Kế hoạch: docs/ke_hoach/chuyen_trang_muot_ke_hoach.md.

## 5. Gọi máy chủ và lỗi
- Mọi lời gọi máy chủ đi qua api/client.js; mỗi chức năng một file api/<tênChứcNăng>.js, cùng tên thư mục chức năng ở backend (ví dụ api/dangNhap.js ứng với backend/chuc_nang/dang_nhap). Chức năng mới thì thêm file api mới, không gom vào file của chức năng khác.
- Lỗi 401 kèm ma TAI_KHOAN_BI_KHOA hoặc DANG_NHAP_NOI_KHAC thì chuyển về trang đăng nhập với câu báo ở C4 (Phần 1 làm). Câu báo truyền qua state của bộ chuyển trang, không lên thanh địa chỉ: navigate('/dang-nhap', { state: { cauBao } }); trang đăng nhập (Phần 3) đọc useLocation().state?.cauBao rồi hiện thành dòng báo lỗi đỏ phía trên nút.
- Chưa đăng nhập mà vào trang cần đăng nhập thì chuyển sang trang đăng nhập kèm đường dẫn quay lại nội bộ bắt đầu bằng "/" (C5). Sai vai trò hiện trang 403 ngay tại đường dẫn đang mở, không có đường /khong-co-quyen.

## 6. Kiểm thử (Phần chung C2)
- vitest chỉ kiểm hàm thuần tính toán và định dạng (ví dụ "1.250.000đ", "4,7", "8,00/10", mã đơn). File kiểm thử đặt cạnh file hàm, đuôi .test.js, như utils/dinhDang.test.js.
