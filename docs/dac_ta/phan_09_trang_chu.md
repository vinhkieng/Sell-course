# PHẦN 9. TRANG CHỦ

Làm sau Phần 8 (cần có vài khóa đang bán để thử).

## 9.1 Mục đích và ai dùng
- Mọi người, kể cả khách. Người cung cấp và admin xem được như mọi người.

## 9.2 Màn thiết kế
- thiet_ke/trang_chu/trang_chu.html (màn "Trang chủ"): trang chủ (đầu trang trong màn vẽ kiểu khách; người đã đăng nhập thì đầu trang theo Phần chung C9). Khối mở đầu của màn này được thay bằng khối banner ở mục 9.3.
- thiet_ke/trang_chu/Banner_trang_chu_co_chu: 3 ảnh banner chính thức (1920x640, chữ và nút đã vẽ sẵn trong ảnh): banner_1_hoc_theo_lo_trinh.png, banner_2_lam_bai_kiem_tra.png, banner_3_hoc_tu_nguoi_lam_nghe.png.

## 9.3 Giao diện và hành vi
- Khối mở đầu gồm các banner tự chuyển luân phiên. Mỗi banner là nguyên một ảnh 1920x640 (tỉ lệ 3:1) đã vẽ sẵn chữ và nút; trang không đặt thêm chữ hay nút bằng code. Thứ tự mặc định: banner_1_hoc_theo_lo_trinh, banner_2_lam_bai_kiem_tra, banner_3_hoc_tu_nguoi_lam_nghe.
- Bấm vào bất kỳ chỗ nào trên banner thì mở địa chỉ gắn với banner đó (mặc định /khoa-hoc), vì nút trong ảnh chỉ là hình vẽ. Mỗi ảnh có chữ thay thế (alt) mô tả nội dung banner.
- Cứ 5 giây tự chuyển sang banner kế, hiệu ứng mờ dần; hết banner cuối thì quay lại banner đầu. Rê chuột vào khối thì tạm dừng, rời chuột thì chạy tiếp. Bấm một chấm thì đếm lại 5 giây từ đầu.
- Dưới khối có các chấm tròn, mỗi banner một chấm; chấm của banner đang hiện đậm màu; bấm chấm thì nhảy tới banner đó. Không có nút mũi tên qua lại (Phần chung C18). Chỉ có một banner thì không hiện chấm và không tự chuyển.
- Khối banner nằm trong khung rộng tối đa bằng bề rộng trang công khai (1600px, biến --rong-toi-da trong frontend/src/styles/variables.css), bo góc như khối mở đầu của thiết kế; khung rộng ra thì cao ra theo tỉ lệ 3:1, không giới hạn chiều cao. Màn hẹp: ảnh thu nhỏ giữ đúng tỉ lệ 3:1, không cắt, không phải kéo ngang.
- Danh sách banner lấy từ máy chủ (mục 9.5). Danh sách rỗng hoặc không tải được thì ẩn cả khối banner, các khối khác vẫn dùng bình thường.
- Khối ba con số:
  - [Số] Học viên = số học viên khác nhau, tài khoản không bị khóa, còn ít nhất một dòng chi_tiet_don_hang có da_hoan_tien = 0 trong một đơn 'Đã thanh toán' (cùng cách tính với số học viên của từng khóa ở mục 9.4; học viên đã được hoàn tiền mọi khóa đã mua thì không tính).
  - [Số] Khóa học = số khóa 'Đang bán', chưa xóa, người cung cấp không bị khóa tài khoản (cùng luật mục 9.4).
  - [Số] Người cung cấp khóa học = số người cung cấp không bị khóa có ít nhất một khóa 'Đang bán' chưa xóa.
  - Số có dấu chấm ngăn nghìn, ví dụ 1.250.
  - Luôn 3 cột trên một hàng ở mọi bề rộng. Màn hẹp thì thu nhỏ cỡ số và cỡ chữ cho vừa; chữ "Người cung cấp khóa học" được xuống 2 dòng trong cột của nó.
