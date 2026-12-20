# Danh sách kiểm thử Phần 5. Hồ sơ cá nhân, đổi mật khẩu và đổi Gmail

- Đặc tả: docs/dac_ta/phan_05_ho_so.md
- Code kiểm thử tự động: backend/tests/phan_05_ho_so.test.js (hồ sơ); backend/tests/phan_05_doi_mat_khau_gmail.test.js (P05-11, P05-12, P05-19 đến P05-28); frontend/src/utils/kiemTraHoSo.test.js (kiểm ô trước khi gửi).
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung: học viên "hv01" chưa có đơn; học viên "hv02" có một đơn 'Hết hạn'; người cung cấp "ncc01" chưa có khóa; người cung cấp "ncc02" có một khóa đã xóa (da_xoa = 1); admin kiểm thử (CCCD 079200001234). File ảnh mẫu: một PNG thật nhỏ, một JPG thật nhỏ, một file .txt đổi đuôi thành .png, một PNG lớn hơn 2MB.

## P05-01 Xem hồ sơ theo vai trò
- Mục tiêu: mỗi vai trò nhận đúng trường; chỉ admin thấy hợp đồng.
- Dữ liệu: hv01, ncc02, admin.
- Các bước: mỗi người gọi GET /api/ho-so.
- Kết quả mong đợi: học viên có nghe_nghiep, ngay_sinh, không có thông tin hợp đồng; người cung cấp có da_dang_khoa_hoc = true (vì có khóa đã xóa), không có thông tin hợp đồng; admin có số CCCD "079200001234", ngày cấp, nơi cấp, số hợp đồng "HD-2026-001", ngày bắt đầu làm. Khách gọi thì 401.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.3, 5.5, 5.8

## P05-02 Cập nhật thông tin hợp lệ
- Mục tiêu: lưu đúng và chuẩn hóa họ tên.
- Dữ liệu: hv01 gửi ho_ten "  Nguyễn   Văn  An ", so_dien_thoai "0912345678", nghe_nghiep "Sinh viên", ngay_sinh "2004-03-15".
- Các bước: gọi PUT /api/ho-so.
- Kết quả mong đợi: 200 kèm dữ liệu mới; ho_ten lưu "Nguyễn Văn An"; không có email nào được gửi.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5

## P05-03 Họ tên, số điện thoại, ngày sinh, nghề nghiệp sai
- Mục tiêu: báo đúng câu ở từng ô.
- Dữ liệu: ho_ten "A", ho_ten "An123", ho_ten "王小明", ho_ten "Nguyễn Ж", ho_ten "José Muñoz", so_dien_thoai "1912345678", so_dien_thoai "091234567"; ngay_sinh "2026-02-30", ngay_sinh ngày mai, ngay_sinh "1899-12-31"; nghe_nghiep 101 ký tự.
- Các bước: gọi PUT /api/ho-so với từng giá trị.
- Kết quả mong đợi: 400 với "Họ tên từ 2 đến 100 ký tự, chỉ gồm chữ và dấu cách"; "Số điện thoại gồm 10 chữ số, bắt đầu bằng số 0"; "Ngày sinh không hợp lệ"; nghề nghiệp quá 100 ký tự báo "Nghề nghiệp tối đa 100 ký tự". Ba họ tên có chữ nước ngoài cũng báo "Họ tên từ 2 đến 100 ký tự, chỉ gồm chữ và dấu cách". Biên đúng: ngày sinh "1900-01-01" được nhận; họ tên "Đặng Thị Ánh Tuyết" được nhận.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.7

## P05-04 Sửa hồ sơ không đổi được Gmail
- Mục tiêu: đường cập nhật hồ sơ bỏ qua Gmail gửi kèm, không cho né trang Đổi Gmail.
- Dữ liệu: hv01, ncc01, admin.
- Các bước: mỗi người gọi PUT /api/ho-so kèm gmail "lenduong@gmail.com".
- Kết quả mong đợi: 200; Gmail trả về và Gmail trong database giữ nguyên.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5

## P05-05 Học viên có đơn không xóa trống họ tên, số điện thoại
- Mục tiêu: có ít nhất một đơn (bất kỳ trạng thái) thì phải giữ hai ô.
- Dữ liệu: hv02 đang có họ tên và số điện thoại, có đơn 'Hết hạn'.
- Các bước: gửi so_dien_thoai rỗng; gửi ho_ten rỗng.
- Kết quả mong đợi: 400 "Bạn đã có đơn hàng nên cần giữ họ tên và số điện thoại."; dữ liệu không đổi.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.7, 5.8

