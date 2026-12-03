# Danh sách kiểm thử Phần 10. Danh sách, tìm kiếm, lọc khóa học

- Đặc tả: docs/dac_ta/phan_10_danh_sach_khoa_hoc.md
- Code kiểm thử tự động: backend/tests/phan_10_danh_sach_khoa_hoc.test.js
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung: danh mục "Lập Trình", "Đồ Họa", "Marketing"; 12 khóa 'Đang bán' với giá 150.000, 200.000, 349.000, 500.000, 650.000..., ngày tạo và số học viên khác nhau; một khóa tên "Lập trình web từ con số 0"; một khóa 'Bị ẩn'; một khóa của người cung cấp bị khóa.

## P10-01 Mặc định và phân trang
- Mục tiêu: 9 khóa mỗi trang, sắp nhiều học viên nhất, trả tổng số.
- Dữ liệu: 12 khóa hợp lệ.
- Các bước: gọi GET /api/khoa-hoc; gọi GET /api/khoa-hoc?trang=2.
- Kết quả mong đợi: trang 1 có 9 khóa, tổng số 12, sắp số học viên giảm dần (bằng nhau thì khóa mới hơn trước); trang 2 có 3 khóa; không có khóa bị ẩn hoặc của người cung cấp bị khóa.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.3, 10.4, 10.5; Phần chung C16

## P10-02 Các cách sắp xếp
- Mục tiêu: năm cách sắp, bằng nhau thì khóa mới hơn trước.
- Dữ liệu: dữ liệu chung, có hai khóa cùng giá và hai khóa cùng số bài.
- Các bước: gọi với sap_xep moi-nhat, gia-tang, gia-giam, nhieu-bai.
- Kết quả mong đợi: thứ tự đúng từng cách; khi bằng nhau khóa có ngay_tao mới hơn đứng trước.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.3, 10.5

## P10-03 Tìm không phân biệt hoa thường và dấu
- Mục tiêu: khớp tên khóa hoặc tên danh mục.
- Dữ liệu: "lap trinh"; "do hoa"; "LẬP TRÌNH".
- Các bước: gọi GET /api/khoa-hoc?tu_khoa=...
- Kết quả mong đợi: "lap trinh" ra khóa có "Lập trình" trong tên và mọi khóa thuộc danh mục "Lập Trình"; "do hoa" ra các khóa danh mục "Đồ Họa"; "LẬP TRÌNH" ra giống "lap trinh".
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.4, 10.7

## P10-04 Lọc danh mục
- Mục tiêu: lọc một hoặc nhiều danh mục.
- Dữ liệu: danh_muc=<id Lập Trình>,<id Marketing>.
- Các bước: gọi GET /api/khoa-hoc.
- Kết quả mong đợi: chỉ khóa thuộc hai danh mục đó.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.3, 10.5

## P10-05 Lọc giá theo các khoảng có sẵn
- Mục tiêu: biên đúng.
- Dữ liệu: khóa giá 199.999, 200.000, 500.000, 500.001.
- Các bước: lọc dưới 200.000; lọc 200.000 đến 500.000; lọc trên 500.000.
- Kết quả mong đợi: dưới 200.000 chỉ có 199.999; khoảng giữa có 200.000 và 500.000; trên 500.000 chỉ có 500.001.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.4

## P10-06 Lọc giá tự nhập
- Mục tiêu: bỏ trống một đầu được; từ lớn hơn đến thì không lọc.
- Dữ liệu: gia_tu=300000 (không có gia_den); gia_den=300000; gia_tu=500000&gia_den=200000.
- Các bước: gọi GET /api/khoa-hoc.
- Kết quả mong đợi: hai lần đầu lọc đúng một đầu; lần ba không lọc theo giá (trang báo "Khoảng giá không hợp lệ").
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.4

## P10-07 Kết hợp tìm kiếm và bộ lọc
- Mục tiêu: các điều kiện dùng chung với nhau.
- Dữ liệu: tu_khoa "web", hai danh mục, khoảng 200.000 đến 500.000, sắp giá tăng.
- Các bước: gọi GET /api/khoa-hoc với tất cả tham số.
- Kết quả mong đợi: chỉ khóa thỏa cả ba điều kiện, sắp giá tăng, tổng số đúng.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.3, 10.7

## P10-08 Không có kết quả
- Mục tiêu: danh sách rỗng, tổng 0.
- Dữ liệu: tu_khoa "khongcokhoanaoten".
- Các bước: gọi GET /api/khoa-hoc.
- Kết quả mong đợi: danh sách rỗng, tổng 0.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.3

