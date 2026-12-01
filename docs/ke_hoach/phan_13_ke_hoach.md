# Kế hoạch Phần 13. Đặt hàng, thanh toán qua cổng thanh toán, lịch sử và chi tiết đơn hàng

- Đặc tả: docs/dac_ta/phan_13_dat_hang_thanh_toan.md. Danh sách kiểm thử: docs/kiem_thu/phan_13_dat_hang_thanh_toan.md.
- Màn thiết kế: thiet_ke/dat_hang_thanh_toan/ (11 màn, trừ trang VNPay minh họa không làm) và mục "Lịch sử đơn hàng" trong thiet_ke/ho_so/ho_so_hoc_vien.html.
- Dùng lại: lib/ghiNhoGioiThieu.js (Phần 11, chốt nguồn bán), câu tình trạng khóa của giỏ trong khoaHocRepository.js (Phần 12), đường dẫn /thong-tin-don-hang?khoa=, ?mua_ngay= (Phần 12), mục "Lịch sử đơn hàng" đang tạm trong TrangHoSo (Phần 5), chỗ chừa sẵn việc chạy mỗi phút trong server.js, cách báo thiếu cấu hình của lib/email.js (Phần 3), thanh phân trang PhanTrang, ô thông báo nhỏ useThongBao.
- Ghi chú từ phần trước: kế hoạch Phần 8 (khóa dòng khoa_hoc bằng FOR UPDATE và bỏ khóa đã xóa lúc tạo đơn, câu K6 dưới đây; chụp tên và giá vào chi_tiet_don_hang).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt có trang thì thêm vitest và npm run build), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép giá trị VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_API_URL vào file, báo cáo hay câu trả lời nào.
- Cuối Phần 13: báo nguyên văn các câu đặc tả đã đổi để người dùng dán vào file Word.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ đặt hàng | GET /api/dat-hang/xem-truoc, POST /api/don-hang, dựng đường dẫn VNPay (lib/vnpay.js), báo thiếu cấu hình, việc chạy mỗi phút chuyển đơn hết hạn; kiểm thử P13-01 đến P13-07, P13-18, P13-22 (phần việc chạy mỗi phút), P13-24 (hai đường của đợt này), P13-29 (phần dựng mã gửi VNPay) | Đã xong 01/12/2026 (npm test backend 187/187, lint đạt), người dùng báo đạt; sau đó vnp_OrderInfo cũng bỏ gạch nối |
| 2. Máy chủ nhận kết quả và đơn hàng | GET /api/thanh-toan/vnpay-tra-ve, GET /api/thanh-toan/vnpay-ipn, xử lý kết quả dùng chung (13.6), POST /api/don-hang/:id/kiem-tra-lai (querydr), GET /api/don-hang, GET /api/don-hang/:id; kiểm thử P13-08 đến P13-17, P13-19 đến P13-23, phần còn lại của P13-22, P13-24, P13-29 | Đã xong 01/12/2026 (npm test backend 204/204, lint đạt), người dùng xem; sửa thêm đường trả về theo câu N1 (khách 401, người cung cấp và admin 403, học viên khác 404) và phiên hỏng ở đường trả về coi là khách (P13-30), npm test 205/205 |
| 3. Trang Thông tin đơn hàng và trang kết quả | /thong-tin-don-hang, /thanh-toan/ket-qua ở 1280, 768, 375px; vitest hàm thuần; thanh toán thật trên sandbox (P13-25 đến P13-27) | Đã xong 01/12/2026 (npm test backend 205/205, vitest 97/97, lint hai bên, build đạt), người dùng báo đạt mọi ca bấm tay (ca 12 đã tạo sẵn đơn chờ kiểm tra lại) |
| 4. Lịch sử, chi tiết, kiểm tra lại trên trang và tài liệu | Mục Lịch sử đơn hàng trong hồ sơ, /don-hang/:id, nút "Kiểm tra lại thanh toán", trang hết hạn (P13-28); các ca bấm tay của phần trước; cập nhật tài liệu, cho_bam_tay.md | Đã xong 01/12/2026 (npm test backend 205/205, vitest 97/97, lint hai bên, build đạt), chờ người dùng bấm tay |