## P05-06 Học viên chưa có đơn, người cung cấp, admin được để trống
- Mục tiêu: để trống hai ô được nhận.
- Dữ liệu: hv01, ncc01, admin đang có họ tên và số điện thoại.
- Các bước: mỗi người gửi ho_ten và so_dien_thoai rỗng.
- Kết quả mong đợi: 200, hai cột thành trống (NULL).
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.8

## P05-07 Người cung cấp đã đăng khóa không đổi họ tên, số điện thoại
- Mục tiêu: máy chủ chặn kể cả khi gọi thẳng API.
- Dữ liệu: ncc02 (có khóa đã xóa) đang có họ tên "Trần Bình", số "0987654321".
- Các bước: gửi ho_ten "Trần Bình An"; gửi so_dien_thoai khác; gửi lại đúng giá trị cũ.
- Kết quả mong đợi: hai lần đầu 400, dữ liệu không đổi; lần ba 200.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.3, 5.5, 5.8

## P05-08 Đổi ảnh đại diện hợp lệ
- Mục tiêu: lưu ảnh mới, xóa file ảnh cũ.
- Dữ liệu: hv01; lần một gửi PNG thật, lần hai gửi JPG thật.
- Các bước: gọi POST /api/ho-so/anh-dai-dien hai lần; gọi GET /api/anh/anh_dai_dien/<tên file mới>.
- Kết quả mong đợi: mỗi lần 200; nguoi_dung.anh_dai_dien có dạng anh_dai_dien/<uuid>.<đuôi>; sau lần hai file của lần một không còn trong luu_tru/anh_dai_dien; đường lấy ảnh trả 200 không cần đăng nhập.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5, 5.6; Phần chung C12

## P05-09 Ảnh sai loại hoặc quá 2MB
- Mục tiêu: kiểm loại bằng byte đầu file, giới hạn 2MB.
- Dữ liệu: file .txt đổi đuôi thành .png; PNG lớn hơn 2MB.
- Các bước: gọi POST /api/ho-so/anh-dai-dien.
- Kết quả mong đợi: file giả trả 400; file quá lớn trả 413 (hoặc 400); câu "Ảnh phải là jpg hoặc png, tối đa 2MB"; ảnh cũ giữ nguyên.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5, 5.7; Phần chung C12

## P05-10 Đường lấy ảnh chỉ cho hai thư mục và tên đúng mẫu
- Mục tiêu: không lấy được file ngoài anh_bia, anh_dai_dien.
- Dữ liệu: tên file không đúng mẫu uuid; thư mục "video"; tên có "../".
- Các bước: gọi GET /api/anh/anh_dai_dien/abc.png, GET /api/anh/video/<uuid>.mp4, GET /api/anh/anh_dai_dien/..%2F..%2Fconfig.js.
- Kết quả mong đợi: đều 404.
- Cách kiểm: Tự động
- Nguồn: Phần chung C12

## P05-11 Đổi mật khẩu thành công
- Mục tiêu: cả ba vai trò đổi được qua hai bước, không đăng xuất nơi khác.
- Dữ liệu: một học viên, một người cung cấp, một admin, mật khẩu "123456", mỗi người có hai phiên.
- Các bước: phiên một gọi POST /api/ho-so/doi-mat-khau/kiem-tra với "123456" rồi POST /api/ho-so/doi-mat-khau với "654321", "654321"; phiên hai gọi GET /api/tai-khoan/toi; phiên một gọi lại bước 2; học viên đăng nhập bằng "654321" và "123456".
- Kết quả mong đợi: hai bước đều 200; phiên hai vẫn dùng được; gọi lại bước 2 trả 409; mật khẩu mới đăng nhập được, mật khẩu cũ không.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5, 5.7

## P05-12 Đổi mật khẩu sai
- Mục tiêu: báo đúng câu từng trường hợp.
- Dữ liệu: bước 1: ô trống, mật khẩu sai; bước 2: ô trống, mới "12345", mới và xác nhận khác nhau, mới trùng hiện tại.
- Các bước: gọi từng bước với từng bộ dữ liệu; cuối cùng gửi bước 2 đúng.
- Kết quả mong đợi: ô mật khẩu hiện tại và mật khẩu mới để trống báo "Vui lòng nhập mật khẩu", ô xác nhận để trống báo "Vui lòng nhập lại mật khẩu"; "Mật khẩu phải gồm đúng 6 chữ số"; "Mật khẩu nhập lại không khớp"; "Mật khẩu hiện tại không đúng"; "Mật khẩu mới trùng với mật khẩu cũ, vui lòng nhập mật khẩu khác"; sai ở bước 2 không mất lượt, lần gửi đúng cuối cùng trả 200.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.7

