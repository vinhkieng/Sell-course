# Kế hoạch Phần 22. Quản trị đơn hàng và hoàn tiền

- Đặc tả: docs/dac_ta/phan_22_quan_tri_don_hang.md (bản sửa 02/12/2026). Danh sách kiểm thử: docs/kiem_thu/phan_22_quan_tri_don_hang.md.
- Màn thiết kế: thiet_ke/quan_tri_don_hang/don_hang.html (bảng, hộp chi tiết, hộp "Hoàn tiền khóa học này?"), don_hang_chi_tiet_don_moi.html (hộp đơn mới có nút "Hoàn tiền", khóa đã hoàn "0đ (Đã hoàn tiền)", bảng "Lịch sử giao dịch VNPay"), don_hang_chi_tiet_qua_7_ngay.html (nút mờ kèm "Đã quá 7 ngày").
- Dùng lại, không viết bản thứ hai:
  - Chuyển đơn hết hạn: donHangRepo.chuyenDonQuaHan (Phần 13 mục 13.9), gọi không lọc trước khi trả danh sách, lọc theo idDonHang trước khi trả hộp chi tiết.
  - Mã đơn: dungMaDon (lib/maDon.js, Phần 13); thêm hàm tách mã AVA-yymmdd-nnnn cạnh tachMaGuiVnpay, cùng cách "tách id rồi so lại phần ngày" của C10.
  - Tiền người cung cấp nhận: SQL_TIEN_NHAN trong repositories/chiTietDonHangRepository.js (Phần 17: FLOOR(gia * ti_le_chia / 100), đã hoàn thì 0); AVA nhận = giá trừ phần đó (đã hoàn thì 0).
  - Hạn hoàn tiền: HAN_HOAN_TIEN_NGAY = 7 (constants/nghiepVu.js, đã có), so bằng NOW() < thoi_diem_nhan_ket_qua + INTERVAL 7 DAY trong SQL như SQL_DANG_TAM_GIU của Phần 17.
  - Tiến độ học (Phần 14 mục 14.5): bài chưa xóa ở cả tử và mẫu, phần trăm làm tròn xuống. Điều kiện "lượt hết giờ" lấy đúng biểu thức của luotLamBaiRepository.layTheoBai (thoi_diem_bat_dau + INTERVAL thoi_gian_lam_bai MINUTE <= NOW(), cùng nghĩa với giayConLai = 0 của Phần 15): tách thành một đoạn SQL dùng chung trong luotLamBaiRepository.js, layTheoBai dùng lại đoạn đó (không đổi cách chạy).
  - Tên người: sqlTenKemDangNhap (repositories/nguoiDungRepository.js) cho dòng "Người hoàn tiền".
  - Tìm chữ: cách thoát %, _, \ và gộp dấu cách của Phần 21 (nguoiDungRepo.layTrangQuanTri, schemaDanhSach); id trên địa chỉ dùng schemaId của Phần 19.
  - Quyền học, "đánh giá hợp lệ", ví: đã xét da_hoan_tien = 0 nên tự đúng sau khi hoàn tiền (C5, Phần 16, Phần 17), không sửa.
  - Frontend: khung khu quản trị, HopThoai (đã có max-height và cuộn bên trong), PhanTrang, moTaPhanTrang, KhoiCho, useThongBao, taiKhiCan, NhanTrangThaiDon, NhanNguonBan (đã có màu "Học viên giới thiệu" theo thiet_ke/quan_tri_don_hang/), dinhDangTien, dinhDangNgayGio, dinhDangMaDon, chuNguonDen (C11); kiểu .khung-bang-qt, .bang-qt, .nut-bang-qt, .nhom-nut-tab, .nut-tab; độ rộng --rong-quan-tri; cách tìm khi ngừng gõ và ghi tham số lên địa chỉ của trang Người dùng (Phần 21).
- Mỗi lần dừng: chạy đủ kiểm thử (npm test backend; đợt có trang thì thêm vitest, lint hai bên, npm run build), báo kết quả rồi chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không mở backend/.env. Không in, không ghi nhật ký, không chép vào file nào VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_API_URL. Bảng sổ VNPay chỉ đọc vài ô của du_lieu_goc bằng JSON_EXTRACT trong SQL (vnp_BankCode, vnp_TransactionStatus, vnp_ResponseCode), không gửi nguyên du_lieu_goc về trang. Nhật ký không ghi CCCD, số tài khoản, tên chủ tài khoản (phần này không đọc các cột đó).
- Ghi chú: commit gần nhất tên "p22 done" thật ra chứa Phần 21 (code quan_tri_nguoi_dung); Phần 22 chưa có dòng code nào.

## 1. Tình trạng

Đã đọc và lập kế hoạch ngày 07/12/2026. Người dùng đã trả lời câu hỏi (mục 6). Đợt 1 xong ngày 07/12/2026: npm test 329/329 đạt, npm run lint backend không lỗi. Người dùng đồng ý đợt 1. Đợt 2 xong phần code ngày 07/12/2026: vitest 185/185 đạt, lint frontend không lỗi, npm run build đạt. Ca 3 (thử thật nút "Kiểm tra lại" của Phần 13) cho thấy VNPay sandbox trả 99 "Unexpected error" không chữ ký cho mọi yêu cầu tra cứu; yêu cầu AVA gửi đi đúng tài liệu (đã soát 6 điểm và thử thật). Người dùng đồng ý sửa Phần 13: câu trả lời có chữ ký sai hoặc không có chữ ký báo dải đỏ "Không kết nối được" (donHang.xuLy.js BƯỚC 3, P13-20 thêm ca "99 không chữ ký", bảng 13.8 gộp một dòng, thêm một dòng C17); không sửa lib/vnpay.js. Người dùng đã báo đạt bấm tay đợt 2 ca 1 đến ca 6 (ca 3 thay bằng đơn 2 khóa mua bình thường).

