# Kế hoạch Phần 21. Quản trị người dùng: khóa và mở khóa tài khoản

- Đặc tả: docs/dac_ta/phan_21_quan_tri_nguoi_dung.md. Danh sách kiểm thử: docs/kiem_thu/phan_21_quan_tri_nguoi_dung.md.
- Màn thiết kế: thiet_ke/quan_tri_nguoi_dung/nguoi_dung.html (bảng và hộp "Khóa tài khoản này?"), nguoi_dung_mo_khoa.html (hộp "Mở khóa tài khoản này?").
- Dùng lại, không viết bản thứ hai:
  - taoThongBao, cauHeThongAnKhoa, cauGoKhoa, cauTuChoiRutTien (chuc_nang/thong_bao/thongBao.xuLy.js, Phần 18).
  - goVinhVienTrongGiaoDich, chuTrangThai (chuc_nang/quan_tri_khoa_hoc/quanTriKhoaHoc.xuLy.js, Phần 19).
  - lichSuKhoaHocRepo.demLanAn, lichSuKhoaHocRepo.ghiLichSu (Phần 19, C15).
  - HANH_DONG_LICH_SU, BI_AN_BOI, TRANG_THAI_KHOA_HOC, TRANG_THAI_RUT_TIEN, LOAI_THONG_BAO, BIEN_PHAP_BAO_CAO_KHOA_HOC (constants/trangThai.js).
  - canVaiTro chặn nhóm /quan-tri ở tatCaDuongDan.js; withTransaction; loiTaiKhoanBiKhoa và docPhien (middleware/auth.js) đã đẩy người bị khóa ra ở mọi đường (C4).
  - Quyền học (Phần 14), "đánh giá hợp lệ" (Phần 16 mục 16.4), thẻ công khai, ví và gửi yêu cầu rút (Phần 17) đã xét nd.khoa = 0 nên tự đúng khi khóa và mở khóa, không sửa.
  - Frontend: khung khu quản trị và demLaiSo (số tròn menu), HopThoai, PhanTrang, KhoiCho, useThongBao, docSoTrang, taiKhiCan; kiểu .hop-bang-qt, .khung-bang-qt, .bang-qt, .nut-bang-qt, .nut-tab trong styles/base.css; độ rộng --rong-quan-tri.
  - sqlTenKemDangNhap (repositories/nguoiDungRepository.js): dựng dòng "Tài khoản: Họ tên (tên đăng nhập)" của hai hộp (câu U3).
- Mỗi lần dừng: chạy đủ kiểm thử (npm test backend; đợt có trang thì thêm vitest, lint hai bên, npm run build), báo kết quả rồi chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env (kể cả VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_API_URL). Không mở backend/.env. Nhật ký không ghi số CCCD, số tài khoản, tên chủ tài khoản (danh sách người dùng không đọc ba cột này).

## 1. Tình trạng

Người dùng trả lời câu hỏi ngày 06/12/2026 (mục 4). Đợt 1 xong, người dùng đã xem và đồng ý. Đợt 2 xong, người dùng đã báo đạt bấm tay. Việc thêm "người xử lý" (mục 6) xong, người dùng đã báo đạt bấm tay. Đợt 3 (chốt) xong 06/12/2026: Phần 21 hoàn tất, chờ người dùng tự commit.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ và kiểm thử máy chủ | 3 đường của mục 21.6; kiểm thử P21-01 đến P21-08, P21-11 đến P21-13; thêm ca "mở khóa không tạo thông báo" vào P18-07; sửa đặc tả và danh sách kiểm thử | Đã xong 06/12/2026 (npm test backend 313/313, lint đạt), người dùng đã đồng ý |
| 2. Trang "Người dùng" | /quan-tri/nguoi-dung, hộp khóa, hộp mở khóa; bấm tay P21-09, P21-10 và nhóm "Chờ Phần 21" | Đã xong 06/12/2026 (vitest 174/174, npm test backend 313/313, lint hai bên và npm run build đạt); người dùng đã báo đạt ca 1 đến ca 4 |
| 3. Chốt | Cập nhật tài liệu, cho_bam_tay.md, chạy lại toàn bộ | Đã xong 06/12/2026 (xem mục 7) |

