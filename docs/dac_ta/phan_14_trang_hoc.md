# PHẦN 14. TRANG HỌC, TIẾN ĐỘ, KHÓA HỌC CỦA TÔI

Làm sau Phần 13. Bài trắc nghiệm trên trang học làm ở Phần 15; hộp "Báo cáo bài học này" làm ở Phần 16 (ở phần này chỉ đặt liên kết).

## 14.1 Mục đích và ai dùng
- Học viên có quyền học: học mọi bài, có tiến độ.
- Mọi người (kể cả khách, người cung cấp khác, học viên chưa mua): chỉ xem bài học thử (bài số 1) của khóa họ được xem trang chi tiết, không có tiến độ.
- Chủ khóa và admin: mở mọi bài của khóa, không tạo tiến độ (riêng khóa 'Bị gỡ vĩnh viễn' thì chỉ admin mở được bài, xem 14.3).

## 14.2 Màn thiết kế
- thiet_ke/trang_hoc/bai_video.html (màn "Trang học - Bài video (kiểu rạp)"): bài video, danh sách bài bên phải.
- thiet_ke/trang_hoc/bai_video_an_danh_sach.html (màn "Trang học - Bài video (đã ẩn danh sách)"): bài video khi đã bấm "Ẩn" danh sách bài.
- thiet_ke/trang_hoc/bai_tai_lieu.html (màn "Trang học - Tài liệu (kết hợp 4 hướng)"): bài tài liệu PDF.
- thiet_ke/trang_hoc/bai_hoc_thu_chua_mua.html (màn "Trang học - Bài học thử (chưa mua)"): bài học thử khi chưa mua.
- thiet_ke/trang_hoc/khoa_hoc_khong_kha_dung.html (màn "Trang học - Khóa học không khả dụng"): trang "Khóa học không khả dụng".
- thiet_ke/ho_so/ho_so_hoc_vien.html (màn "Hồ sơ - Học viên"): hai mục "Khóa học của tôi" và "Tiến độ học" trong hồ sơ học viên.

## 14.3 Vào học
- Đường dẫn trang học: /khoa-hoc/:id/hoc/:idBai.
- Nút "Vào học" (trang chi tiết, "Khóa học của tôi"): gọi GET /api/khoa-hoc/:id/vao-hoc để biết mở bài nào: chưa mở bài nào thì bài số 1; đã mở thì bài có tien_do_hoc.lan_mo_gan_nhat gần nhất (bỏ qua bài đã xóa). Bấm thẳng một bài (bấm vào bất kỳ chỗ nào trên dòng bài) thì mở đúng bài đó. Máy chủ trả { khong_kha_dung: true } thì nút chuyển sang trang chi tiết /khoa-hoc/:id, nơi học viên đã mua thấy màn "Khóa học không khả dụng" (Phần 11 mục 11.4).
- Máy chủ xét quyền mỗi lần mở bài:
  - Học viên có quyền học, admin, và chủ khóa của khóa chưa bị gỡ vĩnh viễn: mở được. Chủ khóa mở bài của khóa 'Bị gỡ vĩnh viễn': 404 (đúng Chương 2: người cung cấp chỉ xem thông tin khóa và danh sách bài ở trang quản lý khóa, Phần 8).
  - Học viên đã mua mà khóa 'Bị gỡ vĩnh viễn' hoặc người cung cấp đang bị khóa tài khoản: trả { khong_kha_dung: true }, trang hiện "Khóa học không khả dụng", "Vui lòng liên hệ hỗ trợ nếu bạn cần được hỗ trợ.", nút "Về Khóa học của tôi". Ở trang học, màn này hiện ngay tại địa chỉ trang học, không có chân trang.
  - Bài số 1 (bài học thử) với người xem được trang chi tiết khóa (Phần 11 mục 11.4): mở được ở chế độ học thử.
  - Còn lại: đưa về trang chi tiết khóa kèm ô thông báo nhỏ kiểu đỏ "Bạn cần mua khóa học này để vào học." (thay địa chỉ, nút quay lại của trình duyệt không về lại bài bị từ chối). Bài đã xóa hoặc không thuộc khóa: 404.
- Khóa 'Bị ẩn' thì học viên đã mua vẫn học bình thường.

