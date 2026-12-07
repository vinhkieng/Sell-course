# PHẦN 25. QUẢN TRỊ - BANNER TRANG CHỦ

Chức năng thêm, không có trong luận văn. Làm sau Phần 24. Khối banner trang chủ, file banner.json, đường GET /api/trang-chu/banner và việc chép 3 banner mặc định khi khởi động đã làm ở Phần 9 (mục 9.3, 9.5); phần này thêm trang để admin thêm và xóa ảnh banner, không phải sửa trang chủ. Cách ghi file an toàn, xếp hàng ghi, ghi lịch sử thay đổi và khối "Lịch sử thay đổi" dùng lại của Phần 24.

## 25.1 Mục đích và ai dùng
- Chỉ admin. Admin thêm ảnh banner mới và xóa ảnh banner đang có của khối banner trang chủ ngay trên website, không cần sửa code hay sửa file.
- Admin không đổi thứ tự banner và không gắn địa chỉ riêng cho từng banner. Banner mới luôn mở /khoa-hoc khi bấm (địa chỉ mặc định ở Phần 9 mục 9.3); ba banner mặc định giữ địa chỉ /khoa-hoc như hiện nay.
- Danh sách luôn có từ 1 đến 5 banner.
- Mọi lần thêm, xóa thành công ghi một dòng lịch sử: ai làm, lúc nào, làm gì (25.3, 25.4).
- Học viên, người cung cấp và khách chỉ thấy khối banner ở trang chủ (Phần 9). Gọi các đường của phần này: học viên, người cung cấp bị 403, khách bị 401.
- Không gửi thông báo cho ai, không ghi vào lich_su_khoa_hoc. Database giữ nguyên 23 bảng.

## 25.2 Màn thiết kế
- Không có màn thiết kế riêng. Trang làm theo cách trình bày của các trang quản trị đã làm, không đặt màu hay kiểu chữ mới:
  - Khung khu quản trị (đầu trang "Quản trị", menu dọc) của Phần 1.
  - Hàng tiêu đề kèm nút bên phải như thiet_ke/quan_tri_chinh_sach/chinh_sach.html (tiêu đề "Chính sách và điều khoản", nút "+ Thêm điều").
  - Hộp thoại như thiet_ke/quan_tri_chinh_sach/chinh_sach_hop_xoa.html và chinh_sach_them_dieu_bao_loi.html (chữ đỏ dưới ô).
  - Khối "Lịch sử thay đổi" dùng chung với Phần 24 (mục 24.3), bảng theo kiểu thiet_ke/quan_tri_khoa_hoc/lich_su_thay_doi.html nhưng chỉ có ba cột; phân trang như các bảng khu quản trị.

## 25.3 Giao diện và hành vi
- Menu khu quản trị thành 9 mục: mục thứ 9 "Banner" đứng ngay dưới mục "Chính sách", không có số tròn, mở /quan-tri/banner. Trang không có chân trang (khu quản trị).
- Hàng trên cùng: tiêu đề "Banner trang chủ", bên phải nút "+ Thêm banner".
- Dòng dưới tiêu đề: "Các ảnh dưới đây hiện ở khối đầu trang chủ theo thứ tự từ trên xuống, tự chuyển mỗi 5 giây. Bấm vào banner trên trang chủ sẽ mở trang danh sách khóa học."
- Danh sách banner theo đúng thứ tự trang chủ đang hiện. Mỗi dòng:
  - Ảnh thu nhỏ trong khung tỉ lệ 3:1, hiện cả ảnh như trang chủ (ảnh lệch tỉ lệ thì phần thừa để trống, không cắt).
  - Chữ "Banner N", N là thứ tự hiện tại do máy tự đánh.
  - Mô tả ảnh (chữ thay thế của banner), dài quá hai dòng thì cắt, CSS tự thêm dấu ba chấm, rê chuột thấy đủ.
  - Nút "Xóa".
  - Không bấm được vào ảnh hay chữ.