## 2. Luật sẽ làm (tóm tắt đặc tả, để soát khi code)

### 2.1 Danh sách (GET /api/quan-tri/nguoi-dung)
- tu_khoa: bỏ dấu cách hai đầu, gộp dấu cách liền nhau (giống Phần 10); trống thì không lọc. Tìm chứa chữ trong tên đăng nhập, họ tên hoặc Gmail (quyết định của người dùng 06/12/2026, mở rộng đặc tả mục 21.3). Thoát %, _ và \ như khoaHocRepository (Phần 10).
- vai_tro: tat-ca (mặc định), hoc-vien, nguoi-cung-cap, admin; giá trị khác: 400 câu chung.
- trang: số nguyên từ 1; 20 dòng mỗi trang; mới tạo ở trên (câu K1).
- Mỗi dòng: id, ten_dang_nhap, ho_ten, gmail, vai_tro, khoa, ly_do_khoa. Kèm tong, trang.

### 2.2 Khóa (POST /api/quan-tri/nguoi-dung/:id/khoa, body { ly_do })
- ly_do: trim, 5 đến 255 ký tự, sai hoặc thiếu: 400 "Lý do từ 5 đến 255 ký tự." (dưới ô ly_do).
- Một giao dịch, theo thứ tự:
  1. Khóa dòng (SELECT ... FOR UPDATE) theo thứ tự: các khóa 'Đang bán' chưa xóa của người đó (tìm theo id người dùng, học viên thì rỗng), rồi dòng nguoi_cung_cap (nếu có), rồi dòng nguoi_dung. Không có: 404. Vai trò admin (kể cả chính mình): 403, không đổi gì. Đã khóa: 409.
  2. UPDATE nguoi_dung: khoa = 1, ly_do_khoa, id_quan_tri_vien = id quản trị viên đang làm. Làm bước này TRƯỚC mọi việc khác.
  3. Học viên: xóa hẳn (DELETE) phiếu bao_cao_khoa_hoc chờ do học viên gửi; phiếu bao_cao_danh_gia chờ do học viên gửi; phiếu bao_cao_danh_gia chờ về đánh giá của học viên (người khác gửi). Phiếu đã xử lý giữ. Không đụng bảng danh_gia.
  4. Người cung cấp:
     - Đọc yêu cầu rút 'Chờ duyệt' bằng SELECT ... FOR UPDATE (đọc có khóa để thấy bản mới nhất, kể cả yêu cầu vừa gửi xong ngay trước bước 1). Có thì: trang_thai 'Từ chối', ly_do_tu_choi "Tài khoản bị khóa", id_quan_tri_vien, ngay_xu_ly = NOW(); taoThongBao 'Từ chối rút tiền' với cauTuChoiRutTien(so_tien, "Tài khoản bị khóa").
     - Với từng khóa 'Đang bán' đã khóa dòng ở bước 1 (theo id tăng dần), demLanAn trong cùng giao dịch:
       - 0 lần: khoa_hoc 'Bị ẩn', bi_an_boi 'Hệ thống - khóa tài khoản', ly_do_an "Tài khoản bị khóa"; lịch sử 'Hệ thống ẩn do khóa tài khoản' (giá trị cũ "Đang bán", mới "Bị ẩn (hệ thống - khóa tài khoản)", ghi chú theo câu U8); taoThongBao 'Khóa học bị ẩn' với cauHeThongAnKhoa. Phiếu chờ của khóa giữ "Chưa xử lý".
       - Đã có lần: lịch sử 'Hệ thống ẩn do khóa tài khoản' rồi goVinhVienTrongGiaoDich(conn, khoa, { lyDo: "Khóa học bị ẩn lần thứ 2 nên bị gỡ vĩnh viễn", idNguoiDung: admin, hanhDong: 'Hệ thống gỡ vĩnh viễn', giaTriCu: "Bị ẩn (hệ thống - khóa tài khoản)", phieu: { idQuanTriVien, muc: null } }). Hàm này đã làm: đổi trạng thái, khong_chan_ma_bam = 1 cho mọi bài, dòng lịch sử gỡ, thông báo gỡ, phiếu chờ của khóa thành 'Gỡ vĩnh viễn'. Cùng cách Phần 19 làm ẩn lần thứ hai.
     - Khóa tự ẩn, admin ẩn, đã gỡ, đã xóa: không đụng.
  5. Mọi dòng lịch sử ghi id_nguoi_dung là admin đang khóa.

