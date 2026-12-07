# Danh sách kiểm thử Phần 25. Quản trị banner trang chủ (chức năng thêm)

- Đặc tả: docs/dac_ta/phan_25_quan_tri_banner.md
- Code kiểm thử tự động: backend/tests/phan_25_quan_tri_banner.test.js; hàm thuần ở frontend (kiểm ảnh và mô tả phía trang, nút nào mờ) kiểm bằng vitest.
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung: trước mỗi trường hợp xóa banner.json, lich_su_banner.json, các file lịch sử hỏng đã đổi tên và thư mục anh_banner của kiểm thử (THU_MUC_LUU_TRU tạm) rồi gọi hàm chép banner mặc định, được 3 banner mặc định, lịch sử trống. Admin "an01" (có họ tên) và admin thứ hai "an02" (họ tên trống); học viên; người cung cấp. Ảnh mẫu tạo ngay trong code kiểm thử: PNG nhỏ hợp lệ, JPG nhỏ hợp lệ, PDF đổi đuôi .png, GIF, PNG đúng 2MB, PNG 2MB cộng 1 byte.

## P25-01 Đọc danh sách banner ở khu quản trị
- Mục tiêu: trả đúng danh sách như trang chủ.
- Dữ liệu: 3 banner mặc định; sau đó thêm vào banner.json một mục có ảnh sai mẫu tên.
- Các bước: admin gọi GET /api/quan-tri/banner; gọi GET /api/trang-chu/banner.
- Kết quả mong đợi: 3 banner đúng thứ tự mặc định, mỗi banner có ten_anh, anh dạng /api/anh/anh_banner/<uuid>.png, chu_thay_the; có số tối thiểu 1 và tối đa 5; mục sai không hiện, giống hệt danh sách trang chủ.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.4, 25.5

## P25-02 Thêm banner
- Mục tiêu: lưu ảnh, ghi banner.json, trang chủ thấy ngay.
- Dữ liệu: PNG hợp lệ kèm mô tả "Khuyến mãi tháng 12"; sau đó JPG hợp lệ.
- Các bước: admin gọi POST /api/quan-tri/banner; gọi GET /api/trang-chu/banner; gọi GET đường ảnh của banner mới.
- Kết quả mong đợi: trả danh sách mới có 4 banner, banner mới ở cuối với thu_tu 4, duong_dan "/khoa-hoc", chu_thay_the "Khuyến mãi tháng 12"; file nằm trong anh_banner với tên uuid đuôi .png (lần JPG thì đuôi .jpg, banner thứ 5); trang chủ trả banner mới; ảnh trả 200 đúng dung lượng gốc.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.1, 25.4, 25.5

## P25-03 Kiểm tra ảnh gửi lên
- Mục tiêu: chỉ nhận JPG, PNG thật, tối đa 2MB.
- Dữ liệu: không gửi file; PDF đổi đuôi .png; GIF; PNG 2MB cộng 1 byte; biên đúng PNG đúng 2MB.
- Các bước: gọi POST /api/quan-tri/banner kèm mô tả hợp lệ.
- Kết quả mong đợi: không file: 400 cac_o.anh "Vui lòng chọn ảnh"; PDF, GIF: 400 cac_o.anh "Ảnh phải là jpg hoặc png, tối đa 2MB"; quá 2MB: 413 cùng câu; đúng 2MB được nhận. Các lần bị từ chối: banner.json không đổi, thư mục anh_banner không thêm file, lịch sử không thêm dòng.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.4, 25.5, 25.7

## P25-04 Kiểm tra mô tả ảnh
- Mục tiêu: bắt buộc, bỏ dấu cách đầu cuối, tối đa 300 ký tự.
- Dữ liệu: mô tả "   "; không gửi mô tả; mô tả 301 ký tự; biên đúng 300 ký tự; mô tả "  Banner mùa hè  ".
- Các bước: gọi POST /api/quan-tri/banner kèm PNG hợp lệ (mỗi lần xong thì trả về 3 banner mặc định).
- Kết quả mong đợi: trống và không gửi: 400 cac_o.chu_thay_the "Vui lòng nhập mô tả ảnh"; 301 ký tự: 400 cac_o.chu_thay_the "Nội dung quá dài."; 300 ký tự được nhận; mô tả lưu "Banner mùa hè". Lần bị từ chối không để lại file ảnh, không thêm dòng lịch sử.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.4, 25.7

