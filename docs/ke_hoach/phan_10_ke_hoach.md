# Kế hoạch Phần 10. Danh sách khóa học, tìm kiếm, lọc, sắp xếp (đã xong)

- Đặc tả: docs/dac_ta/phan_10_danh_sach_khoa_hoc.md. Danh sách kiểm thử: docs/kiem_thu/phan_10_danh_sach_khoa_hoc.md.
- Màn thiết kế: thiet_ke/danh_sach_khoa_hoc/ (chua_dang_nhap, da_dang_nhap, dang_loc, khong_co_ket_qua).
- Dùng lại của Phần 9: thẻ khóa components/khoa_hoc/TheKhoaHoc, câu SQL dữ liệu thẻ khóa trong khoaHocRepository.js, hàm tính số trang utils/phanTrang.js (cacSoTrang).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt 2 thêm vitest và npm run build ở frontend), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Cuối Phần 10: báo nguyên văn các câu đặc tả đã đổi để người dùng dán vào file Word.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | GET /api/khoa-hoc (tìm, lọc, sắp, phân trang); cờ "Đã sở hữu" trên dữ liệu thẻ khóa (cả GET /api/trang-chu); kiểm thử P10-01 đến P10-08, P10-10, P10-11 | Đã xong 30/11/2026 (npm test backend 158/158, lint đạt), người dùng báo đạt |
| 2. Trang | Trang /khoa-hoc, bảng lọc, ô sắp xếp, nhãn bộ lọc, phân trang theo thiết kế, nhãn "Đã sở hữu" trên thẻ dùng chung, ô tìm kiếm đầu trang hiện từ khóa; hàm thuần đọc, ghi đường dẫn kèm vitest; sửa đặc tả Phần 9, 10 | Đã xong 30/11/2026 (npm test backend 158/158, vitest 70/70, lint hai bên, build đạt), người dùng báo đạt bấm tay ở 1280, 768, 375px |

Phần 10 đã xong ngày 30/11/2026: npm test backend 158/158, vitest 70/70, lint hai bên, build đạt; người dùng báo đạt mọi ca bấm tay kiểm được ở Phần 10 (P10-09 phần kiểm được, P09-09 phần trang đích, P01-19 cho /khoa-hoc). Các phần còn chờ số học viên thật, nhãn "Đã sở hữu" (Phần 13) và điểm đánh giá thật (Phần 16) ghi ở docs/kiem_thu/cho_bam_tay.md.

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/danh_sach_khoa_hoc/danhSachKhoaHoc.duongDan.js: GET /khoa-hoc (ai cũng gọi được).
- backend/chuc_nang/danh_sach_khoa_hoc/danhSachKhoaHoc.kiemTra.js: luật Zod cho tu_khoa, danh_muc, gia_tu, gia_den, sap_xep, trang.
- backend/chuc_nang/danh_sach_khoa_hoc/danhSachKhoaHoc.nhanYeuCau.js, danhSachKhoaHoc.xuLy.js.
- backend/tests/phan_10_danh_sach_khoa_hoc.test.js.

Sửa:
- backend/repositories/khoaHocRepository.js: tách cột và JOIN của dữ liệu thẻ khóa thành phần dùng chung; thêm 3 cách sắp; thêm hàm lấy một trang theo bộ lọc và đếm theo bộ lọc; cờ da_so_huu (đổi sang đúng, sai ngay trong repository, cùng cờ la_moi).
- backend/repositories/donHangRepository.js: mẩu SQL "học viên đã mua khóa" dùng cho cờ da_so_huu.
- backend/chuc_nang/trang_chu/trangChu.xuLy.js, trangChu.nhanYeuCau.js: truyền học viên đang xem để thẻ khóa có cờ da_so_huu; bỏ hàm đổi cờ la_moi (đã chuyển vào repository).
- backend/chuc_nang/tatCaDuongDan.js: gắn danh_sach_khoa_hoc.

