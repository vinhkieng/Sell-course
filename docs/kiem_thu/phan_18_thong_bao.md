# Danh sách kiểm thử Phần 18. Thông báo của người cung cấp

- Đặc tả: docs/dac_ta/phan_18_thong_bao.md
- Code kiểm thử tự động: backend/tests/phan_18_thong_bao.test.js; hàm hiện thời điểm tương đối ở frontend kiểm bằng vitest.
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung: người cung cấp "nccA" có khóa K1 và một yêu cầu rút tiền; "nccB"; học viên; admin.

## P18-01 Hàm tạo thông báo dùng chung
- Mục tiêu: ghi đúng các cột, chạy trong giao dịch của việc gây ra thông báo.
- Dữ liệu: gọi tao_thong_bao trong một giao dịch rồi hoàn tác giao dịch; gọi lại trong giao dịch được lưu.
- Các bước: đọc bảng thong_bao.
- Kết quả mong đợi: lần hoàn tác không có dòng nào; lần lưu có một dòng với loai, id_khoa_hoc (hoặc id_yeu_cau_rut_tien), noi_dung, da_doc 0.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.4

## P18-02 Nội dung bốn loại thông báo
- Mục tiêu: câu lưu đúng mẫu; lý do có sẵn dấu chấm thì không thêm.
- Dữ liệu: ẩn K1 với lý do "Sai bản quyền"; ẩn K2 với lý do "Sai bản quyền." (có dấu chấm); hệ thống ẩn do khóa tài khoản; gỡ vĩnh viễn với lý do "Lừa đảo"; đã chuyển 500.000 có mã "FT123"; đã chuyển không có mã; từ chối 500.000 lý do "Sai tên chủ tài khoản"; từ chối 500.000 lý do "Sai số tài khoản?" (kết thúc bằng dấu chấm hỏi).
- Các bước: tạo từng thông báo qua các thao tác của Phần 19, 21, 23 (hoặc gọi thẳng hàm dựng câu).
- Kết quả mong đợi: "Khóa học "<tên>" đã bị quản trị viên ẩn. Lý do: Sai bản quyền. Nếu bị ẩn thêm 1 lần nữa, khóa học sẽ bị gỡ vĩnh viễn." (cả hai lý do cho cùng một câu, không có hai dấu chấm); "Khóa học "<tên>" đã bị ẩn do tài khoản bị khóa. Lý do: Tài khoản bị khóa. Nếu bị ẩn thêm 1 lần nữa, khóa học sẽ bị gỡ vĩnh viễn."; "Khóa học "<tên>" đã bị gỡ vĩnh viễn. Lý do: Lừa đảo."; "Yêu cầu rút tiền 500.000đ đã được chuyển. Mã giao dịch: FT123."; "Yêu cầu rút tiền 500.000đ đã được chuyển."; "Yêu cầu rút tiền 500.000đ bị từ chối. Lý do: Sai tên chủ tài khoản."; "Yêu cầu rút tiền 500.000đ bị từ chối. Lý do: Sai số tài khoản?" (không thêm dấu chấm sau dấu chấm hỏi)
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.4

## P18-03 Đọc thông báo
- Mục tiêu: số chưa đọc và 5 thông báo mới nhất.
- Dữ liệu: nccA có 7 thông báo, 4 chưa đọc.
- Các bước: gọi GET /api/thong-bao.
- Kết quả mong đợi: số chưa đọc 4; đúng 5 thông báo mới nhất, mới nhất ở trên.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.3, 18.5, 18.8

## P18-04 Đánh dấu một thông báo đã đọc
- Mục tiêu: đổi da_doc và trả đường dẫn cần mở.
- Dữ liệu: một thông báo về K1; một thông báo về rút tiền.
- Các bước: gọi POST /api/thong-bao/:id/da-doc cho từng thông báo.
- Kết quả mong đợi: da_doc 1; đường dẫn /nguoi-cung-cap/khoa-hoc/<K1> và /ho-so#rut-tien.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.3, 18.5

## P18-05 Đánh dấu tất cả đã đọc
- Mục tiêu: chỉ thông báo của chính người đó.
- Dữ liệu: nccA và nccB đều có thông báo chưa đọc.
- Các bước: nccA gọi POST /api/thong-bao/da-doc-tat-ca.
- Kết quả mong đợi: mọi thông báo của nccA da_doc 1; của nccB giữ nguyên.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.3, 18.5

## P18-06 Thông báo của người khác và phân quyền
- Mục tiêu: không đọc hay đánh dấu thông báo của người khác.
- Dữ liệu: thông báo của nccB.
- Các bước: nccA gọi POST /api/thong-bao/<id của nccB>/da-doc; học viên và admin gọi GET /api/thong-bao.
- Kết quả mong đợi: nccA nhận 404; học viên và admin 403.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.1, 18.5, 18.8

## P18-07 Những việc không tạo thông báo
- Mục tiêu: không tạo thông báo ngoài bốn loại.
- Dữ liệu: nccA tự ẩn K1; có người mua K1; có đánh giá mới; có báo cáo mới; nccA được mở khóa tài khoản.
- Các bước: làm lần lượt các việc trên.
- Kết quả mong đợi: bảng thong_bao không thêm dòng nào.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.4

