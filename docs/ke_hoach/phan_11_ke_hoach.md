# Kế hoạch Phần 11. Chi tiết khóa học và link giới thiệu (đã xong)

- Đặc tả: docs/dac_ta/phan_11_chi_tiet_khoa_hoc.md. Danh sách kiểm thử: docs/kiem_thu/phan_11_chi_tiet_khoa_hoc.md.
- Màn thiết kế: thiet_ke/chi_tiet_khoa_hoc/ (8 màn) và thiet_ke/trang_hoc/khoa_hoc_khong_kha_dung.html.
- Dùng lại: thẻ khóa components/khoa_hoc/TheKhoaHoc (nhãn "Đã sở hữu"), câu SQL thẻ khóa và các mẩu SQL số học viên, "học viên đã mua", điểm đánh giá trong repositories (Phần 9, 10), utils/saoChepChu.js (Phần 8), dinhDangThoiLuong (Phần 7).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt 2, 3 thêm vitest và npm run build ở frontend), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Cuối Phần 11: báo nguyên văn các câu đặc tả đã đổi để người dùng dán vào file Word.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | GET /api/khoa-hoc/:id (quyền xem 11.4, vai trò người xem, bài, tiến độ, giỏ, link chia sẻ, điểm và 3 đánh giá đầu, 4 khóa cùng danh mục); GET /api/khoa-hoc/:id/bai/:idBai/trac-nghiem-xem; POST /api/gioi-thieu và cookie ava_gioi_thieu; kiểm thử P11-01 đến P11-10, P11-15 (ca mới), thêm bước P08-21 | Đã xong 01/12/2026 (npm test backend 169/169, lint đạt), người dùng báo đạt |
| 2. Trang chính | Trang /khoa-hoc/:id: khối đầu, các khối nội dung, danh sách bài và dòng nhắc, khung mua, khối chia sẻ, khối cùng danh mục, bố cục màn hẹp; vitest hàm thuần | Đã xong 01/12/2026 (npm test backend 169/169, vitest 76/76, lint hai bên, build đạt), người dùng báo đạt bấm tay ở 1280, 768, 375px với năm kiểu người xem |
| 3. Phần còn lại | Khối đánh giá (chỉ xem), hộp xem bài trắc nghiệm, màn "Khóa học không khả dụng", ghi nhớ link khi mở từ ngoài vào; cập nhật tài liệu, cho_bam_tay.md | Đã xong 01/12/2026 (npm test backend 169/169, vitest 78/78, lint hai bên, build đạt), người dùng báo đạt bấm tay |

Phần 11 đã xong ngày 01/12/2026: npm test backend 169/169, vitest 78/78, lint hai bên, build đạt; người dùng báo đạt mọi ca bấm tay kiểm được ở Phần 11 (P11-11 đến P11-14 phần kiểm được, P09-09 phần trang chi tiết, P08-23 phần mở link vừa sao chép, P01-19 cho /khoa-hoc/:id). Các phần còn chờ giỏ hàng (Phần 12), đơn đã thanh toán (Phần 13), trang học (Phần 14), điểm trắc nghiệm (Phần 15), đánh giá thật (Phần 16), admin ẩn, gỡ khóa (Phần 19) ghi ở docs/kiem_thu/cho_bam_tay.md. Đã báo người dùng nguyên văn các câu đặc tả Phần 11 đã đổi (mục 11.3 đến 11.6, thêm một dòng ở 11.8); Phần 8, 9 không đổi.

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/chi_tiet_khoa_hoc/: chiTietKhoaHoc.duongDan.js, .kiemTra.js, .nhanYeuCau.js, .xuLy.js (GET /khoa-hoc/:id, GET /khoa-hoc/:id/bai/:idBai/trac-nghiem-xem).
- backend/chuc_nang/gioi_thieu/: gioiThieu.duongDan.js, .kiemTra.js, .nhanYeuCau.js, .xuLy.js (POST /gioi-thieu, luật ghi đè 11.5).
- backend/lib/ghiNhoGioiThieu.js: đọc, ghi cookie ava_gioi_thieu (Phần 13 dùng lại).
- backend/tests/phan_11_chi_tiet_khoa_hoc.test.js.

