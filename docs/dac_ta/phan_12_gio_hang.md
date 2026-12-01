# PHẦN 12. GIỎ HÀNG

Làm sau Phần 11.

## 12.1 Mục đích và ai dùng
- Khách (giỏ tạm trong trình duyệt) và học viên (giỏ của tài khoản trong cơ sở dữ liệu). Người cung cấp và admin không có giỏ.

## 12.2 Màn thiết kế
- thiet_ke/gio_hang/gio_hang_da_dang_nhap.html (màn "Giỏ hàng (đã đăng nhập)"): học viên có khóa trong giỏ.
- thiet_ke/gio_hang/gio_hang_chua_dang_nhap.html (màn "Giỏ hàng (chưa đăng nhập)"): khách chưa đăng nhập.
- thiet_ke/gio_hang/gio_hang_trong.html (màn "Giỏ hàng (trống)"): giỏ trống.
- thiet_ke/gio_hang/gio_hang_chua_chon_khoa.html (màn "Giỏ hàng (chưa chọn khóa nào)"): chưa tích khóa nào (nút "Mua" mờ, dòng "Hãy chọn ít nhất một khóa học").
- thiet_ke/gio_hang/gio_hang_co_khoa_khong_con_ban.html (màn "Giỏ hàng (có khóa không còn bán)"): có khóa không còn bán và khóa đã sở hữu.

