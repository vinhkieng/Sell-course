# Kế hoạch Phần 17. Ví và rút tiền (người cung cấp)

- Đặc tả: docs/dac_ta/phan_17_vi_rut_tien.md. Danh sách kiểm thử: docs/kiem_thu/phan_17_vi_rut_tien.md.
- Màn thiết kế: thiet_ke/ho_so/ho_so_nguoi_cung_cap.html (mục Ví, Rút tiền); thiet_ke/vi_rut_tien/ (4 màn: thieu_thong_tin_nhan_tien, rut_qua_so_du, dang_co_yeu_cau_cho, da_gui_yeu_cau).
- Dùng lại: thời điểm thanh toán là thoi_diem_nhan_ket_qua của dòng sổ mà don_hang.id_giao_dich_thanh_toan trỏ tới (Phần 13 mục 13.6, hàm xuLyDon chỉ trỏ một lần, kết quả đến sau không đổi); nhóm /nguoi-cung-cap đã chặn vai trò ở tatCaDuongDan.js; withTransaction; PhanTrang, KhoiCho, lớp .hien-dan và .dang-tai-moi (chuyển trang mượt); ChonSapXep (mẫu ô chọn xổ mở khi bấm, Phần 10); cách làm bảng thành thẻ dưới 768px của MucLichSuDonHang (Phần 13 câu U2); taoNguoiDung, taoKhoaHoc, taoDonHang, khoaTaiKhoan, cookieAdmin (tests/troGiup.js).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt có trang thì thêm vitest và npm run build), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

Đã chốt Phần 17 ngày 05/12/2026: cả 3 đợt xong, người dùng đã báo đạt bấm tay đợt 2 và đợt 3 (ca 1 đến 6). Hai ca gửi yêu cầu rút (ca 7, 8 của đợt 3) người dùng chờ tới ngày 08/12/2026 khi tiền tự qua 7 ngày, không chạy câu SQL lùi ngày; ghi ở nhóm "Chờ ngày 08/12/2026" của docs/kiem_thu/cho_bam_tay.md. Các ca cần nút admin ghi ở nhóm Chờ Phần 22, 23.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | 4 đường của mục 17.7; kiểm thử P17-01 đến P17-13, P17-16 | Đã xong 05/12/2026 (npm test backend 263/263, lint đạt), người dùng đồng ý |
| 2. Mục Ví | Bốn thẻ, bảng "Doanh thu gần đây", phân trang, khung chờ, thẻ dưới 768px | Đã xong 05/12/2026 (npm test backend 263/263, vitest 135/135, lint hai bên, build đạt), người dùng đã báo đạt bấm tay (trừ đổi trang bảng và nhãn "Học viên giới thiệu" vì chưa đủ dữ liệu, ghi ở cho_bam_tay.md) |
| 3. Mục Rút tiền và tài liệu | Thông tin nhận tiền, gửi yêu cầu, lịch sử yêu cầu; cập nhật cho_bam_tay.md (kèm nhóm chờ ngày 08/12/2026 có câu SQL và hướng dẫn HeidiSQL), frontend/CLAUDE.md; hướng dẫn bấm tay | Đã xong 05/12/2026 (npm test backend 263/263, vitest 140/140, lint hai bên, build đạt). Người dùng đã báo đạt ca 1 đến 6 (05/12/2026); ca 7, 8 chờ ngày 08/12/2026 |

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/vi_rut_tien/viRutTien.duongDan.js: GET /nguoi-cung-cap/vi, PUT /nguoi-cung-cap/thong-tin-nhan-tien, POST /nguoi-cung-cap/rut-tien, GET /nguoi-cung-cap/rut-tien (chỉ người cung cấp).
- viRutTien.kiemTra.js: số trang, thông tin nhận tiền (đổi tên sang in hoa không dấu rồi kiểm), số tiền (được thiếu để giữ thứ tự lỗi 17.5).
- viRutTien.nhanYeuCau.js, viRutTien.xuLy.js: VÍ, LƯU THÔNG TIN NHẬN TIỀN, GỬI YÊU CẦU RÚT (các bước theo thứ tự 17.5), XEM MỤC RÚT TIỀN; DÙNG CHUNG tính 4 con số.
- backend/repositories/chiTietDonHangRepository.js: tổng tạm giữ, tổng đã qua 7 ngày, một trang "Doanh thu gần đây" (câu K2).
- backend/repositories/yeuCauRutTienRepository.js: tổng theo trạng thái, có yêu cầu chờ không, thêm yêu cầu, lịch sử theo trang.
- backend/tests/phan_17_vi_rut_tien.test.js.

