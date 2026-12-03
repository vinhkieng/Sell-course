# Kế hoạch Phần 16. Đánh giá, báo cáo đánh giá, báo cáo khóa học vi phạm (phía học viên)

- Đặc tả: docs/dac_ta/phan_16_danh_gia_bao_cao.md. Danh sách kiểm thử: docs/kiem_thu/phan_16_danh_gia_bao_cao.md.
- Màn thiết kế: thiet_ke/chi_tiet_khoa_hoc/da_mua.html, da_mua_chua_hoc_xong_bai_nao.html; thiet_ke/danh_gia_bao_cao/ (4 màn: da_mua_da_danh_gia, bao_cao_thanh_cong, bao_cao_loi, bao_cao_danh_gia). Hộp "Báo cáo bài học này?" ở trang học không có màn riêng (câu U4).
- Dùng lại: câu "đánh giá hợp lệ" TU_DANH_GIA_HOP_LE trong backend/repositories/danhGiaRepository.js (đã dùng chung cho trang chi tiết, thẻ khóa ở trang chủ và danh sách qua SQL_DIEM_MOI_KHOA); xetXemKhoa và vai trò HOC_VIEN_CO_QUYEN_HOC (Phần 11, Phần 14, 15 dùng lại); tienDoHocRepository.layTheoKhoa (bài chưa xóa đã học xong); cờ co_phieu_cho của trang học (Phần 14); hàm trợ giúp kiểm thử taoDanhGia, khoaTaiKhoan, taoDonHang (tests/troGiup.js); HopThoai, useThongBao, ChonSapXep (mẫu ô chọn xổ mở khi bấm, Phần 10).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt có trang thì thêm vitest và npm run build), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

Đã chốt Phần 16 ngày 03/12/2026: cả 3 đợt xong, người dùng đã báo đạt bấm tay đợt 2 và đợt 3. Các ca còn cần nút admin ghi ở nhóm Chờ Phần 20, 21, 22 của docs/kiem_thu/cho_bam_tay.md.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | 4 đường của mục 16.8, thêm dữ liệu đánh giá và báo cáo vào GET /api/khoa-hoc/:id; kiểm thử P16-01 đến P16-13, P16-17 | Đã xong 03/12/2026 (npm test backend 248/248, lint đạt), người dùng đã xem và đồng ý |
| 2. Khối đánh giá | Trang chi tiết: "Xem thêm đánh giá", nút "Báo cáo" và hộp "Báo cáo đánh giá này?", mục "Đánh giá của bạn" (viết, sửa, bị ẩn, các dòng nhắc) | Đã xong 03/12/2026 (npm test backend 248/248, vitest 129/129, lint hai bên, build đạt), chờ người dùng bấm tay. Người dùng đã báo đạt bấm tay. Ca đánh giá bị admin ẩn ghi vào nhóm Chờ Phần 20 của cho_bam_tay.md |
| 3. Báo cáo khóa học | Ô tích ở "Nội dung khóa học", khối "Thấy nội dung vi phạm?", hộp "Báo cáo bài học này?" ở trang học; cập nhật cho_bam_tay.md và tài liệu; hướng dẫn bấm tay. Kèm hai sửa nhỏ ngoài Phần 16: nhãn "Khóa học của tôi" trên thẻ khóa của chính người cung cấp (sửa đặc tả 9.3, 9.5, 10.3, 10.5, 10.7, 11.3, thêm kiểm thử P10-12, P10-13); bấm tên khóa hoặc ảnh bìa ở mục "Quản lý khóa học" mở /khoa-hoc/:id (sửa đặc tả 8.3, thêm P08-26) | Đã xong 03/12/2026 (npm test backend 249/249, vitest 129/129, lint hai bên, build đạt). Người dùng đã báo đạt bấm tay cả 10 ca (03/12/2026) |

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/danh_gia_bao_cao/danhGiaBaoCao.duongDan.js: GET /khoa-hoc/:id/danh-gia (ai xem được khóa), PUT /khoa-hoc/:id/danh-gia-cua-toi, POST /danh-gia/:id/bao-cao, POST /khoa-hoc/:id/bao-cao (ba đường sau chỉ học viên: khách 401, người cung cấp và admin 403).
- backend/chuc_nang/danh_gia_bao_cao/danhGiaBaoCao.kiemTra.js: { so_sao 1 đến 5 (thiếu: "Hãy chọn số sao trước khi gửi"), nhan_xet tối đa 1000 }; { ly_do (thiếu: "Hãy chọn lý do báo cáo"), ghi_chu tối đa 500 }; { gioi_thieu, bai (bỏ id trùng, tối đa 50), ly_do, ghi_chu } với "Hãy chọn ít nhất một mục để báo cáo", "Vui lòng ghi chú khi chọn Lý do khác"; ?tu (từ 0), ?so (1 đến 10).
- backend/chuc_nang/danh_gia_bao_cao/danhGiaBaoCao.nhanYeuCau.js.
- backend/chuc_nang/danh_gia_bao_cao/danhGiaBaoCao.xuLy.js: TẢI THÊM ĐÁNH GIÁ, VIẾT HOẶC SỬA ĐÁNH GIÁ, BÁO CÁO ĐÁNH GIÁ, BÁO CÁO KHÓA HỌC.
- backend/repositories/baoCaoDanhGiaRepository.js: thêm phiếu, chụp số sao và nhận xét trong cùng câu INSERT ... SELECT.
- backend/tests/phan_16_danh_gia_bao_cao.test.js.