- Khi chỉ còn 1 banner thì nút "Xóa" bị mờ. Khi đã có 5 banner thì nút "+ Thêm banner" bị mờ.
- Trên trang không bao giờ xóa được tới 0 banner. Riêng khi file banner.json không còn banner hợp lệ nào (do sửa tay file trên máy chủ), chỗ danh sách hiện "Chưa có banner nào. Khối banner trên trang chủ đang ẩn." và admin thêm banner bình thường.
- Thêm banner: bấm "+ Thêm banner" mở hộp "Thêm banner" gồm:
  - Nút "Chọn ảnh" (hộp chọn file chỉ gợi ý file .jpg, .jpeg, .png) và dòng nhắc "JPG hoặc PNG, tối đa 2MB. Nên dùng ảnh 1920x640 (tỉ lệ 3:1), chữ và nút vẽ sẵn trong ảnh."
  - Chọn xong: khung xem trước tỉ lệ 3:1 hiện ảnh đúng như trên trang chủ; nút "Chọn ảnh" đổi thành "Chọn ảnh khác".
  - Ô "Mô tả ảnh" (bắt buộc), dòng nhắc "Chữ này được đọc cho người khiếm thị và hiện khi ảnh không tải được. Hãy ghi lại nội dung chữ trong ảnh."
  - Nút "Hủy" (đóng hộp, không lưu) và "Lưu".
- Bấm "Lưu": trang kiểm trước (chưa chọn ảnh, ảnh sai loại hoặc quá 2MB, mô tả trống), ô nào sai thì hiện chữ đỏ dưới ô và chưa gửi. Thành công thì đóng hộp, banner mới hiện ở cuối danh sách, hiện ô thông báo "Đã thêm banner", khối lịch sử về trang 1 và đọc lại.
- Đang mở hộp thêm mà đã chọn ảnh hoặc đã gõ mô tả chưa lưu, nếu rời trang (đóng thẻ, tải lại, bấm sang trang khác) thì trình duyệt hỏi lại trước khi rời, như Phần 24 mục 24.3.
- Xóa banner: nút "Xóa" mở hộp hỏi lại "Xóa Banner N?" kèm ảnh thu nhỏ của banner đó và dòng "Banner sẽ không còn hiện trên trang chủ.", nút "Hủy" và "Xóa". Bấm "Xóa" thì xóa ngay, các banner phía sau tự đánh lại số, hiện ô thông báo "Đã xóa banner", khối lịch sử về trang 1 và đọc lại.
- Khối "Lịch sử thay đổi" nằm dưới danh sách banner trên cùng trang (cùng khối với Phần 24 mục 24.3):
  - Dòng "Mọi thay đổi đều được ghi lại. Mới nhất ở trên."
  - Bảng ba cột: Thời điểm (dd/mm/yyyy HH:mm), Người thực hiện (họ tên kèm tên đăng nhập trong ngoặc, ví dụ "Lê Việt An (an123)"; họ tên trống thì chỉ tên đăng nhập; Phần chung C10), Hành động ("Thêm Banner 4: <mô tả ảnh>", "Xóa Banner 2: <mô tả ảnh>", số banner là thứ tự lúc làm; dài thì cắt một dòng, CSS tự thêm dấu ba chấm, rê chuột thấy đủ).
  - 20 dòng mỗi trang, dòng "Hiển thị a-b trên M thay đổi" và nút "Trước", "Sau" như các bảng khu quản trị (Phần chung C16).
  - Chưa có dòng nào thì hiện "Chưa có thay đổi nào."