Sửa:
- repositories/nguoiCungCapRepository.js: đọc, lưu thông tin nhận tiền; khóa dòng người cung cấp kèm dòng nguoi_dung.
- constants/nghiepVu.js: CAC_NGAN_HANG (15), SO_TIEN_RUT_TOI_THIEU, CHU_TAI_KHOAN_TOI_DA, SO_TIEN_RUT_TOI_DA_CHU_SO.
- lib/chuViet.js: hàm doiInHoaKhongDau (xử lý riêng Đ, đ).
- lib/logger.js (chú thích đầu file) và backend/CLAUDE.md mục 3: thêm số tài khoản, tên chủ tài khoản vào danh sách không ghi nhật ký (câu K6); backend/CLAUDE.md mục 2: thêm chức năng vi_rut_tien.
- chuc_nang/tatCaDuongDan.js: gắn chức năng mới.
- tests/troGiup.js: taoDonHang nhận thêm nguồn bán, tên khóa từng dòng và "thanh toán cách đây N ngày"; mặc định giữ như cũ.

Khác kế hoạch ban đầu (đợt 1): middleware/auth.js tách câu lỗi tài khoản bị khóa thành hàm loiTaiKhoanBiKhoa để giao dịch gửi yêu cầu rút dùng lại (câu và mã không đổi); quan_ly_khoa_hoc/quanLyKhoaHoc.xuLy.js cho hàm dinhDangTien xuất ra để câu "Số tiền rút không được lớn hơn số tiền có thể rút (1.250.000đ)" dùng lại; viRutTien.kiemTra.js dùng lại schemaLichSu của don_hang (đặt tên schemaTrang). Kiểm thử P17-16 gọi thẳng hàm guiYeuCauRut để kiểm lớp chặn khóa tài khoản trong giao dịch.

### Đợt 2 (mục Ví)
- Tạo frontend/src/api/viRutTien.js; pages/chung/ho_so/cac_phan/MucVi.jsx, MucVi.css; components/hien_thi/NhanNguonBan.jsx, .css (Phần 22 dùng lại, câu K9).
- Sửa components/hien_thi/PhanTrang.jsx, utils/phanTrang.js, phanTrang.test.js (lựa chọn bỏ đuôi "(N dòng mỗi trang)"); TrangHoSo.jsx (gắn MucVi; bộ đếm để mục Ví tải lại khi vừa gửi yêu cầu để sang đợt 3).

Khác kế hoạch ban đầu (đợt 2): utils/viRutTien.js và viRutTien.test.js tạo ngay ở đợt này (hàm chuBanNhan); thêm hai biến màu --mau-duong-nen, --mau-duong-dam (thẻ "Đang tạm giữ", nhãn "Học viên giới thiệu") vào styles/variables.css; frontend/CLAUDE.md thêm viRutTien vào danh sách file api. Bốn thẻ: 4 cột, dưới 900px 2 cột, dưới 480px 1 cột. Tải trang bảng mới lỗi thì quay về trang đang hiện để bảng hết mờ.

### Đợt 3 (mục Rút tiền và tài liệu)
- Tạo pages/chung/ho_so/cac_phan/MucRutTien.jsx, .css, KhungThongTinNhanTien.jsx, ChonNganHang.jsx, KhungGuiYeuCauRut.jsx, BangLichSuYeuCau.jsx; components/hien_thi/NhanTrangThaiRutTien.jsx, .css (Phần 23 dùng lại); constants/nganHang.js; utils/viRutTien.js, viRutTien.test.js.
- Sửa utils/chuViet.js (bản giống backend), TrangHoSo.jsx; frontend/CLAUDE.md; docs/kiem_thu/cho_bam_tay.md.