## P18-08 Hàm thời điểm tương đối
- Mục tiêu: hiện đúng kiểu.
- Dữ liệu: 5 phút trước; 2 giờ trước; hôm qua; 3 ngày trước; 8 ngày trước; các mốc giáp ranh: 30 giây trước; 23:50 hôm qua khi bây giờ là 00:10; đúng 7 ngày lịch trước; giờ máy chủ trả về dạng giờ quốc tế (UTC) mà ngày theo giờ Việt Nam đã sang ngày khác.
- Các bước: gọi hàm.
- Kết quả mong đợi: "5 phút trước", "2 giờ trước", "Hôm qua", "3 ngày trước", và ngày dạng dd/mm/yyyy cho 8 ngày trước; mốc giáp ranh: "1 phút trước", "20 phút trước", "7 ngày trước", ngày lịch tính theo giờ Việt Nam.
- Cách kiểm: Tự động (vitest)
- Nguồn: Phần 18 mục 18.3; Phần chung C10

## P18-09 Chuông và bảng thông báo
- Mục tiêu: giao diện đúng thiết kế.
- Dữ liệu: nccA có 7 thông báo, có thông báo chưa đọc; một người cung cấp chưa có thông báo.
- Các bước: mở trang bất kỳ; bấm chuông; bấm một thông báo; mở lại chuông; bấm "Đánh dấu tất cả đã đọc".
- Kết quả mong đợi: số tròn là số chưa đọc, bằng 0 thì không hiện; bảng "Thông báo" có 5 thông báo, chưa đọc có nền khác, thời điểm tương đối, "Hiển thị 5 thông báo gần nhất"; bấm thông báo thì mở trang liên quan và số giảm; nút đánh dấu tất cả mờ khi không còn chưa đọc; người chưa có thông báo thấy "Chưa có thông báo nào."; giống các màn thiet_ke/thong_bao/; học viên và admin không có chuông.
- Cách kiểm: Bấm tay
- Nguồn: Phần 18 mục 18.3, 18.7, 18.8
- Ghi chú: thông báo "Yêu cầu rút tiền [số tiền] bị từ chối. Lý do: Tài khoản bị khóa." khi admin khóa tài khoản người cung cấp đang có yêu cầu rút không bấm tay (người dùng chọn bỏ ngày 07/12/2026, để không làm khóa thật bị tính thêm 1 lần ẩn); phần này coi như đã kiểm bằng kiểm thử tự động P21-03 và P21-12 (P21-04 cho việc mở khóa không thêm thông báo). Thông báo rút tiền khi admin bấm "Đã chuyển", "Từ chối" vẫn bấm tay theo docs/kiem_thu/cho_bam_tay.md.

## P18-10 Xem tất cả thông báo
- Mục tiêu: lấy đủ mọi thông báo của chính người cung cấp, 10 thông báo mỗi trang.
- Dữ liệu: nccA có 12 thông báo, 3 chưa đọc; nccB có 2 thông báo.
- Các bước: nccA gọi GET /api/thong-bao/tat-ca?trang=1 rồi ?trang=2.
- Kết quả mong đợi: trang 1 có 10 thông báo mới nhất, trang 2 có 2 thông báo cũ nhất, mới nhất ở trên; tổng số 12, số chưa đọc 3; không có thông báo nào của nccB.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.3, 18.5

## P18-11 Phân quyền trang xem tất cả
- Mục tiêu: chỉ người cung cấp xem được.
- Dữ liệu: học viên, admin, khách.
- Các bước: gọi GET /api/thong-bao/tat-ca.
- Kết quả mong đợi: học viên và admin 403; khách 401.
- Cách kiểm: Tự động
- Nguồn: Phần 18 mục 18.3, 18.5; Phần chung C5

## P18-12 Trang Thông báo
- Mục tiêu: giao diện đúng thiết kế.
- Dữ liệu: nccA có 12 thông báo, có thông báo chưa đọc; một người cung cấp chưa có thông báo; một học viên.
- Các bước: bấm chuông rồi bấm "Xem tất cả thông báo"; chuyển sang trang 2; bấm một thông báo; quay lại /thong-bao bấm "Đánh dấu tất cả đã đọc"; người chưa có thông báo mở /thong-bao; học viên mở /thong-bao.
- Kết quả mong đợi: trang có tiêu đề "Thông báo", "Mới nhất ở trên", 10 thông báo, "Hiển thị 1-10 trên 12 thông báo", trang 2 có 2 thông báo; bấm thông báo thì mở trang liên quan và số trên chuông giảm; sau khi đánh dấu tất cả thì nút mờ và chuông không còn số; người chưa có thông báo thấy "Chưa có thông báo nào."; học viên thấy trang 403; có chân trang; giống thiet_ke/thong_bao/tat_ca_thong_bao.html.
- Cách kiểm: Bấm tay
- Nguồn: Phần 18 mục 18.3, 18.7, 18.8