### 2.3 Mở khóa (POST /api/quan-tri/nguoi-dung/:id/mo-khoa)
- Một giao dịch: khóa dòng theo cùng thứ tự như khi khóa (các khóa 'Bị ẩn' + 'Hệ thống - khóa tài khoản' chưa xóa, rồi nguoi_cung_cap, rồi nguoi_dung). Không có: 404. Admin: 403 (admin không bao giờ bị khóa, coi như thao tác bị cấm). Chưa khóa: 409.
- UPDATE nguoi_dung: khoa = 0, ly_do_khoa NULL, id_quan_tri_vien NULL.
- Người cung cấp: các khóa đó về 'Đang bán', bi_an_boi và ly_do_an NULL; lịch sử 'Hệ thống bán lại do mở khóa tài khoản' (giá trị cũ "Bị ẩn (hệ thống - khóa tài khoản)", mới "Đang bán"), id_nguoi_dung là admin mở khóa. Không đếm lại lần ẩn (lần ẩn đó vẫn tính).
- Không tạo thông báo nào. Yêu cầu rút đã từ chối giữ nguyên.

### 2.4 So đặc tả với code hiện có (Phần 19, 20)
Không thấy chỗ nào đặc tả Phần 21 ghi khác chữ đang dùng trong code và database:
- Trạng thái khóa: chuTrangThai trả đúng "Bị ẩn (hệ thống - khóa tài khoản)"; bi_an_boi 'Hệ thống - khóa tài khoản' (gạch ngắn) đúng BI_AN_BOI.
- Lịch sử: 'Hệ thống ẩn do khóa tài khoản', 'Hệ thống gỡ vĩnh viễn', 'Hệ thống bán lại do mở khóa tài khoản' đúng HANH_DONG_LICH_SU.
- Thông báo: 'Khóa học bị ẩn', 'Khóa học bị gỡ vĩnh viễn', 'Từ chối rút tiền' đúng LOAI_THONG_BAO; câu dựng sẵn cauHeThongAnKhoa đã có chữ "Tài khoản bị khóa".
- Kết quả phiếu: 'Gỡ vĩnh viễn' đúng BIEN_PHAP_BAO_CAO_KHOA_HOC (trang Phần 20 hiện "Đã gỡ vĩnh viễn").
- Khác Phần 19 nhưng do đặc tả chủ ý: hệ thống ẩn lần đầu giữ phiếu chờ "Chưa xử lý" (admin ẩn ở Phần 19 thì đổi phiếu thành 'Ẩn khóa'). Làm đúng mục 21.4.
Chỗ thiết kế khác đặc tả: câu U1, U2, U3 (đã chốt ở mục 4).