- "Khám phá các khóa học trực tuyến": các danh mục như menu "Danh mục"; bấm một danh mục mở /khoa-hoc?danh_muc=<id>.
- "Khóa học nổi bật": 4 khóa 'Đang bán' có nhiều học viên nhất (bằng nhau thì khóa mới hơn đứng trước); "Xem tất cả" mở /khoa-hoc (sắp xếp mặc định nhiều học viên nhất).
- "Khóa học mới nhất": 4 khóa 'Đang bán' có ngay_tao gần nhất, dòng nhỏ có thêm phần "đăng dd/mm/yyyy"; nhãn "MỚI" chỉ hiện khi khóa đăng trong 7 ngày qua; "Xem tất cả" mở /khoa-hoc?sap_xep=moi-nhat.
- Thẻ khóa học (dùng chung ở trang chủ, danh sách, khối "Khóa học cùng danh mục"): ảnh bìa (không có thì khối màu trang trí theo thiết kế, có 4 kiểu màu, chọn theo id khóa nên cùng một khóa luôn cùng màu ở mọi trang), tên danh mục, tên khóa, dòng nhỏ gồm các phần họ tên người cung cấp, "N bài", "N học viên", điểm trung bình kèm số lượt đánh giá trong ngoặc (chưa có đánh giá thì "Chưa có đánh giá"), giá. Bấm thẻ mở /khoa-hoc/:id.
- Nhãn "Đã sở hữu" trên thẻ khóa học dùng chung (theo thiet_ke/danh_sach_khoa_hoc/da_dang_nhap.html): học viên đang xem có quyền học khóa đó (Phần chung C5) thì góc trên bên trái ảnh bìa có nhãn "Đã sở hữu". Người cung cấp đang đăng nhập thì thẻ của các khóa do chính họ tạo có nhãn "Khóa học của tôi", cùng chỗ và cùng kiểu với nhãn "Đã sở hữu", chỉ khác chữ. Hai nhãn hiện ở mọi chỗ dùng thẻ (trang chủ, trang danh sách khóa học, khối "Khóa học cùng danh mục" ở Phần 11). Khách và admin không có nhãn nào; học viên không có nhãn "Khóa học của tôi"; người cung cấp không có nhãn "Đã sở hữu" và không có nhãn ở khóa của người cung cấp khác. Đăng xuất thì nhãn mất ngay.
- Ngoại lệ của Phần chung C18 cho dòng nhỏ của thẻ khóa học dùng chung: các phần (họ tên người cung cấp, "N bài", "N học viên", "đăng dd/mm/yyyy" ở thẻ mới nhất) cách nhau bằng khoảng trắng khoảng 12px tạo bằng CSS, không gõ nhiều dấu cách, không có dấu phẩy, giống thẻ khóa ở hồ sơ (Phần 8 mục 8.3). Mỗi phần không bị cắt đôi khi xuống dòng (ví dụ "120 học viên" luôn nằm liền); dòng dài thì xuống hàng giữa các phần. Phần 10, 11 dùng lại thẻ này nên cũng theo cách này.
- Ngoại lệ thứ hai của Phần chung C18, chỉ cho chỗ cắt tên khóa trên thẻ khóa học: tên khóa dài quá 2 dòng thì bị cắt ở cuối dòng thứ hai và CSS tự vẽ dấu ba chấm.
- "Học hỏi và gặp gỡ cùng những chuyên gia": tất cả người cung cấp không bị khóa tài khoản và có ít nhất một khóa 'Đang bán', người có tổng số học viên nhiều hơn đứng trước. Tổng số học viên = cộng số học viên (mục 9.4) của từng khóa chưa xóa đang 'Đang bán' hoặc 'Bị ẩn' của người đó; không tính khóa 'Bị gỡ vĩnh viễn'. Bằng nhau thì người tham gia AVA trước đứng trước. Mỗi người hiện ảnh đại diện (hoặc chữ cái đầu), dưới đó là họ tên canh giữa dưới vòng tròn với mọi độ dài tên và mọi bề rộng màn hình; tên quá dài thì tự xuống dòng, không cắt; không có dòng số học viên; không bấm được. Tổng số học viên chỉ dùng để sắp xếp, máy chủ không trả về trang.
  - Số người hiện cùng lúc theo bề rộng màn hình: từ 1088px 6 người, 910 đến 1087px 5 người, 732 đến 909px 4 người, 601 đến 731px 3 người, từ 600px trở xuống 2 người.
  - Số người đủ điều kiện nhiều hơn số người hiện cùng lúc thì hàng trượt ngang: cứ 5 giây trượt 1 người (người đầu hàng ra khỏi khung, người kế tiếp vào cuối hàng), tới người cuối thì nối vòng lại người đầu. Rê chuột vào khối thì tạm dừng, rời chuột thì chạy tiếp (chỉ tính chuột, chạm trên điện thoại không làm dừng). Máy bật chế độ giảm chuyển động thì vẫn đổi người nhưng không có hiệu ứng trượt.
  - Hai nút tròn ở hai đầu hàng, mũi tên trong nút là hình vẽ (SVG), không phải ký tự: nút trái trượt về 1 người, nút phải trượt tới 1 người, bấm thì đếm lại 5 giây từ đầu. Chữ mô tả cho phần mềm đọc màn hình: "Người cung cấp trước", "Người cung cấp sau". Không có hàng chấm tròn, không vuốt ngang trên điện thoại.
  - Số người đủ điều kiện không nhiều hơn số người hiện cùng lúc thì hiện bấy nhiêu, không trượt, không có hai nút.
  - Ảnh đại diện chỉ tải cho người trong khung và 3 người kế mỗi bên, để lúc trượt tới thì ảnh đã có sẵn.
  - Phần trượt của khối chuyên gia không có trong luận văn.
