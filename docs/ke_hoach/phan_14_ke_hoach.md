# Kế hoạch Phần 14. Trang học, tiến độ, Khóa học của tôi

- Đặc tả: docs/dac_ta/phan_14_trang_hoc.md. Danh sách kiểm thử: docs/kiem_thu/phan_14_trang_hoc.md.
- Màn thiết kế: thiet_ke/trang_hoc/ (5 màn) và hai mục "Khóa học của tôi", "Tiến độ học" trong thiet_ke/ho_so/ho_so_hoc_vien.html.
- Dùng lại: luật "ai xem được khóa" và hàm tính phần trăm tiến độ của Phần 11 (chiTietKhoaHoc.xuLy.js), câu "học viên đã mua" (donHangRepository.js), màn KhoaHocKhongKhaDung (Phần 11), dòng nhắc khi bấm bài bị khóa (utils/chiTietKhoaHoc.js), nhãn loại bài trắc nghiệm (nhanLoaiBai), định dạng thời lượng và dung lượng (utils/soanKhoaHoc.js), cách gửi file của đường lấy ảnh (res.sendFile), việc đặt lại vị trí xem khi thay video (Phần 8, tienDoHocRepository.datLaiViTriVideo), ô thông báo nhỏ useThongBao, nút mua và giỏ của Phần 12.
- Ghi chú từ phần trước: kế hoạch Phần 8 câu K11 (bước P08-11 thêm vào kiểm thử tự động phan_08), kế hoạch Phần 11 câu U3 ("Vào học" đổi sang gọi GET .../vao-hoc), câu U5 (màn "Khóa học không khả dụng" dùng chung).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt có trang thì thêm vitest và npm run build), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | 6 đường của Phần 14, phát video theo đoạn, ghi tiến độ, Khóa học của tôi; kiểm thử P14-01 đến P14-14, phần máy chủ của P14-19, bước P08-11 còn chờ | Đã xong 02/12/2026 (npm test backend 220/220, lint đạt), chờ người dùng xem |
| 2. Trang học | /khoa-hoc/:id/hoc/:idBai (video, tài liệu, học thử, không khả dụng, cột bài, Ẩn và Hiện), nút "Vào học" ở trang chi tiết; vitest hàm thuần (gồm phần trang của P14-19) | Đã xong 02/12/2026 (npm test backend 220/220, vitest 108/108, lint hai bên, build đạt), chờ người dùng bấm tay |
| 3. Hồ sơ và tài liệu | Hai mục "Khóa học của tôi", "Tiến độ học"; cập nhật cho_bam_tay.md, ban_do_du_an.md, tra_cuu_chuc_nang.md, backend/CLAUDE.md, frontend/CLAUDE.md; hướng dẫn bấm tay; thêm S1 (dấu đã học đổi ngay), S2 (cột bài tự cuộn) | Đã xong 02/12/2026 (npm test backend 220/220, vitest 110/110, lint hai bên, build đạt), người dùng báo đạt bấm tay đợt 3 và hai ca S1, S2 |

Phần 14 đã xong ngày 02/12/2026: npm test backend 220/220, vitest 110/110, lint hai bên, build đạt; người dùng báo đạt mọi ca bấm tay kiểm được ở Phần 14 (đợt 2: 6 ca trang học gồm P14-15, P14-16, P14-17, P11-11 nhãn "Đã học", P11-12 mở bài và "Vào học", P01-19 trang học không có chân trang; đợt 3: P14-18 phần hồ sơ, S1 dấu đã học đổi ngay, S2 cột bài tự cuộn). Còn chờ phần sau: P14-18 phần khóa không khả dụng (Chờ Phần 19), liên kết "Báo cáo bài học này" mở hộp (Chờ Phần 16), nội dung bài trắc nghiệm trên trang học (Phần 15). Người dùng tự commit.

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/trang_hoc/trangHoc.duongDan.js: GET /khoa-hoc/:id/vao-hoc, GET /khoa-hoc/:id/hoc/:idBai, POST /bai-hoc/:id/vi-tri, GET /bai-hoc/:id/video, GET /bai-hoc/:id/tai-lieu, GET /hoc-vien/khoa-hoc-cua-toi.
- backend/chuc_nang/trang_hoc/trangHoc.kiemTra.js: id khóa, id bài, { giay } số nguyên 0 đến 21600, ?tai_ve=1.
- backend/chuc_nang/trang_hoc/trangHoc.nhanYeuCau.js: nhận yêu cầu, trả kết quả, gửi file video và PDF.
- backend/chuc_nang/trang_hoc/trangHoc.xuLy.js: xét quyền mở bài (dùng chung cho mở bài và phát file), vào học, mở bài kèm ghi tiến độ, ghi vị trí (mốc liền mạch, ngưỡng 90%), Khóa học của tôi.
- backend/tests/phan_14_trang_hoc.test.js.