## 2. Danh sách file

### Đợt 1 (máy chủ đặt hàng)
Tạo mới:
- backend/chuc_nang/dat_hang/: datHang.duongDan.js, datHang.kiemTra.js, datHang.nhanYeuCau.js, datHang.xuLy.js (xem trước đơn, tạo đơn, chốt nguồn bán).
- backend/chuc_nang/don_hang/donHang.xuLy.js: hàm chuyển đơn quá 30 phút sang 'Hết hạn' cho server.js (đợt 2 thêm các file còn lại của chức năng này).
- backend/lib/vnpay.js: kiểm thiếu cấu hình, mã gửi VNPay, mã hóa và ký tham số, dựng đường dẫn thanh toán (đợt 2 thêm kiểm chữ ký kết quả, querydr, VNPay giả).
- backend/tests/phan_13_dat_hang_thanh_toan.test.js.

Sửa:
- backend/repositories/donHangRepository.js: khóa dòng học viên, chuyển đơn chờ cũ và đơn quá hạn sang 'Hết hạn', thêm đơn và chi tiết, đọc đơn kèm mã đơn và các mốc giờ dạng VNPay.
- backend/repositories/khoaHocRepository.js: các khóa để đặt kèm tình trạng (kể cả khóa đã xóa), có khóa dòng.
- backend/chuc_nang/tatCaDuongDan.js: gắn chức năng dat_hang.
- backend/server.js: việc chạy mỗi phút.
- backend/constants/nghiepVu.js: GHI_CHU_DON_TOI_DA = 500, HAN_KIEM_TRA_LAI_GIO = 24, CHO_VNPAY_GIAY = 10.
- backend/scripts/kiemThu.js: đặt 4 biến VNP_ giả để kiểm thử không dùng khóa thật trong backend/.env.
- docs/dac_ta/phan_13_dat_hang_thanh_toan.md mục 13.5, 13.6 và docs/kiem_thu/phan_13_dat_hang_thanh_toan.md (P13-03, P13-11, thêm P13-29): vnp_TxnRef là mã đơn bỏ gạch nối.

Khác kế hoạch ban đầu (đợt 1): thêm backend/lib/maDon.js (dựng mã đơn AVA-yymmdd-nnnn từ id và phần ngày do MySQL trả, bỏ gạch nối thành mã gửi VNPay; Phần 22 dùng lại), phần ngày lấy bằng DATE_FORMAT nên vẫn đúng giờ MySQL. Nhóm /dat-hang và /don-hang chặn vai trò ở tatCaDuongDan.js nên GET /api/don-hang của người cung cấp, admin đã trả 403 ngay từ đợt 1. POST /api/don-hang thành công trả 201 như các đường tạo mới khác. Đường đi từ "Mua ngay" (tu = "mua_ngay") chỉ nhận đúng một khóa. Thiếu cấu hình VNPay trả 500 (như email Phần 3), kiểm cả 4 dòng VNP_.

### Đợt 2 (máy chủ nhận kết quả và đơn hàng)
Tạo mới:
- backend/chuc_nang/thanh_toan/: thanhToan.duongDan.js, thanhToan.nhanYeuCau.js, thanhToan.xuLy.js (hai đường VNPay gọi về, xử lý kết quả dùng chung cho ba nguồn).
- backend/chuc_nang/don_hang/: donHang.duongDan.js, donHang.kiemTra.js, donHang.nhanYeuCau.js (lịch sử, chi tiết, kiểm tra lại).
- backend/repositories/giaoDichThanhToanRepository.js: thêm dòng sổ kết quả thanh toán, làm sạch trước khi ghi.

Sửa: lib/vnpay.js, donHang.xuLy.js, donHangRepository.js, gioHangRepository.js (xóa các khóa của đơn khỏi giỏ), tatCaDuongDan.js, tests/troGiup.js (ký tham số giả), file kiểm thử Phần 13.

