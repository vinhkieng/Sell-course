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

## P10-14 Gõ liền không dấu cách
- Mục tiêu: có dấu hay không dấu, có dấu cách hay viết liền, chữ hoa hay chữ thường đều ra cùng một kết quả.
- Dữ liệu: dữ liệu chung; thêm danh mục "P10 Viết Liền" có hai khóa "Lập trình Python cơ bản" và "Lập  trình hai dấu cách" (hai dấu cách liền nhau trong tên).
- Các bước: gọi GET /api/khoa-hoc?tu_khoa= với "lập trình", "lap trinh", "laptrinh", "LapTrinh", "laptrình", "lap  trinh"; rồi "lập trìnhpython", "laptrinhpython coban"; rồi "dohoa".
- Kết quả mong đợi: sáu từ khóa đầu ra cùng 7 khóa (5 khóa có chữ "Lập trình" của dữ liệu chung và hai khóa vừa thêm); hai từ khóa sau chỉ ra "Lập trình Python cơ bản"; "dohoa" ra các khóa danh mục "Đồ Họa" như "do hoa". P10-03, P10-07, P10-08 giữ nguyên kết quả.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.4

## P10-15 Nhãn từ khóa và nút "Bỏ từ khóa, giữ bộ lọc" (hàm thuần)
- Mục tiêu: hàng nhãn và điều kiện hiện nút tính đúng từ bộ lọc trên đường dẫn.
- Dữ liệu: bộ lọc có từ khóa "kỹ năng giao tiếp", danh mục 2 (Công Nghệ) và 99 (không có trong danh sách), giá "duoi-200", sắp "gia-tang", trang 3.
- Các bước: gọi cacNhanBoLoc, duongDanBoTuKhoa, coNutBoTuKhoa trong frontend/src/utils/danhSachKhoaHoc.js.
- Kết quả mong đợi: nhãn theo thứ tự "Từ khóa: kỹ năng giao tiếp", "Danh mục: Công Nghệ", "Giá: Dưới 200.000đ" (danh mục 99 không có nhãn); bỏ từ khóa ra /khoa-hoc?danh_muc=2%2C99&gia=duoi-200&sap_xep=gia-tang; bỏ một danh mục thì giữ từ khóa; không có từ khóa thì không có nhãn từ khóa; nút chỉ có khi có từ khóa và có danh mục hoặc khoảng giá hợp lệ (khoảng ngược không tính).
- Cách kiểm: Tự động (vitest, frontend/src/utils/danhSachKhoaHoc.test.js)
- Nguồn: Phần 10 mục 10.3

## P10-16 Nhãn từ khóa trên trang
- Mục tiêu: người dùng thấy từ khóa vẫn đang áp dụng cùng bộ lọc và bỏ được riêng từ khóa.
- Dữ liệu: website thật có danh mục "Công Nghệ".
- Các bước: tìm "kỹ năng giao tiếp"; tích "Công Nghệ", bấm "Áp dụng bộ lọc"; bấm "Bỏ từ khóa, giữ bộ lọc"; làm lại rồi bấm ✕ trên nhãn từ khóa; có từ khóa và giá, bấm "Xóa tất cả"; chỉ có từ khóa mà ra 0 khóa; gõ từ khóa rất dài; xem ở 1280, 768, 375px.
- Kết quả mong đợi: hàng nhãn "Từ khóa: kỹ năng giao tiếp" đứng trước "Danh mục: Công Nghệ"; màn không có kết quả có thêm nút viền "Bỏ từ khóa, giữ bộ lọc" cạnh "Xóa bộ lọc"; bấm nút hoặc ✕ thì địa chỉ còn ?danh_muc=..., tiêu đề "Công Nghệ", ô tìm đầu trang trống; "Xóa tất cả" giữ từ khóa; chỉ có từ khóa thì không có nút mới; từ khóa dài bị cắt bằng dấu ba chấm, không phải kéo ngang.
- Cách kiểm: Bấm tay
- Nguồn: Phần 10 mục 10.3