Sửa:
- backend/chuc_nang/chi_tiet_khoa_hoc/chiTietKhoaHoc.xuLy.js: tách và export hàm xét người xem khóa và hàm tính tiến độ (câu K2); trang chi tiết chạy như cũ.
- backend/repositories/tienDoHocRepository.js, baiHocRepository.js, donHangRepository.js, baoCaoKhoaHocRepository.js: các câu SQL mới.
- backend/constants/nghiepVu.js: khoảng xem liền mạch 15 giây, ngưỡng học xong video 90%.
- backend/chuc_nang/tatCaDuongDan.js: gắn trang_hoc, chặn nhóm /hoc-vien chỉ cho học viên.
- backend/tests/troGiup.js: hàm tạo bài video, tài liệu kèm file giả trong thư mục lưu trữ tạm của kiểm thử.
- backend/tests/phan_08_quan_ly_khoa_hoc.test.js: bước P08-11 còn chờ Phần 14.

### Đợt 2 (trang học)
Tạo mới:
- frontend/src/api/trangHoc.js.
- frontend/src/utils/trangHoc.js, trangHoc.test.js.
- frontend/src/hooks/useMuaKhoaHoc.js (tách từ KhungMuaHang, câu K7), frontend/src/hooks/useVaoHoc.js (nút "Vào học" dùng chung trang chi tiết và hồ sơ).
- frontend/src/pages/chung/trang_hoc/TrangHoc.jsx, TrangHoc.css.
- frontend/src/pages/chung/trang_hoc/cac_phan/: KhungPhatVideo.jsx, KhungXemTaiLieu.jsx, CotNoiDungKhoaHoc.jsx, DaiHocThu.jsx, PhanDuoiBaiHoc.jsx, KhoiBaiTiepTheo.jsx.

Sửa:
- frontend/src/router/AppRouter.jsx: đường /khoa-hoc/:id/hoc/:idBai.
- frontend/src/components/khung_trang/KhungCongKhai.jsx: lựa chọn bỏ chân trang (câu K8).
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/KhungMuaHang.jsx: "Vào học" gọi máy chủ; dùng hook mua chung.
- frontend/src/styles/variables.css: màu của khung tối kiểu rạp và khung xem PDF (lấy đúng từ thiết kế).

Khác kế hoạch ban đầu (đợt 2): tách thêm KhoiBaiTiepTheo.jsx vì khối "Bài tiếp theo" và hai nút chuyển bài nằm ngoài khung tối, còn tên bài và liên kết báo cáo nằm trong khung (PhanDuoiBaiHoc.jsx). Khung xem PDF chỉ tải khi mở bài tài liệu (React lazy), nên thư viện pdfjs-dist (khoảng 450 KB) không làm nặng các trang khác. Video gửi thêm vị trí khi tua xong (sự kiện seeked), đúng câu "tua đi hoặc tua lùi thì gửi ngay" của đặc tả 14.5.

### Đợt 3 (hồ sơ và tài liệu)
Tạo mới:
- frontend/src/pages/chung/ho_so/cac_phan/MucKhoaHocCuaToi.jsx, MucTienDoHoc.jsx và file .css.

Sửa:
- frontend/src/pages/chung/ho_so/TrangHoSo.jsx: bỏ hai khung tạm của học viên.
- docs/kiem_thu/cho_bam_tay.md, docs/ban_do_du_an.md, docs/tra_cuu_chuc_nang.md, backend/CLAUDE.md, frontend/CLAUDE.md.

## 3. Các chỗ cần chú ý

- Phát video theo đoạn: res.sendFile của Express tự đọc tiêu đề Range và trả 206 kèm Content-Range. Mỗi đoạn đều kiểm quyền lại. Không có quyền, bài đã xóa hay thiếu file đều 404, phản hồi không có đường dẫn file. Trình duyệt bỏ dở một đoạn khi tua thì bỏ qua lỗi. Gắn Cache-Control: private.
- Mốc liền mạch: một câu UPDATE duy nhất, mốc cũ trống coi là 0; vị trí mới lớn hơn hoặc bằng mốc và cách không quá 15 giây thì mốc lên vị trí mới; 90% so bằng số nguyên mốc x 10 >= thời lượng x 9; đã xong giữ xong.
- Liên kết "Báo cáo bài học này": máy chủ trả cờ phiếu chờ nên chữ mờ "Bạn đã báo cáo, đang chờ xử lý" chạy ngay; bấm liên kết chưa làm gì ("tạm: Phần 16 mở hộp báo cáo").
- File mẫu cho kiểm thử: tự ghi file rất nhỏ vào thư mục lưu trữ tạm của npm test (video có "ftyp" ở byte thứ 4, PDF bắt đầu bằng "%PDF-"), không dùng file thật, không đưa file mẫu lên GitHub.
- pdfjs-dist: đã có trong frontend/package.json, không cài thêm. Worker lấy từ gói theo cách Vite hỗ trợ. pdfjs tự tải PDF theo đường dẫn (C2 cho phép), nút "Tải về" là liên kết thường tới ?tai_ve=1.
- Bài trắc nghiệm (câu U5): trước Phần 15, mở bài vẫn được (tên, loại, cột, "Bài tiếp theo"), vùng nội dung tạm để trống ("tạm: Phần 15"); học viên mở vẫn ghi lần mở.
- Nhãn loại bài trong cột và dưới tên bài: video ghi "Video", tài liệu ghi "Tài liệu" (như thiết kế), trắc nghiệm theo Phần 11.

