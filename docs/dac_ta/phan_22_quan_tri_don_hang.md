# PHẦN 22. QUẢN TRỊ - ĐƠN HÀNG VÀ HOÀN TIỀN

Làm sau Phần 21.

## 22.1 Mục đích và ai dùng
- Chỉ admin. Tìm và xem đơn, xem sổ kết quả thanh toán của đơn, ghi nhận hoàn tiền từng khóa. Ngoài nút "Hoàn tiền", admin không sửa được gì của đơn.

## 22.2 Màn thiết kế
- thiet_ke/quan_tri_don_hang/don_hang.html (màn "Quản trị - Đơn hàng"): danh sách đơn hàng, kèm hộp chi tiết và hộp "Hoàn tiền khóa học này?".
- thiet_ke/quan_tri_don_hang/don_hang_chi_tiet_don_moi.html (màn "Quản trị - Đơn hàng (đơn mới)"): hộp chi tiết đơn mới thanh toán (có nút "Hoàn tiền") và đơn chưa thanh toán.
- thiet_ke/quan_tri_don_hang/don_hang_chi_tiet_qua_7_ngay.html (màn "Quản trị - Đơn hàng (đơn quá 7 ngày)"): hộp chi tiết đơn đã quá 7 ngày (nút "Hoàn tiền" mờ, dòng "Đã quá 7 ngày").

## 22.3 Danh sách đơn (/quan-tri/don-hang)
- Ô tìm "Tìm theo mã đơn, tên đăng nhập hoặc Gmail học viên": gõ đúng dạng AVA-yymmdd-nnnn thì tìm đúng đơn đó; còn lại tìm chứa chữ trong tên đăng nhập hoặc Gmail.
  - Mã đơn nhận cả chữ thường (ví dụ "ava-261201-0001") và bỏ dấu cách hai đầu. Mã đúng dạng mà không có đơn (sai số đơn hoặc sai phần ngày) thì ra 0 đơn. Gõ một phần mã (ví dụ "AVA-2612") không tính là mã đơn, tìm như chữ thường trong tên đăng nhập, Gmail.
- Năm lựa chọn lọc kèm số: "Tất cả", "Đã thanh toán", "Chờ thanh toán", "Thất bại", "Hết hạn". Số trên mỗi nút tính theo từ khóa đang tìm (số của nút đang chọn bằng số "trên N" ở dòng dưới bảng). Dòng "Mới nhất ở trên. Bấm vào một dòng để xem chi tiết".
- Cột: Mã đơn, Học viên (tên đăng nhập và Gmail), Ngày tạo (ngày và giờ), Các khóa trong đơn (tên khóa đầu tiên kèm "+N khóa khác" nếu có), Tổng tiền, Trạng thái. 20 dòng mỗi trang, "Hiển thị 1-9 trên 9 đơn hàng (20 dòng mỗi trang)".
  - Chữ "đơn hàng" ở dòng dưới bảng đổi theo lựa chọn lọc như thiết kế: "đơn hàng", "đơn hàng đã thanh toán", "đơn hàng chờ thanh toán", "đơn hàng thất bại", "đơn hàng hết hạn" (ví dụ "Hiển thị 1-4 trên 4 đơn hàng đã thanh toán (20 dòng mỗi trang)"; không có dòng nào thì "Hiển thị 0 đơn hàng chờ thanh toán (20 dòng mỗi trang)").
  - Bảng trống khi không tìm: câu giữa bảng theo lựa chọn lọc: "Chưa có đơn hàng nào.", "Chưa có đơn hàng nào đã thanh toán.", "Chưa có đơn hàng nào đang chờ thanh toán.", "Chưa có đơn hàng nào thất bại.", "Chưa có đơn hàng nào hết hạn.". Đang tìm mà không ra đơn nào thì không có câu giữa bảng, chỉ có dòng "Hiển thị 0 ...".
- Tự tìm khi ngừng gõ khoảng 0,4 giây; bảng cũ hơi mờ tới khi có bảng mới; từ khóa, lựa chọn lọc và số trang ghi lên địa chỉ trang (như trang Người dùng, Phần 21). Hộp chi tiết không ghi lên địa chỉ: tải lại trang thì hộp đóng.
- Trước khi trả dữ liệu, chạy câu chuyển hết hạn (Phần 13 mục 13.9).