Tình trạng cuối (chốt 07/12/2026): Phần 22 xong. npm test 329/329 đạt, vitest 185/185 đạt, lint hai bên không lỗi, npm run build đạt. Còn chờ: ca 7 "Đã quá 7 ngày" (P22-11, từ 08/12/2026 14:18, nhóm "Chờ ngày 08/12/2026" trong cho_bam_tay.md) và thử thật nút "Kiểm tra lại" (nhóm "Chờ VNPay sandbox mở chức năng tra cứu"). Người dùng tự lưu code bằng Git.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ và kiểm thử máy chủ | 3 đường của mục 22.6; kiểm thử P22-01 đến P22-10, P22-12 đến P22-14, P22-16 (câu K3); sửa đặc tả, danh sách kiểm thử, C10, C17 theo câu trả lời | Xong 07/12/2026 |
| 2. Trang "Đơn hàng" | /quan-tri/don-hang, hộp chi tiết, hộp hoàn tiền; vitest hàm thuần; bấm tay P22-11, P22-15 và nhóm "Chờ Phần 22" | Xong 07/12/2026, người dùng báo đạt ca 1 đến ca 6; ca 7 chờ 08/12/2026 14:18 |
| 3. Chốt | Cập nhật tài liệu, cho_bam_tay.md, chạy lại toàn bộ | Xong 07/12/2026 |

## 2. Dữ liệu thật trong database ava (chỉ đọc, 07/12/2026 08:54)

Đọc bằng câu SELECT qua database/db.js, không sửa dữ liệu, không in cấu hình.

| Trạng thái | Số đơn |
| --- | --- |
| Đã thanh toán | 4 |
| Chờ thanh toán | 0 |
| Thất bại | 1 |
| Hết hạn | 1 |
| Tổng | 6 |

Đơn đã thanh toán (chưa đơn nào có khóa đã hoàn tiền, chưa đơn nào có ghi chú):

| Mã đơn | Học viên | Thanh toán lúc | Quá 7 ngày từ | Khóa trong đơn (bài đã học / tổng bài chưa xóa) |
| --- | --- | --- | --- | --- |
| AVA-261201-0001 | an01 | 01/12/2026 14:18 | 08/12/2026 14:18 | "Học Cách Làm Giàu" Tự nhiên 4/4; "Thiết kế Nhà" Giới thiệu 3/3 |
| AVA-261202-0004 | adinh | 02/12/2026 15:22 | 09/12/2026 15:22 | "Thiết kế Giao Diện" Tự nhiên 2/5 |
| AVA-261203-0005 | an01 | 03/12/2026 08:15 | 10/12/2026 08:15 | "Thiết kế Giao Diện" Tự nhiên 3/5 |
| AVA-261206-0006 | an011 | 06/12/2026 10:32 | 13/12/2026 10:32 | "Thiết kế Giao Diện" Tự nhiên 2/5 |

- Đơn 2 (Thất bại): 1 dòng sổ "Trình duyệt", mã 24, ngân hàng VNPAY. Đơn 3 (Hết hạn): 28 dòng sổ "Kiểm tra lại", mã 99, chữ ký không hợp lệ, du_lieu_goc chỉ có vnp_ResponseCode và vnp_Message (không có trạng thái giao dịch, không có ngân hàng, không có số tiền). Bốn đơn đã thanh toán: mỗi đơn 1 dòng "Trình duyệt" mã 00, ngân hàng NCB. Chưa có dòng "Máy chủ VNPay" (IPN không tới được máy cá nhân).
- Không có lượt trắc nghiệm nào đang nằm trong bảng luot_lam_bai. Khóa "Thiết kế Giao Diện" có 1 bài trắc nghiệm.
- Bấm tay được ngay: danh sách, năm nút lọc (Chờ thanh toán ra bảng trống), tìm mã đơn, tìm tên, tìm "gmail.com", hộp đơn đã thanh toán, hộp đơn Thất bại và Hết hạn (bốn ô "-", bảng sổ 28 dòng có "(chữ ký không hợp lệ)" để thử cuộn trong hộp), hoàn tiền khóa còn trong 7 ngày, nhãn "Đã học quá 30%" (cả bốn đơn đều trên 30%).
- Ca "Đã quá 7 ngày": đơn AVA-261201-0001 tự quá 7 ngày lúc 08/12/2026 14:18 (ngày mai), đơn 0004 lúc 09/12/2026 15:22. Không cần sửa ngày bằng HeidiSQL: đưa ca này vào nhóm "Chờ ngày 08/12/2026" đang có trong cho_bam_tay.md (đề nghị không hoàn tiền khóa nào của đơn 0001 nếu muốn thấy hai nút mờ; hoàn một khóa thì hộp hiện một khóa "Đã hoàn tiền" và một nút mờ, cũng đúng thiết kế don_hang_chi_tiet_qua_7_ngay.html).
- Cần thêm dữ liệu bằng nút thật (mua qua VNPay sandbox như các phần trước):
  - P13-28 (nhãn "Đã hoàn tiền" ở chi tiết đơn của học viên) cần đơn 2 khóa còn trong 7 ngày: đơn 0001 chỉ hoàn được tới 08/12/2026 14:18, nên đề nghị mua một đơn 2 khóa mới.
  - Ca "không có nhãn Đã học quá 30%": cần một lượt mua mới mà học viên học tối đa 1/5 bài (khóa 5 bài: 1 bài là 20%, 2 bài là 40%).
  - Ca lượt trắc nghiệm hết giờ chưa chấm: học viên đã mua "Thiết kế Giao Diện" bấm bắt đầu bài trắc nghiệm, đóng thẻ, chờ hết thời gian làm bài, rồi admin mở hộp chi tiết (không mở lại bài). Đã có kiểm thử tự động P22-13, ca bấm tay này là tùy chọn.
- Lưu ý: hoàn tiền các khóa của an03 (chủ "Thiết kế Nhà", "Thiết kế Giao Diện") làm giảm ví của an03; nhóm "Chờ ngày 08/12/2026" (P17-14, P17-15, P18-09) cần "Có thể rút" từ 100.000đ của người cung cấp nào đó, nên hoàn tiền khóa nào thì ghi lại để biết số ví đổi vì sao.

## 3. Luật sẽ làm (tóm tắt đặc tả, để soát khi code)