## P10-17 Mở rộng từ khóa theo từ đồng nghĩa (hàm thuần)
- Mục tiêu: hàm moRongTuKhoa (backend/lib/mauTimKiem.js) tạo đúng các cách viết.
- Dữ liệu: các từ khóa "python", "chụp hình", "Đồ Họa", "khóa chụp hình cơ bản", "ChupHinh", "công nghệ thông tin", "giao tiếp tiếng anh", "chụp hình lập trình nấu ăn", "decoder".
- Các bước: gọi thẳng moRongTuKhoa với từng từ khóa.
- Kết quả mong đợi: "python" chỉ còn chính nó; "chụp hình" thêm "nhiepanh", "chupanh", "photography"; "Đồ Họa" thêm "thietke", "design"; "khóa chụp hình cơ bản" thêm "khoanhiepanhcoban", "khoachupanhcoban", "khoaphotographycoban"; "công nghệ thông tin" là một cụm (thêm "congnghe", "tinhoc"); "giao tiếp tiếng anh" có 9 cách; "chụp hình lập trình nấu ăn" có 16 cách (không quá 20, phần "nấu ăn" giữ nguyên); "decoder" chỉ sinh cách viết không có thật ("delaptrinhr"...).
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.4

## P10-18 Tìm theo từ đồng nghĩa
- Mục tiêu: gõ một cụm thì ra cả khóa chứa cụm cùng nhóm, không khớp nhầm.
- Dữ liệu: dữ liệu chung (có "Nhiếp ảnh" và "Photoshop"); thêm danh mục "P10 Nhóm Từ" có "Nhiếp ảnh cơ bản", "Nhiếp ảnh nâng cao", "Chụp hình đường phố", "Thuyết trình tiếng Anh", "Nói chuyện English".
- Các bước: gọi GET /api/khoa-hoc?tu_khoa= với "chụp hình", "chup hinh", "CHỤPHÌNH", "nhiếp ảnh", "photography"; "chụp hình cơ bản"; "photoshop"; "giao tiếp tiếng anh"; "chụp hình%".
- Kết quả mong đợi: năm từ khóa đầu cùng ra 4 khóa nhiếp ảnh và chụp hình, không ra "Photoshop"; "chụp hình cơ bản" chỉ ra "Nhiếp ảnh cơ bản"; "photoshop" chỉ ra "Photoshop"; "giao tiếp tiếng anh" ra "Thuyết trình tiếng Anh" và "Nói chuyện English"; "chụp hình%" ra 0 khóa; tong luôn bằng số thẻ.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.4

## P10-19 Từ đồng nghĩa kèm bộ lọc, sắp xếp, phân trang
- Mục tiêu: từ đồng nghĩa không làm lệch số đếm, sắp xếp, phân trang và bộ lọc.
- Dữ liệu: danh mục "P10 Ảnh Đẹp" có 11 khóa "Chụp ảnh số 1" đến "Chụp ảnh số 11", giá 100.000đ đến 600.000đ.
- Các bước: tìm "nhiếp ảnh" lọc danh mục đó, sắp "Giá cao đến thấp", lấy trang 1 và 2; tìm "chụp hình" lọc thêm giá 200.000đ đến 400.000đ, sắp "Giá thấp đến cao".
- Kết quả mong đợi: tong 11 ở cả hai trang, 11 khóa đúng thứ tự giá giảm dần; lọc giá còn 5 khóa 200.000đ, 250.000đ, 300.000đ, 350.000đ, 400.000đ.
- Cách kiểm: Tự động
- Nguồn: Phần 10 mục 10.4, 10.5

## P10-20 Tìm từ đồng nghĩa trên trang
- Mục tiêu: người dùng gõ cụm đồng nghĩa ra đúng khóa trên website thật.
- Dữ liệu: website thật có danh mục "Nhiếp Ảnh", "Design", "Kinh Tế"; người cung cấp (ví dụ ncc01) tạo thêm khóa "Chụp hình cơ bản" nếu chưa có khóa nào có chữ "chụp hình".
- Các bước: tìm "chụp hình", "nhiếp ảnh", "photography", "đồ họa", "kinh doanh"; tìm "chụp hình" rồi lọc thêm danh mục, giá, đổi cách sắp, sang trang 2; ở khu quản trị trang Người dùng tìm "chụp hình".
- Kết quả mong đợi: "chụp hình", "nhiếp ảnh", "photography" ra cùng một danh sách gồm danh mục "Nhiếp Ảnh" và khóa "Chụp hình cơ bản"; "đồ họa" ra các khóa danh mục "Design"; "kinh doanh" ra các khóa danh mục "Kinh Tế"; tiêu đề vẫn ghi đúng chữ đã gõ, không có dòng báo từ đồng nghĩa; số "Hiển thị N khóa học" khớp số thẻ qua các trang; trang Người dùng không đổi gì.
- Cách kiểm: Bấm tay
- Nguồn: Phần 10 mục 10.4