Sửa:
- backend/repositories/danhGiaRepository.js: điểm trung bình tính bằng số nguyên (câu K3); danh sách kèm cờ da_bao_cao, la_cua_toi theo học viên đang xem; đánh giá của một học viên; lưu đánh giá (INSERT ... ON DUPLICATE KEY UPDATE, chỉ sửa khi bi_an = 0); tìm một đánh giá hợp lệ theo id.
- backend/repositories/baoCaoKhoaHocRepository.js: các mục đang chờ của học viên trong một khóa; thêm nhiều phiếu một lần.
- backend/repositories/khoaHocRepository.js, baiHocRepository.js: khóa đọc (FOR SHARE) dòng khóa và các bài khi gửi báo cáo khóa học.
- backend/chuc_nang/chi_tiet_khoa_hoc/chiTietKhoaHoc.xuLy.js: danh_gia có thêm cua_toi, danh_sach có hai cờ; thêm bao_cao_cho { gioi_thieu, bai } cho học viên có quyền học.
- backend/constants/nghiepVu.js: NHAN_XET_DANH_GIA_TOI_DA = 1000, GHI_CHU_BAO_CAO_TOI_DA = 500.
- backend/chuc_nang/tatCaDuongDan.js: gắn danh_gia_bao_cao.
- backend/CLAUDE.md: thêm chức năng danh_gia_bao_cao.

### Đợt 2 (khối đánh giá)
Tạo mới:
- frontend/src/api/danhGiaBaoCao.js.
- frontend/src/api/danhGiaBaoCao.js đã tạo ở đợt này.
- frontend/src/utils/danhGiaBaoCao.js, danhGiaBaoCao.test.js: kiểm lỗi biểu mẫu báo cáo, ghép danh sách khi tải thêm (bỏ trùng id), còn nút "Xem thêm đánh giá" không, trạng thái mục "Đánh giá của bạn".
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/: HangSao.jsx (tách từ KhoiDanhGia), ChonSao.jsx, MucDanhGiaCuaBan.jsx.
- frontend/src/components/hop_thoai/HopBaoCao.jsx, HopBaoCao.css: hộp báo cáo dùng chung (đánh giá: 3 lý do, ghi chú không bắt buộc; bài học: 4 lý do, ghi chú bắt buộc khi "Lý do khác").

Sửa:
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/KhoiDanhGia.jsx, TrangChiTietKhoaHoc.jsx, TrangChiTietKhoaHoc.css.

### Đợt 3 (báo cáo khóa học)
Tạo mới:
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/KhoiBaoCaoViPham.jsx, ChonLyDoBaoCao.jsx (ô chọn xổ mở khi bấm).

Sửa:
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/DanhSachBaiHoc.jsx: ô tích phần giới thiệu và từng bài.
- frontend/src/pages/chung/trang_hoc/cac_phan/PhanDuoiBaiHoc.jsx: mở HopBaoCao.
- docs/kiem_thu/cho_bam_tay.md (kể cả sửa câu P11-11 về cách tô sao, điểm 6), docs/ban_do_du_an.md, docs/tra_cuu_chuc_nang.md, frontend/CLAUDE.md.

