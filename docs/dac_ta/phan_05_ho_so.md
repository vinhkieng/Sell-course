# PHẦN 5. HỒ SƠ CÁ NHÂN, ĐỔI MẬT KHẨU VÀ ĐỔI GMAIL

Làm sau Phần 3. Phần này dựng khung trang hồ sơ cho cả ba vai trò và mục "Thông tin cá nhân" (admin thêm "Thông tin hợp đồng"), cùng hai trang riêng "Đổi mật khẩu" và "Đổi Gmail". Các mục khác của trang hồ sơ do phần khác làm: học viên "Khóa học của tôi", "Tiến độ học" (Phần 14) và "Lịch sử đơn hàng" (Phần 13); người cung cấp "Quản lý khóa học" (Phần 8), "Ví" và "Rút tiền" (Phần 17). Ở phần này các mục đó chỉ cần chừa chỗ.

## 5.1 Mục đích và ai dùng
- Học viên, người cung cấp, admin xem và sửa thông tin cá nhân, đổi mật khẩu, đổi Gmail. Admin xem thêm thông tin hợp đồng (chỉ xem).

## 5.2 Màn thiết kế
- thiet_ke/ho_so/ho_so_hoc_vien.html (màn "Hồ sơ - Học viên"): hồ sơ học viên (trang dài, menu trái).
- thiet_ke/ho_so/ho_so_hoc_vien_bao_loi.html (màn "Hồ sơ - Học viên (báo lỗi: ảnh, số điện thoại, để trống mật khẩu)"): báo lỗi ảnh, số điện thoại, để trống mật khẩu.
- thiet_ke/ho_so/ho_so_hoc_vien_loi_mat_khau.html (màn "Hồ sơ - Học viên (lỗi mật khẩu: sai định dạng, không khớp)"): lỗi mật khẩu sai định dạng, nhập lại không khớp.
- thiet_ke/ho_so/ho_so_hoc_vien_da_luu.html (màn "Hồ sơ - Học viên (đã lưu thông tin, mật khẩu mới trùng cũ)"): đã lưu thông tin; báo mật khẩu mới trùng mật khẩu cũ.
- thiet_ke/ho_so/ho_so_nguoi_cung_cap.html (màn "Hồ sơ người cung cấp"): hồ sơ người cung cấp (ở phần này chỉ làm khung trang và mục Thông tin cá nhân).
- thiet_ke/ho_so/ho_so_admin.html (màn "Hồ sơ - Admin"): hồ sơ admin (đầu trang khu quản trị, có mục Thông tin hợp đồng).
- Các màn trên còn vẽ mục "Đổi mật khẩu" trong trang hồ sơ và ô Gmail sửa được. Không làm theo hai chỗ đó: đổi mật khẩu và đổi Gmail là hai trang riêng, ô Gmail ở hồ sơ chỉ để xem.
- Hai trang Đổi mật khẩu, Đổi Gmail không có màn thiết kế. Dùng khung hai cột, kiểu ô, kiểu nút và dòng báo của các trang đăng nhập, quên mật khẩu (thiet_ke/dang_nhap/, thiet_ke/quen_mat_khau/).

## 5.3 Giao diện và hành vi
- Trang /ho-so dài một trang; menu trái theo vai trò:
  - Học viên: Thông tin cá nhân, Đổi mật khẩu, Đổi Gmail, Khóa học của tôi, Tiến độ học, Lịch sử đơn hàng, Đăng xuất.
  - Người cung cấp: Thông tin cá nhân, Đổi mật khẩu, Đổi Gmail, Quản lý khóa học, Ví, Rút tiền, Đăng xuất.
  - Admin: Thông tin cá nhân, Thông tin hợp đồng, Đổi mật khẩu, Đổi Gmail, Đăng xuất.
  "Đổi mật khẩu" mở trang /doi-mat-khau, "Đổi Gmail" mở trang /doi-gmail. Các mục còn lại là mục trong trang: bấm một mục thì cuộn tới mục đó (dùng neo ở Phần chung C7); mở /ho-so#ten-muc thì tự cuộn tới mục đó. Neo sai thì ở đầu trang, không lỗi.