## P10-09 Giao diện, đường dẫn và trạng thái rỗng
- Mục tiêu: trang đúng thiết kế, giữ lựa chọn trên đường dẫn.
- Dữ liệu: dữ liệu chung.
- Các bước: mở /khoa-hoc; tìm "lap trinh"; tích hai danh mục, chọn khoảng giá, bấm "Áp dụng bộ lọc"; tải lại trang; bấm ✕ trên một nhãn; nhập "Từ" lớn hơn "Đến"; bấm "Xóa tất cả"; đổi ô "Sắp xếp"; tìm từ khóa không có; bấm "Xóa bộ lọc"; sang trang 2; mở trang chủ bấm một ô danh mục và "Xem tất cả" của "Khóa học mới nhất"; thu hẹp cửa sổ.
- Kết quả mong đợi: tiêu đề "Khóa học nổi bật", khi tìm thì "Kết quả cho "lap trinh"", lọc đúng 1 danh mục thì tên danh mục, sắp "Mới nhất" không lọc thì "Khóa học mới nhất"; đường dẫn vị trí luôn "Trang chủ / Khóa học nổi bật"; dòng "Hiển thị N khóa học"; bộ lọc bên phải, chỉ liệt kê danh mục có khóa đang bán; nhãn bộ lọc dưới tiêu đề, bấm ✕ bỏ ngay; đường dẫn ghi ?tu_khoa=&danh_muc=&gia=&sap_xep=&trang= và tải lại vẫn giữ; khoảng sai báo "Khoảng giá không hợp lệ" dưới hai ô; "Xóa tất cả" bỏ danh mục và giá, giữ từ khóa; không có kết quả hiện "Không tìm thấy khóa học phù hợp", "Hãy thử đổi từ khóa hoặc bỏ bớt bộ lọc", nút "Xóa bộ lọc" (bỏ cả từ khóa); phân trang "Trang trước", số trang, "Trang tiếp theo", "Trang x trên y"; ô tìm kiếm đầu trang hiện từ khóa đang tìm; giống các màn trong thiet_ke/danh_sach_khoa_hoc/; dưới 1024px bảng lọc gập sau nút "Bộ lọc"; hiển thị tốt ở ba độ rộng.
- Cách kiểm: Bấm tay
- Nguồn: Phần 10 mục 10.3, 10.4, 10.7

## P10-10 Nhãn "Đã sở hữu" trên thẻ khóa học
- Mục tiêu: cờ "Đã sở hữu" chỉ có ở khóa học viên đang xem có quyền học; khách, người cung cấp, admin không có.
- Dữ liệu: học viên có đơn 'Đã thanh toán' mua khóa A, đơn đã hoàn tiền khóa B, đơn 'Thất bại' khóa C.
- Các bước: học viên gọi GET /api/khoa-hoc và GET /api/trang-chu; khách, người cung cấp, admin gọi lại.
- Kết quả mong đợi: với học viên chỉ khóa A có da_so_huu đúng (ở danh sách, khối nổi bật và khối mới nhất của trang chủ); khách, người cung cấp, admin không có khóa nào có cờ.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.3; Phần 9 mục 9.3; Phần chung C5 (quyền học)

## P10-11 Tham số sai định dạng và ký tự đặc biệt
- Mục tiêu: máy chủ từ chối tham số sai, tìm đúng như chữ khi từ khóa có ký tự đại diện của LIKE.
- Dữ liệu: trang=0, trang=abc, danh_muc=abc, gia_tu=chu, gia_den=-1, sap_xep lạ, từ khóa 201 ký tự; từ khóa "%", "_", "\"; trang=5 khi chỉ có 2 trang; mọi tham số để trống.
- Các bước: gọi GET /api/khoa-hoc với từng giá trị.
- Kết quả mong đợi: tham số sai trả 400 "Thông tin chưa hợp lệ, vui lòng kiểm tra lại."; từ khóa "%", "_", "\" ra 0 khóa; trang vượt số trang trả danh sách rỗng kèm tổng đúng; tham số để trống coi như không gửi.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.5; kế hoạch Phần 10 câu K2, K3, U8

## P10-12 Nhãn "Khóa học của tôi" trên thẻ khóa học
- Mục tiêu: cờ "Khóa học của tôi" chỉ có ở khóa do chính người cung cấp đang xem tạo; khách, học viên, admin, người cung cấp khác không có.
- Dữ liệu: người cung cấp chủ có hai khóa 'Đang bán' cùng danh mục; một người cung cấp khác có một khóa 'Đang bán' cùng danh mục.
- Các bước: người cung cấp chủ gọi GET /api/khoa-hoc, GET /api/trang-chu và GET /api/khoa-hoc/<một khóa của mình> (khối "Khóa học cùng danh mục"); khách, học viên, admin, người cung cấp khác gọi lại.
- Kết quả mong đợi: với người cung cấp chủ chỉ hai khóa của mình có la_khoa_cua_toi đúng (ở danh sách, khối nổi bật và khối mới nhất của trang chủ, khối cùng danh mục), không khóa nào có da_so_huu; người xem khác không có khóa nào có cờ la_khoa_cua_toi (người cung cấp khác chỉ có cờ ở khóa của chính họ).
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3; Phần 10 mục 10.3; Phần 11 mục 11.3

## P10-13 Nhãn "Khóa học của tôi" trên trang
- Mục tiêu: nhãn hiện đúng chỗ, đúng kiểu, mất khi đăng xuất.
- Dữ liệu: người cung cấp có khóa 'Đang bán'.
- Các bước: đăng nhập người cung cấp, mở trang chủ, /khoa-hoc, trang chi tiết một khóa cùng danh mục; đăng xuất ngay tại trang chủ; đăng nhập học viên, admin, người cung cấp khác xem lại.
- Kết quả mong đợi: thẻ khóa của mình có nhãn "Khóa học của tôi" ở góc trên bên trái ảnh bìa, cùng kiểu nhãn "Đã sở hữu"; đăng xuất thì nhãn mất ngay; người xem khác không thấy nhãn này.
- Cách kiểm: Bấm tay
- Nguồn: Phần 9 mục 9.3; Phần 10 mục 10.3; Phần 11 mục 11.3