### 3.1 Danh sách (GET /api/quan-tri/don-hang?tu_khoa=&trang_thai=&trang=)
- Chạy chuyenDonQuaHan() trước khi đọc.
- tu_khoa: bỏ dấu cách hai đầu, gộp dấu cách liền nhau, tối đa 100 ký tự; trống thì không tìm. Đúng dạng mã đơn AVA-yymmdd-nnnn (câu U4) thì tìm đúng đơn có id đó và phần ngày khớp ngay_tao; còn lại tìm chứa chữ trong tên đăng nhập hoặc Gmail của học viên (không phân biệt hoa thường, thoát %, _, \).
- trang_thai: tat-ca (mặc định), da-thanh-toan, cho-thanh-toan, that-bai, het-han; sai: 400 câu chung.
- trang: số nguyên từ 1; 20 dòng mỗi trang; mới nhất ở trên (ngay_tao giảm dần, id giảm dần). Trang vượt quá thì danh sách rỗng, trang tự về trang cuối theo tong (như Phần 19, 21).
- Trả: so_dem (5 số, câu U2), tong, trang, don_hang[]: id, ma_don, ten_dang_nhap, gmail, ngay_tao, khoa_dau (tên khóa đầu tiên theo id dòng chi tiết, tên đã chụp lúc mua), so_khoa_khac, tong_tien, trang_thai.

### 3.2 Hộp chi tiết (GET /api/quan-tri/don-hang/:id)
- Chạy chuyenDonQuaHan({ idDonHang }) trước (câu K5). Không có đơn: 404.
- Đơn: trạng thái, mã đơn, họ tên, Gmail, số điện thoại (hồ sơ hiện tại), ghi chú (null thì trang hiện "Không có ghi chú"), tổng tiền, ngày tạo, ngày thanh toán (thoi_diem_nhan_ket_qua của dòng sổ mà id_giao_dich_thanh_toan trỏ tới; null thì "Chưa thanh toán"), mã giao dịch cổng (ma_giao_dich_cong của dòng đó; null thì "Chưa có"), tên cổng (cong_thanh_toan.ten, C11: "Mã giao dịch VNPay", "Lịch sử giao dịch VNPay", "Máy chủ VNPay").
- Mỗi khóa (thứ tự id dòng chi tiết): id dòng chi tiết, tên và giá đã chụp, nguồn bán, mức chia, người cung cấp nhận, AVA nhận, da_hoan_tien, nguoi_hoan_tien (sqlTenKemDangNhap qua chi_tiet_don_hang.id_quan_tri_vien), tien_do, hoan_duoc, qua_7_ngay.
  - Đơn chưa 'Đã thanh toán': nguồn, mức chia, hai ô tiền, tiến độ đều null (trang hiện "-"); không có nút hoàn tiền.
  - Đã hoàn tiền: người cung cấp nhận 0 (trang hiện "0đ (Đã hoàn tiền)"), AVA nhận 0, tien_do null (không hiện hàng tiến độ), kèm người hoàn tiền.
  - Đã thanh toán, chưa hoàn: tien_do = { so_bai_xong, tong_so_bai, phan_tram, qua_30 }; qua_7_ngay = NOW() >= thời điểm thanh toán + 7 ngày (tính trong SQL); quá thì nút mờ kèm "Đã quá 7 ngày".
- Tiến độ của học viên ở một khóa: tong_so_bai = số bài chưa xóa; so_bai_xong = số bài chưa xóa (đếm mỗi bài một lần) có tien_do_hoc.da_hoc_xong = 1 HOẶC có dòng luot_lam_bai đã hết giờ; phan_tram = FLOOR(so_bai_xong * 100 / tong_so_bai); qua_30 khi so_bai_xong * 10 > tong_so_bai * 3 (số nguyên). Chỉ đọc, không chấm, không xóa lượt. Tiến độ tính theo học viên và khóa, không theo đơn (học viên mua lại sau khi được hoàn thì hai đơn cùng một tiến độ).
- Lịch sử giao dịch: mọi dòng giao_dich_thanh_toan có id_don_hang là đơn này, mới nhất ở trên (thoi_diem_nhan_ket_qua giảm dần, id giảm dần). Mỗi dòng: thời điểm, nguon_den (trang đổi chữ bằng chuNguonDen, C11), ket_qua (chữ đã dựng ở máy chủ, câu U1), so_tien (null thì "-"), ngan_hang (vnp_BankCode, không có thì "-").
- Bảng chữ mã kết quả thanh toán (đặc tả mục 22.4, đã đối chiếu tài liệu VNPay sandbox trang "pay.html"): 00 Thành công; 07 Trừ tiền thành công, giao dịch bị nghi ngờ; 09 Thẻ chưa đăng ký Internet Banking; 10 Xác thực thông tin sai quá 3 lần; 11 Hết hạn chờ thanh toán; 12 Thẻ bị khóa; 13 Sai mã xác thực; 24 Học viên hủy; 51 Không đủ số dư; 65 Vượt hạn mức trong ngày; 75 Ngân hàng đang bảo trì; 79 Sai mật khẩu thanh toán quá số lần; 99 Lỗi khác; mã khác chỉ hiện số mã. Đặc tả khớp tài liệu VNPay, chỉ viết gọn.

### 3.3 Hoàn tiền (POST /api/quan-tri/chi-tiet-don-hang/:id/hoan-tien)
- Một giao dịch (withTransaction):
  1. Đọc thường id khóa và id người cung cấp chủ khóa của dòng chi tiết (chủ khóa không bao giờ đổi). Không có dòng: 404.
  2. Khóa dòng nguoi_cung_cap chủ khóa (FOR UPDATE), cùng thứ tự với Phần 17 và Phần 21 (câu K3).
  3. Khóa dòng chi_tiet_don_hang (FOR UPDATE), đọc kèm trạng thái đơn và cờ "NOW() < thời điểm thanh toán + 7 ngày" tính trong cùng câu.
  4. Kiểm theo thứ tự đặc tả: đơn không 'Đã thanh toán': câu K1; da_hoan_tien = 1: 409 "Khóa học này đã được hoàn tiền."; quá 7 ngày: 409 "Đã quá 7 ngày, không hoàn tiền được.".
  5. UPDATE chi_tiet_don_hang SET da_hoan_tien = 1, id_quan_tri_vien = admin đang làm.