Sửa:
- backend/repositories/khoaHocRepository.js: một khóa kèm danh mục, họ tên và cờ khóa tài khoản người cung cấp, số bài, số học viên.
- backend/repositories/danhGiaRepository.js: tách điều kiện "đánh giá hợp lệ" (16.4) dùng chung; thống kê một khóa; danh sách đánh giá hợp lệ (Phần 16 dùng lại cho "Xem thêm đánh giá").
- backend/repositories/donHangRepository.js: học viên đã mua một khóa (dùng lại SQL_HOC_VIEN_DA_MUA_KHOA).
- backend/repositories/baiHocRepository.js: đếm số câu của bài trắc nghiệm.
- backend/repositories/tienDoHocRepository.js: tiến độ của học viên trong một khóa.
- backend/repositories/gioHangRepository.js: khóa đã có trong giỏ chưa.
- backend/repositories/nguoiDungRepository.js: tìm tài khoản theo mã giới thiệu.
- backend/repositories/heThongRepository.js: giờ MySQL hiện tại và mốc 24 giờ trước.
- backend/chuc_nang/tatCaDuongDan.js: gắn hai chức năng mới.
- backend/tests/phan_08_quan_ly_khoa_hoc.test.js: P08-21 thêm bước GET /api/khoa-hoc/<id> trả 404.

Khác kế hoạch ban đầu (đợt 1): lib/token.js xuất (export) tuyChonCookie để lib/ghiNhoGioiThieu.js dùng lại; constants/nghiepVu.js thêm SO_KHOA_CUNG_DANH_MUC = 4; timChiTiet trả thêm mã giới thiệu chủ khóa (chỉ dùng trong máy chủ để xét "link của chủ khóa", không trả ra API); thêm ca tự động P11-15 (N2, N3, K4) và mở rộng P11-10 (N1, K6) trong docs/kiem_thu/phan_11_chi_tiet_khoa_hoc.md.

Khác kế hoạch ban đầu (đợt 2):
- Thiết kế vẽ dòng nhắc thành ô nổi ở góc dưới màn hình; đặc tả 11.3 ghi "ngay dưới dòng bài" nên làm theo đặc tả (Phần chung C8), giữ màu, dấu "!" và chữ của ô trong thiết kế.
- Kiểu của các phần nằm chung trong TrangChiTietKhoaHoc.css (tiền tố ctk-), không có file .css riêng trong cac_phan.
- Bài trắc nghiệm với chủ khóa, admin đã là nút bấm, hộp xem câu hỏi gắn ở đợt 3. Học viên đã mua khóa bị gỡ hoặc khóa của người cung cấp bị khóa: trang tạm chưa hiện gì, đợt 3 thêm màn "Khóa học không khả dụng".

Khác kế hoạch ban đầu (đợt 3):
- components/hop_thoai/HopThoai.jsx, .css thêm kiểu rong (hộp rộng 780px, phần giữa tự cuộn) cho hộp xem bài trắc nghiệm; styles/variables.css thêm --mau-dung, --mau-dung-nen (khung đáp án đúng).
- Bảng đường API trong docs/ban_do_du_an.md thêm luôn 3 đường còn thiếu của Phần 9, 10 cùng 3 đường của Phần 11 (41 đường).
- docs/kiem_thu/phan_11_chi_tiet_khoa_hoc.md: P11-11 đến P11-14 ghi thêm theo câu trả lời (ba dòng thông tin ở khung mua, khối đánh giá chỉ xem, màn hẹp, một dòng nhắc, chủ khóa xem khóa bị gỡ, cách kiểm "bấm từ trong AVA", màn không khả dụng có chân trang).
- Không đổi đặc tả Phần 8, 9.