- Thông tin cá nhân: ảnh đại diện và nút "Đổi ảnh" (dòng "JPG hoặc PNG, tối đa 2 MB"), Tên đăng nhập (chỉ xem), Họ và tên, Gmail (chỉ xem, đổi ở trang Đổi Gmail), Số điện thoại; học viên thêm Nghề nghiệp (không bắt buộc) và Ngày sinh (không bắt buộc, dạng dd/mm/yyyy); nút "Lưu thay đổi" và "Hủy" (Hủy trả các ô về giá trị đang lưu).
- Người cung cấp đã từng đăng ít nhất một khóa học (có ít nhất một dòng khoa_hoc của người đó, kể cả khóa đã xóa) thì ô Họ và tên và Số điện thoại bị mờ kèm dòng "Đã đăng khóa học nên không đổi được họ tên và số điện thoại."
- Đổi ảnh: chọn file là gửi lên ngay; thành công thì ảnh mới hiện ngay ở hồ sơ và ở đầu trang.
- Thông tin hợp đồng (chỉ admin, chỉ xem): Số CCCD, Ngày cấp, Nơi cấp, Số hợp đồng, Ngày bắt đầu làm, dòng "Thông tin hợp đồng chỉ để xem. Cần thay đổi thì liên hệ bộ phận quản lý nhân sự." Số CCCD chỉ trả về cho chính admin đó và không ghi vào nhật ký máy chủ.
- Hai trang Đổi mật khẩu và Đổi Gmail: khung hai cột như trang đăng nhập (cột xanh bên trái, thẻ trắng bên phải), không có đầu trang và chân trang, điện thoại xếp như trang đăng nhập. Phải đăng nhập mới vào được; khách vào thì sang trang đăng nhập, đăng nhập xong quay lại đúng trang. Cuối thẻ có liên kết "Quay lại hồ sơ".
- Trang Đổi mật khẩu (/doi-mat-khau), cột xanh ghi "Giữ tài khoản an toàn." và "Mật khẩu mới gồm đúng 6 chữ số.", hai bước, không có dòng giới thiệu dưới tiêu đề ở cả hai bước:
  - Bước 1: ô "Mật khẩu hiện tại"; dòng "Quên mật khẩu hiện tại? Hãy đăng xuất rồi chọn Quên mật khẩu."; nút "Tiếp tục".
  - Bước 2: ô "Mật khẩu mới" (gợi ý "Mật khẩu gồm 6 chữ số"), ô "Xác nhận mật khẩu mới"; nút "Đổi mật khẩu".
  - Đổi xong thì về trang chủ kèm ô thông báo nhỏ "Đổi mật khẩu thành công". Tải lại trang giữa chừng thì về bước 1.
- Trang Đổi Gmail (/doi-gmail), cột xanh ghi "Cập nhật Gmail của bạn." và "Chúng tôi gửi mã tới Gmail hiện tại để bảo vệ tài khoản.", hai bước:
  - Bước 1: dòng "Chúng tôi sẽ gửi mã gồm 6 chữ số tới Gmail hiện tại [Gmail đã che]." (che như trang xác nhận đăng nhập, ví dụ a***@gmail.com). Chưa gửi mã thì chỉ có nút "Gửi mã". Gửi rồi thì hiện dòng xanh "Đã gửi mã mới tới Gmail [Gmail đã che].", ô "Mã xác nhận", nút "Tiếp tục" (mờ khi chưa đủ 6 chữ số) và "Chưa nhận được mã? Gửi lại mã" (đếm ngược 60 giây mới bấm được).
  - Bước 2: dòng "Nhập Gmail mới cho tài khoản."; một ô "Gmail mới"; nút "Đổi Gmail".
  - Đổi xong thì về trang chủ kèm ô thông báo nhỏ "Đổi Gmail thành công". Tải lại trang giữa chừng thì vẫn ở đúng bước đang làm (nếu còn hạn). Bấm "Quay lại hồ sơ" là hủy, lần sau làm lại từ bước 1; nếu chưa đủ 60 giây từ lần gửi mã trước thì nút "Gửi mã" mờ và đếm ngược.

## 5.4 Quy tắc
- Họ và tên: 2 đến 100 ký tự, chỉ chữ (có dấu hoặc không dấu) và dấu cách; "chữ" chỉ gồm chữ cái a-z (hoa hoặc thường) và chữ tiếng Việt có dấu (kể cả đ, Đ), không nhận chữ nước ngoài khác (ví dụ "中文", "Ж", "ñ"); tự bỏ khoảng trắng thừa ở đầu, cuối và giữa.
- Số điện thoại: 10 chữ số, bắt đầu bằng 0.
- Gmail ở trang hồ sơ chỉ để xem. Đường cập nhật hồ sơ không nhận Gmail, gửi kèm thì bỏ qua.
- Học viên đã có ít nhất một đơn hàng (bất kỳ trạng thái) thì không được xóa trống họ tên và số điện thoại. Học viên chưa có đơn thì được để trống hai ô này. Người cung cấp và admin được để trống (người cung cấp cần đủ hai ô mới tạo được khóa, Phần 7).
- Nghề nghiệp tối đa 100 ký tự. Ngày sinh phải là ngày có thật, trước hôm nay và từ 01/01/1900 trở về sau.
- Ảnh đại diện: JPG hoặc PNG thật (kiểm bằng byte đầu file), tối đa 2MB. Ảnh mới thay ảnh cũ; file ảnh cũ bị xóa khỏi máy chủ.
- Admin sửa được họ tên, số điện thoại, ảnh của mình và đổi Gmail ở trang Đổi Gmail; không sửa được thông tin hợp đồng.
- Đổi mật khẩu:
  - Bước 1: mật khẩu hiện tại phải đúng. Sai 5 lần liên tiếp thì chặn bước này 5 phút theo tài khoản, kể cả khi nhập đúng; đăng nhập không bị chặn theo. Nhập đúng một lần thì đếm lại từ đầu.
  - Bước 2: chỉ làm được trong 10 phút sau khi qua bước 1. Mật khẩu mới đúng 6 chữ số, hai ô giống nhau, khác mật khẩu hiện tại. Sai ở bước 2 không mất lượt.
  - Đổi xong không đăng xuất nơi khác. Qua bước 1 một lần chỉ đổi được một lần. Mật khẩu bị đổi ở nơi khác trong lúc đang làm thì phải làm lại bước 1.