## P05-13 Admin không sửa được hợp đồng
- Mục tiêu: PUT /api/ho-so bỏ qua mọi trường hợp đồng.
- Dữ liệu: admin gửi kèm so_cccd "079299999999", so_hop_dong "HD-2099-999".
- Các bước: gọi PUT /api/ho-so.
- Kết quả mong đợi: quan_tri_vien không đổi.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4

## P05-14 Số CCCD không ghi vào nhật ký
- Mục tiêu: nhật ký máy chủ không có số CCCD.
- Dữ liệu: admin gọi GET /api/ho-so.
- Các bước: chạy máy chủ (npm run dev), mở hồ sơ admin, xem cửa sổ Terminal của backend.
- Kết quả mong đợi: không thấy "079200001234" ở bất kỳ dòng nhật ký nào.
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3; Phần chung C2

## P05-15 Trang hồ sơ và menu trái
- Mục tiêu: menu đúng vai trò, bấm thì cuộn tới mục.
- Dữ liệu: học viên, người cung cấp, admin.
- Các bước: mở /ho-so bằng từng người; bấm từng mục menu trái; mở /ho-so#khong-co-muc-nay.
- Kết quả mong đợi: học viên có Thông tin cá nhân, Đổi mật khẩu, Đổi Gmail, Khóa học của tôi, Tiến độ học, Lịch sử đơn hàng, Đăng xuất; người cung cấp có Thông tin cá nhân, Đổi mật khẩu, Đổi Gmail, Quản lý khóa học, Ví, Rút tiền, Đăng xuất; admin có Thông tin cá nhân, Thông tin hợp đồng, Đổi mật khẩu, Đổi Gmail, Đăng xuất; "Đổi mật khẩu" mở /doi-mat-khau, "Đổi Gmail" mở /doi-gmail, mục khác thì cuộn đúng; trang hồ sơ không còn khối "Đổi mật khẩu"; neo sai ở đầu trang, không lỗi; hồ sơ admin không có chân trang, hai vai trò kia có.
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3, 5.8

## P05-16 Ô thông tin và nút Hủy
- Mục tiêu: giao diện mục Thông tin cá nhân đúng thiết kế.
- Dữ liệu: học viên.
- Các bước: xem mục Thông tin cá nhân; sửa vài ô rồi bấm "Hủy"; sửa rồi bấm "Lưu thay đổi"; đổi ảnh.
- Kết quả mong đợi: có ảnh và nút "Đổi ảnh" với dòng "JPG hoặc PNG, tối đa 2 MB", tên đăng nhập và Gmail chỉ xem (ô nền xám, không gõ được), ngày sinh dạng dd/mm/yyyy; "Hủy" trả các ô về giá trị đang lưu; lưu được thì có thông báo "Đã cập nhật thông tin"; ảnh mới hiện ngay ở hồ sơ và đầu trang; lỗi hiện như thiet_ke/ho_so/ho_so_hoc_vien_bao_loi.html.
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3, 5.7

## P05-17 Người cung cấp đã đăng khóa thấy ô mờ
- Mục tiêu: ô họ tên, số điện thoại bị mờ kèm dòng giải thích.
- Dữ liệu: ncc02.
- Các bước: mở /ho-so.
- Kết quả mong đợi: hai ô mờ, dòng "Đã đăng khóa học nên không đổi được họ tên và số điện thoại."
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3, 5.7

## P05-18 Mục thông tin hợp đồng
- Mục tiêu: giao diện đúng.
- Dữ liệu: admin.
- Các bước: xem mục Thông tin hợp đồng ở /ho-so.
- Kết quả mong đợi: admin thấy Số CCCD, Ngày cấp, Nơi cấp, Số hợp đồng, Ngày bắt đầu làm và dòng "Thông tin hợp đồng chỉ để xem. Cần thay đổi thì liên hệ bộ phận quản lý nhân sự."
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3, 5.7

## P05-19 Đổi mật khẩu không bỏ qua được bước 1
- Mục tiêu: máy chủ chặn khi gọi thẳng bước 2.
- Dữ liệu: một học viên có hai phiên.
- Các bước: gọi bước 2 khi chưa làm bước 1; sau khi nhập sai ở bước 1; ở phiên khác; sau 10 phút; sau khi mật khẩu bị đổi ở nơi khác.
- Kết quả mong đợi: đều 409, mã HET_LUOT_DOI_MAT_KHAU, "Đã quá thời gian đổi mật khẩu, vui lòng nhập lại mật khẩu hiện tại."; mật khẩu không đổi.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5, 5.7