Khác kế hoạch ban đầu (đợt 2): thêm thanh_toan/thanhToan.kiemTra.js (chỉ giữ tham số vnp_, không chặn thiếu tham số vì mọi kết quả đều ghi sổ); lib/maDon.js thêm hàm đọc mã gửi VNPay; heThongRepository.js thêm giờ MySQL dạng yyyyMMddHHmmss cho vnp_CreateDate của querydr. Không sửa tests/troGiup.js: hàm ký tham số giả, câu trả lời querydr giả nằm trong file kiểm thử Phần 13 (chỉ phần này dùng). vnp_OrderInfo của querydr là "Kiem tra don hang " + mã bỏ gạch nối. GET /api/don-hang trả { don_hang, tong, trang }; GET /api/don-hang/:id và dữ liệu đơn ở trang kết quả cùng một dạng (ma_don, trang_thai, ngay_tao, ngay_thanh_toan, ten_cong, ma_giao_dich_cong, nguoi_dat, ghi_chu, khoa_hoc kèm gia, da_hoan_tien, anh_bia, tong_tien, co_kiem_tra_lai). Kiểm tra lại đơn không đủ điều kiện: 409 ma KHONG_KIEM_TRA_LAI (trang không hiện câu, câu U5). Số tiền ghi sổ chia 100 bằng cách bỏ hai chữ số 0 cuối (giữ đúng số lớn); không chia hết 100 thì so_tien NULL.

### Đợt 3 (trang Thông tin đơn hàng và trang kết quả)
Tạo mới:
- frontend/src/api/datHang.js, api/thanhToan.js, api/donHang.js.
- frontend/src/pages/hoc_vien/dat_hang_thanh_toan/: TrangThongTinDonHang.jsx, .css; TrangKetQuaThanhToan.jsx, .css.
- frontend/src/pages/hoc_vien/dat_hang_thanh_toan/cac_phan/KhoiKhoaTrongDon.jsx: danh sách khóa và tổng tiền (trang kết quả, trang chi tiết dùng chung).
- frontend/src/components/hien_thi/NhanTrangThaiDon.jsx, .css: nhãn màu trạng thái đơn (Phần 22 dùng lại).
- frontend/src/utils/donHang.js, .test.js: hàm thuần (đọc ?khoa=, ?mua_ngay=, tính lại tổng tiền sau 409, câu "Giá đã đổi...").

Sửa: frontend/src/router/AppRouter.jsx (hai đường mới).

Sửa trước đợt 3 (người dùng yêu cầu sau đợt 2): backend/chuc_nang/thanh_toan/thanhToan.xuLy.js (đường trả về: xử lý đơn trước, rồi khách 401, người cung cấp và admin 403, học viên không phải chủ đơn 404); backend/middleware/auth.js (riêng đường /api/thanh-toan/vnpay-tra-ve: phiên bị khóa hoặc đăng nhập nơi khác thì xóa cookie, coi là khách; các đường khác giữ luật C4); kiểm thử P13-16 sửa, thêm P13-30; đặc tả 13.7 và danh sách kiểm thử ghi theo.

Khác kế hoạch ban đầu (đợt 3): thay KhoiKhoaTrongDon.jsx bằng ba file cac_phan/KhungThongTinDon.jsx, .css (khung xám nhạt, danh sách khóa, tổng tiền; trang chi tiết đợt 4 dùng lại), cac_phan/DongThongTin.jsx (dòng nhãn - giá trị, trống thì "Chưa có"), cac_phan/ManKetQuaThanhToan.jsx (thân trang kết quả theo 4 trường hợp; mỗi file một component). Thêm components/hien_thi/AnhBiaNho.jsx, .css (ảnh bìa nhỏ hoặc khối trang trí theo id khóa, cỡ 72x54 và 84x56). styles/variables.css thêm 5 màu của dải vàng và vòng ngoài biểu tượng. api/donHang.js mới có layChiTietDon (trang kết quả ?don=); lịch sử, kiểm tra lại thêm ở đợt 4. Trang kết quả gọi lại người xem sau khi thanh toán thành công để số trên biểu tượng giỏ đúng. Trang Thông tin đơn hàng mở lại nút "Thanh toán" khi trình duyệt khôi phục trang cũ lúc bấm "Quay lại" từ VNPay. Nút "Kiểm tra lại thanh toán" ở trang hết hạn làm ở đợt 4 cùng Lịch sử đơn hàng.