- Đổi Gmail:
  - Bước 1: gửi mã 6 chữ số tới Gmail hiện tại. Mã có hiệu lực 10 phút, dùng một lần, nhập sai 5 lần thì phải gửi lại; gửi mã mới thì mã cũ hết hiệu lực. Gửi lại sau ít nhất 60 giây, tối đa 5 lần gửi trong 1 giờ theo tài khoản, đếm riêng với mã xác nhận đăng nhập. Gửi thư lỗi thì không tính là đã gửi.
  - Bước 2: chỉ làm được trong 10 phút sau khi qua bước 1. Gmail mới theo luật lúc đăng ký (Phần 2: đuôi @gmail.com, đúng định dạng, lưu chữ thường), khác Gmail hiện tại, không trùng tài khoản khác (kiểm ngay lúc ghi, nên hai người cùng đổi sang một Gmail thì chỉ một người được). Sai ở bước 2 không mất lượt.
  - Không gửi thư nào tới Gmail mới, không xác minh Gmail mới (hạn chế đã biết, Phần chung C17). Người không còn mở được Gmail hiện tại thì không đổi được.
  - Đổi xong không đăng xuất nơi khác; các mã đặt lại mật khẩu chưa dùng và mã xác nhận đăng nhập đang chờ của tài khoản đó bị hủy. Qua bước 1 một lần chỉ đổi được một lần.
- Máy chủ tự nhớ đã qua bước 1 hay chưa (trong bộ nhớ, Phần chung C13), gắn với đúng phiên đăng nhập đã làm bước 1; gọi thẳng bước 2 mà chưa qua bước 1 thì bị từ chối. Khởi động lại máy chủ thì làm lại từ bước 1. Không thêm bảng.
- Thư gửi mã đổi Gmail: tiêu đề "Mã xác nhận đổi Gmail AVA"; nội dung "Có yêu cầu đổi Gmail của tài khoản AVA của bạn. Mã xác nhận của bạn là: [mã 6 chữ số]. Mã có hiệu lực trong 10 phút. Nếu không phải bạn, hãy đổi mật khẩu ngay."

## 5.5 Đường xử lý ở máy chủ
- GET /api/ho-so: trả thông tin cá nhân theo vai trò (học viên thêm nghe_nghiep, ngay_sinh; người cung cấp thêm da_dang_khoa_hoc; admin thêm thông tin hợp đồng).
- PUT /api/ho-so: nhận ho_ten, so_dien_thoai (học viên thêm nghe_nghiep, ngay_sinh). Kiểm tra theo 5.4; người cung cấp đã đăng khóa mà gửi họ tên hoặc số điện thoại khác giá trị đang lưu thì trả 400. Trả 200 kèm dữ liệu mới.
- POST /api/ho-so/anh-dai-dien: nhận một file (multipart). Sai loại hoặc quá 2MB trả 400 hoặc 413.
- Bảy đường dưới đây cần đăng nhập, cả ba vai trò; khách gọi thì 401.
- POST /api/ho-so/doi-mat-khau/kiem-tra (bước 1): nhận mat_khau_hien_tai. Đúng trả 200; sai trả 400; đang bị chặn trả 429.
- POST /api/ho-so/doi-mat-khau (bước 2): nhận mat_khau_moi, xac_nhan. Chưa qua bước 1 hoặc quá 10 phút trả 409 kèm mã HET_LUOT_DOI_MAT_KHAU.
- GET /api/ho-so/doi-gmail: trả { buoc (1 hoặc 2), da_gui_ma, gmail_che, giay_cho_gui_lai }, trang gọi lúc mở.
- POST /api/ho-so/doi-gmail/gui-ma-gmail-cu: gửi mã tới Gmail hiện tại, dùng cho cả "Gửi mã" và "Gửi lại mã", trả như đường GET. Chưa đủ 60 giây trả 429 kèm giay_cho_gui_lai; quá 5 lần trong 1 giờ trả 429.
- POST /api/ho-so/doi-gmail/xac-nhan-gmail-cu (bước 1): nhận ma. Mã sai, hết hạn hoặc sai quá 5 lần trả 400.
- POST /api/ho-so/doi-gmail (bước 2): nhận gmail. Chưa qua bước 1 hoặc quá 10 phút trả 409 kèm mã HET_LUOT_DOI_GMAIL; trùng tài khoản khác trả 409.
- DELETE /api/ho-so/doi-gmail: hủy lượt đang làm (bấm "Quay lại hồ sơ"), vẫn tính 60 giây chờ và 5 lần gửi mỗi giờ.