### Đợt 2, 3 (trang)
Tạo mới:
- frontend/src/api/chiTietKhoaHoc.js, frontend/src/api/gioiThieu.js.
- frontend/src/pages/chung/chi_tiet_khoa_hoc/TrangChiTietKhoaHoc.jsx, .css.
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/: KhoiThongTinKhoa.jsx, DanhSachBaiHoc.jsx, KhungMuaHang.jsx, KhoiChiaSe.jsx, KhoiCungDanhMuc.jsx, KhoiDanhGia.jsx, HopXemTracNghiem.jsx.
- frontend/src/components/khoa_hoc/KhoaHocKhongKhaDung.jsx, .css (Phần 14 dùng lại).
- frontend/src/utils/chiTietKhoaHoc.js, .test.js.

Sửa:
- frontend/src/router/AppRouter.jsx; frontend/src/utils/dinhDang.js và .test.js (điểm "8,00/10" nếu chưa có).
- docs/kiem_thu/cho_bam_tay.md, backend/CLAUDE.md, frontend/CLAUDE.md, docs/ban_do_du_an.md, docs/tra_cuu_chuc_nang.md, docs/dac_ta/phan_11_chi_tiet_khoa_hoc.md, docs/kiem_thu/phan_11_chi_tiet_khoa_hoc.md.

## 3. Ký hiệu cấm trong thiết kế (Phần chung C18)

| Chỗ | Thiết kế | Khi code |
| --- | --- | --- |
| Nhãn bài trắc nghiệm (cả tiêu đề hộp xem câu hỏi) | "Trắc nghiệm · 5 câu · 10 phút" | "Trắc nghiệm, 5 câu, 10 phút"; có điểm "8,00/10, trắc nghiệm, 5 câu, 10 phút" |
| Dòng nhỏ thẻ "Khóa học cùng danh mục" | dấu chấm giữa | khoảng trắng CSS (ngoại lệ Phần 9 mục 9.3, thẻ đã làm) |
| Menu Danh mục | mũi tên sau "Xem tất cả khóa học" | đầu trang Phần 1 đã bỏ |
| Ô tìm kiếm | ba chấm liền sau "Tìm khóa học" | đầu trang Phần 1 đã bỏ |
| Dòng nhắc | ✕ | được giữ (C18) |

## 4. Câu trả lời của người dùng (01/12/2026)

### Nghiệp vụ
- N1 (a). Khóa 'Bị gỡ vĩnh viễn': chủ khóa xem trang chi tiết thì mọi bài không bấm được, không có dòng nhắc; GET .../trac-nghiem-xem trả 404 cho chủ khóa khi khóa bị gỡ. Admin vẫn xem được như đặc tả.
- N2 (b). POST /api/gioi-thieu chỉ ghi nhớ khi khóa 'Đang bán', chưa xóa và người cung cấp không bị khóa tài khoản; còn lại bỏ qua (vẫn trả 200).
- N3 (a). Mã giới thiệu của tài khoản đang bị khóa vẫn ghi như thường.