## P05-20 Sai mật khẩu hiện tại 5 lần thì chặn 5 phút
- Mục tiêu: chống dò mật khẩu hiện tại.
- Dữ liệu: một học viên.
- Các bước: sai 4 lần rồi đúng 1 lần; sai tiếp 5 lần rồi nhập đúng; đăng nhập; chờ qua 5 phút rồi nhập đúng; gửi 8 yêu cầu sai cùng lúc.
- Kết quả mong đợi: đúng một lần thì đếm lại từ đầu; sau 5 lần sai, nhập đúng vẫn 429 "Bạn đã nhập sai nhiều lần, vui lòng thử lại sau 5 phút"; đăng nhập không bị chặn; qua 5 phút thì được; 8 yêu cầu cùng lúc chỉ 5 yêu cầu được so mật khẩu.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4; Phần chung C13

## P05-21 Khách không gọi được
- Mục tiêu: bảy đường đổi mật khẩu, đổi Gmail cần đăng nhập.
- Dữ liệu: không có cookie phiên.
- Các bước: gọi lần lượt bảy đường.
- Kết quả mong đợi: đều 401.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.5; Phần chung C5

## P05-22 Gửi mã tới Gmail hiện tại
- Mục tiêu: thư đúng chữ, đúng người nhận, chờ 60 giây.
- Dữ liệu: một học viên; hộp thư giả.
- Các bước: xem lượt khi chưa gửi; gửi mã; gửi lại sau 20 giây; đủ 60 giây thì bấm hai lần cùng lúc.
- Kết quả mong đợi: chưa gửi thì buoc 1, da_gui_ma false; gửi xong có một thư tới Gmail hiện tại đúng tiêu đề, nội dung ở mục 5.4; gửi sớm trả 429 "Gửi lại mã sau 40 giây" kèm giay_cho_gui_lai 40; bấm hai lần cùng lúc chỉ thêm một thư.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5, 5.7; Phần chung C14

## P05-23 Đổi Gmail thành công
- Mục tiêu: cả ba vai trò đổi được, không gửi thư tới Gmail mới.
- Dữ liệu: một học viên, một người cung cấp, một admin.
- Các bước: gửi mã, nhập đúng mã, gửi Gmail mới viết hoa có dấu cách ở hai đầu; gọi lại bước 2.
- Kết quả mong đợi: 200; Gmail lưu chữ thường, không dấu cách; không có thư nào gửi thêm; gọi lại bước 2 trả 409.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5

## P05-24 Mã sai, sai 5 lần, hết hạn, mã cũ
- Mục tiêu: mã đúng luật 10 phút, dùng một lần, sai 5 lần.
- Dữ liệu: một học viên.
- Các bước: nhập mã khi chưa gửi; sai 5 lần rồi nhập đúng; gửi mã mới rồi nhập mã cũ; để quá 10 phút; nhập đúng rồi nhập lại mã đó.
- Kết quả mong đợi: lần lượt "Mã đã hết hạn, vui lòng bấm Gửi lại mã.", "Mã xác nhận không đúng.", từ lần sai thứ 5 "Bạn đã nhập sai quá nhiều lần, vui lòng bấm Gửi lại mã." (mã đúng cũng không nhận); mã cũ báo không đúng; quá 10 phút và mã đã dùng báo hết hạn.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.7

## P05-25 Gmail mới sai, trùng hoặc giống Gmail hiện tại
- Mục tiêu: luật Gmail như lúc đăng ký.
- Dữ liệu: Gmail rỗng; đuôi @yahoo.com; "gm..25@gmail.com"; Gmail hiện tại viết hoa; Gmail của tài khoản khác viết hoa.
- Các bước: qua bước 1 rồi gửi từng giá trị; hai người cùng đổi sang một Gmail chưa ai dùng.
- Kết quả mong đợi: "Vui lòng nhập Gmail", "Gmail phải có đuôi @gmail.com", "Gmail không đúng định dạng. Ví dụ: ten@gmail.com", "Gmail mới phải khác Gmail hiện tại" đều 400; trùng thì 409 "Gmail này đã được sử dụng"; Gmail không đổi; sai không mất lượt; hai người cùng đổi thì chỉ một người được.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.7