## 4. Câu trả lời của người dùng (02/12/2026)

### Nghiệp vụ
- N1 (a). Gửi vị trí mỗi khi vị trí trong video cách lần gửi trước từ 10 giây trở lên (tính theo thời gian của video, tua đi hoặc tua lùi thì gửi ngay). Xem 1,5x, 2x vẫn liền mạch. Sửa đặc tả 14.5, thêm kiểm thử P14-19.

### Người dùng thấy
- U1 (a). Bài đang mở luôn "Đang xem" và chấm cam; "Học đến đây" ở bài có lần mở gần nhất trong các bài còn lại (không tính bài đang mở). Học thử: chỉ chấm cam. Chủ khóa, admin: "Đang xem" và chấm cam, không dấu đã xong, không "Học đến đây", không phần trăm.
- U2. Học thử: không có "Bài trước", "Học bài tiếp theo"; khối "Bài tiếp theo" chỉ để xem. Chế độ đầy đủ: bài đầu nút "Bài trước" mờ, bài cuối nút "Học bài tiếp theo" mờ và khối "Bài tiếp theo" ẩn.
- U3 (a). Dòng nhắc ngay dưới dòng bài như Phần 11, ô nền trắng chữ xanh đậm.
- U4. Thanh công cụ "Trước" "3 / 8" "Sau", bỏ hai nút tròn hai bên; khung cao 560px cuộn bên trong, bỏ lớp mờ; hàng chấm khi tối đa 20 trang; 100% vừa bề rộng khung, mỗi lần 10%, từ 50% đến 200%.
- U5. Bài trắc nghiệm mở được, vùng nội dung tạm trống tới Phần 15.
- U6. Vị trí cũ trống hoặc 0 thì không hiện dòng "Lần trước"; từ 1 giờ hiện "1:15:30"; vị trí sát cuối vẫn phát tiếp; không tự phát.
- U7 (a). Gửi thêm khi rời bài trong web và khi thẻ trình duyệt bị ẩn, bằng Axios.
- U8. Ô "Bạn cần mua khóa học này để vào học." kiểu đỏ.
- U9. "Vào học" gặp khóa không khả dụng thì chuyển sang /khoa-hoc/:id; ở trang học thì màn hiện tại chỗ, không chân trang.
- U10. Thẻ "Khóa học của tôi" có ảnh bìa (chưa có thì khối màu trang trí); khối "Bài tiếp theo" giữ khối màu cố định; tên khóa bấm mở trang chi tiết; xếp theo thời điểm đơn được ghi nhận đã thanh toán.
- U11 (a). "Tiến độ học": chưa mua khóa nào thì "Bạn chưa mua khóa học nào."; có khóa nhưng đều không khả dụng thì chỉ có tiêu đề.
- U12. Tên thẻ trình duyệt là "05. Tên bài"; dải học thử làm như Phần 12; khung video có sẵn của trình duyệt.

### Kỹ thuật
- K1 (a). Cả 6 đường trong chuc_nang/trang_hoc, frontend api/trangHoc.js; nhóm /hoc-vien chặn ở tatCaDuongDan.js.
- K2. Export luật xem khóa và hàm tính tiến độ từ chiTietKhoaHoc.xuLy.js.
- K3. Không được mở bài: 404 kèm ma CAN_MUA_KHOA_HOC; trang hiện ô đỏ và chuyển về trang chi tiết (thay địa chỉ).
- K4. POST vi-tri: khách 401, người cung cấp và admin 403, không có quyền học hoặc bài không phải video 404; chưa có dòng tiến độ thì tạo; trang không báo lỗi khi gửi hỏng.
- K5. vao-hoc chỉ học viên (khách 401, vai trò khác 403), chưa mua 404; trùng giây thì lấy dòng tiến độ tạo sau; kiểm thử tự đặt giờ mở bằng SQL.
- K6. Cache-Control: private; bài video gọi đường tài liệu (hoặc ngược lại) 404; ?tai_ve khác 1 thì 400.
- K7. Tách hook useMuaKhoaHoc từ KhungMuaHang.
- K8. KhungCongKhai có lựa chọn bỏ chân trang, đường trang học trong nhóm đường riêng.
- K9. Lựa chọn "Ẩn" lưu localStorage một khóa chung, bọc try/catch, lỗi thì coi như đang hiện cột.

### Sau bấm tay đợt 2 (02/12/2026)
- S1. Dấu đã học xong đổi ngay: POST /api/bai-hoc/:id/vi-tri trả { da_hoc_xong }; vừa xong thì cột bài hiện dấu đã học, phần trăm và "Đã học x/y bài" tự cập nhật, không tải lại. Sửa đặc tả 14.5, 14.8; thêm kiểm thử vào P14-11 (máy chủ và vitest), P14-15 (bấm tay).
- S2. Cột bài tự cuộn tới bài đang mở khi vào trang (chỉ cuộn trong cột). Ghi vào đặc tả 14.4, P14-15.

## 5. Bấm tay
Ghi ở cuối đợt 2 và đợt 3.