### Người dùng thấy
- U1 (a). Hiện đủ "Mua ngay", "Thêm vào giỏ hàng"; máy chủ trả cờ đã có trong giỏ của học viên (bảng gio_hang) nên hiện được "Đã có trong giỏ - Xem giỏ hàng" (liên kết /gio-hang). Bấm "Mua ngay", "Thêm vào giỏ hàng" chưa làm gì; Phần 12 nối hành vi, kể cả giỏ tạm của khách.
- U2. Làm đủ "Đã sở hữu", tiến độ, nhãn "Đã học", điểm trắc nghiệm ở máy chủ và trang. Bấm tay: khung "Đã sở hữu" chờ Phần 13, "Đã học" chờ Phần 14, điểm chờ Phần 15.
- U3 (a). Bài là liên kết sẵn tới /khoa-hoc/:id/hoc/:idBai (trang 404 tạm tới Phần 14). "Vào học" tạm mở bài số 1; Phần 14 đổi sang gọi GET .../vao-hoc. Hộp xem câu hỏi trắc nghiệm của chủ khóa và admin làm ở Phần 11.
- U4 (a). Khối "Đánh giá khóa học" chỉ xem: điểm, "N đánh giá", 5 thanh sao kèm phần trăm, "Chưa có đánh giá" khi trống, 3 đánh giá đầu, "Hiển thị 3 trên N đánh giá". Để Phần 16: "Xem thêm đánh giá", nút "Báo cáo", khối "Đánh giá của bạn", hai dòng nhắc viết đánh giá, khối "Thấy nội dung vi phạm?" và ô tích ở danh sách bài.
- U5 (a). Màn "Khóa học không khả dụng" làm ở Phần 11 thành thành phần dùng chung (Phần 14 dùng lại); ở /khoa-hoc/:id có chân trang; tên thẻ trình duyệt "Khóa học không khả dụng"; nút "Về Khóa học của tôi" mở /ho-so#khoa-hoc-cua-toi.
- U6 (a). Dưới 1024px: khung mua lên ngay dưới khối thông tin đầu, trước "Bạn sẽ học được gì", không dính; khối "Chia sẻ khóa học" xuống cuối cột nội dung, trước "Khóa học cùng danh mục". Màn rộng: cột phải dính (sticky top 16px) như thiết kế.
- U7. Khóa có ảnh bìa thì hiện ảnh trong khung cao 260px bo góc; chưa có thì khối trang trí như thiết kế.
- U8 (a). Khối "Mô tả khóa học" hiện toàn bộ mô tả (kể cả đoạn đầu). Đoạn tách theo dấu xuống dòng, bỏ dòng trống. "Bạn sẽ học được gì", "Yêu cầu trước khi học", "Khóa học dành cho ai": mỗi dòng một ý, bỏ dòng trống, ô trống thì ẩn khối.
- U9. Nhãn bài video "Video, 05:40" (dùng lại dinhDangThoiLuong của Phần 7), bài tài liệu "Tài liệu".
- U10. Mỗi lúc một dòng nhắc; bấm bài khác thì dòng nhắc chuyển sang bài đó; ✕ đóng. Bài mở được thì cả dòng bài bấm được; bài 1 có thêm nút "Xem thử" với người chưa có quyền học. Nút "Đăng nhập" mở /dang-nhap?quay_lai=/khoa-hoc/<id> giữ cả ?ref nếu có. Bài bị khóa có biểu tượng ổ khóa; chủ khóa, admin, học viên có quyền học không có.
- U11. Giữ theo thiết kế: khung mua của học viên có quyền học và của người cung cấp, admin có ba dòng "Học mãi mãi sau khi mua", "N bài học", "Tiến độ học tự động cập nhật".
- U12. Khối đầu chưa có đánh giá thì ghi "Chưa có đánh giá"; đường dẫn vị trí: "Trang chủ" mở /, tên danh mục mở /khoa-hoc?danh_muc=<id>, tên khóa là chữ thường; "Người cung cấp: họ tên" không bấm được.
- U13. Khóa không 'Đang bán' không có nhãn trạng thái; chỉ khác là không có khối chia sẻ.
- U14. Máy chủ trả 404 hoặc id không phải số nguyên dương: trang 404 tại chỗ. Lỗi khác: ô thông báo nhỏ với câu lỗi máy chủ. Đang tải chưa hiện gì. Tên thẻ trình duyệt là tên khóa, rời trang trả về tên mặc định. Bấm thẻ khóa cùng danh mục thì tải khóa mới và cuộn lên đầu.
- U15 (a). Danh sách bài trong khung cuộn cao tối đa 400px như thiết kế (đủ mọi bài).
- U16. Mô tả hiện chữ thường, đường dẫn trong mô tả không thành liên kết. P11-13 phần "bấm từ trong AVA" kiểm bằng cách bấm thẻ khóa khác rồi quay lại.
- U17. Giữ nguyên ?ref trên thanh địa chỉ sau khi ghi nhớ.