Khác kế hoạch ban đầu: không sửa backend/tests/phan_09_trang_chu.test.js; cờ da_so_huu ở GET /api/trang-chu được kiểm trong P10-10 (ca mới). Thêm ca tự động P10-10 (nhãn "Đã sở hữu") và P10-11 (tham số sai, ký tự đặc biệt, trang vượt) vào docs/kiem_thu/phan_10_danh_sach_khoa_hoc.md. Hằng sap_xep của câu SQL đổi sang đúng chữ của đường dẫn (nhieu-hoc-vien, moi-nhat...), trang chủ gọi theo chữ mới.

### Đợt 2 (trang)
Tạo mới:
- frontend/src/api/danhSachKhoaHoc.js.
- frontend/src/pages/chung/danh_sach_khoa_hoc/TrangDanhSachKhoaHoc.jsx, TrangDanhSachKhoaHoc.css.
- frontend/src/pages/chung/danh_sach_khoa_hoc/cac_phan/: BangBoLoc.jsx, ChonSapXep.jsx, PhanTrangDanhSach.jsx, NhanBoLoc.jsx (kèm .css khi cần).
- frontend/src/utils/danhSachKhoaHoc.js, danhSachKhoaHoc.test.js: đọc đường dẫn thành bộ lọc, ghi bộ lọc thành đường dẫn, đổi khoảng giá có sẵn thành gia_tu, gia_den, kiểm khoảng giá, chữ tiêu đề, chữ nhãn giá.

Sửa:
- frontend/src/router/AppRouter.jsx: địa chỉ /khoa-hoc.
- frontend/src/components/khung_trang/KhungCongKhai.jsx: đưa danh sách danh mục xuống trang qua useOutletContext.
- frontend/src/components/khung_trang/DauTrang.jsx: ô tìm kiếm hiện từ khóa đang tìm (U10a), gộp dấu cách và cắt 200 ký tự (U10c).
- frontend/src/components/khoa_hoc/TheKhoaHoc.jsx, TheKhoaHoc.css: nhãn "Đã sở hữu" (N2).
- frontend/CLAUDE.md, docs/kiem_thu/cho_bam_tay.md, docs/ban_do_du_an.md, docs/tra_cuu_chuc_nang.md.
- docs/dac_ta/phan_09_trang_chu.md (mục thẻ khóa: nhãn "Đã sở hữu"), docs/dac_ta/phan_10_danh_sach_khoa_hoc.md, docs/kiem_thu/phan_10_danh_sach_khoa_hoc.md, docs/kiem_thu/phan_09_trang_chu.md nếu cần.

Khác kế hoạch ban đầu:
- Không cần file .css riêng cho các phần trong cac_phan: kiểu của bảng lọc, ô sắp xếp, nhãn, phân trang nằm chung trong TrangDanhSachKhoaHoc.css (tiền tố dsk-). Không sửa docs/kiem_thu/phan_09_trang_chu.md (nhãn "Đã sở hữu" kiểm ở P10-10). Đã sửa thêm backend/CLAUDE.md (danh sách chức năng hiện có) và ca P10-09 trong docs/kiem_thu/phan_10_danh_sach_khoa_hoc.md.
- Màn hẹp: bấm "Áp dụng bộ lọc" thì bảng lọc gập lại để thấy ngay kết quả (đã ghi vào đặc tả 10.3).
- Bảng lọc được dựng lại mỗi lần chuyển trang (kể cả bấm "Xóa tất cả" khi đang không lọc), nên lựa chọn chưa áp dụng luôn mất khi chuyển trang.
- Khoảng giá tự nhập trùng chữ với mã khoảng có sẵn (ví dụ "Từ" 200, "Đến" 500 thành "200-500") được ghi lên đường dẫn là "0200-500" để không bị đọc nhầm thành "200.000đ - 500.000đ" (utils/danhSachKhoaHoc.js, hàm taoGiaTuNhap).

## 3. Ký hiệu cấm trong thiết kế (Phần chung C18)