### 2.5 Câu đặc tả đã đổi (quyết định của người dùng 06/12/2026)
- Mục 21.3, cũ: Ô tìm "Tìm theo tên đăng nhập hoặc Gmail" (tìm chứa chữ, không phân biệt hoa thường) ...
- Mục 21.3, mới: Ô tìm "Tìm theo tên đăng nhập, họ tên hoặc Gmail" (tìm chứa chữ trong tên đăng nhập, họ tên hoặc Gmail, không phân biệt hoa thường) ...
- Mục 21.3, hộp khóa, thêm: dòng "Tài khoản: [Họ tên] ([tên đăng nhập])" (chưa có họ tên thì "Tài khoản: [tên đăng nhập]") (câu U3).
- Mục 21.3, hộp mở khóa, thêm: dòng "Tài khoản: ..." như trên và dòng "Tài khoản sẽ đăng nhập lại được bình thường." (câu U1, U3).
- Mục 21.6, thêm câu của 409: "Trạng thái tài khoản vừa thay đổi, vui lòng tải lại trang." (câu U4, giống cách Phần 19 ghi câu 409 vào đặc tả).
- Mục 21.8, thêm ba dòng: "Tài khoản: [Họ tên] ([tên đăng nhập])"...; "Tài khoản sẽ đăng nhập lại được bình thường."; "Trạng thái tài khoản vừa thay đổi, vui lòng tải lại trang.".
- Phần chung C17 (cả CLAUDE.md và docs/dac_ta/phan_00_chung.md), thêm hạn chế của câu K3.
- Kéo theo: docs/kiem_thu/phan_21 P21-01 thêm bước tìm theo một phần họ tên; P21-09 đổi chữ mờ trong ô, thêm dòng "Tài khoản:" và dòng "Tài khoản sẽ đăng nhập lại được bình thường."; thêm P21-11, P21-12, P21-13. Thiết kế nguoi_dung.html không sửa (C18, C8: làm theo đặc tả).

## 3. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/quan_tri_nguoi_dung/quanTriNguoiDung.duongDan.js: 3 đường của mục 21.6 (chỉ admin; nhóm /quan-tri đã chặn ở tatCaDuongDan.js).
- quanTriNguoiDung.kiemTra.js: tu_khoa, vai_tro, trang; id trên địa chỉ (dùng lại schemaIdKhoaHoc như Phần 19); ly_do 5 đến 255 ký tự.
- quanTriNguoiDung.nhanYeuCau.js: nhận yêu cầu, gọi xử lý, trả kết quả.
- quanTriNguoiDung.xuLy.js: CHỨC NĂNG danh sách, khóa tài khoản (BƯỚC 1 khóa dòng và kiểm, BƯỚC 2 đánh dấu khóa, BƯỚC 3 học viên: xóa phiếu chờ, BƯỚC 4 người cung cấp: từ chối rút tiền, BƯỚC 5 người cung cấp: ẩn hoặc gỡ từng khóa), mở khóa tài khoản.
- backend/tests/phan_21_quan_tri_nguoi_dung.test.js.

Sửa:
- chuc_nang/tatCaDuongDan.js: gắn chức năng mới.
- repositories/nguoiDungRepository.js: đếm và lấy một trang danh sách cho admin; khóa dòng người dùng kèm id bảng con (FOR UPDATE); đặt và bỏ khóa tài khoản.
- repositories/yeuCauRutTienRepository.js: đọc có khóa yêu cầu 'Chờ duyệt' của một người cung cấp; từ chối một yêu cầu.
- repositories/khoaHocRepository.js: khoaDongCuaTaiKhoan (đọc có khóa các khóa chưa xóa của tài khoản người cung cấp theo id người dùng, ở một trạng thái).
- repositories/baoCaoKhoaHocRepository.js: xóa phiếu chờ do một học viên gửi.
- repositories/baoCaoDanhGiaRepository.js: xóa phiếu chờ do một học viên gửi và phiếu chờ về đánh giá của học viên đó.
- constants/nghiepVu.js: LY_DO_KHOA_TOI_THIEU = 5, LY_DO_KHOA_TOI_DA = 255 (mục 21.3).
- tests/troGiup.js: hàm tạo admin thứ hai (CCCD, số hợp đồng không trùng); sửa câu chú thích "Phần 21 chưa làm" của khoaTaiKhoan (câu K8).
- tests/phan_18_thong_bao.test.js: P18-07 thêm bước admin mở khóa tài khoản người cung cấp qua đường thật, bảng thong_bao không thêm dòng (chú thích đầu file đã hẹn làm ở Phần 21).
- docs/dac_ta/phan_21_quan_tri_nguoi_dung.md mục 21.3 và docs/kiem_thu/phan_21_quan_tri_nguoi_dung.md (P21-01, P21-09, các ca thêm ở câu K7): theo mục 2.5.
- backend/CLAUDE.md: thêm chức năng quan_tri_nguoi_dung vào danh sách.

