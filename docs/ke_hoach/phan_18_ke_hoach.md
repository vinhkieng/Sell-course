# Kế hoạch Phần 18. Thông báo (chuông của người cung cấp)

- Đặc tả: docs/dac_ta/phan_18_thong_bao.md. Danh sách kiểm thử: docs/kiem_thu/phan_18_thong_bao.md.
- Màn thiết kế: thiet_ke/thong_bao/ (4 màn: co_thong_bao_moi, mo_bang_thong_bao, chua_co_thong_bao, tat_ca_thong_bao).
- Kèm việc ngoài Phần 18: ô chọn vai trò ở trang đăng ký (Phần 2) và menu ảnh đại diện ở đầu trang "Quản trị" đổi sang bấm thì mở, bấm ra ngoài hoặc phím Esc thì đóng.
- Dùng lại: thongBaoRepository.demChuaDoc và so_thong_bao_chua_doc trong GET /api/tai-khoan/toi (Phần 1); LOAI_THONG_BAO, SO_THONG_BAO_TRONG_CHUONG; canVaiTro ở tatCaDuongDan.js; schemaLichSu (Phần 13) cho ?trang=, schemaIdKhoaHoc (Phần 11) cho :id; dinhDangTien của quanLyKhoaHoc.xuLy.js; withTransaction; PhanTrang, KhoiCho, lớp .hien-dan và .dang-tai-moi (chuyển trang mượt); cách đổi số giỏ hàng bằng setNguoiDung (Phần 12).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt có trang thì thêm vitest và npm run build), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

Đã chốt Phần 18 ngày 05/12/2026: cả 4 đợt xong, người dùng đã báo đạt bấm tay đợt 2 (bằng thông báo mẫu, kể cả bề rộng 1024 đến 1100px), đợt 3 và đợt 4. Các ca cần nút admin thật (P18-09 phần thông báo thật) ghi ở nhóm Chờ Phần 19, 21, 23 của docs/kiem_thu/cho_bam_tay.md; ca "mở khóa tài khoản không tạo thông báo" của P18-07 thêm vào kiểm thử tự động khi làm Phần 21. Người dùng tự commit.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | 4 đường của mục 18.5, hàm tạo thông báo dùng chung, 5 hàm dựng câu; kiểm thử P18-01 đến P18-07, P18-10, P18-11 | Đã xong 05/12/2026 (npm test backend 272/272, lint đạt), người dùng đồng ý |
| 2. Chuông và trang Thông báo | Bảng chuông, lấy lại số khi chuyển trang, trang /thong-bao, hàm thời điểm tương đối (P18-08); làm sớm hook useDongKhiBamNgoai và lệnh thông báo mẫu để bấm tay ngay | Đã xong 05/12/2026 (npm test backend 272/272, vitest 148/148, lint hai bên, build đạt), người dùng đã báo đạt bấm tay (kể cả bề rộng 1024 đến 1100px) |
| 3. Ô chọn vai trò và menu admin | Ô vai trò trang đăng ký; menu ảnh đại diện đầu trang "Quản trị"; ChonNganHang dùng hook | Đã xong 05/12/2026 (npm test backend 272/272, vitest 148/148, lint hai bên, build đạt), người dùng đã báo đạt bấm tay |
| 4. Tài liệu | cho_bam_tay.md, frontend/CLAUDE.md, hướng dẫn bấm tay còn lại | Đã xong 05/12/2026, người dùng đã báo đạt bấm tay |

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/thong_bao/thongBao.duongDan.js: GET /thong-bao, GET /thong-bao/tat-ca, POST /thong-bao/:id/da-doc, POST /thong-bao/da-doc-tat-ca (chỉ người cung cấp, thông báo của chính mình).
- thongBao.kiemTra.js: số trang, id thông báo.
- thongBao.nhanYeuCau.js, thongBao.xuLy.js: XEM CHUÔNG, XEM TẤT CẢ, ĐÁNH DẤU MỘT THÔNG BÁO, ĐÁNH DẤU TẤT CẢ; DÙNG CHUNG: TẠO THÔNG BÁO (taoThongBao, Phần 19, 21, 23 gọi trong giao dịch của mình), DỰNG CÂU (5 hàm theo mục 18.4).
- backend/tests/phan_18_thong_bao.test.js.

Sửa:
- repositories/thongBaoRepository.js: thêm dòng, lấy một trang mới nhất, đếm tổng, đánh dấu một dòng, đánh dấu tất cả (luôn kèm id_nguoi_cung_cap), giờ MySQL hiện tại.
- constants/nghiepVu.js: SO_THONG_BAO_MOI_TRANG = 10 (C16).
- chuc_nang/tatCaDuongDan.js: chặn nhóm /thong-bao chỉ cho người cung cấp, gắn chức năng mới.
- backend/CLAUDE.md: thêm chức năng thong_bao và nơi đặt hàm taoThongBao.