### Đợt 4 (lịch sử, chi tiết, kiểm tra lại trên trang và tài liệu)
Tạo mới:
- frontend/src/pages/hoc_vien/dat_hang_thanh_toan/TrangChiTietDonHang.jsx, .css; cac_phan/DaiKiemTraLai.jsx.
- frontend/src/pages/chung/ho_so/cac_phan/MucLichSuDonHang.jsx (hồ sơ là trang chung).
- frontend/src/hooks/useKiemTraLai.js (lịch sử và trang hết hạn dùng chung).

Sửa: AppRouter.jsx (/don-hang/:id), TrangHoSo.jsx, .css (thay mục tạm), TrangKetQuaThanhToan.jsx (nút kiểm tra lại ở trang hết hạn).

Tài liệu: docs/kiem_thu/cho_bam_tay.md, backend/CLAUDE.md, frontend/CLAUDE.md (ghi rõ thư mục trang dat_hang_thanh_toan khác tên ba thư mục backend, câu K2), docs/ban_do_du_an.md, docs/tra_cuu_chuc_nang.md; đặc tả và danh sách kiểm thử Phần 13 ghi thêm các câu trả lời ở mục 4; đổi "…" ở 4 dòng kỹ thuật của đặc tả (13.5, 13.6, 13.7) thành "...".

Không đụng tới: giỏ hàng, chi tiết khóa học, middleware, config.js, file SQL.

Câu trả lời sau đợt 3 (01/12/2026): cookie hỏng khi quay về từ VNPay chọn (b): contexts/AuthProvider.jsx giữ đường dẫn quay lại khi bị đẩy về đăng nhập lúc đang ở /thanh-toan/ket-qua; ngoại lệ C4 ghi thêm vào C4 của docs/dac_ta/phan_00_chung.md, CLAUDE.md và mục 5 backend/CLAUDE.md. Sửa ngoài Phần 13: khung chuyên gia ở trang chủ hiện họ tên một dòng, "N học viên" một dòng (TrangChu.jsx, TrangChu.css; đặc tả phan_09 dòng 30, 32 và kiểm thử P09 dòng 76).

Khác kế hoạch ban đầu (đợt 4): DaiKiemTraLai.jsx, .css đặt ở components/hien_thi (hai trang ở hai thư mục khác nhau cùng dùng: mục Lịch sử ở pages/chung/ho_so và trang hết hạn). Thêm cac_phan của hồ sơ MucLichSuDonHang.css. GET /api/don-hang trả thêm ten_cong (chữ "VNPay" của dải "Đang kiểm tra với VNPay", sửa P13-23). DongThongTin.jsx thêm khiTrong ("Chưa thanh toán"). TrangKetQuaThanhToan.jsx đọc lại đơn khi chuyển tới đúng địa chỉ ?don=<id> đang mở (sau khi kiểm tra lại thành công ở trang hết hạn) và bỏ qua lỗi 401 về muộn khi trang đã đóng. variables.css thêm --mau-loi-dai-vien. Hàng bảng lịch sử đổi nền khi rê chuột như thiết kế nhưng không bấm cả hàng (chỉ "Xem chi tiết").

## 3. VNPay 2.1.0 và ký hiệu cấm

