# Danh sách kiểm thử Phần 9. Trang chủ

- Đặc tả: docs/dac_ta/phan_09_trang_chu.md
- Code kiểm thử tự động: backend/tests/phan_09_trang_chu.test.js
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung (tạo thẳng trong database): 3 người cung cấp A, B, C (C bị khóa tài khoản); 6 khóa 'Đang bán' của A, B với số học viên khác nhau; 1 khóa 'Bị ẩn', 1 khóa 'Bị gỡ vĩnh viễn', 1 khóa đã xóa, 1 khóa 'Đang bán' của C; các đơn 'Đã thanh toán' tạo số học viên; một số đánh giá hợp lệ.

## P09-01 Ba con số
- Mục tiêu: đếm đúng ba con số.
- Dữ liệu: dữ liệu chung; thêm một học viên bị khóa có đơn 'Đã thanh toán', một học viên chỉ có lượt mua đã hoàn tiền, một học viên chỉ có đơn 'Hết hạn'.
- Các bước: gọi GET /api/trang-chu.
- Kết quả mong đợi: số học viên = số học viên khác nhau còn ít nhất một lượt mua chưa hoàn tiền trong đơn 'Đã thanh toán', không tính người bị khóa, người chỉ có lượt đã hoàn tiền, người chỉ có đơn 'Hết hạn'; số khóa = số khóa 'Đang bán' chưa xóa của người cung cấp không bị khóa (không tính khóa của C); số người cung cấp = số người cung cấp không bị khóa có ít nhất một khóa 'Đang bán' (A, B là 2).
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3

## P09-02 Chỉ hiện khóa hợp lệ
- Mục tiêu: không hiện khóa bị ẩn, bị gỡ, đã xóa hoặc của người cung cấp bị khóa.
- Dữ liệu: dữ liệu chung.
- Các bước: gọi GET /api/trang-chu, xem danh sách nổi bật và mới nhất.
- Kết quả mong đợi: không có khóa 'Bị ẩn', 'Bị gỡ vĩnh viễn', đã xóa, khóa của C.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.4, 9.7

## P09-03 Khóa nổi bật theo số học viên
- Mục tiêu: 4 khóa nhiều học viên nhất; bằng nhau thì khóa mới hơn trước.
- Dữ liệu: 6 khóa có số học viên 5, 4, 3, 3, 1, 0; hai khóa 3 học viên có ngay_tao khác nhau.
- Các bước: gọi GET /api/trang-chu.
- Kết quả mong đợi: đúng 4 khóa theo thứ tự 5, 4, rồi khóa 3 học viên mới hơn, rồi khóa 3 học viên cũ hơn.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3

## P09-04 Số học viên của khóa
- Mục tiêu: học viên mua hai lần chỉ tính một; lượt đã hoàn tiền không tính.
- Dữ liệu: khóa X: học viên H1 có hai đơn 'Đã thanh toán' chứa X; H2 có một đơn 'Đã thanh toán' với da_hoan_tien 1; H3 có đơn 'Hết hạn'.
- Các bước: gọi GET /api/trang-chu, xem số học viên của X.
- Kết quả mong đợi: X có 1 học viên.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.4, 9.7

## P09-05 Khóa mới nhất và nhãn "MỚI"
- Mục tiêu: 4 khóa có ngay_tao gần nhất; nhãn chỉ khi đăng trong 7 ngày.
- Dữ liệu: khóa đăng hôm nay, 3 ngày trước, 8 ngày trước, 20 ngày trước, 30 ngày trước.
- Các bước: gọi GET /api/trang-chu.
- Kết quả mong đợi: 4 khóa đầu theo ngày mới nhất, có ngày đăng; khóa hôm nay và 3 ngày có dấu là mới; khóa 8 ngày vẫn nằm trong danh sách nhưng không có nhãn mới.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3, 9.7

## P09-06 Dữ liệu thẻ khóa học
- Mục tiêu: thẻ có đủ dữ liệu đúng cách tính.
- Dữ liệu: khóa X có 5 bài, 1 bài đã xóa, 2 đánh giá hợp lệ 5 và 4 sao; khóa Y chưa có đánh giá.
- Các bước: gọi GET /api/trang-chu.
- Kết quả mong đợi: X có tên danh mục, tên khóa, họ tên người cung cấp, số bài 4, số học viên, điểm trung bình 4,5 và 2 lượt, giá; Y không có điểm (trang hiện "Chưa có đánh giá"). Đánh giá bị ẩn hoặc của lượt đã hoàn tiền không tính (Phần 16 mục 16.4).
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3, 9.4