## 12.3 Giao diện và hành vi
- "Thêm vào giỏ hàng" ở trang chi tiết: học viên thì lưu vào bảng gio_hang; khách thì lưu id khóa vào giỏ tạm trong trình duyệt (localStorage, bọc try/catch). Thêm xong hiện ô thông báo nhỏ "Đã thêm vào giỏ hàng" và nút đổi thành "Đã có trong giỏ - Xem giỏ hàng". Số trên biểu tượng giỏ tăng. Khóa đã có trong giỏ tạm của khách thì trang chi tiết cũng hiện nút "Đã có trong giỏ - Xem giỏ hàng".
- Thêm không được thì hiện ô thông báo nhỏ màu đỏ với câu máy chủ trả. Máy chủ báo "Khóa học đã có trong giỏ hàng" (đã thêm ở thẻ trình duyệt khác) thì nút cũng đổi thành "Đã có trong giỏ - Xem giỏ hàng"; báo "Bạn đã sở hữu khóa học này" thì trang tải lại để hiện khung "Đã sở hữu".
- Trình duyệt chặn localStorage: giỏ tạm vẫn dùng được nhưng chỉ giữ trong thẻ đang mở, tải lại trang thì mất, không báo gì.
- Số trên biểu tượng giỏ ở đầu trang: khách đếm số khóa trong giỏ tạm (mở nhiều thẻ trình duyệt thì số tự khớp), học viên đếm theo giỏ của tài khoản. Thêm, xóa, gộp thì số đổi ngay.
- Trang /gio-hang: "Bạn có N khóa học trong giỏ hàng.", ô "Chọn tất cả (M)" (M là số khóa tích được), "Xóa tất cả", mỗi khóa một dòng (ô tích, ảnh, tên khóa, "Người cung cấp: họ tên", "N bài học", giá bán hiện tại, nút "Xóa"), khung "Tóm tắt đơn hàng" ("Đã chọn N khóa học", tên và giá các khóa đã tích, "Tổng tiền", nút "Mua").
- Khóa thêm sau nằm trên cùng; các khóa vừa gộp từ giỏ tạm nằm trên các khóa đã có. Tên và ảnh khóa mở trang chi tiết /khoa-hoc/:id với khóa mua được và khóa đã sở hữu; khóa "Không còn bán" không bấm được. Khóa chưa có ảnh bìa thì hiện khối màu trang trí như thiết kế. Không khóa nào tích được thì ô "Chọn tất cả (0)" mờ.
- Màn hẹp: dưới 1024px khung "Tóm tắt đơn hàng" nằm ngay dưới danh sách khóa, không dính khi cuộn; màn rộng giữ khung dính bên phải như thiết kế. Dưới 600px mỗi dòng khóa có ô tích, ảnh nhỏ, tên trên một hàng; giá và nút "Xóa" xuống hàng dưới.
- Khác thiết kế: mở giỏ thì không khóa nào được tích sẵn. Trạng thái tích chỉ giữ trong lúc ở trang giỏ (không lưu cơ sở dữ liệu).
- Chưa tích khóa nào: nút "Mua" mờ kèm dòng "Hãy chọn ít nhất một khóa học".
- Khóa học viên đang có quyền học (kể cả khóa đang bị ẩn mà học viên đã mua) hiện "Bạn đã sở hữu khóa học này"; các khóa khác bị ẩn, bị gỡ vĩnh viễn hoặc của người cung cấp bị khóa tài khoản hiện nhãn "Không còn bán". Hai loại này bị mờ, không tích được, không tính tiền, vẫn xóa được. Khóa đã bị người cung cấp xóa thì tự biến khỏi giỏ (giỏ tạm của khách bỏ khóa đó khi mở /gio-hang).
- "Xóa" một khóa và "Xóa tất cả" (hỏi lại "Xóa tất cả khóa học khỏi giỏ hàng?" với nút "Xóa" và "Hủy") có tác dụng ngay.
- Giỏ trống: "Giỏ hàng của bạn đang trống", nút "Khám phá khóa học".
- Bấm "Mua": học viên thì sang /thong-tin-don-hang với danh sách id các khóa đã tích (Phần 13). Khách thì không tạo gì, chuyển sang /dang-nhap?tu=mua&quay_lai=/gio-hang (dòng "Vui lòng đăng nhập để mua khóa học"); giỏ tạm giữ nguyên.
- Bấm "Mua ngay" ở trang chi tiết: học viên thì sang /thong-tin-don-hang với đúng một khóa đó, không đụng tới giỏ. Khách thì chuyển sang /dang-nhap?tu=mua&quay_lai=/thong-tin-don-hang?mua_ngay=<id khóa>.
- Sau khi khách đăng nhập (Phần 3, cả đăng nhập thường và đăng nhập phải nhập mã xác nhận ở địa chỉ mạng mới), nếu trình duyệt có giỏ tạm:
  - Tài khoản học viên: gửi giỏ tạm lên máy chủ để gộp; khóa đã có sẵn trong giỏ tài khoản thì không thêm lần nữa; khóa đã sở hữu hoặc không còn bán vẫn được gộp và hiện như ở giỏ thường; rồi xóa giỏ tạm. Không báo gì thêm. Đến từ nút "Mua" thì quay lại /gio-hang (các khóa vừa gộp không được tích sẵn). Đến từ "Mua ngay" thì đi thẳng tới trang Thông tin đơn hàng của khóa đó. Gộp bị lỗi (ví dụ mất mạng) thì vẫn đi tiếp, hiện ô thông báo nhỏ màu đỏ với câu lỗi, giữ giỏ tạm để lần đăng nhập học viên sau gộp lại.
  - Tài khoản người cung cấp hoặc admin: không gộp, xóa giỏ tạm, hiện ô thông báo nhỏ "Tài khoản này không mua được khóa học", rồi đi tiếp như đăng nhập bình thường (không quay lại giỏ hay trang thanh toán).