### Đối chiếu tài liệu VNPay (đọc ngày 01/12/2026 trên sandbox.vnpayment.vn: trang pay, querydr và refund, bảng mã lỗi, vnpay-demo)
- Làm theo tài liệu: tham số thanh toán như 13.5; ngày dạng yyyyMMddHHmmss giờ +7 (lấy bằng DATE_FORMAT của MySQL); chữ ký xếp tên tăng dần, nối tên=giá_trị&..., giá trị mã hóa như urlencode của mẫu PHP, Java (dấu cách thành +), HMAC SHA512 viết hex; kết quả bỏ vnp_SecureHash, vnp_SecureHashType rồi tính lại. Mẫu Node.js của VNPay không mã hóa giá trị, khác mẫu PHP, Java; làm theo PHP, Java và đặc tả.
- querydr: POST JSON tới VNP_API_URL. Chuỗi ký yêu cầu: RequestId|Version|Command|TmnCode|TxnRef|TransactionDate|CreateDate|IpAddr|OrderInfo. Chuỗi kiểm câu trả lời: ResponseId|Command|ResponseCode|Message|TmnCode|TxnRef|Amount|BankCode|PayDate|TransactionNo|TransactionType|TransactionStatus|OrderInfo|PromotionCode|PromotionAmount. vnp_RequestId chuỗi ngẫu nhiên 32 ký tự; vnp_OrderInfo "Kiem tra don hang " + mã đơn.
- Cần người dùng kiểm lại khi thử sandbox thật: thuật toán ký querydr (tài liệu không ghi rõ, dùng HMAC SHA512, trường vắng là chuỗi rỗng); kiểm chữ ký kết quả có tính cả tham số rỗng (giống mẫu PHP). vnp_OrderInfo dùng mã bỏ gạch nối (người dùng chốt sau đợt 1) nên chỉ còn chữ, số và dấu cách.
- Message của IPN theo đặc tả ("Invalid amount", "Unknown error"); tài liệu ghi "invalid amount", "Unknow error", VNPay chỉ đọc RspCode.
- vnp_TxnRef: tài liệu ghi chỉ chữ và số, nên gửi mã đơn bỏ gạch nối (mục 4, câu thêm của người dùng).
- Đăng ký sandbox: https://pay.vnpaytest.vn/dev-registration. Thẻ thử (https://sandbox.vnpayment.vn/apis/vnpay-demo/): ngân hàng NCB, số thẻ 9704198526191432198, tên NGUYEN VAN A, ngày phát hành 07/15, OTP 123456.

### Ký hiệu cấm (Phần chung C18)

| Chỗ | Thiết kế hoặc đặc tả | Khi code |
| --- | --- | --- |
| Dải đầu mục Lịch sử đơn hàng (kiem_tra_lai_dang_kiem_tra.html) | "Đang kiểm tra với VNPay…" | "Đang kiểm tra với VNPay" |
| Menu Danh mục (mọi màn) | "Xem tất cả khóa học →" | đầu trang Phần 1 đã bỏ |
| Trang VNPay minh họa | "Đang chờ bạn thanh toán…" | không làm trang này |
| Trang hết hạn | 'Kiểm tra lại thanh toán' (nháy đơn thẳng) | giữ, gõ được từ bàn phím |
| Trang thất bại, hết hạn | "Mã đơn [Mã đơn]" | mã đơn thật |
| Đặc tả 13.5, 13.6, 13.7 (4 dòng kỹ thuật) | "…" | đổi thành "..." ở đợt 4 |

Đặc tả và danh sách kiểm thử trong docs không có ngoặc cong; câu báo đã dùng ngoặc thẳng và [giá cũ], [giá mới].

## 4. Câu trả lời của người dùng (01/12/2026)

### Nghiệp vụ
- N1. Trang kết quả khi người xem không phải chủ đơn: máy chủ luôn xử lý đơn trước. Khách: (c) gửi máy chủ xử lý ngay, rồi chuyển sang đăng nhập và quay lại đúng đường dẫn đó (lần gửi thứ hai sổ thêm một dòng, đơn không đổi). Người cung cấp, admin: (a) gửi máy chủ xử lý rồi hiện 403. Học viên khác: 404 (đặc tả).
- N2 (c). querydr trả kết quả ngoài bảng 13.8: ghi sổ, đơn không đổi. Mã 00 trạng thái 00 mà lệch tiền: câu "VNPay chưa ghi nhận thanh toán cho đơn này. Nếu bạn đã bị trừ tiền, vui lòng liên hệ hỗ trợ ở cuối trang."; mã 94, 99, 02, 03, 97: câu "Không kết nối được với VNPay. Vui lòng thử lại sau ít phút."
- N3 (a). Máy chủ không giới hạn số lần kiểm tra lại. Trang làm mờ mọi nút kiểm tra lại trong lúc đang chờ câu trả lời; mã 94 xử lý theo N2.
- Thêm sau đợt 1 (người dùng chốt): vnp_OrderInfo cũng dùng mã bỏ gạch nối, "Thanh toan don hang AVA2612010001" (sửa đặc tả 13.5, P13-03).
- Thêm (người dùng chốt): vnp_TxnRef gửi mã đơn bỏ gạch nối, ví dụ AVA2612010001; mọi chỗ người dùng thấy vẫn hiện "AVA-261201-0001". Khi nhận kết quả (trả về, IPN, querydr) đọc mã không gạch để tìm đơn theo id, so khớp phần ngày như cũ. ma_don_cong_gui_ve ghi đúng chuỗi VNPay gửi về. Sửa đặc tả 13.5, 13.6, thêm kiểm thử P13-29.

