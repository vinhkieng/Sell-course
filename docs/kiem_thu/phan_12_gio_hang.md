# Danh sách kiểm thử Phần 12. Giỏ hàng

- Đặc tả: docs/dac_ta/phan_12_gio_hang.md
- Code kiểm thử tự động: backend/tests/phan_12_gio_hang.test.js
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung: học viên "hv01" đã mua K9; khóa K1, K2, K3 'Đang bán'; K4 'Bị ẩn'; K5 'Bị gỡ vĩnh viễn'; K6 đã xóa; người cung cấp "ncc01"; admin. Thêm (kế hoạch Phần 12): K10 'Bị ẩn' mà hv01 đã mua; K11 'Đang bán' của người cung cấp bị khóa tài khoản.

## P12-01 Thêm vào giỏ
- Mục tiêu: học viên thêm khóa đang bán.
- Dữ liệu: hv01, K1.
- Các bước: gọi POST /api/gio-hang với K1; gọi lại lần nữa.
- Kết quả mong đợi: lần một thành công (201, trả số khóa trong giỏ là 1), có dòng gio_hang, GET /api/tai-khoan/toi trả số khóa trong giỏ là 1; lần hai 409 "Khóa học đã có trong giỏ hàng", không thêm dòng. id thiếu hoặc sai dạng (chữ, 0, số lẻ) trả 400.
- Cách kiểm: Tự động
- Nguồn: Phần 12 mục 12.4, 12.5, 12.7

## P12-02 Không thêm khóa không bán hoặc đã sở hữu
- Mục tiêu: chỉ khóa 'Đang bán'; không thêm khóa đang có quyền học.
- Dữ liệu: K4, K5, K6, K9, K10, K11, id không tồn tại.
- Các bước: gọi POST /api/gio-hang với từng khóa.
- Kết quả mong đợi: K4, K5, K11 trả 409 "Không còn bán"; K6 và id không tồn tại trả 404; K9, K10 trả 409 "Bạn đã sở hữu khóa học này"; giỏ vẫn trống.
- Cách kiểm: Tự động
- Nguồn: Phần 12 mục 12.4, 12.7

## P12-03 Xem giỏ và trạng thái từng khóa
- Mục tiêu: giá hiện tại, trạng thái mua được, không còn bán, đã sở hữu; khóa đã xóa tự biến mất.
- Dữ liệu: giỏ hv01 có K1, K4 (thêm trước khi bị ẩn), K6 (thêm trước khi bị xóa), K9 (thêm trước khi mua), K10, K11, K5, thêm theo thứ tự đó; đổi giá K1 sau khi thêm.
- Các bước: gọi GET /api/gio-hang.
- Kết quả mong đợi: có K1 (mua được, giá mới, đúng số bài chưa xóa và họ tên người cung cấp), K4, K5, K11 (không còn bán), K9, K10 (đã sở hữu); khóa thêm sau đứng trước (K5, K11, K10, K9, K4, K1); số khóa trong giỏ là 6; không có K6 và dòng gio_hang của K6 đã bị xóa.
- Cách kiểm: Tự động
- Nguồn: Phần 12 mục 12.3, 12.4, 12.5

## P12-04 Xóa một khóa và xóa tất cả
- Mục tiêu: có tác dụng ngay.
- Dữ liệu: giỏ có K1, K2, K3.
- Các bước: gọi DELETE /api/gio-hang/<K1>; gọi DELETE /api/gio-hang.
- Kết quả mong đợi: sau lần một còn K2, K3 (trả số khóa trong giỏ là 2); xóa lại K1 (không còn trong giỏ) vẫn trả 200; id trên địa chỉ sai dạng trả 400; sau lần hai giỏ trống (trả số khóa là 0).
- Cách kiểm: Tự động
- Nguồn: Phần 12 mục 12.3, 12.5

## P12-05 Gộp giỏ tạm
- Mục tiêu: không trùng, bỏ id không tồn tại hoặc đã xóa, vẫn gộp khóa không còn bán hoặc đã sở hữu.
- Dữ liệu: giỏ hv01 có K1; giỏ tạm [K1, K2, K4, K9, K6, 99999, K2].
- Các bước: gọi POST /api/gio-hang/gop; gọi với danh sách rỗng; gọi với 201 id, với id sai dạng, không gửi danh sách.
- Kết quả mong đợi: giỏ có K1 (một dòng), K2, K4, K9, trả số khóa là 4; không có K6, 99999; GET /api/gio-hang trả theo thứ tự K9, K4, K2, K1 (khóa vừa gộp đứng trên, khóa thêm sau vào giỏ tạm đứng trước); danh sách rỗng không đổi gì; 201 id, id sai dạng, thiếu danh sách trả 400.
- Cách kiểm: Tự động
- Nguồn: Phần 12 mục 12.3, 12.5, 12.8

## P12-06 Xem giỏ tạm của khách
- Mục tiêu: không cần đăng nhập, trả thông tin hiện tại.
- Dữ liệu: [K1, K4, K6, K9].
- Các bước: gọi POST /api/gio-hang/xem-tam không có phiên; gọi với danh sách rỗng, với 201 id; gọi không có tiêu đề Origin.
- Kết quả mong đợi: K1 mua được với giá hiện tại; K4 không còn bán; K9 mua được (khách không có "đã sở hữu"); K6 không có; danh sách rỗng trả danh sách rỗng; 201 id trả 400; thiếu Origin trả 403.
- Cách kiểm: Tự động
- Nguồn: Phần 12 mục 12.4, 12.5