## P09-07 Chuyên gia đủ điều kiện
- Mục tiêu: mọi người cung cấp không bị khóa, có khóa đang bán; tổng học viên nhiều hơn đứng trước.
- Dữ liệu: A có khóa 'Đang bán' 5 học viên và khóa 'Bị ẩn' 4 học viên (tổng 9), thêm khóa 'Bị gỡ vĩnh viễn' 10 học viên (không tính); B tổng 7; C bị khóa có 20; D chỉ có khóa 'Bị ẩn' 15 học viên (không có khóa đang bán); E có 12.
- Các bước: gọi GET /api/trang-chu.
- Kết quả mong đợi: danh sách E (12), A (9), B (7), mỗi người có họ tên, ảnh (chưa có thì null), không có ô số học viên; không có C, D.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3

## P09-08 Danh mục ở trang chủ
- Mục tiêu: giống menu "Danh mục".
- Dữ liệu: dữ liệu chung.
- Các bước: gọi GET /api/trang-chu; so với GET /api/danh-muc/menu.
- Kết quả mong đợi: cùng danh sách và thứ tự.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3

## P09-09 Giao diện trang chủ
- Mục tiêu: giống thiết kế, đủ khối, liên kết đúng.
- Dữ liệu: dữ liệu chung.
- Các bước: mở /; bấm một banner, một danh mục, hai nút "Xem tất cả", một thẻ khóa.
- Kết quả mong đợi: các khối như thiet_ke/trang_chu/trang_chu.html (khối mở đầu thay bằng khối banner), không có khối "Học ở đây khác ở chỗ nào?" và "Câu hỏi thường gặp"; bấm banner mở /khoa-hoc; dòng nhỏ của thẻ khóa có các phần cách nhau bằng khoảng trắng, không dấu phẩy, mỗi phần không bị cắt đôi khi xuống dòng; mỗi chuyên gia chỉ có ảnh đại diện (hoặc chữ cái đầu) và họ tên canh giữa dưới vòng tròn, không có dòng số học viên, tên dài tự xuống dòng không bị cắt; chuyên gia không bấm được; danh mục mở /khoa-hoc?danh_muc=<id>; "Xem tất cả" của nổi bật mở /khoa-hoc, của mới nhất mở /khoa-hoc?sap_xep=moi-nhat; thẻ mở /khoa-hoc/<id>; khóa không có ảnh bìa dùng ảnh mặc định; có chân trang chuẩn; hiển thị tốt ở 1280px, 768px, 375px.
- Cách kiểm: Bấm tay
- Nguồn: Phần 9 mục 9.3, 9.7; Phần chung C8

## P09-10 Danh sách banner
- Mục tiêu: máy chủ trả đúng danh sách banner và ảnh lấy được.
- Dữ liệu: banner.json mặc định (3 banner); sau đó sửa banner.json: đổi thứ tự, thêm mục có địa chỉ ra trang khác ("https://...", "//...") và mục có ảnh sai mẫu tên; rồi danh sách rỗng; rồi file hỏng.
- Các bước: gọi GET /api/trang-chu/banner; gọi GET đường ảnh của từng banner.
- Kết quả mong đợi: 3 banner đúng thứ tự mặc định, địa chỉ /khoa-hoc, có chữ thay thế; ảnh trả 200, loại image/png, đúng dung lượng ảnh gốc. Banner sắp theo thứ tự trong file, mục sai bị bỏ qua; danh sách rỗng trả rỗng; file hỏng trả 500.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.5; Phần chung C12

## P09-11 Chép banner mặc định khi khởi động
- Mục tiêu: chưa có banner.json thì chép mặc định, đã có thì không ghi đè.
- Dữ liệu: xóa banner.json; sau đó ghi một banner.json khác.
- Các bước: gọi hàm chép banner mặc định lúc khởi động hai lần.
- Kết quả mong đợi: lần đầu tạo banner.json với 3 banner, ảnh được chép vào luu_tru/anh_banner với tên uuid; lần sau giữ nguyên file đã có.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.5