### Người dùng thấy
- U1 (a). Dưới 1024px trang Thông tin đơn hàng xếp chồng: "Thông tin người đặt" trên, "Đơn hàng của bạn" dưới, không dính.
- U2 (a). Trang chi tiết và trang kết quả giữ hàng nhãn trái, giá trị phải, giá trị dài tự xuống dòng; ở 375px dòng khóa gồm ảnh nhỏ và tên, giá xuống dưới tên. Bảng lịch sử dưới 768px: mỗi đơn một thẻ (mã đơn và nhãn trạng thái trên; ngày đặt, khóa học, số tiền giữa; nút dưới).
- U3 (a). Dải vàng đầu khung "Đơn hàng của bạn": lúc mở trang chỉ liệt kê câu bỏ khóa; sau 409 có thêm dòng đầu "Đơn hàng có thay đổi, vui lòng xem lại trước khi thanh toán.". "Giá đã đổi từ ... thành ..." ngay dưới khóa đổi giá.
- U4 (a). Trang kết quả không gọi được máy chủ: bố cục "Thanh toán không thành công" với câu "Không xác nhận được kết quả thanh toán. Nếu bạn đã bị trừ tiền, vui lòng bấm Kiểm tra lại thanh toán ở Lịch sử đơn hàng hoặc liên hệ hỗ trợ.", không có khối đơn hàng.
- U5 (b). Bấm kiểm tra lại khi đơn không còn đủ điều kiện (trang cũ): máy chủ từ chối, trang không hiện câu nào, chỉ tải lại danh sách.
- U6 (a). Lịch sử đơn dùng lại thanh phân trang có sẵn, chỉ hiện khi có từ 2 trang trở lên.
- U7 (đồng ý cả):
  1. Ảnh khóa trong đơn là ảnh bìa hiện tại; chưa có ảnh hoặc khóa đã xóa thì khối trang trí như giỏ.
  2. Tên khóa trong đơn không bấm được.
  3. ?khoa= sai dạng hoặc rỗng: coi như không còn khóa nào (quay về kèm "Các khóa bạn chọn không còn mua được."); id không tồn tại thì bỏ, không báo.
  4. Hồ sơ thiếu họ tên thì ô Họ và tên ghi "Chưa có".
  5. /thanh-toan/ket-qua?don=<id> mà đơn đang "Chờ thanh toán" thì chuyển sang /don-hang/<id>; không có vnp_ lẫn don thì 404.
  6. Nút "Thanh toán" mờ trong lúc đang gửi.
  7. Thiếu cấu hình VNPay: ô thông báo đỏ với câu máy chủ trả, ví dụ "Máy chủ chưa cấu hình VNPay: thiếu dòng VNP_TMN_CODE trong file backend/.env." (như email Phần 3).
  8. Trang hết hạn: câu kết quả ngay dưới nút, cùng kiểu dải với hồ sơ (xanh "Đang kiểm tra với VNPay", vàng "chưa ghi nhận", đỏ lỗi kết nối); thành công thì trang tự đổi thành "Thanh toán thành công".
  9. Mục Lịch sử: kiểm tra lại xong mà chưa thành công thì tải lại danh sách.
  10. Trang kết quả cắt Ghi chú 2 dòng như thiết kế; trang chi tiết hiện đủ.
  11. Đang tải chưa hiện gì; tên thẻ trình duyệt để mặc định.