## 14.4 Giao diện trang học
- Đầu trang công khai như các trang khác, nhưng không có chân trang (trang học, kể cả bài trắc nghiệm ở Phần 15, nằm trong nhóm trang không có chân trang ở Phần chung C9); liên kết "Quay lại khóa học" (về /khoa-hoc/:id) và tên khóa.
- Vùng nội dung bài:
  - Video: khung phát video có sẵn của trình duyệt (nút phát, thanh tua, âm lượng, không vẽ lại nút phát tròn của thiết kế), lấy từ GET /api/bai-hoc/:id/video, tua được, không tự phát. Lần trước đã xem dở thì phát tiếp từ vi_tri_xem_cu và hiện dòng "Lần trước bạn dừng ở mm:ss" (video từ 1 giờ trở lên thì dạng "1:15:30" như nhãn thời lượng ở Phần 7, 11). vi_tri_xem_cu trống hoặc bằng 0 thì không hiện dòng này. Vị trí cũ sát cuối video vẫn phát tiếp từ đó.
  - Tài liệu: xem PDF ngay trong trang với thanh công cụ như thiết kế (tên file, "PDF, 1,2 MB", thu nhỏ, phóng to, phần trăm, chuyển trang "Trước", "3 / 8", "Sau", nút "Tải về"). Hai nút tròn mũi tên hai bên trang trong thiết kế không làm (Phần chung C18). Khung trang cao 560px như thiết kế, cuộn bên trong để đọc hết trang, không có lớp mờ ở đáy. 100% là trang vừa bề rộng khung; mỗi lần bấm "−" hoặc "+" đổi 10%, từ 50% đến 200%. Hàng chấm dưới trang (mỗi trang một chấm) chỉ hiện khi tài liệu có tối đa 20 trang; nhiều hơn thì chỉ giữ dòng "Trang x / y". Dùng thư viện pdfjs-dist để vẽ PDF. Nút "Tải về" lấy file kèm tên file gốc.
  - Trắc nghiệm: Phần 15.
- Dưới nội dung: số thứ tự và tên bài ("05. CSS: màu sắc và bố cục"), loại bài, liên kết "Báo cáo bài học này" (chỉ học viên có quyền học; bài đang có phiếu chờ xử lý của chính học viên thì thành chữ mờ "Bạn đã báo cáo, đang chờ xử lý"), khối "Bài tiếp theo" (bài kế, không có thì ẩn; khối chỉ để xem, không bấm được), nút "Bài trước" và "Học bài tiếp theo" (bài đầu thì nút "Bài trước" mờ, bài cuối thì nút "Học bài tiếp theo" mờ).
- Cột "Nội dung khóa học" bên phải: phần trăm và "Đã học x/y bài" (chỉ học viên có quyền học), danh sách mọi bài chưa xóa theo số thứ tự (dấu đã học xong ở bài xong, chữ "Đang xem" và chấm cam ở bài đang mở, chữ "Học đến đây" ở bài có lần mở gần nhất trong các bài còn lại, không tính bài đang mở, nên tải lại trang thì hai chữ không đổi chỗ; nhãn trắc nghiệm theo Phần 11). Chủ khóa và admin: bài đang mở có "Đang xem" và chấm cam, không có dấu đã học xong, "Học đến đây", phần trăm. Học thử: bài đang mở chỉ có chấm cam, không có chữ. Mỗi lần mở bài, danh sách bài tự cuộn để bài đang mở nằm giữa khung danh sách (chỉ cuộn bên trong cột, không cuộn cả trang). Nút "Ẩn" thu cột lại để nội dung rộng ra, nút "Hiện" mở lại; nhớ lựa chọn trong trình duyệt (localStorage, bọc try/catch). Bấm vào bất kỳ chỗ nào trên dòng bài (từ tên bài tới cuối dòng, kể cả khoảng trắng và các nhãn loại bài) cũng như bấm tên bài; rê chuột lên dòng bấm được thì con trỏ thành bàn tay và nền dòng đổi nhẹ; dùng bàn phím (Tab, Enter) vẫn mở được. Bài bị khóa khi học thử thì bấm vào dòng hiện dòng nhắc như bấm tên bài.
- Học thử khi chưa mua: dải "Bạn đang xem thử miễn phí bài đầu tiên. Mua khóa học để học toàn bộ N bài." kèm nút "Mua ngay" và "Thêm vào giỏ hàng" (hành vi như Phần 12: đã có trong giỏ thì nút thành "Đã có trong giỏ - Xem giỏ hàng", khách bấm "Mua ngay" thì sang đăng nhập). Người cung cấp xem thử khóa của người khác thì dải chỉ có câu "Bạn đang xem thử miễn phí bài đầu tiên.", không có hai nút. Bấm bài khác trong danh sách thì hiện dòng nhắc như Phần 11 (ngay dưới dòng bài, cùng chữ, dấu "!" vàng, nút "Đăng nhập" cho khách và nút ✕); riêng ở trang học ô nhắc nền trắng chữ xanh đậm để tách khỏi nền tối của cột. Không có liên kết báo cáo, không có tiến độ, không có nút "Bài trước" và "Học bài tiếp theo" (như thiết kế).
- Chủ khóa và admin: không có tiến độ, không có "Lần trước bạn dừng ở", không có liên kết báo cáo.
- Tên thẻ trình duyệt là số thứ tự và tên bài, ví dụ "05. CSS: màu sắc và bố cục".