Kiểm thử tự động của đợt 1 (mỗi ca tự tạo người dùng, khóa học, phiếu báo cáo, yêu cầu rút của riêng mình, tên có tiền tố riêng để không lẫn dữ liệu của file chạy trước; không dựa vào phiếu của Phần 20 vì file đó xóa sạch hai bảng phiếu):
- P21-01 danh sách, tìm (tên đăng nhập viết hoa khác, một phần họ tên, "gmail.com"), lọc ba vai trò, mới tạo ở trên, 20 dòng mỗi trang, trang 2.
- P21-02 khóa học viên: dữ liệu khóa, phiên cũ 401 TAI_KHOAN_BI_KHOA, mất quyền học, đánh giá không hiện và bi_an vẫn 0, xóa đúng 3 loại phiếu chờ, giữ phiếu đã xử lý.
- P21-03 khóa người cung cấp: K1 hệ thống ẩn, K2 gỡ (2 dòng lịch sử, khong_chan_ma_bam, phiếu 'Gỡ vĩnh viễn'), K3, K4 giữ nguyên, yêu cầu rút 'Từ chối', đúng 3 thông báo, mọi dòng lịch sử là admin, học viên đã mua K1 thấy không khả dụng.
- P21-04 mở khóa người cung cấp: K1 bán lại kèm dòng lịch sử, K2 vẫn gỡ, K3 vẫn tự ẩn, không thêm thông báo, yêu cầu rút vẫn 'Từ chối'; admin ẩn K1 qua đường Phần 19 thì gỡ ngay.
- P21-05 mở khóa học viên: đăng nhập được, học được K1, tiến độ còn, đánh giá hiện lại, phiếu đã xóa không quay lại.
- P21-06 không khóa được admin thứ hai và chính mình: 403, không đổi gì.
- P21-07 lý do "abc", 256 ký tự, thiếu ly_do: 400 đúng câu; khóa hai lần, mở khi chưa khóa: 409; id không có: 404.
- P21-08 khách 401; học viên, người cung cấp 403 ở cả ba đường.
- Ca thêm (câu K7): P21-11 hai admin khóa cùng một người cùng lúc; P21-12 khóa người cung cấp đúng lúc người đó gửi yêu cầu rút; P21-13 khóa tài khoản đúng lúc admin khác ẩn một khóa của người đó (thêm khi làm, xem mục 5).
- P18-07 (file Phần 18): thêm bước mở khóa.

### Đợt 2 (trang "Người dùng")
Tạo mới:
- frontend/src/api/quanTriNguoiDung.js: 3 hàm gọi máy chủ.
- utils/quanTriNguoiDung.js và quanTriNguoiDung.test.js (vitest, hàm thuần): bốn lựa chọn vai trò, đọc tham số trên địa chỉ, dựng địa chỉ trang (?tu_khoa=&vai_tro=&trang=), chữ vai trò từ số vai_tro, kiểm lý do 5 đến 255 ký tự sau khi bỏ dấu cách hai đầu.
- pages/quan_tri/quan_tri_nguoi_dung/TrangQuanTriNguoiDung.jsx và .css: tiêu đề "Người dùng", ô tìm, nút lọc "Vai trò:", bảng 6 cột, nhãn vai trò (ba màu theo thiết kế), nhãn "Hoạt động" và "Bị khóa" kèm dòng "Lý do: ...", nút "Khóa" viền đỏ, "Mở khóa" viền xanh, dòng admin "-", PhanTrang với đơn vị "người dùng". Mở lần đầu hiện khung chờ; đổi từ khóa, bộ lọc, trang thì bảng cũ hơi mờ tới khi có bảng mới (như Phần 19).
- cac_phan/HopKhoaTaiKhoan.jsx: hộp "Khóa tài khoản này?", ô "Lý do *" một dòng (như thiết kế), 4 nút chọn nhanh, lỗi đỏ dưới ô, nút "Hủy" và "Khóa tài khoản" (nền đỏ).
- cac_phan/HopMoKhoaTaiKhoan.jsx: hộp "Mở khóa tài khoản này?", dòng "Lý do đã khóa: ...", nút "Hủy" và "Mở khóa".
- cac_phan/ManChoQuanTriNguoiDung.jsx: khung chờ (KhoiCho) đúng hình bảng.