### Kỹ thuật
- K1 (a). Chia 4 đợt như mục 1.
- K2 (a). Ba thư mục backend dat_hang, thanh_toan, don_hang và lib/vnpay.js. Trang ở frontend/src/pages/hoc_vien/dat_hang_thanh_toan (tên thư mục thiết kế); file api cùng tên ba thư mục backend. Ghi chỗ lệch tên này vào backend/CLAUDE.md, frontend/CLAUDE.md.
- K3. Khi kiểm thử lib/vnpay.js không gọi mạng mà gọi hàm giả do file kiểm thử đặt (ghi lại yêu cầu, trả câu trả lời chọn sẵn hoặc báo hết giờ ngay). scripts/kiemThu.js đặt 4 biến VNP_ giả. P13-18 tạm xóa VNP_TMN_CODE trong cấu hình đang chạy; máy chủ kiểm cấu hình trước khi mở giao dịch nên không có đơn dở.
- K4. Máy chủ tạo mã đơn bằng SQL (đúng cả khi id vượt 9999) và trả sẵn ma_don cho trang. Mã nhận về: tách phần số, tìm đơn theo id, dựng lại mã từ đơn đó rồi so nguyên chuỗi.
- K5 (a). Ghi dòng sổ trước, ngoài giao dịch, rồi mới mở giao dịch xử lý đơn; xử lý đơn lỗi thì đơn hoàn tác, dòng sổ vẫn giữ.
- K6. Tạo đơn: khóa dòng hoc_vien trước (hai thẻ cùng bấm "Thanh toán" không đụng ràng buộc một đơn chờ), rồi khóa các dòng khoa_hoc theo id tăng dần và kiểm lại mọi điều kiện trong giao dịch; khóa đã xóa là "không còn bán". Hoàn tất đơn: chỉ khóa dòng don_hang, hoàn tất cả đơn đúng 13.6 (ghi chú "bỏ khóa đã xóa" của Phần 8 chỉ áp dụng lúc tạo đơn; Phần 8 đã chặn xóa khóa có đơn chưa xong trong 24 giờ).
- K7. Trang kết quả dùng useRef để chỉ gửi đường trả về một lần (StrictMode chạy hai lần ở chế độ chạy thử). Gửi nguyên chuỗi tham số; tham số lặp lại thì coi như chữ ký sai, du_lieu_goc vẫn lưu nguyên văn.
- K8 (a). vnp_IpAddr của querydr là IP học viên đã chuẩn hóa.
- K9. 409 DON_THAY_DOI kèm khoa_hoc, khoa_bi_bo (ly_do 'khong_con_ban' | 'da_so_huu'), doi_gia (gia_cu, gia_moi) cùng cấp loi, ma. Đường trả về trả { ket_qua: 'thanh_cong' | 'that_bai' | 'het_han' | 'khong_xac_nhan', don_hang }. Kiểm tra lại trả 200 { ket_qua, thong_bao } (câu ghép sẵn tên cổng). Mọi chỗ đọc đơn chạy câu chuyển hết hạn cho đơn liên quan trước.

## 5. Bấm tay
- Hướng dẫn gọi tài khoản bằng vai trò (ví dụ "học viên (ví dụ hv01)", "tài khoản người cung cấp chủ khóa (ví dụ ncc01)") và khóa bằng tên. Thử ở 1280, 768, 375px. Có hướng dẫn từng bước thanh toán bằng thẻ thử NCB.
- Ca kiểm tra lại thành công thật: tắt backend ngay trước khi bấm xác nhận OTP trên trang VNPay, bật lại rồi bấm "Kiểm tra lại thanh toán" ở Lịch sử đơn hàng.
- Đưa vào bấm tay Phần 13 (sau khi mua được thật) các ca nhóm "Chờ Phần 13" của cho_bam_tay.md: P08-25 (nút xóa khóa khi có người mua, có đơn chờ), P08-24 (ô "Lý do xóa"), P09-09 (số học viên thật ở trang chủ), P10-09 (sắp "Nhiều học viên nhất"), P10-10 (nhãn "Đã sở hữu" trên thẻ), P11-11 (khung "Đã sở hữu"), P11-03 (học viên đã mua xem khóa bị ẩn), P12-09 (nhãn trong giỏ), P12-11, P12-12 (trang đích "Mua", "Mua ngay"). P11-14 vẫn ở nhóm Chờ Phần 19. P01-19 cho 3 trang mới (đều có chân trang).