## 14.5 Ghi tiến độ (chỉ học viên có quyền học)
- Mở một bài: thêm hoặc cập nhật dòng tien_do_hoc (id_hoc_vien, id_bai_hoc), lan_mo_gan_nhat = NOW(). Bài tài liệu thì da_hoc_xong = 1 ngay khi mở.
- Video đang phát: trình duyệt gửi vị trí đang xem (giây, số nguyên) qua POST /api/bai-hoc/:id/vi-tri mỗi khi vị trí đã cách lần gửi trước từ 10 giây trở lên, tính theo thời gian trong video chứ không theo đồng hồ (xem tốc độ 1,5x, 2x vẫn liền mạch; tua đi hoặc tua lùi thì gửi ngay vị trí mới). Gửi thêm một lần khi bấm tạm dừng (kể cả khi video phát hết), khi rời bài trong web (bấm bài khác, "Quay lại khóa học") và khi thẻ trình duyệt bị ẩn (chuyển thẻ, đóng thẻ; đóng thẻ thì phần lớn trường hợp vẫn kịp gửi nhưng không chắc chắn). Gửi lỗi thì trang không báo gì. Máy chủ:
  - vi_tri_xem_cu = vị trí mới.
  - Mốc xem liền mạch moc_luu_video (NULL coi là 0): vị trí mới lớn hơn hoặc bằng mốc và cách mốc không quá 15 giây thì nâng mốc lên vị trí mới; tua tới xa hơn 15 giây hoặc xem lại đoạn dưới mốc thì mốc giữ nguyên.
  - Mốc đạt từ 90% thoi_luong trở lên thì da_hoc_xong = 1. Đã xong thì giữ xong.
  - Trả lại bài đã học xong chưa. Bài vừa học xong trong lúc đang xem thì cột "Nội dung khóa học" đổi ngay: bài có dấu đã học xong, phần trăm và "Đã học x/y bài" tăng theo, không cần tải lại trang.
- Bài trắc nghiệm xong khi nộp bài lần đầu (Phần 15).
- Tiến độ khóa = số bài chưa xóa đã học xong chia tổng số bài chưa xóa, nhân 100, làm tròn xuống (24 bài, xong 5 bài: 20%). Bài đã xóa không tính ở cả tử và mẫu.
- Không có nút "Đã học xong", không bắt học theo thứ tự.
- Người cung cấp thay video một bài: bài đã xong vẫn xong, bài chưa xong thì vi_tri_xem_cu và moc_luu_video về 0 (đã làm ở Phần 8).

## 14.6 Phát file có kiểm tra quyền
- GET /api/bai-hoc/:id/video: kiểm quyền như 14.3 (kể cả chặn chủ khóa của khóa bị gỡ vĩnh viễn) (học thử chỉ bài số 1), trả video theo từng đoạn (HTTP Range, mã 206) để tua được. Người gọi không có quyền xem bài này thì trả 404 (không tìm thấy), không trả 403, và không lộ đường dẫn file. Mã 403 chỉ dùng khi sai vai trò (Phần chung C6).
- GET /api/bai-hoc/:id/tai-lieu: kiểm quyền như trên, trả PDF để xem trong trang; thêm ?tai_ve=1 thì trả kèm tiêu đề tải về với tên file gốc (ten_file).
- Admin xem bài của khóa bị gỡ vĩnh viễn và file cũ trong kho lưu trữ: Phần 19.