Sửa:
- router/AppRouter.jsx: trang mới tải khi cần (taiKhiCan), bỏ "nguoi-dung" khỏi danh sách trang tạm TRANG_QUAN_TRI.
- Sau khi khóa hoặc mở khóa thành công: ô thông báo nhỏ "Đã khóa tài khoản" hoặc "Đã mở khóa tài khoản", tải lại bảng ở đúng chỗ đang xem, gọi demLaiSo (số tròn "Báo cáo khóa học", "Báo cáo đánh giá", "Yêu cầu rút tiền" có thể đổi).
- Màn 375px: bảng kéo ngang bên trong khung (khung-bang-qt), ô tìm và nút lọc xếp xuống dòng, hộp không vỡ.

Bấm tay của đợt 2 (chuẩn bị dữ liệu chỉ bằng nút thật, không chạy SQL):
- P21-09 trang, tìm, lọc, hộp khóa (chọn nhanh, "Khác", lý do 3 ký tự, gửi đúng), hộp mở khóa, so với thiet_ke/quan_tri_nguoi_dung/, thử ở 1280px, 768px, 375px.
- P21-10 và P03-29 (gộp): học viên đang mở trang chủ ở trình duyệt thứ nhất, admin khóa ở trình duyệt thứ hai, học viên bấm sang trang khác: về trang đăng nhập với dòng đỏ "Tài khoản đã bị khóa. Lý do: ...", không có ô "Bạn đã đăng xuất.".
- P08-23 và P19-14 (phần hệ thống ẩn): khóa một người cung cấp có khóa đang bán chưa từng bị ẩn; xem /quan-tri/khoa-hoc/<id>: nhãn "Bị ẩn (hệ thống - khóa tài khoản)", khối "Lý do ẩn: Tài khoản bị khóa", nút "Ẩn khóa học" mờ, "Gỡ vĩnh viễn" bấm được; mở khóa rồi người cung cấp đăng nhập xem /ho-so#quan-ly-khoa-hoc (lúc này khóa đã bán lại, nên nhãn hệ thống ẩn chỉ xem được ở trang admin trong lúc còn khóa).
- P16-05 (trang): khóa học viên đã đánh giá; trang chi tiết khóa không còn đánh giá đó, điểm và số lượt tính lại; mở khóa thì hiện lại.
- P18-09 (khóa tài khoản): người cung cấp đăng nhập lại sau khi mở khóa thấy thông báo ẩn khóa, (nếu có yêu cầu rút chờ) thông báo từ chối, và mở khóa không thêm thông báo nào. Phần yêu cầu rút cần tiền "Có thể rút" từ 100.000đ: nếu tới lúc bấm tay chưa qua ngày 08/12/2026 thì phần này chuyển sang nhóm "Chờ ngày 08/12/2026", phần còn lại vẫn bấm.
- Khóa thứ hai đã bị ẩn một lần (ca gỡ): chuẩn bị bằng nút thật: admin ẩn khóa ở /quan-tri/khoa-hoc/<id> (Phần 19), người cung cấp sửa rồi bấm "Đăng" để bán lại (Phần 8), rồi admin khóa tài khoản: khóa đó "Bị gỡ vĩnh viễn".

### Đợt 3 (chốt)
- frontend/CLAUDE.md (api mới nếu file có danh sách), docs/kiem_thu/cho_bam_tay.md (xóa dòng đã đạt, xóa tiêu đề "Chờ Phần 21" khi hết, chuyển dòng còn chờ), cập nhật mục 1 của file này.
- Chạy lại toàn bộ: npm test backend, vitest, lint hai bên, npm run build.