## 3. Các chỗ cần chú ý

- Đánh giá hợp lệ: chỉ một câu TU_DANH_GIA_HOP_LE đủ 4 điều (bi_an = 0; còn lượt mua trong đơn 'Đã thanh toán' với da_hoan_tien = 0; người viết khoa = 0; khóa không 'Bị gỡ vĩnh viễn'). Điểm, số lượt, phân bố sao, danh sách, thẻ khóa ở trang chủ và danh sách, kiểm "đánh giá đang hợp lệ" khi báo cáo đều ghép từ câu này. Hoàn tiền, khóa tài khoản không ghi gì vào danh_gia.
- Điểm trung bình làm tròn một lần ở máy chủ bằng số nguyên: (SUM(so_sao) x 20 + COUNT) DIV (2 x COUNT) / 10, nửa lên (câu K3). Trang không tự tính lại. Phần trăm từng mức sao tính từ số lượt, mỗi mức làm tròn riêng (câu U8).
- Chống gửi trùng: trang khóa nút khi đang gửi; đánh giá lưu bằng một câu INSERT ... ON DUPLICATE KEY UPDATE (chỉ sửa khi bi_an = 0, xong đọc lại để báo nếu vừa bị ẩn); báo cáo đánh giá dựa vào khóa không trùng uq_bao_cao_danh_gia_id_hoc_vien_id_danh_gia; báo cáo khóa học chạy trong một giao dịch, khóa đọc dòng khóa và bài, thêm mọi phiếu bằng một câu, lỗi trùng của hai cột tự tính bai_hoc_dang_cho_xu_ly, khoa_hoc_dang_cho_xu_ly thì hoàn tác cả lần gửi và trả 409.
- Kiểm thử hoàn tiền, khóa tài khoản, gỡ khóa, admin xử lý phiếu khi Phần 19 đến 22 chưa làm: sửa thẳng database trong file kiểm thử (như Phần 13, 14, 15), so luôn bi_an vẫn 0, trả dữ liệu về như cũ sau mỗi ca.

## 4. Câu trả lời của người dùng (03/12/2026)

### Nghiệp vụ
- N1 (b): đã có đánh giá thì chỉ cần còn quyền học là sửa được; điều kiện học xong ít nhất 1 bài chưa xóa chỉ áp khi viết lần đầu. Đã sửa đặc tả 16.1, 16.5 và kiểm thử P16-03, thêm P16-17.

### Người dùng thấy
- U1 (a): khối "Thấy nội dung vi phạm?" chọn lý do bằng ô chọn xổ như thiết kế, mở khi bấm (không mở khi rê chuột). Hai hộp báo cáo dùng nút tròn.
- U2 (a): ô của mục đang có phiếu chờ có dấu tích, mờ, kèm dòng chữ xám nhỏ "Bạn đã báo cáo, đang chờ xử lý" luôn hiện dưới tên mục. Ô phần giới thiệu khi khóa "Bị ẩn" chỉ mờ, không có chữ.
- U3 (a): nút "Gửi đánh giá" xám và chữ xám "Hãy chọn số sao trước khi gửi" như thiết kế cho tới khi chọn sao; bấm khi chưa chọn sao thì chữ đổi sang đỏ.
- U4: đồng ý cách vẽ các trạng thái chưa có thiết kế: biểu mẫu sửa giống biểu mẫu viết, sao và nhận xét điền sẵn, nút "Cập nhật đánh giá" kiểu nút "Gửi đánh giá", "Hủy" kiểu viền như "Sửa đánh giá"; đánh giá bị ẩn hiện sao, ngày, nhận xét và dòng xám "Đánh giá này đã bị ẩn khỏi trang khóa học."; khách và học viên chưa mua một dòng xám dưới tiêu đề "Đánh giá của bạn", không vẽ sao mờ; "Đã báo cáo" chữ xám thay chỗ nút "Báo cáo", không có cờ; hộp "Báo cáo bài học này?" chép kiểu hộp báo cáo đánh giá, nhãn "Ghi chú" kèm chữ nhỏ "Bắt buộc khi chọn Lý do khác", chữ mờ trong ô "Ghi chú thêm (bắt buộc khi chọn Lý do khác)", nút "Gửi báo cáo" màu đỏ.
- U5 (a): máy chủ từ chối vì trạng thái vừa đổi thì chỉ dùng câu đã có trong đặc tả: mục đang chờ "Bạn đã báo cáo, đang chờ xử lý"; sửa đánh giá đã bị ẩn "Đánh giá này đã bị ẩn khỏi trang khóa học."; viết lần đầu khi chưa học xong bài "Hãy học xong ít nhất 1 bài để viết đánh giá."; mất quyền học khi viết, sửa "Mua khóa học này để viết đánh giá."; còn lại câu chung "Thông tin chưa hợp lệ, vui lòng kiểm tra lại.". Câu hiện ở ô thông báo nhỏ màu đỏ, rồi trang tự tải lại dữ liệu.
- U6: bấm "Báo cáo vi phạm" hiện cùng lúc mọi lỗi đang có, mỗi câu đúng chỗ như thiet_ke/danh_gia_bao_cao/bao_cao_loi.html; sửa ô nào thì lỗi ô đó mất. Dòng "Đã gửi báo cáo. Cảm ơn bạn." trong khối giữ tới khi tích ô mới hoặc chọn lại lý do.
- U7 (a): gửi hoặc cập nhật đánh giá xong thì trang tải lại dữ liệu khóa một cách lặng lẽ (điểm, số lượt, danh sách cập nhật ngay; danh sách về 3 cái đầu; ô tích đang chọn bị bỏ).
- U8 (a): mỗi mức sao làm tròn riêng theo C10, tổng có thể là 99% hoặc 101%.