## P09-12 Giao diện khối banner
- Mục tiêu: banner chạy đúng mục 9.3.
- Dữ liệu: banner.json mặc định; sau đó sửa banner.json còn 1 banner, rồi danh sách rỗng (sửa file trong backend/luu_tru/noi_dung, nhớ giữ bản cũ để trả lại).
- Các bước: mở /; chờ 5 giây; rê chuột vào khối rồi rời ra; bấm từng chấm; bấm banner; thu hẹp cửa sổ về 768px và 375px; thử banner.json còn 1 banner và rỗng.
- Kết quả mong đợi: banner tự chuyển sau 5 giây với hiệu ứng mờ dần, hết banner cuối quay lại banner đầu; rê chuột thì dừng, rời chuột chạy tiếp; chấm của banner đang hiện đậm màu, bấm chấm nhảy tới banner đó và đếm lại 5 giây; không có nút mũi tên; bấm banner mở /khoa-hoc; màn hẹp ảnh giữ tỉ lệ 3:1, không cắt, không kéo ngang; 1 banner thì không có chấm, không tự chuyển; rỗng thì không có khối banner, các khối khác vẫn hiện.
- Cách kiểm: Bấm tay
- Nguồn: Phần 9 mục 9.3

## P09-13 Khối ba con số và tên khóa dài ở màn hẹp
- Mục tiêu: ba con số luôn 3 cột một hàng; tên khóa dài bị cắt có dấu ba chấm.
- Dữ liệu: dữ liệu chung; một khóa có tên dài hơn 2 dòng trên thẻ.
- Các bước: mở / ở bề rộng 1280px, 768px, 375px; xem khối ba con số và thẻ của khóa tên dài.
- Kết quả mong đợi: ba con số luôn nằm 3 cột trên một hàng; màn hẹp cỡ số và chữ nhỏ lại, "Người cung cấp khóa học" xuống 2 dòng trong cột của nó; không phải kéo ngang. Tên khóa dài bị cắt ở cuối dòng thứ hai kèm dấu ba chấm.
- Cách kiểm: Bấm tay
- Nguồn: Phần 9 mục 9.3

## P09-14 Nhiều hơn 6 chuyên gia
- Mục tiêu: máy chủ trả đủ mọi người đủ điều kiện, không giới hạn 6 người.
- Dữ liệu: 8 người cung cấp không bị khóa, mỗi người một khóa 'Đang bán', số học viên theo thứ tự tham gia là 1, 3, 0, 2, 3, 0, 1, 4.
- Các bước: gọi GET /api/trang-chu.
- Kết quả mong đợi: đủ 8 người, xếp theo số học viên 4, 3, 3, 2, 1, 1, 0, 0; bằng nhau thì người tham gia AVA trước đứng trước.
- Cách kiểm: Tự động
- Nguồn: Phần 9 mục 9.3, 9.5

## P09-15 Tính chỗ đứng của khối chuyên gia
- Mục tiêu: số người hiện cùng lúc và thứ tự người trong khung khi trượt.
- Dữ liệu: các bề rộng 375, 600, 601, 731, 732, 768, 909, 910, 1087, 1088, 1920px; danh sách 8 người và 3 người.
- Các bước: gọi các hàm trong frontend/src/utils/khoiChuyenGia.js.
- Kết quả mong đợi: hiện 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6 người; mỗi lần trượt 1 người; qua người cuối thì nối về người đầu, lùi qua người đầu thì hiện người cuối.
- Cách kiểm: Tự động (vitest)
- Nguồn: Phần 9 mục 9.3

## P09-16 Khối chuyên gia trượt được
- Mục tiêu: trượt, tạm dừng, hai nút, trường hợp đủ chỗ.
- Dữ liệu: có nhiều hơn 6 người cung cấp đủ điều kiện; ít hơn thì thu hẹp cửa sổ để số người hiện cùng lúc nhỏ hơn số người đủ điều kiện.
- Các bước: mở /, cuộn tới khối "Học hỏi và gặp gỡ cùng những chuyên gia"; để chuột ngoài khối hơn 5 giây; rê chuột vào khối hơn 5 giây rồi rời ra; bấm nút phải, nút trái, bấm liên tục nhiều lần; đổi bề rộng cửa sổ; bật chế độ giảm chuyển động của máy.
- Kết quả mong đợi: cứ 5 giây trượt êm 1 người, hết người cuối thì nối về người đầu, không giật; rê chuột thì dừng, rời thì chạy tiếp; mỗi lần bấm trượt đúng 1 người; số người hiện cùng lúc đúng mục 9.3; màn đủ chỗ cho mọi người thì không trượt, không có nút; bật giảm chuyển động thì đổi người ngay, không trượt; trang không phải kéo ngang, chân trang không nhấp nhô.
- Cách kiểm: Bấm tay
- Nguồn: Phần 9 mục 9.3