| Chỗ | Thiết kế | Khi code |
| --- | --- | --- |
| Phân trang | "‹ Trang trước", "Trang tiếp theo ›" | "Trang trước", "Trang tiếp theo" |
| Tiêu đề tìm kiếm | ngoặc cong quanh từ khóa | ngoặc thẳng: Kết quả cho "python" |
| Dòng nhỏ của thẻ | dấu chấm giữa | khoảng trắng CSS (ngoại lệ Phần 9 mục 9.3, thẻ đã làm) |
| Ô tìm kiếm đầu trang | ba chấm liền sau "Tìm khóa học" | đầu trang Phần 1 đã bỏ |
| Menu Danh mục | mũi tên sau "Xem tất cả khóa học" | đầu trang Phần 1 đã bỏ |
| Nhãn bộ lọc | ✕ | được giữ (C18) |

## 4. Câu trả lời của người dùng (30/11/2026)

### Nghiệp vụ
- N1. Giữ như hiện tại: menu "Danh mục", chân trang, ô danh mục trang chủ và bảng lọc liệt kê danh mục có khóa 'Đang bán' chưa xóa, không xét tài khoản người cung cấp (thực tế khóa tài khoản người cung cấp thì khóa của họ tự bị ẩn ở Phần 21).
- N2. Làm nhãn "Đã sở hữu" (màn da_dang_nhap) cho học viên theo luật "quyền học" ở Phần chung C5, hiện ở mọi thẻ khóa học dùng chung (trang chủ, trang danh sách, khối "Khóa học cùng danh mục" Phần 11). Khách, người cung cấp, admin không có nhãn. Ghi vào đặc tả Phần 10 và Phần 9 mục thẻ khóa. Ca bấm tay ghi vào cho_bam_tay.md nhóm Chờ Phần 13. Thẻ chỉ hiện khóa 'Đang bán', chưa xóa, người cung cấp không bị khóa, học viên đang xem có phiên hợp lệ (không bị khóa) nên quyền học ở đây chỉ còn là: có dòng chi_tiet_don_hang của khóa trong đơn 'Đã thanh toán' của chính học viên với da_hoan_tien = 0.