### Kỹ thuật
- K1: một thư mục backend/chuc_nang/danh_gia_bao_cao, file danhGiaBaoCao.duongDan.js, .kiemTra.js, .nhanYeuCau.js, .xuLy.js; frontend/src/api/danhGiaBaoCao.js.
- K2: không phải học viên 403 (khách 401); không có quyền học, đánh giá không còn hợp lệ, bài không thuộc khóa hoặc đã xóa 404; viết lần đầu khi chưa học xong bài 409 CHUA_HOC_XONG_BAI; sửa đánh giá bị ẩn 409 DANH_GIA_BI_AN; đã báo cáo đánh giá này 409 DA_BAO_CAO; mục đang có phiếu chờ 409 DANG_CHO_XU_LY; tích phần giới thiệu khi khóa bị ẩn 409 KHOA_BI_AN; báo cáo đánh giá của chính mình 400 LA_DANH_GIA_CUA_MINH; dữ liệu sai 400 kèm cac_o.
- K3: điểm trung bình tính bằng phép chia số nguyên trong câu SQL dùng chung (không làm tròn hai lần).
- K4: GET /api/khoa-hoc/:id/danh-gia?tu=&so= (tu từ 0, so 1 đến 10) trả { danh_sach, so_danh_gia }; trang bỏ đánh giá trùng id khi ghép; ẩn nút "Xem thêm đánh giá" khi đã hiện đủ hoặc máy chủ trả ít hơn số xin.

### Khác
- Điểm 6: sửa câu P11-11 trong cho_bam_tay.md cho đúng cách tô sao thật (4,3 thì 4 sao đầy và sao thứ năm tô khoảng 30%).
- Điểm 6 không còn phải làm: dòng P11-11 (khối đánh giá có dữ liệu thật) đã được người dùng báo đạt ở đợt 2 nên xóa khỏi cho_bam_tay.md.

### Hai sửa nhỏ làm cùng đợt 3 (03/12/2026)
- Nhãn "Khóa học của tôi": người cung cấp đang đăng nhập thấy nhãn trên thẻ các khóa do chính họ tạo, ở trang chủ, trang danh sách, khối "Khóa học cùng danh mục"; cùng chỗ, cùng kiểu nhãn "Đã sở hữu". Khách, học viên, admin, người cung cấp khác không thấy; đăng xuất thì mất (trang chủ và trang danh sách tải lại khi đổi người đăng nhập). Máy chủ trả cờ la_khoa_cua_toi.
- Mục "Quản lý khóa học" ở hồ sơ: bấm tên khóa hoặc ảnh bìa (cả khối màu khi chưa có ảnh) mở /khoa-hoc/:id; các nút giữ nguyên.