## P25-05 Tối đa 5 banner
- Mục tiêu: đủ 5 thì không thêm được.
- Dữ liệu: 3 banner mặc định, thêm 2 banner cho đủ 5.
- Các bước: gọi POST /api/quan-tri/banner lần thứ ba.
- Kết quả mong đợi: hai lần đầu thành công (5 banner); lần thứ ba 400 mã QUA_SO_BANNER, câu "Chỉ được có tối đa 5 banner.", không lưu ảnh, banner.json vẫn 5 banner, lịch sử vẫn 2 dòng.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.4, 25.5, 25.7

## P25-06 Xóa banner
- Mục tiêu: bỏ khỏi danh sách, giữ thứ tự các banner còn lại, xóa hẳn file ảnh.
- Dữ liệu: 3 banner mặc định.
- Các bước: gọi DELETE /api/quan-tri/banner/<tên ảnh của banner 2>; gọi GET /api/trang-chu/banner; gọi GET đường ảnh cũ; xem thư mục anh_banner và kho_luu_tru.
- Kết quả mong đợi: còn banner 1 và banner 3 theo đúng thứ tự cũ, thu_tu của hai banner không đổi; trang chủ không còn banner 2; đường ảnh cũ trả 404; file ảnh không còn trong anh_banner và không có trong kho_luu_tru; ba ảnh trong backend/du_lieu_mac_dinh/anh_banner vẫn còn.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.4, 25.5

## P25-07 Xóa banner không có hoặc đã bị xóa
- Mục tiêu: không xóa nhầm khi hai admin làm cùng lúc.
- Dữ liệu: tên ảnh sai mẫu ("abc.png", "..%2Fnoi_dung%2Fbanner.json"); tên uuid đúng mẫu nhưng không có trong danh sách; hai admin cùng xóa banner 2.
- Các bước: gọi DELETE với từng tên; an01 và an02 gửi DELETE banner 2 lần lượt.
- Kết quả mong đợi: tên sai mẫu: 404; tên không có: 409 "Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang."; hai admin: lần đầu thành công, lần sau 409, banner 1 và banner 3 vẫn còn, lịch sử chỉ có một dòng xóa; không file nào ngoài anh_banner bị đụng.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.4, 25.5, 25.7

## P25-08 Phải còn ít nhất 1 banner
- Mục tiêu: không xóa được banner cuối cùng.
- Dữ liệu: 3 banner mặc định; xóa 2 banner cho còn 1.
- Các bước: gọi DELETE banner còn lại; gọi GET /api/trang-chu/banner.
- Kết quả mong đợi: hai lần đầu thành công; lần xóa banner cuối 400 mã CON_MOT_BANNER, câu "Phải còn ít nhất 1 banner.", banner.json vẫn 1 banner, file ảnh còn, lịch sử không thêm dòng; trang chủ trả 1 banner.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.3, 25.4, 25.5, 25.7

## P25-09 Ghi lịch sử khi thêm, xóa
- Mục tiêu: mỗi thay đổi thành công đúng một dòng; thất bại không ghi.
- Dữ liệu: an01 thêm một banner (mô tả "Khuyến mãi tháng 12"); an02 xóa banner 1; thêm các lần bị từ chối ở P25-03, P25-04, P25-07.
- Các bước: gọi GET /api/quan-tri/banner/lich-su; đọc file lich_su_banner.json.
- Kết quả mong đợi: đúng 2 dòng, mới nhất ở trên: dòng xóa có người thực hiện "an02" (họ tên trống thì chỉ tên đăng nhập), hành động "Xóa Banner 1: <mô tả banner mặc định 1>"; dòng thêm có "<họ tên an01> (an01)", hành động "Thêm Banner 4: Khuyến mãi tháng 12"; thời điểm là giờ Việt Nam lúc gọi (lệch không quá 1 phút); file lưu id_nguoi_dung của admin, không lưu tên; các lần bị từ chối không thêm dòng.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.1, 25.4, 25.5, 25.6