- Trả lại dữ liệu hộp chi tiết của đơn (để trang vẽ lại ngay) hoặc chỉ { ok } rồi trang gọi lại GET (chọn khi code, người dùng không thấy khác).
- Không tạo thông báo, không ghi lịch sử khóa học (đặc tả không có), không đụng ví (ví tự tính lại nhờ SQL_TIEN_NHAN).
- Hai admin bấm cùng lúc: dòng bị khóa nên yêu cầu sau chờ, đọc lại thấy da_hoan_tien = 1 và nhận 409.

## 4. So thiết kế với đặc tả

Làm theo đặc tả (C8, C18), không hỏi:
- Cột "Các khóa trong đơn": thiết kế liệt kê tối đa 2 tên rồi "+1 khóa khác"; đặc tả ghi "tên khóa đầu tiên kèm '+N khóa khác' nếu có". Làm theo đặc tả: đơn 2 khóa hiện "Khóa A" và dòng xám "+1 khóa khác".
- Dòng "Mới nhất ở trên · Bấm vào..." có dấu chấm giữa (C18 cấm): làm "Mới nhất ở trên. Bấm vào một dòng để xem chi tiết" như đặc tả.
- Nút phân trang "‹ Trước", "Sau ›": làm "Trước", "Sau" (C18, PhanTrang đã có).
- Hộp chi tiết trong don_hang.html vẽ khóa đã hoàn vẫn hiện 119.400đ và 79.600đ, không có bảng sổ: làm theo đặc tả và màn don_hang_chi_tiet_don_moi.html ("0đ (Đã hoàn tiền)", "0đ", có bảng "Lịch sử giao dịch VNPay").
- Hàng "Tiến độ học" và nhãn "Đã học quá 30%": thiết kế chưa vẽ, làm theo mô tả chi tiết trong mục 22.4.

Chỗ đặc tả và thiết kế chưa nói: hỏi ở mục 6 (nhóm NGƯỜI DÙNG THẤY).

## 5. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/quan_tri_don_hang/quanTriDonHang.duongDan.js: 3 đường của mục 22.6 (chỉ admin; nhóm /quan-tri đã chặn ở tatCaDuongDan.js).
- quanTriDonHang.kiemTra.js: tu_khoa, trang_thai, trang; id trên địa chỉ (schemaId của Phần 19).
- quanTriDonHang.nhanYeuCau.js: nhận yêu cầu, gọi xử lý, trả kết quả.
- quanTriDonHang.xuLy.js: CHỨC NĂNG danh sách đơn; chi tiết đơn (BƯỚC chuyển hết hạn, đọc đơn, chia tiền từng khóa, tiến độ, sổ giao dịch); hoàn tiền (BƯỚC 1 tìm dòng, BƯỚC 2 khóa dòng, BƯỚC 3 kiểm, BƯỚC 4 ghi); DÙNG CHUNG: câu báo, bảng chữ mã kết quả.
- backend/tests/phan_22_quan_tri_don_hang.test.js.

Sửa:
- chuc_nang/tatCaDuongDan.js: gắn chức năng mới.
- lib/maDon.js: hàm tách mã đơn hiển thị AVA-yymmdd-nnnn thành { id, ngay } (câu K10).
- repositories/donHangRepository.js: đếm theo năm lựa chọn và lấy một trang cho admin (kèm tìm); đọc một đơn cho hộp admin.
- repositories/chiTietDonHangRepository.js: xuất SQL_TIEN_NHAN để dùng lại; các khóa của đơn kèm người hoàn tiền và cờ 7 ngày; đọc chủ khóa của một dòng; khóa dòng để hoàn tiền; ghi hoàn tiền.
- repositories/tienDoHocRepository.js: tiến độ của một học viên ở nhiều khóa một lần (đếm cả lượt hết giờ).
- repositories/luotLamBaiRepository.js: tách đoạn SQL "lượt đã hết giờ" dùng chung, layTheoBai dùng lại (câu K6).
- repositories/giaoDichThanhToanRepository.js: các dòng sổ của một đơn, chỉ lấy vài ô của du_lieu_goc.
- repositories/nguoiCungCapRepository.js: khóa dòng người cung cấp theo id (nếu chưa có hàm dùng được của Phần 17).
- constants/nghiepVu.js: không sửa. Khi code thấy đã có sẵn TIEN_DO_HOAN_TIEN_TOI_DA = 30 (mốc 30% của hoàn tiền) nên dùng lại hằng này, không thêm MOC_HOC_QUA_PHAN_TRAM (câu K9); so so_bai_xong * 100 > tong_so_bai * 30, toàn số nguyên, cùng kết quả với "x 10 > y x 3".
- tests/troGiup.js: không cần sửa (ghi chú đơn và dòng sổ thêm thẳng trong file kiểm thử Phần 22).
- docs/dac_ta/phan_22_quan_tri_don_hang.md (mục 22.4 dòng "Người hoàn tiền", 22.5, 22.8 theo câu trả lời), docs/kiem_thu/phan_22_quan_tri_don_hang.md (P22-04, P22-06 kiểm người hoàn tiền; P22-07 câu của K1; P22-11 thêm dòng người hoàn tiền), Phần chung C10 (dòng "Người hoàn tiền" thêm vào danh sách chỗ hiện "Họ tên (tên đăng nhập)") và C17 (không lưu ngày giờ hoàn tiền) ở cả CLAUDE.md và docs/dac_ta/phan_00_chung.md.
- backend/CLAUDE.md: thêm chức năng quan_tri_don_hang vào danh sách.

