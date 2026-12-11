# Danh sách kiểm thử Phần 21. Quản trị người dùng

- Đặc tả: docs/dac_ta/phan_21_quan_tri_nguoi_dung.md
- Code kiểm thử tự động: backend/tests/phan_21_quan_tri_nguoi_dung.test.js
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung: admin kiểm thử và admin thứ hai; học viên "hv01" (đã mua K1, có đánh giá ở K1, 2 phiếu báo cáo chờ và 1 phiếu đã xử lý do hv01 gửi, 1 phiếu chờ người khác báo cáo đánh giá của hv01); người cung cấp "ncc01" có K1 'Đang bán' chưa từng bị ẩn, K2 'Đang bán' đã bị admin ẩn một lần rồi đăng lại, K3 'Tự ẩn', K4 'Bị gỡ vĩnh viễn', một yêu cầu rút 'Chờ duyệt' 500.000.

## P21-01 Danh sách, tìm kiếm, lọc
- Mục tiêu: tìm chứa chữ không phân biệt hoa thường; lọc vai trò; mới tạo ở trên; 20 dòng mỗi trang.
- Dữ liệu: dữ liệu chung.
- Các bước: gọi GET /api/quan-tri/nguoi-dung với tu_khoa "HV0"; tu_khoa là một phần họ tên (có dấu và không dấu); tu_khoa "gmail.com"; vai_tro hoc-vien, nguoi-cung-cap, admin.
- Kết quả mong đợi: kết quả đúng; mỗi dòng có tên đăng nhập, họ tên, Gmail, vai trò, trạng thái, lý do khóa nếu có.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.3, 21.6

## P21-02 Khóa học viên
- Mục tiêu: khóa tài khoản và các hệ quả.
- Dữ liệu: hv01 đang có phiên.
- Các bước: admin gọi POST /api/quan-tri/nguoi-dung/<hv01>/khoa với ly_do "Dùng chung tài khoản"; hv01 gọi GET /api/tai-khoan/toi bằng phiên cũ; đọc trang khóa K1.
- Kết quả mong đợi: khoa 1, ly_do_khoa đúng, id_quan_tri_vien là admin; phiên cũ nhận 401 TAI_KHOAN_BI_KHOA; hv01 không còn quyền học K1; đánh giá của hv01 không còn hiện, cột bi_an vẫn 0; 2 phiếu chờ do hv01 gửi và phiếu chờ báo cáo đánh giá của hv01 bị xóa; phiếu đã xử lý còn lại.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.4, 21.9

## P21-03 Khóa người cung cấp
- Mục tiêu: ẩn, gỡ, từ chối rút tiền, thông báo đúng.
- Dữ liệu: ncc01; K1 có phiếu báo cáo chờ; K2 có phiếu báo cáo chờ.
- Các bước: admin khóa ncc01 với lý do "Vi phạm bản quyền".
- Kết quả mong đợi: K1 'Bị ẩn', 'Hệ thống - khóa tài khoản', ly_do_an "Tài khoản bị khóa", lịch sử 'Hệ thống ẩn do khóa tài khoản', phiếu chờ của K1 giữ nguyên "Chưa xử lý"; K2 'Bị gỡ vĩnh viễn' với lý do "Khóa học bị ẩn lần thứ 2 nên bị gỡ vĩnh viễn", lịch sử 'Hệ thống ẩn do khóa tài khoản' rồi 'Hệ thống gỡ vĩnh viễn', mọi bài khong_chan_ma_bam 1, phiếu chờ của K2 thành 'Gỡ vĩnh viễn'; K3, K4 giữ nguyên; yêu cầu rút 'Từ chối', ly_do_tu_choi "Tài khoản bị khóa", có ngay_xu_ly; đúng 3 thông báo (ẩn K1, gỡ K2, từ chối rút tiền); mọi dòng lịch sử có id_nguoi_dung là admin; học viên đã mua K1 thấy "không khả dụng".
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.4, 21.9; Phần 18 mục 18.4
- Ghi chú: ca này (cùng P21-12) thay cho phần bấm tay "khóa người cung cấp đang có yêu cầu rút chờ duyệt" của P18-09, người dùng chọn bỏ ngày 07/12/2026.

## P21-04 Mở khóa người cung cấp
- Mục tiêu: khóa bị hệ thống ẩn bán lại, khóa khác giữ nguyên, lần ẩn vẫn tính.
- Dữ liệu: sau P21-03.
- Các bước: admin gọi POST /api/quan-tri/nguoi-dung/<ncc01>/mo-khoa; admin ẩn K1 (Phần 19).
- Kết quả mong đợi: khoa 0, ly_do_khoa và id_quan_tri_vien NULL; K1 'Đang bán', lịch sử 'Hệ thống bán lại do mở khóa tài khoản' với id_nguoi_dung là admin mở khóa; K2 vẫn gỡ; K3 vẫn tự ẩn; không có thông báo mới; yêu cầu rút cũ vẫn 'Từ chối'; ẩn K1 sau đó làm K1 bị gỡ ngay (lần thứ hai).
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.5, 21.9