## P25-10 Phân trang lịch sử
- Mục tiêu: 20 dòng mỗi trang, mới nhất ở trên.
- Dữ liệu: file lich_su_banner.json ghi sẵn 25 dòng.
- Các bước: gọi lich-su?trang=1, trang=2, trang=3, trang=0, trang=abc.
- Kết quả mong đợi: trang 1 có 20 dòng mới nhất, trang 2 có 5 dòng, tổng 25; trang 3 rỗng vẫn có tổng; trang 0 và abc: 400.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.3, 25.5; Phần chung C16

## P25-11 Ghi lần lượt và ghi an toàn
- Mục tiêu: nhiều yêu cầu cùng lúc không ghi chồng, không vượt 5 banner, file không hỏng.
- Dữ liệu: 3 banner mặc định; 4 yêu cầu thêm banner gửi đồng thời.
- Các bước: gửi đồng thời cả 4 yêu cầu; đọc banner.json, lich_su_banner.json, thư mục noi_dung và anh_banner.
- Kết quả mong đợi: đúng 2 yêu cầu thành công, 2 yêu cầu 400 mã QUA_SO_BANNER; banner.json là JSON hợp lệ với 5 banner, thu_tu không trùng nhau; lịch sử có đúng 2 dòng; anh_banner có đúng 5 file (ảnh của 2 yêu cầu bị từ chối không còn); không còn file tạm sót trong thư mục noi_dung.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.4, 25.5; Phần 24 mục 24.5

## P25-12 File hỏng
- Mục tiêu: không mất banner, không kẹt việc khi file lịch sử hỏng.
- Dữ liệu: ghi chữ "khong phai json" vào banner.json; sau đó trả lại banner.json đúng (3 banner mặc định) và ghi chữ "khong phai json" vào lich_su_banner.json.
- Các bước: với banner.json hỏng: gọi GET /api/quan-tri/banner, POST, DELETE. Với lịch sử hỏng: gọi lich-su; thêm một banner; gọi lich-su lần nữa; xem thư mục noi_dung.
- Kết quả mong đợi: banner.json hỏng: đọc 500, thêm và xóa 500, file hỏng giữ nguyên, không lưu ảnh mới. Lịch sử hỏng: file hỏng được đổi tên thành lich_su_banner.hong-<yyyymmdd-HHmmss>.json, nội dung giữ nguyên; lich-su trả danh sách rỗng; thêm banner thành công; lich-su lần sau có đúng 1 dòng mới. Nhật ký có dòng lỗi cho cả hai trường hợp.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.5

## P25-13 Phân quyền và Origin
- Mục tiêu: chỉ admin; thay đổi phải có Origin đúng.
- Dữ liệu: học viên, người cung cấp, khách; admin gửi POST và DELETE không có Origin.
- Các bước: gọi bốn đường /api/quan-tri/banner.
- Kết quả mong đợi: học viên và người cung cấp 403; khách 401; admin thiếu Origin 403; không ghi gì, không lưu ảnh.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.1, 25.5; Phần chung C5, C6

## P25-14 Không đụng database
- Mục tiêu: không thêm bảng, không ghi lịch sử khóa học, không thông báo.
- Dữ liệu: đếm số dòng lich_su_khoa_hoc và thong_bao trước và sau.
- Các bước: thêm, xóa banner.
- Kết quả mong đợi: hai bảng không thêm dòng.
- Cách kiểm: Tự động
- Nguồn: Phần 25 mục 25.1, 25.6