- Người cung cấp hoặc admin đăng nhập từ nút "Mua", "Mua ngay" (?tu=mua) dù giỏ tạm trống: cũng hiện "Tài khoản này không mua được khóa học" rồi về trang mặc định của vai trò (người cung cấp /ho-so#quan-ly-khoa-hoc, admin /quan-tri/khoa-hoc). Đăng nhập không qua nút mua thì đi theo ?quay_lai như bình thường.

## 12.4 Quy tắc
- Chỉ thêm được khóa mua được: 'Đang bán', chưa xóa, người cung cấp không bị khóa tài khoản. Khóa bị ẩn, bị gỡ vĩnh viễn hoặc của người cung cấp bị khóa tài khoản: máy chủ trả 409 "Không còn bán". Khóa đã xóa hoặc không có: 404. Học viên không thêm được khóa mình đang có quyền học (409 "Bạn đã sở hữu khóa học này") hoặc khóa đã có trong giỏ (409 "Khóa học đã có trong giỏ hàng").
- Không giới hạn số khóa trong giỏ (giỏ tạm và giỏ của tài khoản). Mỗi lần gửi danh sách id (gộp, xem giỏ tạm) tối đa 200 id, quá thì máy chủ trả 400.
- Giỏ không lưu giá; mỗi lần hiển thị lấy giá bán hiện tại. Người cung cấp đổi giá thì giỏ hiện giá mới.
- Giỏ tạm của khách chỉ chứa id khóa; mỗi lần mở trang giỏ, trang hỏi máy chủ thông tin hiện tại của các id đó.

## 12.5 Đường xử lý ở máy chủ
- GET /api/gio-hang (học viên): các khóa trong giỏ (bỏ khóa đã xóa và tự xóa các dòng đó khỏi bảng), mỗi khóa kèm trạng thái mua được, không còn bán hay đã sở hữu. Trả { khoa_hoc, so_khoa_trong_gio }; mỗi khóa có id, ten_khoa_hoc, anh_bia, gia_ban, so_bai, ho_ten_nguoi_cung_cap, tinh_trang ('mua_duoc', 'khong_con_ban', 'da_so_huu').
- POST /api/gio-hang: nhận id_khoa_hoc. DELETE /api/gio-hang/:id_khoa_hoc (khóa không còn trong giỏ vẫn trả thành công). DELETE /api/gio-hang (xóa tất cả).
- POST /api/gio-hang/gop: nhận { ids_khoa_hoc: [...] } từ giỏ tạm; chỉ học viên; bỏ qua id không tồn tại hoặc khóa đã xóa.
- POST /api/gio-hang/xem-tam (không cần đăng nhập): nhận { ids_khoa_hoc: [...] }, trả { khoa_hoc } thông tin hiện tại để hiện giỏ của khách (không có tình trạng 'da_so_huu').
- Các đường thêm, xóa, gộp trả { so_khoa_trong_gio } để trang đổi số trên biểu tượng giỏ ngay. Các đường của học viên: khách gọi thì 401, người cung cấp và admin gọi thì 403.

## 12.6 Bảng dữ liệu dùng
- gio_hang: id_hoc_vien, id_khoa_hoc (một học viên không có hai dòng cùng một khóa).
- khoa_hoc (trang_thai, da_xoa, gia_ban), bai_hoc (đếm bài), quyền học (Phần chung C5).

## 12.7 Câu thông báo
- "Đã thêm vào giỏ hàng", "Khóa học đã có trong giỏ hàng", "Bạn đã sở hữu khóa học này", "Không còn bán"
- "Hãy chọn ít nhất một khóa học"
- "Giỏ hàng của bạn đang trống"
- "Vui lòng đăng nhập để mua khóa học"
- "Tài khoản này không mua được khóa học"

## 12.8 Kiểm tra khi làm xong
- Khách thêm 2 khóa, đăng nhập bằng học viên đã có 1 trong 2 khóa đó trong giỏ: giỏ tài khoản có đủ 2 khóa, không trùng; giỏ tạm bị xóa.
- Khách thêm khóa rồi đăng nhập bằng người cung cấp: giỏ tạm bị xóa, thấy câu không mua được.
- Admin ẩn một khóa đang nằm trong giỏ: giỏ hiện "Không còn bán", không tích được.
- Người cung cấp gọi thẳng API giỏ hàng: 403.
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_12_gio_hang.md