- Xóa banner mà máy chủ trả 409 vì banner định xóa đã bị admin khác xóa trước (25.5), hoặc trả 400 vì vừa có admin khác làm danh sách còn 1 banner: đóng hộp xóa, hiện ô thông báo nhỏ màu đỏ đúng câu máy chủ ("Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang." hoặc "Phải còn ít nhất 1 banner."), rồi tự tải lại danh sách banner và khối "Lịch sử thay đổi" (giống Phần 21, 22, 23 khi gặp 409). Thêm banner mà máy chủ trả 400 vì vừa có admin khác làm danh sách đủ 5 banner: hiện ô thông báo nhỏ màu đỏ đúng câu máy chủ (25.7), hộp thêm vẫn mở để không mất ảnh và mô tả đã chọn.
- Đang tải dữ liệu thì hiện khung chờ (Phần chung C9). Hiển thị tốt ở 1280px, 768px, 375px (Phần chung C8): ở điện thoại, ảnh thu nhỏ nằm trên, chữ và nút "Xóa" xếp xuống dưới; bảng lịch sử kéo ngang trong khung bảng như các bảng khu quản trị khác.
- Trang chủ đọc danh sách banner mỗi lần mở trang (Phần 9). Trang chủ đang mở sẵn ở máy khác thì thấy danh sách mới sau khi tải lại.

## 25.4 Quy tắc
- Ảnh: chỉ nhận JPG hoặc PNG thật, kiểm bằng mấy byte đầu file (Phần chung C12), không tin đuôi tên file. Chỉ hai loại này vì đường GET /api/anh/anh_banner chỉ phát file .jpg và .png. Tối đa 2MB (ba ảnh banner mặc định nặng 131KB đến 444KB). Máy chủ không kiểm kích thước và tỉ lệ ảnh, trang chỉ có dòng nhắc nên dùng ảnh 1920x640 (tỉ lệ 3:1).
- Ảnh lưu vào luu_tru/anh_banner, tên file là uuid kèm đuôi theo loại thật (.jpg hoặc .png), như mọi file trên máy chủ (Phần chung C12).
- Mô tả ảnh (lưu vào chu_thay_the): bắt buộc (bỏ dấu cách ở đầu và cuối rồi mới kiểm), 1 đến 300 ký tự. Ô không cho gõ quá 300 ký tự; máy chủ vẫn kiểm lại.
- Banner mới đứng cuối: thu_tu = thu_tu lớn nhất đang có cộng 1 (danh sách rỗng thì 1). Xóa một banner không đổi thu_tu của các banner còn lại; số "Banner N" trên trang tự đánh lại theo thứ tự.
- Địa chỉ khi bấm của banner mới luôn là /khoa-hoc.
- Số banner: ít nhất 1, nhiều nhất 5. Chỉ đếm các mục hợp lệ (cùng cách trang chủ bỏ qua mục sai, Phần 9 mục 9.5). Còn 1 banner thì không xóa được; đã có 5 banner thì không thêm được.
- Xóa banner thì xóa hẳn file ảnh khỏi luu_tru/anh_banner (giống ảnh đại diện cũ ở Phần 5), không giữ trong kho lưu trữ. Thứ tự: ghi banner.json bỏ mục đó trước, rồi mới xóa file ảnh; xóa file lỗi thì chỉ ghi nhật ký, việc xóa banner vẫn tính là thành công.
- Mỗi banner được nhận diện bằng tên file ảnh (uuid), không bằng số thứ tự, để hai admin làm cùng lúc không xóa nhầm banner.
- Lịch sử: mỗi lần thêm hoặc xóa thành công ghi đúng một dòng gồm người làm (id_nguoi_dung của admin), thời điểm, chữ hành động (25.3). Thao tác bị từ chối (400, 404, 409, 413) không ghi dòng nào. Không có chức năng sửa hay xóa dòng lịch sử; lịch sử giữ mãi, không tự bỏ dòng cũ. Không lưu nội dung bản cũ (không lưu lại danh sách banner trước khi đổi, không giữ ảnh đã xóa).
- Thời điểm trong lịch sử lấy theo giờ của Node ở múi giờ Asia/Ho_Chi_Minh, vì lịch sử nằm trong file, không nằm trong MySQL (cùng ngoại lệ với ngày "Cập nhật lần cuối" của chính sách, Phần chung C10).
- Tên người thực hiện được tra từ bảng nguoi_dung lúc hiện lịch sử, nên luôn là họ tên hiện tại của admin đó.
- Ba ảnh mặc định trong backend/du_lieu_mac_dinh/anh_banner không bao giờ bị đụng tới. Máy chủ chỉ chép lại banner mặc định khi chưa có file banner.json (Phần 9 mục 9.5).
- Mục sai trong banner.json (do sửa tay file): không hiện, không đếm, nhưng giữ nguyên trong file khi ghi lại, không tự xóa; máy chủ ghi nhật ký như Phần 9.