## P21-05 Mở khóa học viên
- Mục tiêu: học lại được, đánh giá hiện lại, phiếu đã xóa không quay lại.
- Dữ liệu: sau P21-02.
- Các bước: mở khóa hv01; hv01 đăng nhập; đọc trang K1.
- Kết quả mong đợi: đăng nhập được; học được K1, tiến độ còn; đánh giá hiện lại; các phiếu đã xóa không quay lại.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.4, 21.5

## P21-06 Không khóa được admin
- Mục tiêu: từ chối 403, kể cả chính mình.
- Dữ liệu: admin thứ hai; chính admin đang đăng nhập.
- Các bước: gọi POST .../khoa với từng id.
- Kết quả mong đợi: 403, không đổi gì.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.4, 21.9; Phần chung C6

## P21-07 Lý do khóa và trạng thái sai
- Mục tiêu: lý do 5 đến 255 ký tự; khóa hai lần hoặc mở khi chưa khóa trả 409.
- Dữ liệu: ly_do "abc"; ly_do 256 ký tự; khóa người đã bị khóa; mở người chưa bị khóa.
- Các bước: gọi các đường khóa và mở khóa.
- Kết quả mong đợi: hai lý do sai báo "Lý do từ 5 đến 255 ký tự."; hai trường hợp sau 409.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.3, 21.6, 21.8

## P21-08 Phân quyền
- Mục tiêu: chỉ admin.
- Dữ liệu: học viên, người cung cấp, khách.
- Các bước: gọi GET /api/quan-tri/nguoi-dung và POST .../khoa.
- Kết quả mong đợi: 403 hoặc 401 tương ứng.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.6

## P21-09 Trang quản trị người dùng
- Mục tiêu: giao diện đúng thiết kế.
- Dữ liệu: dữ liệu chung.
- Các bước: mở /quan-tri/nguoi-dung; tìm và lọc; bấm "Khóa", bấm các nút chọn nhanh và "Khác"; gửi lý do 3 ký tự; gửi đúng; bấm "Mở khóa".
- Kết quả mong đợi: ô tìm "Tìm theo tên đăng nhập, họ tên hoặc Gmail", bộ lọc "Vai trò:"; trạng thái "Hoạt động" hoặc "Bị khóa" kèm "Lý do: [lý do]. Người khóa: [Họ tên] ([tên đăng nhập])"; dòng admin hiện "-"; "Hiển thị 1-20 trên N người dùng (20 dòng mỗi trang)"; hộp "Khóa tài khoản này?" với dòng "Tài khoản: [Họ tên] ([tên đăng nhập])" và ô "Lý do *", nút chọn nhanh điền chữ vào ô, "Khác" xóa trắng ô; lỗi "Lý do từ 5 đến 255 ký tự."; "Đã khóa tài khoản"; hộp "Mở khóa tài khoản này?" có dòng "Tài khoản: ...", "Lý do đã khóa: [lý do]", "Người khóa: ..." và "Tài khoản sẽ đăng nhập lại được bình thường."; "Đã mở khóa tài khoản"; giống thiet_ke/quan_tri_nguoi_dung/.
- Cách kiểm: Bấm tay
- Nguồn: Phần 21 mục 21.3, 21.8

## P21-10 Người bị khóa đang dùng web
- Mục tiêu: bị đẩy ra ở lần bấm kế tiếp, kể cả ở trang công khai.
- Dữ liệu: học viên đang mở trang chủ ở một trình duyệt; admin khóa người đó ở trình duyệt khác.
- Các bước: học viên bấm sang trang khác.
- Kết quả mong đợi: về trang đăng nhập với câu "Tài khoản đã bị khóa. Lý do: [lý do]. Liên hệ hỗ trợ nếu bạn cho rằng có nhầm lẫn."
- Cách kiểm: Bấm tay
- Nguồn: Phần 21 mục 21.4, 21.9

## P21-11 Hai admin khóa cùng một người cùng lúc
- Mục tiêu: chỉ một lần khóa được ghi.
- Dữ liệu: một học viên chưa bị khóa; admin kiểm thử và admin thứ hai.
- Các bước: hai admin gọi POST .../khoa cùng lúc với hai lý do khác nhau.
- Kết quả mong đợi: một lần 200, một lần 409 "Trạng thái tài khoản vừa thay đổi, vui lòng tải lại trang."; ly_do_khoa là lý do của lần được 200.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.6; kế hoạch Phần 21 câu K7