## 5.6 Bảng dữ liệu dùng
- nguoi_dung: ho_ten, gmail, so_dien_thoai, anh_dai_dien (đường dẫn tương đối tính từ luu_tru, ví dụ anh_dai_dien/<uuid>.png; trang lấy ảnh qua GET /api/anh/anh_dai_dien/<tên file>), mat_khau_da_bam.
- hoc_vien: nghe_nghiep, ngay_sinh. don_hang (đếm đơn của học viên).
- khoa_hoc (đếm khóa của người cung cấp, kể cả da_xoa = 1).
- quan_tri_vien: so_cccd, ngay_cap_cccd, noi_cap_cccd, so_hop_dong, ngay_bat_dau_lam.
- ma_dat_lai_mat_khau, xac_minh_ip: hủy mã đang chờ khi đổi Gmail xong.

## 5.7 Câu thông báo
- "Họ tên từ 2 đến 100 ký tự, chỉ gồm chữ và dấu cách"
- "Số điện thoại gồm 10 chữ số, bắt đầu bằng số 0"
- "Vui lòng nhập Gmail", "Gmail phải có đuôi @gmail.com", "Gmail không đúng định dạng. Ví dụ: ten@gmail.com", "Gmail mới phải khác Gmail hiện tại", "Gmail này đã được sử dụng"
- "Ngày sinh không hợp lệ"
- "Nghề nghiệp tối đa 100 ký tự"
- Học viên đã có đơn xóa trống: "Bạn đã có đơn hàng nên cần giữ họ tên và số điện thoại."
- "Ảnh phải là jpg hoặc png, tối đa 2MB"
- "Đã cập nhật thông tin"
- "Vui lòng nhập mật khẩu" (ô mật khẩu hiện tại, mật khẩu mới để trống), "Vui lòng nhập lại mật khẩu" (ô xác nhận mật khẩu mới để trống), "Mật khẩu phải gồm đúng 6 chữ số", "Mật khẩu nhập lại không khớp", "Mật khẩu hiện tại không đúng", "Mật khẩu mới trùng với mật khẩu cũ, vui lòng nhập mật khẩu khác"
- Đổi mật khẩu: "Bạn đã nhập sai nhiều lần, vui lòng thử lại sau 5 phút", "Đã quá thời gian đổi mật khẩu, vui lòng nhập lại mật khẩu hiện tại." (về bước 1), "Đổi mật khẩu thành công"
- Đổi Gmail: "Mã xác nhận không đúng."; "Mã đã hết hạn, vui lòng bấm Gửi lại mã."; "Bạn đã nhập sai quá nhiều lần, vui lòng bấm Gửi lại mã."; "Gửi lại mã sau [số] giây"; "Bạn đã yêu cầu gửi mã quá nhiều lần. Vui lòng thử lại sau."; "Đã quá thời gian đổi Gmail, vui lòng làm lại từ đầu." (về bước 1); "Đổi Gmail thành công"
- "Đã đăng khóa học nên không đổi được họ tên và số điện thoại."

## 5.8 Kiểm tra khi làm xong
- Bấm từng mục ở menu trái cuộn đúng chỗ; "Đổi mật khẩu", "Đổi Gmail" mở trang riêng; ô Gmail ở hồ sơ không sửa được.
- Cả ba vai trò đổi mật khẩu, đổi Gmail được; xong về trang chủ kèm thông báo; gọi thẳng bước 2 bị từ chối.
- Khách mở /doi-mat-khau hoặc /doi-gmail thì sang trang đăng nhập.
- Học viên có đơn hàng xóa trống số điện thoại thì bị báo lỗi; học viên chưa có đơn thì xóa được.
- Người cung cấp sau khi đăng một khóa thì ô họ tên, số điện thoại bị mờ; gửi thẳng lên máy chủ cũng bị từ chối.
- Admin thấy thông tin hợp đồng; học viên và người cung cấp gọi API hồ sơ không thấy phần hợp đồng.
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_05_ho_so.md