Kiểm thử tự động của đợt 1 (mỗi ca tự tạo học viên, người cung cấp, khóa, đơn, dòng sổ của riêng mình, tên có tiền tố riêng; ca "quá 7 ngày" dùng taoDonHang(..., { ngayThanhToanTruoc: 8 }) trong ava_test; số đếm so theo hiệu trước và sau khi tạo dữ liệu, hoặc tìm theo tiền tố riêng, vì các file chạy trước cũng tạo đơn):
- P22-01 danh sách, số đếm năm lựa chọn, thứ tự, khóa đầu kèm "+N", 20 dòng mỗi trang và trang 2.
- P22-02 tìm mã đơn (cả chữ thường nếu câu U4 chọn vậy; mã đúng id sai ngày ra 0), "hv0" theo tiền tố riêng, "gmail.com".
- P22-03 đơn chờ lùi 31 phút thành 'Hết hạn' trong danh sách.
- P22-04 hộp đơn đã thanh toán: hồ sơ hiện tại, ghi chú, chia tiền 269.100/29.900 và 270.000/180.000, ngày thanh toán, mã giao dịch, sổ 2 dòng mới nhất trên, "00 - Thành công", "91 - Không tìm thấy giao dịch", ngân hàng hoặc null.
- P22-05 đơn Thất bại: ô chia tiền null, không hoàn được, ngày thanh toán và mã giao dịch null, dòng chữ ký sai có "(chữ ký không hợp lệ)".
- P22-06 hoàn tiền K1: da_hoan_tien 1, id_quan_tri_vien, người hoàn tiền "Họ tên (tên đăng nhập)" của admin, 0 và 0, mất quyền học K1 (GET trang học 404 CAN_MUA_KHOA_HOC), còn học K2, đánh giá K1 không hiện, ví người cung cấp K1 tính 0.
- P22-07 đã hoàn 409, quá 7 ngày 409, đơn Thất bại theo câu K1, id không có 404; dữ liệu không đổi.
- P22-08 hai admin (admin thứ hai tạo bằng troGiup.taoAdmin) gửi đồng thời: một 200, một 409 "Khóa học này đã được hoàn tiền."; chạy thử nhiều lần như Phần 21 trước khi chốt.
- P22-09 mua lại K1 sau hoàn tiền: học được, đánh giá cũ hiện lại.
- P22-10 khách 401; học viên, người cung cấp 403 ở cả ba đường.
- P22-12 khóa 23 bài chưa xóa và 1 bài đã xóa: 7/23 (30%, qua_30) và 6/23 (26%, không cờ); hoàn tiền học viên 7/23 vẫn 200.
- P22-13 lượt còn giờ 6/23; lùi thoi_diem_bat_dau 11 phút thì 7/23 có cờ; thêm dòng da_hoc_xong của chính bài đó vẫn 7/23; luot_lam_bai và tien_do_hoc không đổi sau khi admin xem.
- P22-14 đơn Chờ thanh toán, Thất bại: không có tiến độ, không hoàn được; Đ1 sau khi hoàn K2: K2 không có tiến độ, K1 có.
- Ca thêm (câu K3): hoàn tiền đúng lúc người cung cấp chủ khóa gửi yêu cầu rút (không 500, ví không âm).