## P21-12 Khóa người cung cấp đúng lúc người đó gửi yêu cầu rút
- Mục tiêu: không còn yêu cầu "Chờ duyệt" nào sau khi khóa, dù việc nào xong trước.
- Dữ liệu: người cung cấp có thông tin nhận tiền và 300.000đ có thể rút.
- Các bước: gửi yêu cầu rút 100.000đ và admin khóa tài khoản cùng lúc.
- Kết quả mong đợi: khóa 200; rút xong trước thì yêu cầu thành 'Từ chối' với lý do "Tài khoản bị khóa" và có thông báo 'Từ chối rút tiền'; khóa xong trước thì yêu cầu rút bị 401 TAI_KHOAN_BI_KHOA và không có yêu cầu nào.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.4; Phần 17 mục 17.5; kế hoạch Phần 21 câu K2, K7
- Ghi chú: ca này (cùng P21-03) thay cho phần bấm tay "khóa người cung cấp đang có yêu cầu rút chờ duyệt" của P18-09, người dùng chọn bỏ ngày 07/12/2026.

## P21-13 Khóa tài khoản đúng lúc admin khác ẩn một khóa của người đó
- Mục tiêu: hai việc không kẹt nhau (không có lỗi 500).
- Dữ liệu: người cung cấp có một khóa đang bán chưa từng bị ẩn; admin kiểm thử và admin thứ hai.
- Các bước: admin kiểm thử khóa tài khoản, admin thứ hai ẩn khóa đó (Phần 19) cùng lúc.
- Kết quả mong đợi: khóa tài khoản 200; ẩn xong trước thì khóa học giữ "Bị ẩn (admin ẩn)"; khóa tài khoản xong trước thì việc ẩn nhận 409 và khóa học là "Bị ẩn (hệ thống - khóa tài khoản)".
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.4; Phần 19 mục 19.5; kế hoạch Phần 21 câu K2

## P21-14 Người khóa ở danh sách
- Mục tiêu: danh sách trả đúng người khóa; admin khác vẫn mở khóa được.
- Dữ liệu: admin thứ hai có họ tên "Quản Trị Hai"; admin chưa có họ tên; hai học viên chưa bị khóa.
- Các bước: xem danh sách; admin thứ hai khóa học viên thứ nhất; admin chưa có họ tên khóa học viên thứ hai; admin chưa có họ tên mở khóa học viên thứ nhất.
- Kết quả mong đợi: tài khoản hoạt động nguoi_khoa null; học viên thứ nhất "Quản Trị Hai (p21admin2)"; học viên thứ hai chỉ tên đăng nhập của admin; mở khóa 200, sau đó nguoi_khoa null và id_quan_tri_vien NULL.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.3, 21.5; Phần chung C10

## P21-15 Dòng "Người khóa" trên trang
- Mục tiêu: dòng chữ đúng chỗ, đúng chữ, không vỡ bảng.
- Dữ liệu: tài khoản đang bị khóa (ví dụ an02).
- Các bước: mở /quan-tri/nguoi-dung ở 1280px và 375px; khóa một tài khoản với lý do có dấu chấm ở cuối; bấm "Mở khóa".
- Kết quả mong đợi: dưới nhãn "Bị khóa" là dòng chữ xám nhỏ "Lý do: [lý do]. Người khóa: [Họ tên] ([tên đăng nhập])", lý do đã có dấu chấm thì không thêm dấu chấm; hộp "Mở khóa tài khoản này?" có dòng "Người khóa: ..." ngay dưới "Lý do đã khóa: ..."; ở 375px dòng tự xuống hàng, trang không phải kéo ngang.
- Cách kiểm: Bấm tay
- Nguồn: Phần 21 mục 21.3, 21.8

## P21-16 Tìm họ tên viết liền, không dấu
- Mục tiêu: họ tên có chữ "đ" tìm được bằng chữ không dấu, có hay không có dấu cách.
- Dữ liệu: học viên "p21duc" họ tên "Đặng Văn Đức".
- Các bước: gọi GET /api/quan-tri/nguoi-dung với tu_khoa "dangvanduc", "dang van duc", "ĐặngVănĐức", "VanDuc", "đức"; rồi "p21 duc".
- Kết quả mong đợi: mọi từ khóa đều ra tài khoản p21duc (cột ho_ten dùng utf8mb4_unicode_ci coi "đ" khác "d", nên máy chủ đổi "đ", "Đ" thành "d" ở cả hai bên); tên đăng nhập gõ thừa dấu cách vẫn ra.
- Cách kiểm: Tự động
- Nguồn: Phần 21 mục 21.3