## P12-07 Người cung cấp, admin và khách gọi API giỏ
- Mục tiêu: chỉ học viên có giỏ trong cơ sở dữ liệu.
- Dữ liệu: ncc01, admin, khách.
- Các bước: gọi GET, POST, DELETE /api/gio-hang, DELETE /api/gio-hang/:id_khoa_hoc và POST /api/gio-hang/gop.
- Kết quả mong đợi: ncc01 và admin 403; khách 401; không dòng gio_hang nào được thêm.
- Cách kiểm: Tự động
- Nguồn: Phần 12 mục 12.5, 12.8; Phần chung C5, C6

## P12-08 Thêm vào giỏ trên trang
- Mục tiêu: thông báo, nút và số trên giỏ đổi đúng.
- Dữ liệu: học viên và khách, K1.
- Các bước: bấm "Thêm vào giỏ hàng".
- Kết quả mong đợi: ô thông báo "Đã thêm vào giỏ hàng"; nút đổi thành "Đã có trong giỏ - Xem giỏ hàng"; số trên biểu tượng giỏ tăng; khách thì khóa nằm trong localStorage, tải lại trang vẫn còn; mở hai thẻ trình duyệt thì số trên giỏ của khách tự khớp; học viên mở cùng khóa ở hai thẻ, thêm ở thẻ đầu rồi thêm ở thẻ sau thì thẻ sau hiện ô đỏ "Khóa học đã có trong giỏ hàng" và nút đổi.
- Cách kiểm: Bấm tay
- Nguồn: Phần 12 mục 12.3

## P12-09 Trang giỏ hàng
- Mục tiêu: giao diện và tích chọn đúng.
- Dữ liệu: giỏ có K1, K2, K4, K9.
- Các bước: mở /gio-hang; bấm "Chọn tất cả"; bỏ tích hết; tích K1; bấm "Xóa tất cả" rồi "Hủy"; bấm "Xóa" ở K4.
- Kết quả mong đợi: "Bạn có 4 khóa học trong giỏ hàng."; không khóa nào được tích sẵn; "Chọn tất cả (2)" (chỉ K1, K2 tích được); K4 nhãn "Không còn bán", K9 "Bạn đã sở hữu khóa học này", hai dòng mờ, không tích được; chưa tích thì nút "Mua" mờ kèm "Hãy chọn ít nhất một khóa học"; khung tóm tắt "Đã chọn N khóa học", giá, "Tổng tiền" đúng; hộp "Xóa tất cả khóa học khỏi giỏ hàng?"; khóa thêm sau nằm trên; bấm tên hoặc ảnh khóa mua được mở trang chi tiết, khóa "Không còn bán" không bấm được; dưới 1024px khung tóm tắt nằm dưới danh sách; giống các màn thiet_ke/gio_hang/ ở 1280, 768, 375px.
- Cách kiểm: Bấm tay
- Nguồn: Phần 12 mục 12.3, 12.7, 12.8

## P12-10 Giỏ trống
- Mục tiêu: trạng thái rỗng.
- Dữ liệu: giỏ trống.
- Các bước: mở /gio-hang.
- Kết quả mong đợi: "Giỏ hàng của bạn đang trống", nút "Khám phá khóa học".
- Cách kiểm: Bấm tay
- Nguồn: Phần 12 mục 12.3, 12.7

## P12-11 Bấm "Mua" và "Mua ngay"
- Mục tiêu: học viên sang trang đơn hàng; khách sang đăng nhập.
- Dữ liệu: học viên tích K1, K2; khách có giỏ tạm.
- Các bước: học viên bấm "Mua"; học viên bấm "Mua ngay" ở trang chi tiết K3; khách bấm "Mua"; khách bấm "Mua ngay" ở K3.
- Kết quả mong đợi: học viên sang /thong-tin-don-hang với K1, K2; "Mua ngay" sang /thong-tin-don-hang với đúng K3, giỏ không đổi; khách chuyển sang /dang-nhap?tu=mua&quay_lai=/gio-hang với dòng "Vui lòng đăng nhập để mua khóa học", giỏ tạm giữ nguyên; khách "Mua ngay" chuyển sang /dang-nhap?tu=mua&quay_lai=/thong-tin-don-hang?mua_ngay=<K3>.
- Cách kiểm: Bấm tay
- Nguồn: Phần 12 mục 12.3, 12.7

## P12-12 Đăng nhập khi có giỏ tạm
- Mục tiêu: gộp với học viên; xóa với người cung cấp, admin.
- Dữ liệu: khách thêm K1, K2; học viên hv02 đã có K1 trong giỏ.
- Các bước: khách bấm "Mua", đăng nhập bằng hv02; làm lại, đăng nhập bằng ncc01; làm lại với "Mua ngay" K3 rồi đăng nhập hv02; làm lại khi học viên phải nhập mã xác nhận (địa chỉ mạng mới); admin đăng nhập từ "Mua ngay" khi giỏ tạm trống; ncc01 đăng nhập thường (không qua nút mua) khi có giỏ tạm.
- Kết quả mong đợi: hv02 quay lại /gio-hang, giỏ có K1, K2 không trùng, không khóa nào được tích, giỏ tạm bị xóa; ncc01 thấy ô thông báo "Tài khoản này không mua được khóa học", giỏ tạm bị xóa, về /ho-so#quan-ly-khoa-hoc; "Mua ngay" thì hv02 đi thẳng tới trang Thông tin đơn hàng của K3; sau khi nhập mã xác nhận cũng gộp và đi tiếp như trên; admin thấy câu không mua được và về /quan-tri/khoa-hoc; ncc01 đăng nhập thường thì giỏ tạm bị xóa, thấy câu, đi theo ?quay_lai như bình thường.
- Cách kiểm: Bấm tay
- Nguồn: Phần 12 mục 12.3, 12.7, 12.8