### Đợt 2 (chuông và trang Thông báo)
Tạo mới:
- frontend/src/api/thongBao.js: 4 hàm gọi máy chủ.
- frontend/src/utils/thongBao.js và thongBao.test.js: tách phần in đậm khỏi câu đã lưu.
- frontend/src/components/hien_thi/DongThongBao.jsx và .css: một dòng thông báo (chấm tròn, nền khác khi chưa đọc, phần in đậm, thời điểm).
- frontend/src/components/khung_trang/ChuongThongBao.jsx và .css: nút chuông, số tròn, bảng "Thông báo".
- frontend/src/hooks/useBamThongBao.js: bấm một thông báo (đánh dấu đã đọc, đổi số trên chuông, mở trang liên quan), đánh dấu tất cả.
- frontend/src/pages/nguoi_cung_cap/thong_bao/TrangThongBao.jsx và .css: trang /thong-bao.

Sửa:
- frontend/src/utils/dinhDang.js và dinhDang.test.js: hàm hienThoiDiemTuongDoi (P18-08).
- frontend/src/components/khung_trang/DauTrang.jsx: dùng ChuongThongBao; mở bảng chuông thì đóng menu ảnh đại diện và ngược lại.
- frontend/src/router/AppRouter.jsx: đường thong-bao (chỉ người cung cấp, tải code khi cần).

Khác kế hoạch ban đầu (đợt 2): frontend/src/utils/thongBao.js có thêm hàm docSoTrang (số trang trên địa chỉ); trang có
cac_phan/ManChoThongBao.jsx (khung chờ); styles/variables.css thêm --mau-chua-doc-nen, --bong-bang-noi; DauTrang.css thêm
bộ chọn .dt-chuong > .dt-tron. Bảng chuông đóng khi chuyển trang nhờ ghi nhớ địa chỉ lúc mở (không đặt lại trong effect).
Làm sớm từ đợt 3 và đợt 4: hooks/useDongKhiBamNgoai.js (chuông cần dùng), backend/scripts/thongBaoMau.js và hai lệnh npm
(người dùng muốn bấm tay ngay trong đợt 2), backend/CLAUDE.md ghi hai lệnh này.

### Đợt 3 (ô chọn vai trò, menu ảnh đại diện admin)
Sửa (hook useDongKhiBamNgoai đã tạo ở đợt 2):
- frontend/src/pages/chung/dang_ky/TrangDangKy.jsx và .css: ô vai trò bấm thì mở.
- frontend/src/components/khung_trang/DauTrangQuanTri.jsx và .css: menu ảnh đại diện bấm thì mở.
- frontend/src/pages/chung/ho_so/cac_phan/ChonNganHang.jsx, frontend/src/components/khung_trang/ChuongThongBao.jsx: dùng hook.

### Đợt 4 (thông báo mẫu và tài liệu)
- docs/kiem_thu/cho_bam_tay.md, frontend/CLAUDE.md (nếu cần), hướng dẫn bấm tay.

## 3. Các chỗ cần chú ý

