# PHẦN 23. QUẢN TRỊ - YÊU CẦU RÚT TIỀN

Làm sau Phần 22.

## 23.1 Mục đích và ai dùng
- Chỉ admin. Xem yêu cầu rút tiền, đánh dấu đã chuyển hoặc từ chối.

## 23.2 Màn thiết kế
- thiet_ke/quan_tri_rut_tien/yeu_cau_rut_tien.html (màn "Quản trị - Yêu cầu rút tiền"): danh sách yêu cầu, kèm hộp "Xác nhận đã chuyển tiền" và "Từ chối yêu cầu rút tiền?".

## 23.3 Giao diện và hành vi
- Dòng "Bản thử nghiệm: chuyển khoản chỉ mô phỏng". Bốn lựa chọn lọc kèm số: "Tất cả", "Chờ duyệt", "Đã chuyển", "Từ chối". Dòng "Mới nhất ở trên": mọi lựa chọn (kể cả "Tất cả") xếp theo ngày gửi giảm dần, cùng lúc thì yêu cầu gửi sau ở trên; không xếp theo nhóm trạng thái như bảng mẫu trong thiết kế.
- Lựa chọn lọc và số trang ghi lên địa chỉ trang (?trang_thai=cho-duyet&trang=2), tải lại trang vẫn giữ. Không có ô tìm. Hộp không ghi lên địa chỉ.
- Cột: Người cung cấp (họ tên kèm tên đăng nhập, ví dụ "Trần Thị Bích (ncc01)", họ tên trống thì chỉ tên đăng nhập, Phần chung C10; để admin so họ tên với tên chủ tài khoản), Số tiền, Thông tin ngân hàng (bản chép lúc gửi: tên ngân hàng, "STK: [số tài khoản]", "Chủ TK: [chủ tài khoản]" in hoa không dấu như đã lưu), Ngày gửi (chỉ ngày, dd/mm/yyyy), Trạng thái (nhãn "Chờ duyệt", "Đã chuyển" hoặc "Từ chối"), Hành động.
- Cột Hành động: dòng "Chờ duyệt" có nút "Đã chuyển" và "Từ chối". Dòng đã xử lý theo bố cục thiết kế: dòng "Đã chuyển" hiện "Mã giao dịch: [mã giao dịch]" (nếu có); dòng "Từ chối" hiện khung "Lý do từ chối: [lý do từ chối]"; dưới đó là dòng chữ xám nhỏ "Người xử lý: [Họ tên (tên đăng nhập)], [ngày giờ xử lý dd/mm/yyyy HH:mm]" (lấy từ yeu_cau_rut_tien.id_quan_tri_vien và ngay_xu_ly), thay cho dòng "Ngày xử lý" của thiết kế. Yêu cầu tự bị từ chối do khóa tài khoản người cung cấp (Phần 21) có người xử lý là admin đã khóa tài khoản.
- 20 dòng mỗi trang, "Hiển thị 1-10 trên 10 yêu cầu (20 dòng mỗi trang)" (đổi chữ theo bộ lọc như thiết kế: "yêu cầu", "yêu cầu chờ duyệt", "yêu cầu đã chuyển", "yêu cầu bị từ chối"). Trang vượt quá số trang thì tự về trang cuối.
- Bảng trống: câu giữa bảng theo bộ lọc "Chưa có yêu cầu rút tiền nào.", "Chưa có yêu cầu nào chờ duyệt.", "Chưa có yêu cầu nào đã chuyển.", "Chưa có yêu cầu nào bị từ chối.".
- Hộp "Xác nhận đã chuyển tiền": dòng "Người cung cấp: [Họ tên (tên đăng nhập)], [số tiền]", dòng "Bạn đã chuyển khoản cho người cung cấp này?", ô "Mã giao dịch ngân hàng (không bắt buộc)" (gợi ý "Ví dụ: FT26101400123", tối đa 50 ký tự, ô chặn gõ thêm; bỏ dấu cách hai đầu, trống thì không lưu mã), dòng "Người cung cấp sẽ nhìn thấy mã này trong lịch sử yêu cầu.", nút "Hủy" và "Đã chuyển".
- Hộp "Từ chối yêu cầu rút tiền?": dòng "Người cung cấp: [Họ tên (tên đăng nhập)], [số tiền]", ô "Lý do từ chối *" (bắt buộc, tối đa 255 ký tự, ô chặn gõ thêm, bỏ dấu cách hai đầu; bỏ trống báo "Vui lòng nhập lý do" dưới ô, hộp vẫn mở), dòng "Người cung cấp sẽ nhìn thấy lý do này." và "Số tiền sẽ quay lại mục có thể rút.", nút "Hủy" và "Từ chối".
- Admin so tên chủ tài khoản với họ tên người cung cấp, không khớp thì từ chối. Admin cũng từ chối khi nghi gian lận.
- Trong lúc gửi, nút mờ và không đóng được hộp. Xong thì đóng hộp, ô thông báo nhỏ "Đã xác nhận chuyển tiền" hoặc "Đã từ chối yêu cầu", bảng tải lại tại chỗ (giữ bộ lọc và trang), số trên bốn lựa chọn và số tròn ở menu cập nhật. Yêu cầu vừa được admin khác xử lý (409) hoặc không còn (404): đóng hộp, ô thông báo nhỏ màu đỏ đúng câu máy chủ, tải lại bảng và số tròn.