### Đợt 2 (trang "Đơn hàng")
Tạo mới:
- frontend/src/api/quanTriDonHang.js: 3 hàm gọi máy chủ.
- utils/quanTriDonHang.js và quanTriDonHang.test.js (vitest, hàm thuần): năm lựa chọn lọc và đơn vị dòng dưới bảng, đọc tham số trên địa chỉ, dựng địa chỉ trang, chữ "+N khóa khác", chữ tiến độ "7/23 bài (30%)", chữ ô tiền ("0đ (Đã hoàn tiền)", "-").
- pages/quan_tri/quan_tri_don_hang/TrangQuanTriDonHang.jsx và .css: tiêu đề "Đơn hàng", ô tìm, năm nút lọc kèm số, dòng "Mới nhất ở trên. Bấm vào một dòng để xem chi tiết", bảng 6 cột (bấm cả dòng mở hộp), PhanTrang. Mở lần đầu hiện khung chờ; đổi từ khóa, bộ lọc, trang thì bảng cũ hơi mờ tới khi có bảng mới.
- cac_phan/HopChiTietDonHang.jsx: hộp "Chi tiết đơn hàng" như thiết kế, khung các khóa (bốn ô, hàng "Tiến độ học", nhãn "Đã học quá 30%" nền #F8D9D4 chữ #8A2A1F 12px, nhãn "Đã hoàn tiền", dòng người hoàn tiền, nút "Hoàn tiền" viền đỏ hoặc mờ kèm "Đã quá 7 ngày"), ba dòng ngày và mã giao dịch, bảng "Lịch sử giao dịch VNPay", nút "Đóng" và nút ✕; khung chờ trong hộp khi đang tải; hộp dài thì cuộn bên trong.
- cac_phan/HopHoanTien.jsx: hộp "Hoàn tiền khóa học này?", nút "Hủy" và "Hoàn tiền" (câu U7).
- cac_phan/ManChoQuanTriDonHang.jsx: khung chờ (KhoiCho) đúng hình bảng.

Sửa:
- router/AppRouter.jsx: trang mới tải khi cần (taiKhiCan), bỏ "don-hang" khỏi danh sách trang tạm TRANG_QUAN_TRI.
- Màn 375px: bảng kéo ngang bên trong khung (khung-bang-qt), ô tìm và nút lọc xuống dòng; trong hộp, bốn ô xếp 2 cột, hàng tiến độ vẫn nằm riêng dưới bốn ô, bảng sổ kéo ngang bên trong.

Bấm tay của đợt 2 (dữ liệu bằng nút thật, không chạy SQL):
- P22-11 trang, tìm, lọc, hộp chi tiết, hộp hoàn tiền, "Đã ghi nhận hoàn tiền", nhãn "Đã hoàn tiền" và dòng người hoàn tiền; so với thiet_ke/quan_tri_don_hang/ ở 1280px, 768px, 375px. Phần "Đã quá 7 ngày": nếu lúc bấm tay đã qua 08/12/2026 14:18 thì bấm luôn với đơn AVA-261201-0001; chưa qua thì chuyển vào nhóm "Chờ ngày 08/12/2026".
- P22-15 hàng tiến độ: đơn trên 30% có nhãn; đơn mới học 1/5 bài không có nhãn; đơn Thất bại, Hết hạn hiện "-"; khóa đã hoàn không có hàng tiến độ; nút "Hoàn tiền" vẫn bấm được khi có nhãn; 375px.
- Nhóm "Chờ Phần 22" trong cho_bam_tay.md: P16-05 (hoàn tiền), P13-28 (cần đơn 2 khóa mới), P17-14 (hoàn tiền), P15-11 (trang).
- P01-19 (trang mới không có chân trang), CTM-01 (khung chờ, mờ dần, gói tải khi cần).

### Đợt 3 (chốt)
- frontend/CLAUDE.md (api mới), backend/CLAUDE.md (soát lại), docs/kiem_thu/cho_bam_tay.md (xóa dòng đã đạt, xóa tiêu đề "Chờ Phần 22" khi hết, thêm dòng còn chờ), cập nhật mục 1 của file này.
- Chạy lại toàn bộ: npm test backend, vitest, lint hai bên, npm run build.

## 6. Câu hỏi và câu trả lời

Người dùng trả lời ngày 07/12/2026:
- NGƯỜI DÙNG THẤY: U1 a; U2 a (số trên nút tính theo từ khóa đang tìm); U3 a (theo thiết kế); U4 đồng ý; U5 a (ô "Người hoàn tiền" cùng kiểu ô "Tiến độ học"); U6 a (hiện "-"); U7 b (thêm dòng "Khóa học: [tên], [giá]" trong hộp hoàn tiền, ghi vào đặc tả 22.5 và 22.8); U8 đồng ý; U9 a (ẩn khối khi chưa có dòng sổ); U10 đồng ý; U11 đồng ý.
- KỸ THUẬT: K1 đến K11 đồng ý hết, nhất là K3 (khóa dòng người cung cấp, thêm ca chạy song song: P22-16). K9 làm khác kế hoạch một chút: dùng lại hằng có sẵn TIEN_DO_HOAN_TIEN_TOI_DA thay vì thêm hằng mới.
- K4 chốt khi code: đường hoàn tiền trả lại dữ liệu hộp chi tiết của đơn để trang vẽ lại ngay.
- Việc chỉ xem thêm: 28 dòng "Kiểm tra lại" sai chữ ký của đơn 3 trong database ava. Kết quả: du_lieu_goc của cả 28 dòng chỉ có vnp_ResponseCode 99 và vnp_Message "Unexpected error", không có vnp_SecureHash, nên hàm kiểm chữ ký trả "không hợp lệ" là đúng; nhận trong khoảng 01/12/2026 14:40:29 đến 14:42:48 (25 dòng trong khoảng 23 giây, do bấm nhiều lần). Phần 13 chạy đúng thiết kế, không sửa code.

- Soát nút "Kiểm tra lại thanh toán" của Phần 13 trước đợt 2 (chỉ đọc, 07/12/2026), không thấy lỗi:
  - Yêu cầu querydr đủ 9 ô bắt buộc; vnp_TransactionDate lấy cùng cột ngay_gui_cong_thanh_toan đã gửi làm vnp_CreateDate lúc thanh toán; hai ngày dạng yyyyMMddHHmmss giờ +07:00 từ MySQL; vnp_RequestId 32 ký tự mỗi lần mới; chuỗi ký của yêu cầu và của câu trả lời đúng thứ tự trường trong tài liệu VNPay, nối bằng "|", HMAC SHA512. VNP_API_URL đúng máy sandbox và đường /merchant_webapi/api/transaction (chỉ so đúng sai, không in giá trị).
  - 5 dòng "Trình duyệt" đều đúng chữ ký, tức khóa bí mật và mã website đúng.
  - Chỗ lệch nhỏ: tài liệu ghi vnp_IpAddr là địa chỉ của máy chủ gọi API, code gửi địa chỉ của học viên bấm nút (trên máy cá nhân thường là 127.0.0.1). Chưa sửa, ghi ở mục "Đề xuất" của báo cáo.
  - Nút mờ trong lúc chờ; trang không tự gửi lại; máy chủ không giới hạn số lần bấm (đúng đặc tả 13.8). 25 dòng trong 23 giây là do bấm tay liên tục, mỗi lần VNPay trả lời nhanh.
  - 4 đơn đã thanh toán đều được xác nhận qua nguồn "Trình duyệt"; chưa có dòng "Máy chủ VNPay" và chưa có dòng "Kiểm tra lại" nào thành công.

Các câu hỏi gốc:

### [NGHIỆP VỤ]
Không có. Các điều kiện hoàn tiền, mốc 30%, cách tính tiến độ và hệ quả đều đã có trong đặc tả; các chỗ còn lại chỉ là chữ hiển thị hoặc cách làm bên trong.

### [NGƯỜI DÙNG THẤY]
- U1. Cột "Kết quả" của dòng "Kiểm tra lại". Đặc tả: lấy trạng thái giao dịch trong du_lieu_goc, mã 91 là "91 - Không tìm thấy giao dịch". Nhưng VNPay có hai bảng mã khác nhau cho lệnh tra cứu: mã trả lời của lệnh (vnp_ResponseCode: 00 Yêu cầu thành công, 02 Mã định danh kết nối không hợp lệ, 03 Dữ liệu gửi sang không đúng định dạng, 91 Không tìm thấy giao dịch, 94 Yêu cầu trùng lặp, 97 Chữ ký không hợp lệ, 99 Lỗi khác) và trạng thái giao dịch (vnp_TransactionStatus, chỉ có khi mã trả lời là 00: 00 Thành công, 01 Chưa hoàn tất, 02 Giao dịch bị lỗi, 04 Giao dịch đảo, 07 Giao dịch bị nghi ngờ gian lận...). 28 dòng thật của đơn 3 là mã trả lời 99, không có trạng thái giao dịch.
  - Cách a: mã trả lời 00 thì hiện trạng thái giao dịch theo bảng trạng thái (00 Thành công, 01 Chưa hoàn tất, 02 Giao dịch bị lỗi, 04 Giao dịch đảo, 07 Giao dịch bị nghi ngờ gian lận, mã khác chỉ số); mã trả lời khác 00 thì hiện mã trả lời theo bảng tra cứu (91 Không tìm thấy giao dịch, 94 Yêu cầu trùng lặp, 97 Chữ ký không hợp lệ, 99 Lỗi khác, mã khác chỉ số). Ví dụ 28 dòng thật: "99 - Lỗi khác (chữ ký không hợp lệ)".
  - Cách b: chỉ hiện số mã (không chữ) cho mọi dòng "Kiểm tra lại" trừ 91.
  - Đề xuất: a, vì đúng tài liệu VNPay và admin đọc hiểu được; chữ viết gọn kiểu đặc tả. Ghi bảng này vào mục 22.4.
  - Người dùng có thấy khác không: Có.
- U2. Số trên năm nút lọc khi đang tìm. a: số tính theo từ khóa đang tìm (gõ "an01" thì "Tất cả 2, Đã thanh toán 2...", số của nút đang chọn bằng số "trên N" ở dòng dưới bảng); b: số luôn là tổng toàn bộ, không theo từ khóa. Đề xuất a, vì số luôn khớp với bảng đang thấy. Người dùng có thấy khác không: Có.
- U3. Dòng dưới bảng và bảng trống. Thiết kế đổi chữ theo bộ lọc ("Hiển thị 1-4 trên 4 đơn hàng đã thanh toán (20 dòng mỗi trang)", "Hiển thị 0 đơn hàng chờ thanh toán (20 dòng mỗi trang)") và bảng trống của "Chờ thanh toán" có câu giữa bảng "Chưa có đơn hàng nào đang chờ thanh toán."; đặc tả chỉ ghi mẫu "Hiển thị 1-9 trên 9 đơn hàng (20 dòng mỗi trang)".
  - Cách a: dòng dưới bảng đổi đơn vị theo bộ lọc như thiết kế (đơn hàng, đơn hàng đã thanh toán, đơn hàng chờ thanh toán, đơn hàng thất bại, đơn hàng hết hạn; giống Phần 19). Bảng trống: dùng câu của thiết kế cho "Chờ thanh toán" và cùng mẫu cho bốn lựa chọn kia ("Chưa có đơn hàng nào.", "Chưa có đơn hàng nào đã thanh toán.", "Chưa có đơn hàng nào thất bại.", "Chưa có đơn hàng nào hết hạn."); đang tìm mà không ra thì không hiện câu giữa bảng, chỉ dòng "Hiển thị 0 ...".
  - Cách b: như Phần 21: dòng dưới bảng luôn "đơn hàng", bảng trống không có câu nào.
  - Đề xuất a, vì gần thiết kế nhất; ghi các câu vào mục 22.3 và 22.8. Người dùng có thấy khác không: Có.
- U4. Ô tìm mã đơn: nhận cả chữ thường ("ava-261201-0001") và dấu cách hai đầu; mã đúng dạng mà không có đơn (sai id hoặc sai ngày) thì ra 0 đơn; gõ một phần mã ("AVA-2612") không tính là mã nên tìm như chữ thường trong tên đăng nhập, Gmail (thường ra 0). Đề xuất như vậy. Người dùng có thấy khác không: Có.
- U5. Chỗ đặt dòng người hoàn tiền (khóa đã hoàn). a: một hàng riêng dưới bốn ô, đúng chỗ hàng "Tiến độ học" của khóa chưa hoàn, cùng kiểu ô: nhãn nhỏ xám "Người hoàn tiền", dưới là chữ đậm "Nguyễn Văn An (anv01)"; b: dòng chữ nhỏ xám "Người hoàn tiền: Nguyễn Văn An (anv01)" ngay dưới nhãn "Đã hoàn tiền" ở góc phải. Đề xuất a, vì cùng kiểu với bốn ô và hàng tiến độ, màn hẹp không bị chật ở góc phải; dấu hai chấm trong "Người hoàn tiền: ..." chỉ là cách viết trong đặc tả (như "Tiến độ học: ..."). Người dùng có thấy khác không: Có.
- U6. Họ tên, số điện thoại trống trong hộp chi tiết (học viên chưa điền hồ sơ). a: hiện "-" (như Phần 21 câu U9), ô "Họ tên" chỉ có họ tên như thiết kế; b: ô "Họ tên" hiện "Họ tên (tên đăng nhập)" theo C10, trống thì tên đăng nhập. Đề xuất a, vì nhãn ô là "Họ tên", tên đăng nhập đã có ở dòng trong bảng ngay bên dưới hộp. Người dùng có thấy khác không: Có.
- U7. Hộp "Hoàn tiền khóa học này?": thiết kế chỉ có tiêu đề và hai nút, không ghi khóa nào. Đơn nhiều khóa thì admin dễ nhầm. a: giữ đúng thiết kế; b: thêm một dòng "Khóa học: [tên khóa], [giá]" dưới tiêu đề (giống dòng "Tài khoản:" admin đã chọn thêm ở Phần 21). Đề xuất b, ghi vào mục 22.5 và 22.8. Người dùng có thấy khác không: Có.
- U8. Sau khi bấm "Hoàn tiền" trong hộp xác nhận: nút mờ trong lúc gửi; thành công thì đóng hộp xác nhận, ô thông báo nhỏ "Đã ghi nhận hoàn tiền", hộp chi tiết vẫn mở và vẽ lại (nhãn "Đã hoàn tiền", "0đ (Đã hoàn tiền)", "0đ", người hoàn tiền, mất hàng tiến độ). 409 (đã hoàn, quá 7 ngày): đóng hộp xác nhận, ô thông báo nhỏ màu đỏ đúng câu máy chủ, tải lại hộp chi tiết (như Phần 21 câu U4). Đề xuất như vậy. Người dùng có thấy khác không: Có.
- U9. Bảng "Lịch sử giao dịch VNPay" khi đơn chưa có dòng sổ nào (đơn hết hạn mà học viên không quay về từ VNPay): a: ẩn cả khối (thiết kế vẽ hộp đơn hết hạn, thất bại không có khối này); b: hiện tiêu đề và câu "Chưa có giao dịch." (câu mới). Ô "Số tiền" null (28 dòng thật của đơn 3) hiện "-". Đề xuất a. Người dùng có thấy khác không: Có.
- U10. Cách dùng như trang Người dùng (Phần 21): tự tìm khi ngừng gõ khoảng 0,4 giây, bảng cũ hơi mờ tới khi có bảng mới; ghi tu_khoa, trang_thai, trang lên địa chỉ trang; hộp chi tiết không ghi lên địa chỉ (tải lại trang thì hộp đóng); trong lúc hộp đang tải thì hiện khung chờ trong hộp. Đề xuất như vậy. Người dùng có thấy khác không: Có.
- U11. Khóa không còn bài chưa xóa nào (rất hiếm): hàng tiến độ hiện "0/0 bài (0%)", không có nhãn. Đề xuất như vậy. Người dùng có thấy khác không: Có.

### [KỸ THUẬT]
- K1. Gọi thẳng API hoàn tiền cho dòng của đơn chưa 'Đã thanh toán' (trang không có nút này): a: 409 mã DON_CHUA_THANH_TOAN câu "Đơn hàng chưa thanh toán, không hoàn tiền được." (ghi vào 22.5, 22.8 và P22-07); b: 404 câu chung. Đề xuất a, vì đúng nghĩa 409 "trạng thái không cho làm" và kiểm thử có câu cụ thể để so. Người dùng có thấy khác không: Không (chỉ gặp khi gọi thẳng API).
- K2. Thứ tự kiểm khi hoàn tiền theo thứ tự đặc tả: không có dòng 404, đơn chưa thanh toán (K1), đã hoàn, quá 7 ngày. Dòng vừa đã hoàn vừa quá 7 ngày nhận "Khóa học này đã được hoàn tiền.". Người dùng có thấy khác không: Không.
- K3. Trong giao dịch hoàn tiền khóa thêm dòng nguoi_cung_cap chủ khóa trước dòng chi_tiet_don_hang, cùng thứ tự với gửi yêu cầu rút (Phần 17) và khóa tài khoản (Phần 21). Lý do: hoàn tiền đúng ở giây cuối của 7 ngày trùng lúc người cung cấp gửi yêu cầu rút thì có thể cùng tính lượt đó, ví âm; khóa dòng làm hai việc chạy lần lượt. Thêm một ca kiểm thử chạy song song nhiều lần. Đề xuất làm. Người dùng có thấy khác không: Không.
- K4. Máy chủ trả sẵn: chữ "Kết quả" (bảng mã ở 3.2, U1), cờ hoan_duoc, qua_7_ngay (tính bằng NOW() trong SQL), tien_do kèm qua_30. Trang chỉ định dạng tiền, ngày, mã đơn và đổi nguon_den sang chữ C11 bằng chuNguonDen có sẵn. Người dùng có thấy khác không: Không.
- K5. Hộp chi tiết cũng chạy chuyenDonQuaHan({ idDonHang }) trước khi đọc (đặc tả chỉ ghi cho danh sách), để đơn chờ quá 30 phút mở hộp vẫn thấy "Hết hạn" như ở bảng. Người dùng có thấy khác không: Không (chỉ thấy trạng thái luôn khớp).
- K6. Đoạn SQL "lượt đã hết giờ" tách dùng chung trong luotLamBaiRepository.js; layTheoBai (Phần 8) dùng lại, không đổi kết quả (kiểm lại bằng kiểm thử Phần 8, 15 có sẵn). Tiến độ của một học viên ở mọi khóa trong đơn lấy bằng một câu SQL, mỗi bài đếm một lần. Người dùng có thấy khác không: Không.
- K7. Tên và chỗ đặt file như mục 5: backend/chuc_nang/quan_tri_don_hang (quanTriDonHang.*), frontend pages/quan_tri/quan_tri_don_hang (TrangQuanTriDonHang, cac_phan/HopChiTietDonHang, HopHoanTien, ManChoQuanTriDonHang), api/quanTriDonHang.js, utils/quanTriDonHang.js. Người dùng có thấy khác không: Không.
- K8. Tham số: trang_thai nhận tat-ca, da-thanh-toan, cho-thanh-toan, that-bai, het-han; tu_khoa tối đa 100 ký tự (bằng cột Gmail; ô tìm trên trang cũng chặn 100); sai thì 400 câu chung như Phần 21. Người dùng có thấy khác không: Không.
- K9. Thêm MOC_HOC_QUA_PHAN_TRAM = 30 vào constants/nghiepVu.js; so so_bai_xong * 100 > tong_so_bai * 30, toàn số nguyên (cùng kết quả với "x 10 > y x 3"). Người dùng có thấy khác không: Không.
- K10. Hàm tách mã đơn hiển thị đặt trong lib/maDon.js (nhận chữ thường nếu U4 chọn vậy, phần số 4 đến 10 chữ số), tìm theo id rồi so DATE_FORMAT(ngay_tao, '%y%m%d') trong SQL. Người dùng có thấy khác không: Không.
- K11. Kiểm thử: số đếm so theo hiệu trước và sau khi tạo dữ liệu (các file chạy trước để lại đơn trong ava_test); ca hai admin dùng troGiup.taoAdmin; khóa 23 bài tạo bằng troGiup.taoBaiHoc, bài trắc nghiệm bằng taoBaiTheoLoai. Người dùng có thấy khác không: Không.

## 7. Chỗ cần chú ý
- Giao dịch MySQL đọc theo ảnh chụp lúc đọc thường lần đầu: mọi lần đọc dùng để quyết định hoàn tiền (trạng thái đơn, da_hoan_tien, mốc 7 ngày) phải là đọc có khóa (FOR UPDATE) hoặc đọc sau khi đã khóa dòng.
- Admin xem hộp chi tiết không được chấm hay xóa lượt trắc nghiệm hết giờ (Phần 15 chỉ chấm khi học viên mở lại bài): câu tiến độ chỉ đọc.
- Đơn 'Thất bại', 'Hết hạn' có thể thành 'Đã thanh toán' khi kết quả đến muộn (Phần 13); hộp luôn đọc trạng thái mới nhất, nút hoàn tiền chỉ hiện khi đơn đang 'Đã thanh toán'.
- Không thêm cột nên không có ngày giờ hoàn tiền (thêm vào hạn chế C17 như người dùng dặn).