Khác kế hoạch ban đầu (đợt 3): mọi phần của mục Rút tiền dùng chung MucRutTien.css (như các phần của trang học dùng chung TrangHoc.css); components/bieu_mau/ONhapChung.jsx thêm thuộc tính vienLoi (chỉ tô viền đỏ, không hiện chữ) cho câu U2; TrangHoSo.jsx bỏ hẳn MUC_PHAN_SAU vì không còn mục tạm; MucVi nhận lanTaiLai từ trang hồ sơ. Câu SQL lùi ngày ở cho_bam_tay.md nhận ra đơn đã lùi bằng cách so thời điểm thanh toán với ngay_gui_cong_thanh_toan, nên chạy lại nhiều lần không lùi hay trả quá (đã chạy thử trên ava_test).

## 3. Các chỗ cần chú ý

- Tiền nhận mỗi lượt tính trong SQL bằng DECIMAL: IF(da_hoan_tien = 1, 0, FLOOR(gia * ti_le_chia / 100)), làm tròn xuống từng lượt rồi mới cộng. "Đang tạm giữ" là tổng các lượt có NOW() < thời điểm thanh toán + INTERVAL 7 DAY, phần còn lại là "đã qua 7 ngày". "Có thể rút" = đã qua 7 ngày - Đang chờ duyệt rút - Đã rút. Bảng doanh thu: thời điểm thanh toán mới nhất trên, cùng thời điểm thì id chi_tiet_don_hang lớn hơn trên.
- Mốc 7 ngày: đơn hoàn tất nhờ "Kiểm tra lại thanh toán" có mốc là lúc AVA nhận câu trả lời (C17), tiền chỉ mở muộn hơn. Phần 22 phải dùng đúng phép so NOW() < mốc + INTERVAL 7 DAY để tiền hoàn luôn còn ở "Đang tạm giữ" (đặc tả Phần 22, câu "tiền này chắc chắn còn ở "Đang tạm giữ" nên ví không bị âm").
- Gửi yêu cầu: một giao dịch, khóa dòng nguoi_cung_cap và dòng nguoi_dung bằng SELECT ... FOR UPDATE, kiểm khóa tài khoản (401 TAI_KHOAN_BI_KHOA), thông tin nhận tiền, yêu cầu chờ, tính lại "Có thể rút", số tiền, rồi mới thêm. Hai thẻ cùng gửi: thẻ sau chờ rồi nhận 409 yêu cầu chờ; lỗi trùng của cột nguoi_cung_cap_dang_cho_duyet cũng đổi thành 409 đó. Ghi nhớ cho Phần 21: khóa tài khoản phải cập nhật dòng nguoi_dung (giữ khóa dòng) trước khi từ chối yêu cầu chờ, để yêu cầu vừa gửi không lọt.
- Kiểm thử hoàn tiền và admin xử lý yêu cầu (Phần 22, 23 chưa làm): sửa thẳng ava_test đủ ràng buộc file SQL (câu K7). Khi làm Phần 22, 23 thì kiểm thử của hai phần đó gọi API thật rồi xem lại ví.
- Số tài khoản, tên chủ tài khoản không ghi nhật ký (câu K6). Bộ xử lý lỗi chỉ ghi câu lỗi.
- Ô tên chủ tài khoản đổi in hoa không dấu khi gõ nhưng chờ bộ gõ tiếng Việt ghép dấu xong (compositionend) mới đổi. Chuyển trang bảng lịch sử không ghi đè chữ đang gõ dở trong khung "Thông tin nhận tiền".

## 4. Câu trả lời của người dùng (05/12/2026)

### Nghiệp vụ
Không có câu hỏi.