## 23.4 Quy tắc
- Mỗi yêu cầu chỉ xử lý một lần: câu cập nhật có điều kiện trang_thai = 'Chờ duyệt'; không dòng nào được cập nhật (admin khác vừa xử lý) thì trả 409 "Yêu cầu này đã được xử lý.".
- Đã chuyển: trang_thai 'Đã chuyển', ma_giao_dich_ngan_hang (bỏ trống thì NULL), id_quan_tri_vien, ngay_xu_ly = NOW(); thông báo 'Đã chuyển tiền'. Số tiền chuyển sang "Đã rút" trong ví.
- Từ chối: trang_thai 'Từ chối', ly_do_tu_choi, id_quan_tri_vien, ngay_xu_ly = NOW(); thông báo 'Từ chối rút tiền'. Số tiền quay lại "Có thể rút".
- Thông báo tạo trong cùng giao dịch (Phần 18).
- Yêu cầu tự bị từ chối khi khóa tài khoản người cung cấp: Phần 21.

## 23.5 Đường xử lý ở máy chủ (chỉ admin)
- GET /api/quan-tri/rut-tien?trang_thai=tat-ca|cho-duyet|da-chuyen|tu-choi&trang=. Trả so_dem (số của bốn lựa chọn), tong, trang và một trang yêu cầu; mỗi yêu cầu có tên người cung cấp và tên người xử lý dạng "Họ tên (tên đăng nhập)" (người xử lý null khi còn chờ duyệt), ngày xử lý.
- POST /api/quan-tri/rut-tien/:id/da-chuyen: nhận { ma_giao_dich } (không bắt buộc).
- POST /api/quan-tri/rut-tien/:id/tu-choi: nhận { ly_do }.
- Hai đường POST: yêu cầu không có trả 404; đã xử lý trả 409 mã YEU_CAU_DA_XU_LY "Yêu cầu này đã được xử lý."; mã giao dịch quá 50 ký tự hoặc lý do quá 255 ký tự trả 400 "Nội dung quá dài." dưới đúng ô. Thành công trả { id, trang_thai }.
- Giao dịch: khóa dòng nguoi_cung_cap rồi dòng yeu_cau_rut_tien (cùng thứ tự Phần 17, 21, 22), cập nhật có điều kiện, tạo thông báo.

## 23.6 Bảng dữ liệu dùng
- yeu_cau_rut_tien, nguoi_cung_cap, nguoi_dung, thong_bao.

## 23.7 Câu thông báo
- "Bản thử nghiệm: chuyển khoản chỉ mô phỏng"
- "Xác nhận đã chuyển tiền", "Bạn đã chuyển khoản cho người cung cấp này?", "Người cung cấp sẽ nhìn thấy mã này trong lịch sử yêu cầu."
- "Từ chối yêu cầu rút tiền?", "Người cung cấp sẽ nhìn thấy lý do này.", "Số tiền sẽ quay lại mục có thể rút.", "Vui lòng nhập lý do"
- "Đã xác nhận chuyển tiền", "Đã từ chối yêu cầu", "Yêu cầu này đã được xử lý."
- "Người cung cấp: [Họ tên (tên đăng nhập)], [số tiền]", "Người xử lý: [Họ tên (tên đăng nhập)], [ngày giờ xử lý]"
- "Chưa có yêu cầu rút tiền nào.", "Chưa có yêu cầu nào chờ duyệt.", "Chưa có yêu cầu nào đã chuyển.", "Chưa có yêu cầu nào bị từ chối."

## 23.8 Kiểm tra khi làm xong
- Bấm "Đã chuyển" có mã: người cung cấp nhận thông báo kèm mã, ví chuyển số tiền sang "Đã rút", lịch sử yêu cầu hiện "Mã giao dịch: [mã giao dịch]".
- Từ chối: người cung cấp nhận thông báo kèm lý do, tiền quay lại "Có thể rút", người cung cấp gửi được yêu cầu mới.
- Hai admin cùng bấm "Đã chuyển" một yêu cầu: lần sau nhận "Yêu cầu này đã được xử lý.", chỉ có một thông báo.
- Dòng đã xử lý có "Người xử lý: [Họ tên (tên đăng nhập)], [ngày giờ xử lý]" ở cột Hành động; yêu cầu tự bị từ chối khi khóa tài khoản có người xử lý là admin đã khóa.
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_23_quan_tri_rut_tien.md