- Khối không có dữ liệu (chưa có khóa đang bán, chưa có chuyên gia, chưa có danh mục) thì ẩn cả khối, kể cả tiêu đề.
- Không tải được dữ liệu trang chủ thì hiện ô thông báo nhỏ với câu lỗi của máy chủ, các khối dữ liệu để trống; khối banner tải riêng nên không bị ảnh hưởng.
- Trang chủ không có khối "Học ở đây khác ở chỗ nào?" và khối "Câu hỏi thường gặp" (đã bỏ khỏi thiết kế).
- Chân trang là chân trang chuẩn ở Phần chung C9 (màn này là màn gốc của chân trang chuẩn).

## 9.4 Quy tắc
- Số học viên của một khóa là số học viên khác nhau có dòng chi_tiet_don_hang của khóa đó trong đơn 'Đã thanh toán' và da_hoan_tien = 0; một học viên lỡ mua hai lần chỉ tính một.
- Số bài của khóa là số bài chưa xóa.
- Điểm trung bình và số lượt đánh giá chỉ tính đánh giá hợp lệ theo Phần 16 mục 16.4.
- Chỉ hiện khóa 'Đang bán', chưa xóa, người cung cấp không bị khóa tài khoản.

## 9.5 Đường xử lý ở máy chủ
- GET /api/trang-chu: trả ba con số, danh mục, 4 khóa nổi bật, 4 khóa mới nhất, tất cả chuyên gia đủ điều kiện theo mục 9.3 (mỗi khóa đủ dữ liệu cho thẻ khóa học, kể cả cờ "Đã sở hữu" khi người xem là học viên và cờ "Khóa học của tôi" khi người xem là người cung cấp chủ khóa).
- GET /api/trang-chu/banner: ai cũng gọi được, trả danh sách banner sắp theo thứ tự, mỗi banner có ảnh, địa chỉ mở khi bấm và chữ thay thế. Danh sách lưu trong file luu_tru/noi_dung/banner.json, không có bảng trong database; mỗi mục có ảnh, địa chỉ mở khi bấm (đường dẫn nội bộ bắt đầu bằng "/", mặc định /khoa-hoc), thứ tự và chữ thay thế; mục sai thì bỏ qua. Ảnh nằm ở luu_tru/anh_banner, tên file là uuid kèm đuôi như mọi file trên máy chủ, lấy qua GET /api/anh/anh_banner/<tên file> (Phần chung C12).
- Lúc khởi động, chưa có banner.json thì chép 3 ảnh trong backend/du_lieu_mac_dinh/anh_banner sang luu_tru/anh_banner (đặt tên uuid) rồi tạo banner.json theo backend/du_lieu_mac_dinh/banner.json; đã có thì giữ nguyên, giống chinh_sach.json (Phần 1 mục 1.3).
- Admin thêm, xóa ảnh banner ở trang /quan-tri/banner (Phần 25, chức năng thêm, không có trong luận văn). Phần 25 chỉ sửa banner.json và thư mục anh_banner, không phải sửa trang chủ. Admin không đổi thứ tự và không gắn địa chỉ riêng, nên banner do admin thêm luôn mở /khoa-hoc. Trên trang quản trị danh sách luôn có từ 1 đến 5 banner; danh sách rỗng chỉ xảy ra khi file banner.json bị sửa tay hoặc hỏng.

## 9.6 Bảng dữ liệu dùng
- khoa_hoc, danh_muc, bai_hoc (đếm bài chưa xóa), nguoi_dung và nguoi_cung_cap (họ tên, ảnh, khoa), hoc_vien (tài khoản học viên bị khóa), don_hang và chi_tiet_don_hang (số học viên), danh_gia (điểm).
- Danh sách banner không nằm trong database (mục 9.5).

## 9.7 Kiểm tra khi làm xong
- Khóa bị ẩn, bị gỡ, đã xóa, hoặc của người cung cấp bị khóa không hiện ở trang chủ.
- Học viên mua một khóa hai lần chỉ làm số học viên tăng 1.
- Khóa đăng 8 ngày trước vẫn có thể nằm trong "Khóa học mới nhất" nhưng không có nhãn "MỚI".
- Trang chủ không còn khối "Học ở đây khác ở chỗ nào?" và "Câu hỏi thường gặp".
- Banner tự chuyển, tạm dừng khi rê chuột, bấm chấm và bấm banner đúng mục 9.3; danh sách banner rỗng thì khối ẩn.
- Khối chuyên gia trượt từng người, nối vòng, tạm dừng khi rê chuột, hai nút chạy đúng mục 9.3; đủ chỗ cho mọi người thì không trượt, không có nút.
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_09_trang_chu.md