## 22.4 Hộp "Chi tiết đơn hàng"
- Nhãn trạng thái, Mã đơn, Họ tên, Gmail, Số điện thoại (lấy từ hồ sơ hiện tại của học viên; họ tên hoặc số điện thoại trống thì hiện "-"; ô "Họ tên" chỉ hiện họ tên, không kèm tên đăng nhập), "Ghi chú của học viên" (không có thì "Không có ghi chú").
- Trong lúc hộp đang tải dữ liệu thì hiện khung chờ trong hộp. Hộp dài thì cuộn bên trong hộp.
- "Các khóa trong đơn (N khóa)": mỗi khóa có tên và giá đã chụp; Nguồn, Mức chia, Người cung cấp nhận (gia nhân ti_le_chia chia 100, làm tròn xuống), AVA nhận (giá trừ phần người cung cấp); "Tiến độ học: x/y bài (z%)" của học viên ở khóa đó, tính như Phần 14 mục 14.5 (bài chưa xóa, phần trăm làm tròn xuống), bài trắc nghiệm có lượt đã hết giờ mà chưa chấm cũng tính là đã học xong; học viên đã học quá 30% (so bằng số nguyên: số bài xong nhân 10 lớn hơn tổng số bài nhân 3) thì thêm nhãn đỏ "Đã học quá 30%". Nhãn chỉ để admin tham khảo, không chặn nút "Hoàn tiền".
  - Chỗ đặt ô "Tiến độ học" (thiết kế chưa vẽ ô này; đặt theo bố cục khóa trong thiet_ke/quan_tri_don_hang/don_hang_chi_tiet_don_moi.html): một hàng riêng ngay dưới hàng bốn ô Nguồn, Mức chia, Người cung cấp nhận, AVA nhận của khóa đó, kéo hết bề ngang khung khóa. Cùng kiểu với bốn ô bên trên: nhãn nhỏ màu xám "Tiến độ học" ở trên, giá trị chữ đậm "7/23 bài (30%)" ở dưới (dấu hai chấm trong "Tiến độ học: x/y bài (z%)" chỉ là cách viết trong đặc tả). Nhãn "Đã học quá 30%" là nhãn tròn đứng ngay sau giá trị trên cùng dòng, cùng cỡ với nhãn "Đã hoàn tiền" trong khung khóa (chữ 12px), màu của nhãn "Thất bại" trong cùng màn (nền #F8D9D4, chữ #8A2A1F). Màn hẹp: hàng này vẫn nằm riêng dưới bốn ô.
  - Khóa không còn bài chưa xóa nào: ô tiến độ hiện "0/0 bài (0%)", không có nhãn "Đã học quá 30%".
  - Đơn chưa thanh toán: bốn ô tiền và ô tiến độ học hiện "-", không có nút hoàn tiền.
  - Khóa đã hoàn tiền: nhãn "Đã hoàn tiền", "Người cung cấp nhận: 0đ (Đã hoàn tiền)", "AVA nhận: 0đ", không hiện ô tiến độ học. Thay chỗ ô tiến độ học là ô "Người hoàn tiền: Họ tên (tên đăng nhập)" của admin đã bấm hoàn tiền (chi_tiet_don_hang.id_quan_tri_vien; họ tên trống thì chỉ hiện tên đăng nhập, Phần chung C10), cùng kiểu với ô "Tiến độ học": nhãn nhỏ màu xám "Người hoàn tiền" ở trên, giá trị chữ đậm ở dưới (dấu hai chấm chỉ là cách viết trong đặc tả). Không lưu ngày giờ hoàn tiền (Phần chung C17).
  - Đơn đã thanh toán, khóa chưa hoàn: nút "Hoàn tiền"; quá 7 ngày kể từ thời điểm thanh toán thì nút mờ kèm dòng "Đã quá 7 ngày".
- Tổng tiền, Ngày tạo đơn, Ngày thanh toán ("Chưa thanh toán"), "Mã giao dịch VNPay" ("Chưa có").
- Bảng "Lịch sử giao dịch VNPay": mọi dòng giao_dich_thanh_toan có id_don_hang là đơn này, mới nhất ở trên. Cột Thời điểm, Nguồn (Phần chung C11), Kết quả (mã kèm chữ, ví dụ "00 - Thành công", "24 - Học viên hủy"; dòng 'Kiểm tra lại' lấy trạng thái giao dịch trong du_lieu_goc, mã 91 là "91 - Không tìm thấy giao dịch"; dòng chữ ký sai thêm "(chữ ký không hợp lệ)"), Số tiền, Ngân hàng (vnp_BankCode trong du_lieu_goc, không có thì "-"). Bảng chữ cho các mã thường gặp: 00 Thành công; 07 Trừ tiền thành công, giao dịch bị nghi ngờ; 09 Thẻ chưa đăng ký Internet Banking; 10 Xác thực thông tin sai quá 3 lần; 11 Hết hạn chờ thanh toán; 12 Thẻ bị khóa; 13 Sai mã xác thực; 24 Học viên hủy; 51 Không đủ số dư; 65 Vượt hạn mức trong ngày; 75 Ngân hàng đang bảo trì; 79 Sai mật khẩu thanh toán quá số lần; 99 Lỗi khác; mã khác hiện số mã. Claude Code đối chiếu bảng mã trong tài liệu VNPay.
  - Dòng 'Kiểm tra lại' (lệnh tra cứu giao dịch của VNPay) dùng hai bảng mã riêng (đã đối chiếu tài liệu VNPay sandbox): mã trả lời của lệnh là 00 thì cột Kết quả hiện trạng thái giao dịch (vnp_TransactionStatus): 00 Thành công; 01 Chưa hoàn tất; 02 Giao dịch bị lỗi; 04 Giao dịch đảo; 07 Giao dịch bị nghi ngờ gian lận; mã khác hiện số mã. Mã trả lời khác 00 thì hiện mã trả lời (vnp_ResponseCode): 91 Không tìm thấy giao dịch; 94 Yêu cầu trùng lặp; 97 Chữ ký không hợp lệ; 99 Lỗi khác; mã khác hiện số mã. Ví dụ: "02 - Giao dịch bị lỗi", "99 - Lỗi khác (chữ ký không hợp lệ)".
  - Ô Số tiền không có thì hiện "-". Đơn chưa có dòng sổ nào thì không hiện khối "Lịch sử giao dịch VNPay".
  - Trang chỉ nhận các ô đã tách sẵn (mã kết quả, số tiền, ngân hàng), không nhận nguyên du_lieu_goc.
- Nút "Đóng".
- Dòng sổ không gắn với đơn nào (chữ ký sai, không tìm thấy đơn) không có trang xem; admin xem trực tiếp trong cơ sở dữ liệu (hạn chế đã biết).

## 22.5 Hoàn tiền
- Học viên xin hoàn tiền qua email ngoài website. Admin tự xét điều kiện 30% dựa vào ô "Tiến độ học" và nhãn "Đã học quá 30%" trong hộp chi tiết (mục 22.4), việc học viên đã từng được hoàn khóa này hay chưa, và tài khoản có bị khóa vì vi phạm không. Admin chuyển tiền ngoài website (mô phỏng).
- Khi xét mốc 30%: lượt làm bài trắc nghiệm đã hết giờ mà chưa chấm (còn dòng luot_lam_bai, thời gian còn lại bằng 0) thì tính là bài đã học xong (Phần 15 giữ đúng luật chỉ chấm lượt hết giờ khi học viên mở lại bài, nên lượt bỏ dở có thể còn nằm trong bảng).
- Bấm "Hoàn tiền" mở hộp "Hoàn tiền khóa học này?" với nút "Hủy" và "Hoàn tiền". Dưới tiêu đề có một dòng "Khóa học: [tên khóa], [giá]" (tên và giá đã chụp trong đơn, ví dụ "Khóa học: Lập trình web, 299.000đ") để admin không nhầm khóa khi đơn có nhiều khóa (thiết kế chưa có dòng này).
- Máy chủ, trong một giao dịch, khóa dòng nguoi_cung_cap của chủ khóa rồi khóa dòng chi_tiet_don_hang bằng SELECT … FOR UPDATE (cùng thứ tự khóa dòng với gửi yêu cầu rút tiền ở Phần 17 và khóa tài khoản ở Phần 21, để hoàn tiền và rút tiền cùng lúc chạy lần lượt, ví không bị âm) và kiểm theo thứ tự: đơn 'Đã thanh toán'; da_hoan_tien = 0; NOW() nhỏ hơn thời điểm thanh toán cộng 7 ngày. Không có dòng: 404. Đơn chưa thanh toán (chỉ gặp khi gọi thẳng API, trang không có nút): 409 "Đơn hàng chưa thanh toán, không hoàn tiền được.". Đã hoàn: 409 "Khóa học này đã được hoàn tiền.". Quá 7 ngày: 409 "Đã quá 7 ngày, không hoàn tiền được.".
- Hợp lệ: da_hoan_tien = 1, id_quan_tri_vien = admin. Bấm rồi không bỏ được. Ô thông báo nhỏ "Đã ghi nhận hoàn tiền", hộp cập nhật nhãn "Đã hoàn tiền".
  - Trong lúc gửi thì nút "Hoàn tiền" của hộp xác nhận mờ. Thành công: đóng hộp xác nhận, hộp chi tiết vẫn mở và vẽ lại (nhãn "Đã hoàn tiền", "0đ (Đã hoàn tiền)", "0đ", ô "Người hoàn tiền", không còn ô tiến độ học). Bị từ chối (409): đóng hộp xác nhận, ô thông báo nhỏ màu đỏ đúng câu máy chủ trả, rồi tải lại hộp chi tiết.
- Hệ quả tự có nhờ câu truy vấn: học viên mất quyền học khóa đó (khóa biến khỏi "Khóa học của tôi", trang chi tiết hiện lại nút mua), đánh giá của học viên cho khóa đó không còn hiện, phần tiền của người cung cấp cho lượt bán đó tính 0 trong ví (tiền này chắc chắn còn ở "Đang tạm giữ" nên ví không bị âm).
- Học viên mua lại khóa đã hoàn thì có quyền học theo lượt mua mới; đánh giá cũ hiện lại.

## 22.6 Đường xử lý ở máy chủ (chỉ admin)
- GET /api/quan-tri/don-hang?tu_khoa=&trang_thai=&trang=: danh sách và số đếm năm lựa chọn.
- GET /api/quan-tri/don-hang/:id: dữ liệu hộp chi tiết.
- POST /api/quan-tri/chi-tiet-don-hang/:id/hoan-tien.

## 22.7 Bảng dữ liệu dùng
- don_hang, chi_tiet_don_hang, giao_dich_thanh_toan, cong_thanh_toan, nguoi_dung, hoc_vien, bai_hoc, tien_do_hoc, luot_lam_bai.

## 22.8 Câu thông báo
- "Hoàn tiền khóa học này?", "Đã quá 7 ngày", "Đã quá 7 ngày, không hoàn tiền được.", "Khóa học này đã được hoàn tiền.", "Đã ghi nhận hoàn tiền", "Đã hoàn tiền", "Không có ghi chú", "Tiến độ học", "Đã học quá 30%"
- Thêm theo kế hoạch Phần 22: "Khóa học: [tên khóa], [giá]", "Người hoàn tiền", "Đơn hàng chưa thanh toán, không hoàn tiền được.", "Chưa có đơn hàng nào.", "Chưa có đơn hàng nào đã thanh toán.", "Chưa có đơn hàng nào đang chờ thanh toán.", "Chưa có đơn hàng nào thất bại.", "Chưa có đơn hàng nào hết hạn."

## 22.9 Kiểm tra khi làm xong
- Tìm "AVA-261012-0033": ra đúng một đơn. Tìm "gmail.com": ra mọi đơn.
- Hoàn tiền một khóa trong đơn 2 khóa: chỉ khóa đó có nhãn "Đã hoàn tiền", học viên còn học được khóa kia.
- Sửa tay thời điểm thanh toán lùi 8 ngày: nút mờ "Đã quá 7 ngày"; gọi thẳng API hoàn tiền: 409.
- Hai admin bấm hoàn tiền cùng lúc: chỉ một lần được ghi, lần sau nhận 409.
- Học viên học 7/23 bài: hộp hiện "Tiến độ học: 7/23 bài (30%)" kèm nhãn "Đã học quá 30%"; học 6/23 bài: hiện "6/23 bài (26%)", không có nhãn.
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_22_quan_tri_don_hang.md