- Thời điểm tương đối: máy chủ trả bay_gio (NOW() của MySQL) kèm danh sách; trang đổi ngay_tao và bay_gio sang giờ Asia/Ho_Chi_Minh rồi mới so, nên máy người xem sai giờ hay khác múi giờ vẫn đúng.
- Số trên chuông: gọi ngầm GET /api/thong-bao mỗi khi pathname hoặc search đổi (đổi neo # thì không), giữ số cũ tới khi có số mới, bỏ kết quả của lần gọi cũ đến muộn, chỉ đổi khi số khác; số ghi vào nguoiDung.so_thong_bao_chua_doc như số giỏ hàng. 5 thông báo vừa lấy được giữ lại để bấm chuông là bảng hiện ngay.
- Không đọc hay đánh dấu được thông báo của người khác: nhóm /thong-bao chặn ở tatCaDuongDan.js (khách 401, học viên và admin 403); mọi câu SQL có điều kiện id_nguoi_cung_cap lấy từ phiên; đánh dấu thông báo không thuộc mình thì không trúng dòng nào, trả 404.
- Hàm taoThongBao nhận kết nối của giao dịch đang mở; lỗi (ví dụ trùng id_yeu_cau_rut_tien) làm hoàn tác cả giao dịch của việc gây ra thông báo.
- Ca "mở khóa tài khoản không tạo thông báo" của P18-07 cần Phần 21: kiểm thử 4 việc còn lại ngay, ca mở khóa bổ sung khi làm Phần 21.
- Không tạo thông báo rút tiền mẫu (mỗi yêu cầu chỉ một thông báo, tạo mẫu sẽ chặn thông báo thật ở Phần 23).

## 4. Câu trả lời của người dùng (05/12/2026)

### Nghiệp vụ
Không có câu hỏi.

### Người dùng thấy
- U1 (a): dưới 1 phút "1 phút trước"; dưới 60 phút "N phút trước"; dưới 24 giờ "N giờ trước"; từ 24 giờ so ngày theo lịch giờ Việt Nam: lệch 1 ngày "Hôm qua", 2 đến 7 ngày "N ngày trước", hơn 7 ngày dd/mm/yyyy.
- U2 (a): giờ "bây giờ" là NOW() của MySQL do máy chủ trả kèm (bay_gio).
- U3 (a): luôn ghi "Hiển thị 5 thông báo gần nhất" như đặc tả và thiết kế.
- U4 (a): trang /thong-bao luôn hiện dòng "Hiển thị a-b trên N thông báo"; thanh phân trang chỉ hiện khi có từ 2 trang; chưa có thông báo thì chỉ hiện "Chưa có thông báo nào.".
- U5 (a): số trang ghi lên địa chỉ /thong-bao?trang=2; trang vượt quá thì tự chuyển về trang cuối.
- U6 (a): bấm thông báo khi đang ở đúng trang đó thì chỉ chuyển hoặc cuộn tới, nội dung đang hiện giữ nguyên; khóa đã bị xóa thì mở trang và thấy 404 như Phần 8.
- U7 (a): đánh dấu đã đọc trước rồi mới chuyển trang; chọn ở lại ở hộp "Rời trang?" thì thông báo vẫn đã đọc.
- U8 (a): "Đánh dấu tất cả đã đọc" không hiện ô thông báo nhỏ; lỗi mạng thì ô thông báo nhỏ màu đỏ câu lỗi chung, đứng yên.
- U9 (b): lý do kết thúc bằng ".", "!" hoặc "?" thì không thêm dấu chấm; sửa đặc tả 18.4.
- U10 (a): dưới 420px bảng chuông nằm ngay dưới đầu trang, rộng bằng màn hình trừ hai lề 16px.
- U11 (a): ô vai trò không có dòng bỏ chọn.

### Kỹ thuật
- K1 (a): taoThongBao và 5 hàm dựng câu ở backend/chuc_nang/thong_bao/thongBao.xuLy.js; câu SQL ở thongBaoRepository.
- K2 (theo gợi ý): GET /thong-bao trả { so_chua_doc, bay_gio, thong_bao: [{ id, loai, noi_dung, da_doc, ngay_tao }] }; GET /thong-bao/tat-ca trả thêm trang, tong; POST /:id/da-doc trả { duong_dan, so_chua_doc }; POST /da-doc-tat-ca trả { so_chua_doc: 0 }. Xếp ngay_tao giảm dần rồi id giảm dần.
- K3 (theo gợi ý): id sai dạng 400; không có hoặc của người khác 404; đã đọc rồi bấm lại vẫn 200.
- K4 (theo gợi ý): trang tự tách phần in đậm theo mẫu câu, không khớp thì hiện cả câu không đậm.
- K5 (theo gợi ý): lấy lại số trên chuông như mục 3.
- K6 (a): hook useDongKhiBamNgoai dùng ở ô vai trò, chuông, ChonNganHang (và menu ảnh đại diện đầu trang "Quản trị", xem dưới); không đổi ChonSapXep, ChonLyDoBaoCao.
- K7 (a): thêm hai lệnh npm thong-bao-mau, xoa-thong-bao-mau; hướng dẫn bấm tay ghi từng bước bấm chuột ở mục NPM SCRIPTS của VS Code, kèm cách bật mục đó nếu chưa thấy.

### Việc thêm
- Menu ảnh đại diện ở đầu trang "Quản trị": bấm thì mở, bấm ra ngoài hoặc phím Esc thì đóng, giống đầu trang công khai, dùng hook useDongKhiBamNgoai. Đặc tả không ghi cách mở menu này nên không phải sửa đặc tả.
- Đồng ý câu sửa đặc tả và danh sách kiểm thử Phần 2.

### Đã sửa đặc tả và danh sách kiểm thử (05/12/2026)
- Đặc tả Phần 2 mục 2.3: dòng "Khác thiết kế" thêm câu về ô chọn vai trò.
- Danh sách kiểm thử Phần 2: P02-15 thêm ý ô vai trò chỉ xổ khi bấm.
- Đặc tả Phần 18: 18.3 thêm ba dòng (thời điểm tương đối, phân trang và số trang trên địa chỉ, bảng chuông ở màn hẹp); 18.4 sửa dòng dấu chấm cuối lý do.
- Danh sách kiểm thử Phần 18: P18-02 thêm lý do kết thúc bằng "?"; P18-08 thêm các mốc giáp ranh.