### Kỹ thuật
- K1. chi_tiet_khoa_hoc giữ hai đường GET; gioi_thieu là thư mục chức năng riêng; đọc, ghi cookie ở lib/ghiNhoGioiThieu.js.
- K2. Cookie ava_gioi_thieu: có chữ ký (signed của cookie-parser, COOKIE_SECRET), httpOnly, SameSite=Lax, path=/, secure khi chạy thật, hạn 24 giờ tính lại mỗi lần ghi. Nội dung JSON theo id khóa: {"12":{"ma":"MAINCC01","luc":"2026-12-01 10:15:00"}}. Mỗi lần ghi bỏ mục quá 24 giờ; quá 40 mục thì giữ 40 mục mới nhất (khoảng 2,8KB, dưới giới hạn 4096 byte của trình duyệt).
- K3. Mốc giờ lấy bằng NOW() của MySQL lúc ghi; mốc 24 giờ trước cũng do MySQL tính trong cùng câu; hai chuỗi cùng dạng yyyy-mm-dd HH:mm:ss nên so trực tiếp.
- K4. POST /api/gioi-thieu luôn trả 200, kể cả id hoặc mã sai dạng (Origin sai vẫn 403 như mọi đường ghi). Mã tìm không phân biệt hoa thường, lưu đúng mã trong cơ sở dữ liệu. Bỏ qua thì không ghi lại cookie.
- K5. Trang chỉ gọi POST khi: là trang đầu tiên hiện ra sau khi tải trang mới (biến trong bộ nhớ đánh dấu đã xử lý), document.referrer không thuộc địa chỉ website, có ?ref. Hàm xét là hàm thuần, có vitest.
- K6. trac-nghiem-xem: khách 401, học viên 403, người cung cấp khác 404, bài không phải trắc nghiệm, đã xóa, không thuộc khóa, khóa đã xóa 404; chủ khóa của khóa bị gỡ 404 (N1).
- K7. GET /api/khoa-hoc/:id trả vai_tro_nguoi_xem (khach, hoc_vien_chua_mua, hoc_vien_co_quyen_hoc, chu_khoa, nguoi_cung_cap_khac, admin), khoa_hoc, bai_hoc (không có đường dẫn file; bài trắc nghiệm có số câu, số phút), co_trong_gio, tien_do (null hoặc bài đã xong, điểm cao nhất theo bài, số bài xong, phần trăm làm tròn xuống), link_chia_se (ghép từ CLIENT_ORIGIN hoặc null), danh_gia (điểm trung bình, số lượt, số lượt mỗi mức sao, 3 đánh giá đầu; phần trăm do trang tính), khoa_cung_danh_muc.
- K8. Khối cùng danh mục: layTheKhoaHoc lấy 5 khóa nhiều học viên nhất của danh mục, bỏ khóa đang xem, giữ 4.
- K9. P11-08 bước 4 tự ký cookie bằng node:crypto (cùng cách ký của cookie-parser); P08-21 thêm bước GET vào file kiểm thử Phần 8.

## 5. Bấm tay
- Kiểm ở Phần 11: P11-11, P11-12 (phần kiểm được), P11-13, P11-14, P09-09 (bấm thẻ trang chủ), P08-23 (mở link vừa sao chép), P01-19 cho /khoa-hoc/:id.
- P08-21 chuyển thành kiểm thử tự động ở đợt 1, xóa khỏi nhóm "Chờ Phần 11".
- Ghi vào cho_bam_tay.md: Chờ Phần 12 (nút mua, giỏ), Chờ Phần 13 ("Đã sở hữu", học viên đã mua xem khóa bị ẩn, màn "Khóa học không khả dụng" với dữ liệu thật), Chờ Phần 14 ("Đã học", mở bài, "Vào học"), Chờ Phần 15 (điểm trắc nghiệm), Chờ Phần 16 (đánh giá thật), Chờ Phần 19 (khóa admin ẩn, bị gỡ).