## 25.5 Đường xử lý ở máy chủ
Mọi đường dưới đây chỉ dành cho admin và đi qua kiểm tra phiên (Phần chung C4); các đường thay đổi dữ liệu (POST, DELETE) đi qua kiểm tra Origin (Phần chung C6). Ghi file an toàn (ghi ra file tạm cùng thư mục rồi đổi tên đè lên) và xếp hàng ghi lần lượt như Phần 24 mục 24.5. Ghi banner.json và ghi dòng lịch sử nằm trong cùng một lượt của hàng đợi: ghi banner.json trước, lịch sử sau.
- GET /api/quan-tri/banner: trả danh sách banner hợp lệ theo thứ tự, mỗi banner có ten_anh (tên file uuid kèm đuôi), anh (đường /api/anh/anh_banner/<tên file>), chu_thay_the; kèm số banner tối thiểu 1 và tối đa 5.
- POST /api/quan-tri/banner: nhận multipart gồm một file ở ô anh và chữ ở ô chu_thay_the. Kiểm lần lượt: có file; loại thật JPG hoặc PNG; dung lượng (quá 2MB thì 413); mô tả; số banner chưa đủ 5 (đủ thì 400 kèm mã QUA_SO_BANNER). Hợp lệ thì lưu ảnh, ghi banner.json, ghi một dòng lịch sử, trả danh sách mới. Bị từ chối ở bất kỳ bước nào thì không để lại file ảnh. Ghi banner.json lỗi thì xóa ảnh vừa lưu và không ghi lịch sử.
- DELETE /api/quan-tri/banner/:tenAnh: tên không đúng mẫu uuid kèm đuôi .jpg hoặc .png thì 404. Không còn banner đó trong danh sách thì 409. Chỉ còn 1 banner thì 400 kèm mã CON_MOT_BANNER. Hợp lệ thì bỏ mục khỏi banner.json, xóa file ảnh, ghi một dòng lịch sử, trả danh sách mới.
- GET /api/quan-tri/banner/lich-su?trang=: 20 dòng mỗi trang, mới nhất ở trên, kèm tổng số dòng; mỗi dòng có thời điểm, người thực hiện (dạng ở 25.3), hành động. Trang sai thì 400; trang vượt quá thì danh sách rỗng, vẫn có tổng.
- Lỗi kiểm tra ô trả 400 kèm cac_o { anh, chu_thay_the } theo Phần chung C6.
- File banner.json hỏng hoặc không đọc được: đọc trả 500 như Phần 9; thêm, xóa trả 500 và không ghi gì, không lưu ảnh mới (không tự thay bằng file mặc định, để không mất banner admin đã thêm).
- File lich_su_banner.json hỏng hoặc không đọc được: máy chủ ghi lỗi vào nhật ký, đổi tên file hỏng thành lich_su_banner.hong-<yyyymmdd-HHmmss>.json (giữ lại để xem bằng tay) và bắt đầu file lịch sử mới; thêm, xóa banner vẫn làm được.