### Người dùng thấy
- U1 (a): ô "Ngân hàng" mở khi bấm như ChonSapXep; dòng đầu "Chọn ngân hàng" để bỏ chọn.
- U2 (a): "Vui lòng nhập đủ..." là dòng đỏ ngay trên nút "Lưu thông tin", ô trống viền đỏ; "Số tài khoản gồm 6 đến 20 chữ số" dưới ô Số tài khoản.
- U3 (a): ô tên tự bỏ ký tự ngoài A-Z, gộp dấu cách, bỏ dấu cách hai đầu khi lưu, tối đa 100; máy chủ sai thì câu chung "Thông tin chưa hợp lệ, vui lòng kiểm tra lại.".
- U4 (a): ô số tài khoản nhận mọi ký tự (bàn phím số trên điện thoại), bấm lưu mới kiểm.
- U5 (a): bảng doanh thu có lượt bán là luôn hiện dòng "Hiển thị a-b trên N lượt bán" và nút (một trang thì "Trước", "Sau" mờ); bảng lịch sử chỉ hiện thanh khi từ 11 yêu cầu, dòng "Hiển thị a-b trên N yêu cầu".
- U6 (a): dưới 768px hai bảng thành thẻ như Lịch sử đơn hàng.
- U7 (a): nhãn "Học viên giới thiệu" xanh dương nhạt như màn quản trị đơn hàng.
- U8 (a): dòng xanh ở lại tới khi tải lại hoặc rời trang; ô số tiền xóa trắng.
- U9 (a): trạng thái yêu cầu chờ và dưới 100.000đ hiện ngay khi mở trang, dòng xám nhỏ dưới nút; có cả hai thì chỉ dòng yêu cầu chờ; thiếu thông tin nhận tiền chỉ báo khi bấm "Gửi yêu cầu" (chữ đỏ dưới ô số tiền); "Rút tối đa" mờ theo đặc tả.

### Kỹ thuật
- K1 (a): chức năng vi_rut_tien, file viRutTien.*, api/viRutTien.js.
- K2 (a): câu SQL doanh thu ở chiTietDonHangRepository.js mới.
- K3 (a): danh sách 15 ngân hàng chép ở backend constants/nghiepVu.js và frontend constants/nganHang.js.
- K4 (a): thiếu thông tin 400 THIEU_THONG_TIN_NHAN_TIEN (kèm lỗi ô so_tien); yêu cầu chờ 409 DANG_CO_YEU_CAU_CHO; dưới 100.000đ có thể rút 400 CHUA_DU_TIEN_RUT; ba lỗi số tiền 400 kèm lỗi ô so_tien; gửi thành công 201, trang tự tải lại; lưu thông tin trả lại thông tin đã đổi.
- K5 (theo gợi ý): so_tien được thiếu hoặc null; 0 hoặc âm báo tối thiểu; số lẻ, dạng chữ, quá 12 chữ số báo câu chung; ô trên trang tối đa 12 chữ số.
- K6 (a): không ghi số tài khoản, tên chủ tài khoản vào nhật ký; thêm vào danh sách cấm ở lib/logger.js và backend/CLAUDE.md.
- K7 (a): kiểm thử sửa thẳng ava_test cho hoàn tiền và admin xử lý yêu cầu.
- K8 (b): bấm tay phần Ví và thông tin nhận tiền ngay; phần gửi yêu cầu từ khoảng 08/12/2026. Ghi vào cho_bam_tay.md (đợt 3) nhóm chờ ngày 08/12/2026 kèm câu SQL lùi thời điểm thanh toán để thử ngay nếu muốn, câu trả lại như cũ, và hướng dẫn từng bước chạy câu SQL trong HeidiSQL của Laragon. Ca hoàn tiền vào nhóm Chờ Phần 22, ca "Đã chuyển", "Từ chối" vào nhóm Chờ Phần 23.
- K9 (a): NhanNguonBan, NhanTrangThaiRutTien đặt trong components/hien_thi.

### Đã sửa đặc tả và danh sách kiểm thử (05/12/2026)
- Đặc tả 17.3 thêm hai dòng (nhãn nguồn, phân trang, thẻ dưới 768px); 17.4 thêm bốn dòng (ô Ngân hàng, ô tên, ô số tài khoản, chỗ hiện lỗi, câu chung của máy chủ); 17.5 thêm hai dòng (trạng thái mờ khi mở trang, ô số tiền 12 chữ số, số 0 hoặc âm) và câu cuối ở dòng "Gửi xong"; 17.6 thêm một dòng (phân trang, thẻ).
- Danh sách kiểm thử: sửa P17-07, P17-09 (thêm trường hợp g), P17-14, P17-15; thêm P17-16 (tài khoản bị khóa).