## P05-26 Đổi Gmail không bỏ qua được bước 1
- Mục tiêu: máy chủ chặn khi gọi thẳng bước 2.
- Dữ liệu: một học viên có hai phiên.
- Các bước: gọi bước 2 khi chưa gửi mã; khi đã gửi mã nhưng chưa nhập; ở phiên khác; sau 10 phút. Phiên khác nhập mã của phiên này.
- Kết quả mong đợi: bước 2 đều 409, mã HET_LUOT_DOI_GMAIL, "Đã quá thời gian đổi Gmail, vui lòng làm lại từ đầu."; phiên khác không dùng được mã; Gmail không đổi.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.5, 5.7

## P05-27 Tối đa 5 lần gửi mã mỗi giờ; hủy giữa chừng
- Mục tiêu: đếm riêng với mã đăng nhập; hủy không né được giới hạn.
- Dữ liệu: một học viên.
- Các bước: qua bước 1 rồi gọi DELETE /api/ho-so/doi-gmail; gửi mã ngay; gửi đủ 5 lần, mỗi lần cách 60 giây; gửi lần 6; đăng nhập từ địa chỉ mạng mới; chờ qua 1 giờ rồi gửi.
- Kết quả mong đợi: hủy xong về bước 1, vẫn phải chờ 60 giây; lần 6 trả 429 "Bạn đã yêu cầu gửi mã quá nhiều lần. Vui lòng thử lại sau."; mã xác nhận đăng nhập vẫn gửi được; qua 1 giờ thì gửi được.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4; Phần chung C13

## P05-28 Đổi Gmail thì hủy các mã đã gửi tới Gmail cũ
- Mục tiêu: người giữ hộp thư cũ không dùng được mã cũ.
- Dữ liệu: học viên có một mã đặt lại mật khẩu và một mã xác nhận đăng nhập đang chờ.
- Các bước: đổi Gmail xong rồi dùng hai mã đó.
- Kết quả mong đợi: cả hai mã đều không nhận; không còn dòng xac_minh_ip của học viên.
- Cách kiểm: Tự động
- Nguồn: Phần 5 mục 5.4, 5.6

## P05-29 Trang Đổi mật khẩu
- Mục tiêu: giao diện và chuyển bước đúng ở cả ba vai trò.
- Dữ liệu: học viên, người cung cấp, admin.
- Các bước: từ hồ sơ bấm "Đổi mật khẩu"; bỏ trống rồi bấm "Tiếp tục"; nhập sai; nhập đúng; ở bước 2 tải lại trang; làm lại tới bước 2, nhập hai ô khác nhau rồi nhập đúng; đăng nhập lại bằng mật khẩu mới.
- Kết quả mong đợi: chữ từng bước đúng mục 5.3; lỗi hiện đỏ dưới ô; tải lại thì về bước 1; xong về trang chủ kèm "Đổi mật khẩu thành công"; mật khẩu mới đăng nhập được.
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3, 5.7

## P05-30 Trang Đổi Gmail
- Mục tiêu: giao diện, thư thật và chuyển bước đúng ở cả ba vai trò.
- Dữ liệu: tài khoản có Gmail mở được hộp thư thật.
- Các bước: từ hồ sơ bấm "Đổi Gmail"; bấm "Gửi mã"; nhập mã sai, rồi mã trong thư; ở bước 2 tải lại trang; bấm "Quay lại hồ sơ" rồi mở lại trang; làm lại tới bước 2, nhập Gmail hiện tại, rồi Gmail mới; mở hồ sơ.
- Kết quả mong đợi: thư tới Gmail hiện tại đúng nội dung; nút "Tiếp tục" mờ khi chưa đủ 6 chữ số; "Gửi lại mã" đếm ngược 60 giây; tải lại vẫn ở bước 2; quay lại hồ sơ rồi mở lại thì về bước 1; xong về trang chủ kèm "Đổi Gmail thành công"; hồ sơ hiện Gmail mới; Gmail mới không nhận thư nào.
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3, 5.4, 5.7

## P05-31 Khách và điện thoại ở hai trang mới
- Mục tiêu: chặn khách; không vỡ bố cục.
- Dữ liệu: khách; học viên.
- Các bước: khách mở /doi-mat-khau và /doi-gmail rồi đăng nhập; học viên xem hai trang ở 1280px, 768px, 375px.
- Kết quả mong đợi: khách sang trang đăng nhập, đăng nhập xong quay lại đúng trang; hai trang không có đầu trang, chân trang, không phải kéo ngang, điện thoại xếp như trang đăng nhập.
- Cách kiểm: Bấm tay
- Nguồn: Phần 5 mục 5.3; Phần chung C5, C8, C9