## 4. Câu trả lời của người dùng (06/12/2026)

### Nghiệp vụ
- N1: chọn a. Phiếu đã xóa coi như chưa từng có, mở khóa xong báo cáo lại được. Không đổi file SQL.
- N2: chọn a. Đơn "Chờ thanh toán" của học viên bị khóa để nguyên, tự hết hạn như thường; đã trả tiền thì vẫn thành "Đã thanh toán", admin xét hoàn tiền ở Phần 22. Không thêm luật.

### Người dùng thấy
- U1: giữ dòng "Tài khoản sẽ đăng nhập lại được bình thường." theo thiết kế, ghi vào mục 21.8.
- U2: ô lý do trống hoặc chỉ có dấu cách thì nút "Khóa tài khoản" mờ; có chữ dưới 5 ký tự thì bấm được và hiện chữ đỏ dưới ô; ô một dòng; nút chọn nhanh không đổi màu.
- U3: thêm dòng "Tài khoản: Họ tên (tên đăng nhập)" ở cả hai hộp (sqlTenKemDangNhap; chưa có họ tên thì chỉ tên đăng nhập); ghi vào mục 21.3 và 21.8.
- U4: 409 "Trạng thái tài khoản vừa thay đổi, vui lòng tải lại trang." trong ô thông báo nhỏ màu đỏ, đóng hộp, tự tải lại bảng; 403, 404 làm như vậy với câu chung đang có.
- U5: tự tìm khi ngừng gõ khoảng 0,4 giây, bảng cũ hơi mờ tới khi có bảng mới, xóa trắng ô thì hiện lại tất cả.
- U6: giữ so chữ không phân biệt dấu.
- U7: ghi tu_khoa, vai_tro, trang lên địa chỉ trang như Phần 19.
- U8: ghi chú lịch sử: dòng ẩn "Tài khoản bị khóa", dòng gỡ "Khóa học bị ẩn lần thứ 2 nên bị gỡ vĩnh viễn", dòng bán lại không ghi chú (giá trị cũ "Bị ẩn (hệ thống - khóa tài khoản)", mới "Đang bán"); không chép lý do khóa tài khoản vào lịch sử khóa học.
- U9: họ tên trống hiện "-".
- U10: bảng trống hiện "Hiển thị 0 người dùng (20 dòng mỗi trang)", không thêm câu.

### Kỹ thuật
- K1 đến K9: đồng ý hết như đề xuất. K3 ghi vào hạn chế (Phần chung C17).

### Khác
- Không nhắc sửa file Word; chỉ sửa file .md và cuối mỗi đợt báo nguyên văn các câu đặc tả đã đổi.
- P18-09: phần yêu cầu rút cần tiền "Có thể rút"; nếu lúc bấm tay chưa tới 08/12/2026 thì riêng phần đó chuyển sang nhóm "Chờ ngày 08/12/2026".

## 5. Chỗ cần chú ý
- Giao dịch MySQL mặc định đọc theo ảnh chụp lúc đọc lần đầu: mọi lần đọc dùng để quyết định (yêu cầu rút chờ, khóa đang bán, khóa hệ thống ẩn, số lần ẩn) phải là đọc có khóa (FOR UPDATE) hoặc đọc sau khi đã khóa dòng, không đọc thường.
- Khóa người cung cấp chạy được cả khi người đó không có khóa học hay yêu cầu rút nào.
- Học viên đã mua K1 vẫn thấy "Khóa học không khả dụng" nhờ quyền học tính lại, không đụng đơn hàng.
- Hoàn tiền cho học viên bị khóa: admin tự xét ở Phần 22, Phần 21 không làm gì.
- Khác kế hoạch ban đầu (đợt 1): thứ tự khóa dòng ban đầu là nguoi_cung_cap, nguoi_dung rồi mới tới khóa học. Chạy thử 40 lần cảnh admin khóa tài khoản đúng lúc admin khác ẩn một khóa của người đó (Phần 19): cả 40 lần việc ẩn bị MySQL hủy vì kẹt chéo (trả 500), do Phần 19 khóa dòng khóa học trước rồi mới cần dòng người cung cấp (lúc ghi thông báo). Đổi Phần 21 sang khóa dòng các khóa học trước (khoaDongCuaTaiKhoan), rồi nguoi_cung_cap, rồi nguoi_dung; không sửa Phần 19. Chạy lại 40 lần: không còn 500. Thêm ca P21-13. Ghi khoa = 1 vẫn làm trước khi từ chối yêu cầu rút như người dùng yêu cầu; cảnh gửi yêu cầu rút cùng lúc (P21-12) chạy thử 40 lần đều đúng, cả hai thứ tự đều xảy ra.