## 25.6 Dữ liệu dùng
- Không thêm bảng. Chỉ đọc bảng nguoi_dung để lấy họ tên và tên đăng nhập của người thực hiện trong lịch sử (đoạn SQL dùng chung sqlTenKemDangNhap).
- File backend/luu_tru/noi_dung/banner.json: giữ nguyên cấu trúc Phần 9 mục 9.5 (mỗi mục có anh, duong_dan, thu_tu, chu_thay_the), không thêm trường.
- File backend/luu_tru/noi_dung/lich_su_banner.json đặt cạnh banner.json, dạng { "cac_dong": [ { "thoi_diem", "id_nguoi_dung", "hanh_dong" } ] }, ví dụ { "thoi_diem": "2026-12-07T14:05:00+07:00", "id_nguoi_dung": 1, "hanh_dong": "Thêm Banner 4: Khuyến mãi tháng 12" }. Dòng mới thêm vào cuối mảng; khi đọc thì đảo để mới nhất ở trên. Lưu id_nguoi_dung (bảng nguoi_dung) giống lich_su_khoa_hoc.
- Ảnh: backend/luu_tru/anh_banner.
- Khi chạy kiểm thử, lệnh npm test đặt THU_MUC_LUU_TRU vào thư mục tạm, nên banner.json, lich_su_banner.json và ảnh của kiểm thử không đụng tới file thật.

## 25.7 Câu thông báo
- Dưới ô: "Vui lòng chọn ảnh", "Ảnh phải là jpg hoặc png, tối đa 2MB" (cùng câu với ảnh đại diện Phần 5 và ảnh bìa Phần 7), "Vui lòng nhập mô tả ảnh", "Nội dung quá dài.".
- Dòng nhắc trong hộp thêm: "JPG hoặc PNG, tối đa 2MB. Nên dùng ảnh 1920x640 (tỉ lệ 3:1), chữ và nút vẽ sẵn trong ảnh.", "Chữ này được đọc cho người khiếm thị và hiện khi ảnh không tải được. Hãy ghi lại nội dung chữ trong ảnh.".
- Dòng dưới tiêu đề trang: "Các ảnh dưới đây hiện ở khối đầu trang chủ theo thứ tự từ trên xuống, tự chuyển mỗi 5 giây. Bấm vào banner trên trang chủ sẽ mở trang danh sách khóa học.".
- Hộp hỏi lại: "Xóa Banner N?", dòng "Banner sẽ không còn hiện trên trang chủ.".
- Ô thông báo nhỏ: "Đã thêm banner", "Đã xóa banner".
- Hai admin cùng lúc: "Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang.".
- Máy chủ chặn số banner (giao diện thường không gặp vì nút đã mờ): "Phải còn ít nhất 1 banner." (mã CON_MOT_BANNER), "Chỉ được có tối đa 5 banner." (mã QUA_SO_BANNER).
- Danh sách trống (chỉ khi file bị sửa tay): "Chưa có banner nào. Khối banner trên trang chủ đang ẩn.". Lịch sử trống: "Chưa có thay đổi nào.".

## 25.8 Kiểm tra khi làm xong
- Học viên hoặc người cung cấp gọi các đường /api/quan-tri/banner thì bị 403; khách bị 401.
- Thêm một ảnh PNG 1920x640: trang /quan-tri/banner và trang chủ đều có banner mới ở cuối; bấm banner đó trên trang chủ mở /khoa-hoc.
- File PDF đổi đuôi thành .png bị từ chối; ảnh quá 2MB bị từ chối.
- Đủ 5 banner thì nút "+ Thêm banner" mờ; còn 1 banner thì nút "Xóa" mờ.
- Xóa một banner: trang chủ không còn banner đó, các banner khác giữ thứ tự, file ảnh không còn trên máy chủ.
- Mỗi lần thêm, xóa thành công thì khối "Lịch sử thay đổi" có thêm một dòng đúng người, đúng giờ Việt Nam, đúng việc; lần bị từ chối không có dòng nào.
- Menu khu quản trị có 9 mục, "Banner" dưới "Chính sách".
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_25_quan_tri_banner.md