### Người dùng thấy
- U1. Tiêu đề lớn theo thứ tự ưu tiên: có từ khóa thì Kết quả cho "từ khóa"; lọc đúng 1 danh mục thì tên danh mục; sắp "Mới nhất" mà không lọc thì "Khóa học mới nhất"; còn lại "Khóa học nổi bật". Đường dẫn vị trí luôn "Trang chủ / Khóa học nổi bật".
- U2. Bảng bộ lọc bên phải danh sách theo thiết kế; sửa chữ "bên trái" ở đặc tả 10.2.
- U3. Dưới 1024px: phía trên danh sách có nút "Bộ lọc", bấm thì bảng mở ra ngay tại chỗ, bấm lần nữa thì gập; mặc định gập. Thẻ khóa tự xếp 2 cột ở 768px, 1 cột ở 375px; ô sắp xếp và dòng "Hiển thị N khóa học" xuống hàng khi chật.
- U4. Tích danh mục và chọn giá chỉ lọc khi bấm "Áp dụng bộ lọc"; đổi ô "Sắp xếp", bấm ✕ trên nhãn, bấm "Xóa tất cả" thì lọc ngay. Mỗi lần lọc hoặc sắp lại thì về trang 1. Mỗi lần đổi thì trang cuộn lên đầu; nút Quay lại của trình duyệt về bộ lọc trước. Ô sắp xếp mở khi bấm, bấm ra ngoài thì đóng.
- U5. Có nhãn bộ lọc dưới tiêu đề: mỗi danh mục đang lọc một nhãn "Danh mục: <tên>"; giá một nhãn "Giá: Dưới 200.000đ", "Giá: 200.000đ - 500.000đ", "Giá: Trên 500.000đ", "Giá: 300.000đ - 450.000đ", "Giá: Từ 300.000đ" hoặc "Giá: Đến 300.000đ". Bấm ✕ bỏ ngay bộ lọc đó. Từ khóa không có nhãn.
- U6. "Xóa tất cả" bỏ danh mục và giá, giữ từ khóa và cách sắp. "Xóa bộ lọc" (màn không có kết quả) bỏ từ khóa, danh mục và giá, giữ cách sắp. Màn không có kết quả ẩn ô sắp xếp và phân trang (theo thiết kế).
- U7. Gõ vào "Từ" hoặc "Đến" thì bỏ chọn ô tròn; chọn ô tròn thì xóa hai ô. Hai ô chỉ nhận số nguyên từ 0. Bấm "Áp dụng bộ lọc" khi "Từ" lớn hơn "Đến" thì chữ đỏ "Khoảng giá không hợp lệ" dưới hai ô, không lọc giá (danh mục vẫn áp dụng). Mở đường dẫn có khoảng ngược thì cũng hiện câu đó, điền sẵn hai ô, không lọc giá.
- U8. Giá trị sai định dạng trên đường dẫn (danh_muc=abc, gia=chữ, sap_xep lạ, trang=0 hoặc chữ) thì coi như không có, không báo lỗi. Id danh mục không tồn tại thì vẫn lọc (ra màn không có kết quả). Trang vượt số trang thì tự chuyển về trang cuối.
- U9. Phân trang theo thiết kế trang này: nút "Trang trước", "Trang tiếp theo", số trang hình tròn, dòng "Trang x trên y"; dùng lại hàm cacSoTrang (nhiều trang thì lược bằng "..."). Có kết quả là hiện, kể cả chỉ 1 trang.
- U10. (a) Ở /khoa-hoc?tu_khoa=... ô tìm kiếm đầu trang hiện từ khóa đang tìm, sang trang khác thì trống. (b) Tìm từ đầu trang khi đang lọc thì bỏ bộ lọc, đúng C9. (c) Từ khóa gộp nhiều dấu cách liền nhau thành một, dài quá 200 ký tự thì cắt còn 200; tiêu đề dài tự xuống dòng.
- U11. Không tải được danh sách thì ô thông báo nhỏ với câu lỗi của máy chủ, danh sách trống. Đang chuyển trang hoặc lọc thì danh sách cũ vẫn hiện tới khi có dữ liệu mới.

### Kỹ thuật
- K1. Tách cột và JOIN của layTheKhoaHoc thành phần dùng chung; điều kiện lọc ghép từ mẩu chữ cố định trong code, giá trị truyền bằng dấu ?; thêm 3 cách sắp (giá tăng, giá giảm, nhiều bài), bằng nhau thì ngày tạo rồi id giảm dần. Cờ la_moi đổi đúng, sai trong repository. Kết quả trang chủ không đổi.
- K2. GET /api/khoa-hoc nhận danh_muc=1,3; gia_tu, gia_den số nguyên từ 0; trả { khoa_hoc, tong }. gia_tu lớn hơn gia_den thì bỏ lọc giá. Tham số sai định dạng trả 400 theo mẫu lỗi chung (trang đã bỏ giá trị sai trước khi gửi). Trang vượt số trang trả danh sách rỗng kèm tổng đúng.
- K3. Thoát %, _, \ trong từ khóa trước khi đưa vào LIKE.
- K4. Danh mục cho bảng lọc lấy từ khung trang công khai qua useOutletContext, không gọi máy chủ thêm.
- K5. Kiểm thử: đầu mỗi ca đánh dấu đã xóa mọi khóa cũ trong ava_test; dữ liệu giả chèn bằng troGiup.js; khóa 'Bị ẩn' đặt bằng tham số của taoKhoaHoc.

## 5. Bấm tay chờ phần sau
- Chờ Phần 13: P10-09 phần sắp "Nhiều học viên nhất" với số học viên thật; nhãn "Đã sở hữu" trên thẻ khóa (trang chủ, danh sách).
- Chờ Phần 16: điểm đánh giá thật trên thẻ ở trang danh sách.
- Mở khóa nhờ Phần 10: P09-09 nhóm "Chờ Phần 10".