## 6. Việc thêm trước đợt 3: hiện admin đã xử lý (06/12/2026)
Chỉ đọc dữ liệu có sẵn, không thêm bảng, cột; không đổi cách khóa, mở khóa, ẩn, gỡ.
- Trang Người dùng: dưới nhãn "Bị khóa" là dòng "Lý do: [lý do]. Người khóa: [Họ tên] ([tên đăng nhập])" (nguoi_dung.id_quan_tri_vien); hộp mở khóa thêm dòng "Người khóa: ..." dưới "Lý do đã khóa: ...". Admin nào cũng mở khóa được.
- Trang Khóa học và trang chi tiết khóa của admin: khóa admin ẩn, hệ thống ẩn, bị gỡ có dòng "Người xử lý: ...", lấy người ghi dòng lich_su_khoa_hoc mới nhất đã đưa khóa vào trạng thái hiện tại (đoạn SQL dùng chung SQL_NGUOI_XU_LY_KHOA trong lichSuKhoaHocRepository).
- Người dùng chọn: U1 không tìm được dòng lịch sử thì không hiện dòng; U2 lý do đã có dấu chấm, chấm than, chấm hỏi ở cuối thì không thêm dấu chấm; U3 trang chi tiết chỉ thêm trong khối xám, dưới lý do; U4 kiểu chữ như đề xuất; K1 đến K3 đồng ý.
- Dữ liệu thật lúc soát: "Thiết kế Nhà" (gỡ) và tài khoản an02 (khóa) đều ra "Lê Việt An (an123)".
- Kiểm thử thêm: P19-17, P21-14 (tự động), P19-18, P21-15 (bấm tay), vitest dòng lý do. Sửa C10 (thêm cả dòng "Tài khoản:" bị sót ở đợt 1) và C17.
- Tình trạng: đã xong 06/12/2026 (npm test backend 315/315, vitest 176/176, lint hai bên và npm run build đạt); người dùng đã báo đạt P21-15, P19-18 (không bấm tay khóa hệ thống ẩn, đã kiểm tự động ở P19-17).

## 7. Đợt 3: chốt Phần 21 (06/12/2026)
- Tài liệu: frontend/CLAUDE.md thêm api quanTriNguoiDung; backend/CLAUDE.md ghi đoạn SQL dùng chung SQL_NGUOI_XU_LY_KHOA (Phần 19) và người khóa (Phần 21); Phần chung ở CLAUDE.md và docs/dac_ta/phan_00_chung.md đã soát khớp nhau (C10, C17 đổi ở mục 6 và đợt 2). Đợt 3 không đổi thêm câu đặc tả nào.
- docs/kiem_thu/cho_bam_tay.md: xóa bốn dòng đã báo đạt (P03-29, P16-05 trang, P08-23 và P19-14 phần hệ thống ẩn, P18-09 phần ẩn khóa); phần từ chối yêu cầu rút của P18-09 vẫn ở nhóm "Chờ ngày 08/12/2026".
- Chạy lại toàn bộ: npm test backend 315/315, vitest 176/176, lint hai bên đạt, npm run build đạt (không có gói vượt 500KB).
- Đợt 3 không sửa code. Người dùng tự commit.