## P25-15 Trang quản trị Banner
- Mục tiêu: giao diện và hành vi đúng đặc tả.
- Dữ liệu: 3 banner mặc định; tài khoản admin (ví dụ an123); một ảnh PNG 1920x640 dưới 2MB (ví dụ chép thêm một bản của thiet_ke/trang_chu/Banner_trang_chu_co_chu/banner_1_hoc_theo_lo_trinh.png), một ảnh tỉ lệ khác (ví dụ 800x800), một file PDF, một ảnh trên 2MB.
- Các bước: đăng nhập admin, xem menu; bấm "Banner"; bấm "+ Thêm banner", bấm "Lưu" khi chưa chọn gì; chọn file PDF; chọn ảnh trên 2MB; chọn ảnh PNG 1920x640, gõ mô tả, thử đóng thẻ trước khi lưu (bấm ở lại); bấm "Lưu"; thêm ảnh 800x800; xem nút "+ Thêm banner"; bấm "Xóa" banner 800x800 rồi "Hủy", rồi "Xóa" thật; xóa luôn banner PNG vừa thêm; xem khối "Lịch sử thay đổi"; thu nhỏ cửa sổ 768px và 375px.
- Kết quả mong đợi: menu 9 mục, "Banner" ngay dưới "Chính sách", không số tròn; tiêu đề, dòng nhắc, nút đúng mục 25.3; mỗi dòng có ảnh 3:1, "Banner N", mô tả, nút "Xóa"; chữ đỏ "Vui lòng chọn ảnh", "Vui lòng nhập mô tả ảnh", "Ảnh phải là jpg hoặc png, tối đa 2MB"; khung xem trước hiện ảnh như trang chủ (ảnh 800x800 hiện đủ, hai bên để trống); trình duyệt hỏi lại khi rời trang; "Đã thêm banner", banner mới ở cuối; đủ 5 banner thì "+ Thêm banner" mờ; hộp "Xóa Banner 5?" kèm ảnh nhỏ; "Đã xóa banner", số banner phía sau đánh lại; lịch sử có dòng mới ở trên cùng với tên "Họ tên (tên đăng nhập)" và giờ đúng; không có chân trang; ở 768px và 375px không vỡ bố cục, không kéo ngang cả trang.
- Cách kiểm: Bấm tay
- Nguồn: Phần 25 mục 25.2, 25.3, 25.7

## P25-16 Trang chủ theo danh sách mới, còn 1 banner
- Mục tiêu: trang chủ đổi theo, không sửa code trang chủ; còn 1 banner thì không xóa được.
- Dữ liệu: sau P25-15 (3 banner mặc định). Cần mô tả của banner 2 và banner 3 mặc định để thêm lại: chép từ backend/du_lieu_mac_dinh/banner.json (ô chu_thay_the).
- Các bước: trong lúc còn 5 banner ở P25-15, mở / ở thẻ khác, xem khối banner, bấm banner mới; sau khi về 3 banner mặc định: xóa Banner 3 rồi Banner 2 cho còn 1; xem nút "Xóa"; tải lại trang chủ; thêm lại ảnh thiet_ke/trang_chu/Banner_trang_chu_co_chu/banner_2_lam_bai_kiem_tra.png rồi banner_3_hoc_tu_nguoi_lam_nghe.png, mô tả chép đúng như file mặc định; tải lại trang chủ.
- Kết quả mong đợi: lúc 5 banner: khối banner có banner mới ở cuối, tự chuyển 5 giây, bấm mở /khoa-hoc, ảnh 800x800 hiện đủ, không cắt. Còn 1 banner: nút "Xóa" mờ; trang chủ hiện 1 banner, không có chấm, không tự chuyển (Phần 9 mục 9.3). Thêm lại xong: trang chủ có lại 3 banner đúng thứ tự mặc định.
- Cách kiểm: Bấm tay
- Nguồn: Phần 25 mục 25.3, 25.4; Phần 9 mục 9.3

## P25-17 Hai admin cùng xóa
- Mục tiêu: câu báo 409, không xóa nhầm.
- Dữ liệu: hai tài khoản admin (nếu chỉ có một admin thì dùng hai thẻ cùng tài khoản); có ít nhất 3 banner (thêm một ảnh thử để xóa, xong không cần thêm lại banner mặc định).
- Các bước: hai thẻ cùng mở /quan-tri/banner; thẻ một xóa banner ảnh thử; thẻ hai (chưa tải lại) xóa đúng banner đó.
- Kết quả mong đợi: thẻ hai: hộp xóa đóng, ô thông báo nhỏ màu đỏ "Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang.", rồi danh sách banner và khối "Lịch sử thay đổi" tự tải lại (không còn banner ảnh thử, lịch sử có dòng xóa của thẻ một), không banner nào khác bị xóa.
- Cách kiểm: Bấm tay
- Nguồn: Phần 25 mục 25.3, 25.5