## 14.7 Khóa học của tôi và Tiến độ học (hồ sơ học viên)
- "Khóa học của tôi" (/ho-so#khoa-hoc-cua-toi): mỗi khóa học viên đang có lượt mua đã thanh toán chưa hoàn tiền, khóa mua gần nhất ở trên (xếp theo thời điểm đơn được ghi nhận đã thanh toán, không theo ngày tạo đơn). Mỗi thẻ: ảnh bìa (chưa có ảnh thì khối màu trang trí như thẻ khóa ở Phần 8), tên khóa (bấm mở trang chi tiết) và nút "Vào học". Thẻ xếp thành lưới cố định: máy tính luôn 3 cột, dưới 1024px 2 cột, ở 375px 1 cột; mỗi thẻ luôn rộng đúng một cột, không giãn ra khi có ít khóa (1 khóa thì 1 thẻ nằm bên trái, 2 chỗ còn lại để trống; 4 khóa thì hàng đầu 3 thẻ, hàng dưới 1 thẻ bên trái cùng kích thước). Ảnh bìa mọi thẻ cùng chiều cao với khối màu trang trí; ảnh thật cắt vừa khung, giữ đúng tỉ lệ, không méo. Khóa 'Bị gỡ vĩnh viễn' hoặc của người cung cấp đang bị khóa vẫn nằm đây với nhãn "Không khả dụng"; nút "Vào học" vẫn có, bấm thì ra trang "Khóa học không khả dụng". Khóa đã hoàn tiền biến khỏi danh sách. Chưa có khóa nào thì hiện "Bạn chưa mua khóa học nào." và nút "Khám phá khóa học".
- "Tiến độ học" (/ho-so#tien-do-hoc): mỗi khóa đang có quyền học (không tính khóa "Không khả dụng"): tên khóa, "x/y bài", phần trăm và thanh tiến độ. Chưa mua khóa nào thì hiện "Bạn chưa mua khóa học nào."; có khóa nhưng đều "Không khả dụng" thì mục chỉ có tiêu đề.
- Người cung cấp được mở khóa tài khoản thì học viên học tiếp, tiến độ vẫn còn.

## 14.8 Đường xử lý ở máy chủ
- GET /api/khoa-hoc/:id/vao-hoc: trả id bài cần mở hoặc { khong_kha_dung: true }. Chỉ học viên (khách 401, vai trò khác 403); học viên chưa mua: 404. Hai bài cùng giây mở thì lấy bài có dòng tiến độ tạo sau.
- GET /api/khoa-hoc/:id/hoc/:idBai: thông tin bài (không có đường dẫn file), chế độ (đầy đủ, học thử, chủ khóa hoặc admin), danh sách bài, tiến độ, vi_tri_xem_cu, bài kế và bài trước, học viên có phiếu báo cáo chờ ở bài này không. Ghi lan_mo_gan_nhat và tiến độ bài tài liệu như 14.5. Khóa xem được nhưng người xem không được mở bài này: 404 kèm ma CAN_MUA_KHOA_HOC và câu "Bạn cần mua khóa học này để vào học." (trang đưa về trang chi tiết như 14.3); các trường hợp 404 khác không có mã này.
- POST /api/bai-hoc/:id/vi-tri: nhận { giay } (số nguyên từ 0 đến 21600). Chỉ học viên có quyền học: khách 401, người cung cấp và admin 403, học viên không có quyền học hoặc bài không phải video 404. Chưa có dòng tien_do_hoc thì tạo. Ghi xong trả { da_hoc_xong: true | false } của bài sau lần ghi này.
- GET /api/bai-hoc/:id/video, GET /api/bai-hoc/:id/tai-lieu: như 14.6. Bài video gọi đường tài liệu hoặc ngược lại: 404. ?tai_ve khác 1: 400.
- GET /api/hoc-vien/khoa-hoc-cua-toi: hai danh sách cho 14.7.

## 14.9 Bảng dữ liệu dùng
- bai_hoc, khoa_hoc, tien_do_hoc, don_hang, chi_tiet_don_hang (quyền học), nguoi_dung (khóa tài khoản), bao_cao_khoa_hoc (phiếu chờ của học viên).

## 14.10 Câu thông báo
- "Bạn cần mua khóa học này để vào học."
- "Khóa học không khả dụng", "Vui lòng liên hệ hỗ trợ nếu bạn cần được hỗ trợ."
- "Lần trước bạn dừng ở mm:ss"
- "Bạn đang xem thử miễn phí bài đầu tiên. Mua khóa học để học toàn bộ N bài."
- "Bạn chưa mua khóa học nào."

## 14.11 Kiểm tra khi làm xong
- Học viên xem video nối tiếp tới 90%: bài thành đã học xong. Tua thẳng tới cuối: chưa xong.
- Xem tốc độ 2x liền mạch tới 90%: bài thành đã học xong. Tua thẳng tới cuối: vẫn chưa xong.
- Đóng trang ở phút 3:45 rồi mở lại: video phát tiếp từ 3:45 và hiện "Lần trước bạn dừng ở 03:45".
- Mở bài PDF: bài thành đã học xong ngay, tiến độ tăng.
- Khách mở /khoa-hoc/12/hoc/<bài số 2>: về trang chi tiết với câu "Bạn cần mua khóa học này để vào học.". Gọi thẳng /api/bai-hoc/<bài số 2>/video khi chưa mua: nhận 404.
- Admin gỡ vĩnh viễn khóa: học viên đã mua bấm "Vào học" ra trang "Khóa học không khả dụng".
- Chủ khóa mở trang học: không có dòng tien_do_hoc nào được tạo.
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_14_trang_hoc.md
