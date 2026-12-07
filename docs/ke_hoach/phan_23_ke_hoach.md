# Kế hoạch Phần 23. Quản trị yêu cầu rút tiền

- Đặc tả: docs/dac_ta/phan_23_quan_tri_rut_tien.md. Danh sách kiểm thử: docs/kiem_thu/phan_23_quan_tri_rut_tien.md.
- Màn thiết kế: thiet_ke/quan_tri_rut_tien/yeu_cau_rut_tien.html (bảng, bốn nút lọc kèm số, hộp "Xác nhận đã chuyển tiền", hộp "Từ chối yêu cầu rút tiền?").
- Dùng lại, không viết bản thứ hai:
  - Thông báo: taoThongBao, cauDaChuyenTien (không có mã thì dừng ở "đã được chuyển."), cauTuChoiRutTien (chuc_nang/thong_bao/thongBao.xuLy.js, Phần 18). Loại 'Đã chuyển tiền', 'Từ chối rút tiền' lấy từ LOAI_THONG_BAO.
  - Ví: không sửa. Ví tính lại từ yêu cầu rút mỗi lần xem (tinhVi, Phần 17): yêu cầu sang 'Đã chuyển' thì tiền tự sang "Đã rút", sang 'Từ chối' thì tự quay lại "Có thể rút".
  - Khóa dòng: nguoiCungCapRepo.khoaDong (Phần 22) rồi mới khóa dòng yeu_cau_rut_tien, cùng thứ tự Phần 17 (gửi yêu cầu), Phần 21 (khóa tài khoản), Phần 22 (hoàn tiền).
  - Từ chối: yeuCauRutTienRepo.tuChoi (Phần 21 đã viết) dùng lại cho nút "Từ chối" (câu K2).
  - Tên người: sqlTenKemDangNhap (repositories/nguoiDungRepository.js) cho cột "Người cung cấp" (câu U6) và dòng "Người xử lý".
  - Số tròn menu: quanTriRepo.demChoXuLy đã đếm yêu cầu 'Chờ duyệt'; trang gọi demLaiSo (useOutletContext của KhungQuanTri) sau khi xử lý xong.
  - Kiểm dữ liệu: schemaId (Phần 19), SAI_CHUNG, QUA_DAI (Phần 7), đoạn kiểm lý do bắt buộc 255 ký tự của Phần 19 (câu K3).
  - Frontend: khung khu quản trị, HopThoai, PhanTrang, moTaPhanTrang, KhoiCho, useThongBao, taiKhiCan, docSoTrang, NhanTrangThaiRutTien (Phần 17, màu trùng thiết kế quản trị: vàng #FBE7C2, xanh #D6EBE4, đỏ #F8D9D4), dinhDangTien, dinhDangNgay, dinhDangNgayGio; kiểu .hop-bang-qt, .khung-bang-qt, .bang-qt, .nut-bang-qt, .nhom-nut-tab, .nut-tab; độ rộng --rong-quan-tri; cách ghi bộ lọc và trang lên địa chỉ của trang Đơn hàng (Phần 22).
- Mỗi lần dừng: chạy đủ kiểm thử (npm test backend; đợt có trang thì thêm vitest, lint hai bên, npm run build), báo kết quả rồi chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không mở backend/.env. Nhật ký máy chủ không ghi số tài khoản, tên chủ tài khoản, CCCD: lib/logger.js và middleware/errorHandler.js chỉ ghi phương thức, đường dẫn và thông báo lỗi, không ghi nội dung gửi lên hay trả về; phần này không thêm dòng ghi nhật ký nào có các ô đó. Trang quản trị vẫn hiện số tài khoản và tên chủ tài khoản (việc của admin).

## 1. Tình trạng

Đã đọc và lập kế hoạch ngày 07/12/2026. Người dùng đã trả lời câu hỏi (mục 6). Đợt 1 xong ngày 07/12/2026: npm test 337/337 đạt (chạy ba lần liền, cả ba lần đạt), npm run lint backend không lỗi. Người dùng đã đồng ý đợt 1. Đợt 2 xong ngày 07/12/2026: npm test backend 337/337 đạt, vitest 192/192 đạt (24 file), npm run lint hai bên không lỗi, npm run build xong không cảnh báo; sửa thêm dòng file Word trong CLAUDE.md và docs/dac_ta/phan_00_chung.md theo lời người dùng. Người dùng đã bấm tay nhóm (a) (ca 1 đến ca 5) đạt và đồng ý đợt 2. Đợt 3 (chốt) xong ngày 07/12/2026: dọn docs/kiem_thu/cho_bam_tay.md (ba ca P23-07 và dòng phân trang lịch sử của P17-15 vào nhóm "Chờ ngày 08/12/2026", làm sau P17-15; xóa nhóm "Chờ Phần 23"); người dùng bỏ ca 5 nhóm (b) (khóa tài khoản nguyentuan khi đang có yêu cầu rút) để khóa "Học Cách Làm Giàu" không bị tính 1 lần ẩn, phần yêu cầu rút của P18-09 coi như đã kiểm bằng P21-03 và P21-12 (ghi chú ở cho_bam_tay.md, docs/kiem_thu/phan_18_thong_bao.md, phan_21_quan_tri_nguoi_dung.md). Chạy lại toàn bộ: npm test backend 337/337, vitest 192/192, lint hai bên không lỗi, npm run build xong. Phần 23 xong; còn bấm tay ngày 08/12/2026.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ và kiểm thử máy chủ | 3 đường của mục 23.5; kiểm thử P23-01 đến P23-06 và ca thêm P23-08; sửa đặc tả, danh sách kiểm thử, C10 theo câu trả lời | Xong 07/12/2026 |
| 2. Trang "Yêu cầu rút tiền" | /quan-tri/rut-tien, hai hộp; vitest hàm thuần; bấm tay phần làm được ngay (bảng trống) | Xong 07/12/2026 |
| 3. Chốt | Cập nhật tài liệu, cho_bam_tay.md (đưa các ca cần yêu cầu thật vào nhóm "Chờ ngày 08/12/2026"), chạy lại toàn bộ | Xong 07/12/2026 |

## 2. Dữ liệu thật trong database ava (chỉ đọc, 07/12/2026 11:04)

Đọc bằng câu SELECT qua database/db.js, không sửa dữ liệu, không in cấu hình, không in số tài khoản và tên chủ tài khoản.

- Bảng yeu_cau_rut_tien đang trống: 0 "Chờ duyệt", 0 "Đã chuyển", 0 "Từ chối".
- Một admin: an123 (họ tên "Lê Việt An"), nên dòng người xử lý sẽ là "Lê Việt An (an123), [ngày giờ]".
- Sáu người cung cấp, chưa ai bị khóa. Chỉ an03 (họ tên "chu bá an") đã lưu thông tin nhận tiền; năm người còn lại chưa lưu.

Lượt bán đã thanh toán và lúc tiền sang "Có thể rút" (giờ Việt Nam):

| Người cung cấp | Khóa | Tiền nhận | Có thể rút từ |
| --- | --- | --- | --- |
| an03 | Thiết kế Nhà (khóa nay "Bị gỡ vĩnh viễn", tiền vẫn tính vào ví) | 359.100đ | 08/12/2026 14:18 |
| an03 | Thiết kế Giao Diện | 270.000đ | 09/12/2026 15:22 |
| an03 | Thiết kế Giao Diện | 270.000đ | 10/12/2026 08:15 |
| an03 | Thiết kế Giao Diện | 270.000đ | 13/12/2026 10:32 |
| nguyentuan | Học Cách Làm Giàu | 419.400đ | 08/12/2026 14:18 |
| nguyentuan | Học Cách Làm Giàu (đã hoàn tiền) | 0đ | - |
| htam | Tiếng Anh giao tiếp cho người mới bắt đầu | 795.000đ | 14/12/2026 10:17 |

Người cung cấp có "Có thể rút" từ 100.000đ vào ngày 08/12/2026 (từ 14:18):
- an03: 359.100đ, đã có thông tin nhận tiền, gửi yêu cầu được ngay. Từ 09/12/2026 15:22 thêm 270.000đ.
- nguyentuan: 419.400đ, phải lưu thông tin nhận tiền ở /ho-so#rut-tien trước khi gửi.
- Các người cung cấp khác: chưa có lượt bán qua 7 ngày (htam từ 14/12/2026).

Lưu ý cho ca bấm tay khóa tài khoản (P18-09 phần từ chối yêu cầu rút):
- Khóa tài khoản người cung cấp làm các khóa "Đang bán" của người đó bị hệ thống ẩn, và lần ẩn này được tính vào luật hai lần (C15).
- htam: khóa "Tiếng Anh giao tiếp..." đã có 1 lần ẩn được tính, khóa tài khoản htam lần nữa thì khóa học bị gỡ vĩnh viễn. Không dùng htam.
- nguyentuan ("Học Cách Làm Giàu") và an03 ("Thiết kế Giao Diện") đều chưa có lần ẩn nào. Đề nghị dùng nguyentuan cho ca này để giữ tiền của an03 cho các ca khác; sau ca này "Học Cách Làm Giàu" có 1 lần ẩn được tính.
- Đơn AVA-261201-0001 (P22-11 ca "Đã quá 7 ngày") gồm chính hai lượt 359.100đ và 419.400đ; không hoàn tiền hai lượt này thì ví không đổi.

## 3. Luật sẽ làm (tóm tắt đặc tả, để soát khi code)

### 3.1 Danh sách (GET /api/quan-tri/rut-tien?trang_thai=&trang=)
- trang_thai: tat-ca (mặc định), cho-duyet, da-chuyen, tu-choi; sai: 400 câu chung. trang: số nguyên từ 1.
- Mới nhất ở trên: ngay_tao giảm dần, cùng lúc thì id giảm dần (câu U3). 20 dòng mỗi trang. Trang vượt quá thì danh sách rỗng, trang tự về trang cuối theo tong (như Phần 19, 21, 22).
- Trả: so_dem { tat_ca, cho_duyet, da_chuyen, tu_choi }, tong, trang, yeu_cau[]: id, nguoi_cung_cap (theo câu U6), so_tien, ten_ngan_hang, so_tai_khoan, chu_tai_khoan (bản chép lúc gửi, in hoa không dấu như đã lưu), ngay_tao, trang_thai, ma_giao_dich_ngan_hang, ly_do_tu_choi, nguoi_xu_ly (sqlTenKemDangNhap của admin qua yeu_cau_rut_tien.id_quan_tri_vien; null khi chờ duyệt), ngay_xu_ly.

### 3.2 Đã chuyển (POST /api/quan-tri/rut-tien/:id/da-chuyen, nhận { ma_giao_dich })
- ma_giao_dich: không bắt buộc; bỏ dấu cách hai đầu; trống thì NULL; tối đa 50 ký tự.
- Một giao dịch (withTransaction):
  1. Đọc thường id_nguoi_cung_cap của yêu cầu (không bao giờ đổi). Không có: 404 câu chung.
  2. Khóa dòng nguoi_cung_cap (nguoiCungCapRepo.khoaDong).
  3. Khóa dòng yeu_cau_rut_tien (FOR UPDATE), đọc trang_thai. Khác 'Chờ duyệt': 409 "Yêu cầu này đã được xử lý.".
  4. UPDATE ... SET trang_thai = 'Đã chuyển', ma_giao_dich_ngan_hang, id_quan_tri_vien, ngay_xu_ly = NOW() WHERE id = ? AND trang_thai = 'Chờ duyệt' (câu cập nhật có điều kiện như mục 23.4); không dòng nào đổi: 409 như trên.
  5. taoThongBao(conn, idNcc, 'Đã chuyển tiền', { idYeuCauRutTien }, cauDaChuyenTien(so_tien, ma)).
- Không ghi lich_su_khoa_hoc (không phải thay đổi khóa học).

### 3.3 Từ chối (POST /api/quan-tri/rut-tien/:id/tu-choi, nhận { ly_do })
- ly_do: bắt buộc, bỏ dấu cách hai đầu; trống: 400 "Vui lòng nhập lý do" dưới ô ly_do; quá 255 ký tự: 400 (câu K3).
- Cùng 5 bước như 3.2, bước 4 là trang_thai = 'Từ chối', ly_do_tu_choi; bước 5 là thông báo 'Từ chối rút tiền' với cauTuChoiRutTien(so_tien, ly_do).

### 3.4 Chạy cùng lúc
- Hai admin bấm cùng một yêu cầu: dòng bị khóa nên yêu cầu sau chờ, đọc lại thấy đã xử lý và nhận 409; chỉ một thông báo. File SQL còn có khóa không trùng uq_thong_bao_yeu_cau (mỗi yêu cầu nhiều nhất một thông báo) làm lớp chặn cuối.
- Admin bấm "Đã chuyển" đúng lúc admin khác khóa tài khoản người cung cấp đó (Phần 21 tự từ chối "Tài khoản bị khóa"): cả hai cùng khóa dòng nguoi_cung_cap trước nên chạy lần lượt; việc sau thấy yêu cầu đã xử lý (Phần 23 nhận 409; Phần 21 không thấy yêu cầu chờ nên không tạo thông báo thứ hai).
- Người cung cấp gửi yêu cầu mới (Phần 17) đúng lúc admin từ chối yêu cầu cũ: Phần 17 cũng khóa dòng nguoi_cung_cap trước nên chạy lần lượt; gửi trước thì bị chặn "đang có yêu cầu chờ", gửi sau thì gửi được.

## 4. So thiết kế với đặc tả

Làm theo đặc tả hoặc C18, không hỏi:
- "Chủ TK" trong thiết kế có dấu ("NGUYỄN MINH TUẤN"); đặc tả ghi in hoa không dấu như đã lưu. Hiện đúng chữ đã lưu (Phần 17 lưu dạng "TRAN THI BICH").
- Nút phân trang "‹ Trước", "Sau ›": làm "Trước", "Sau" (PhanTrang có sẵn).
- Dòng dưới bảng đổi đơn vị theo bộ lọc đúng chữ thiết kế: "yêu cầu", "yêu cầu chờ duyệt", "yêu cầu đã chuyển", "yêu cầu bị từ chối".
- Chữ mờ ô lý do "Ví dụ: Số tài khoản không đúng" và khung nền xanh nhạt của dòng "Số tiền sẽ quay lại mục có thể rút.": lấy theo thiết kế (đặc tả không ghi, không trái).
- Mã giao dịch dưới nhãn "Đã chuyển" là chữ xám 13px; lý do từ chối nằm trong khung nền đỏ nhạt #FDF0EE chữ #8A2A1F, chữ "Lý do từ chối:" đậm, như thiết kế.

Chỗ đặc tả và thiết kế nói khác nhau hoặc chưa nói: hỏi ở mục 6 (câu U1, U3, U4, U5, U7).

## 5. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/quan_tri_rut_tien/quanTriRutTien.duongDan.js: 3 đường của mục 23.5 (chỉ admin; nhóm /quan-tri đã chặn ở tatCaDuongDan.js).
- quanTriRutTien.kiemTra.js: trang_thai, trang; id trên địa chỉ (schemaId); ma_giao_dich; ly_do.
- quanTriRutTien.nhanYeuCau.js: nhận yêu cầu, gọi xử lý, trả kết quả.
- quanTriRutTien.xuLy.js: CHỨC NĂNG danh sách; đã chuyển; từ chối (hai chức năng dùng chung một hàm "xử lý một yêu cầu" với các BƯỚC 1 đến 5 ở mục 3.2); DÙNG CHUNG: câu báo.
- backend/tests/phan_23_quan_tri_rut_tien.test.js.

Sửa:
- chuc_nang/tatCaDuongDan.js: gắn chức năng mới.
- repositories/yeuCauRutTienRepository.js: đếm bốn lựa chọn và lấy một trang cho admin (kèm tên người cung cấp và người xử lý); đọc id người cung cấp của một yêu cầu; khóa dòng một yêu cầu theo id; ghi "Đã chuyển"; tuChoi thêm điều kiện trang_thai = 'Chờ duyệt' và trả số dòng đã đổi (câu K2, Phần 21 chạy y như cũ).
- chuc_nang/quan_tri_khoa_hoc/quanTriKhoaHoc.kiemTra.js: tách đoạn kiểm ly_do thành hằng dùng chung, schemaXuLyKhoa dùng lại (câu K3, không đổi cách chạy).
- tests/troGiup.js: thêm hàm tạo yêu cầu rút 'Chờ duyệt' bằng đường thật của Phần 17 (câu K5).
- docs/dac_ta/phan_23_quan_tri_rut_tien.md, docs/kiem_thu/phan_23_quan_tri_rut_tien.md (P23-01 thêm người xử lý; P23-07 theo câu trả lời; thêm P23-08), Phần chung C10 ở cả CLAUDE.md và docs/dac_ta/phan_00_chung.md (cột "Người cung cấp" nếu chọn U6 a, dòng "Người xử lý" của Phần 23).
- backend/CLAUDE.md: thêm chức năng quan_tri_rut_tien vào danh sách.

Kiểm thử tự động của đợt 1 (mỗi ca tự tạo người cung cấp, lượt bán qua 8 ngày, thông tin nhận tiền và yêu cầu của riêng mình; số đếm so theo hiệu trước và sau, vì file kiểm thử Phần 17, 21 chạy trước cũng để lại yêu cầu trong ava_test):
- P23-01 bốn lựa chọn và số đếm, mới nhất ở trên, 20 dòng mỗi trang và trang 2, trang vượt quá; mỗi dòng đủ ô; dòng đã xử lý có người xử lý "Họ tên (tên đăng nhập)" và ngày xử lý; yêu cầu bị tự từ chối do khóa tài khoản có người xử lý là admin đã khóa.
- P23-02 "Đã chuyển" mã "FT26101400123": dòng đổi đủ cột; đúng một thông báo "... đã được chuyển. Mã giao dịch: FT26101400123."; ví "Đã rút" tăng 500.000, "Đang chờ duyệt rút" 0; lịch sử yêu cầu của người cung cấp có mã.
- P23-03 mã "" và mã chỉ có dấu cách: NULL, câu dừng ở "đã được chuyển."; mã 51 ký tự: 400, dữ liệu không đổi.
- P23-04 lý do rỗng "Vui lòng nhập lý do"; 256 ký tự 400; "Tên chủ tài khoản không khớp": đủ cột, thông báo kèm lý do, "Có thể rút" tăng lại 300.000, gửi yêu cầu mới được.
- P23-05 hai admin (troGiup.taoAdmin) gửi đồng thời "Đã chuyển" và "Đã chuyển", rồi "Đã chuyển" và "Từ chối": đúng một 200, một 409 "Yêu cầu này đã được xử lý.", đúng một thông báo, dòng khớp lần thắng; chạy lặp nhiều lần như Phần 21, 22. Thêm: xử lý lại yêu cầu đã xử lý 409; id không có 404.
- P23-06 khách 401; học viên, người cung cấp 403 ở cả ba đường; Origin sai 403 ở hai đường POST.
- P23-08 (ca thêm, ghi vào danh sách kiểm thử): admin bấm "Đã chuyển" đồng thời với admin khác khóa tài khoản người cung cấp đó: không lỗi 500, đúng một kết quả, đúng một thông báo rút tiền.

### Đợt 2 (trang "Yêu cầu rút tiền")
Tạo mới:
- frontend/src/api/quanTriRutTien.js: 3 hàm gọi máy chủ.
- utils/quanTriRutTien.js và quanTriRutTien.test.js (vitest, hàm thuần): bốn lựa chọn lọc (giá trị, chữ nút, khóa số đếm, đơn vị dòng dưới bảng, câu bảng trống), đọc tham số trên địa chỉ, dựng địa chỉ trang, chữ dòng "Người xử lý: ..., dd/mm/yyyy HH:mm", chữ dòng nhận diện trong hộp (nếu chọn U5 b).
- pages/quan_tri/quan_tri_rut_tien/TrangQuanTriRutTien.jsx và .css: tiêu đề "Yêu cầu rút tiền", dòng "Bản thử nghiệm: chuyển khoản chỉ mô phỏng", bốn nút lọc kèm số, "Mới nhất ở trên", bảng 6 cột, dòng dưới bảng, PhanTrang. Nút "Từ chối" viền đỏ (.lockb của thiết kế) viết trong .css của trang như trang Danh mục đang làm.
- cac_phan/HopDaChuyenTien.jsx: hộp "Xác nhận đã chuyển tiền".
- cac_phan/HopTuChoiRutTien.jsx: hộp "Từ chối yêu cầu rút tiền?" (cùng cách của HopAnGoKhoa Phần 19: nút bấm được, trống thì chữ đỏ "Vui lòng nhập lý do").
- cac_phan/ManChoQuanTriRutTien.jsx: khung chờ (KhoiCho) đúng hình bảng.

Sửa:
- router/AppRouter.jsx: trang mới tải khi cần (taiKhiCan), bỏ "rut-tien" khỏi danh sách trang tạm TRANG_QUAN_TRI.
- Màn 375px: bảng kéo ngang bên trong khung (khung-bang-qt), nút lọc xuống dòng, hộp vừa màn hình.

Bấm tay của đợt 2 làm được ngay (database ava chưa có yêu cầu nào):
- P23-07 phần không cần yêu cầu: mở /quan-tri/rut-tien: tiêu đề, dòng "Bản thử nghiệm...", bốn nút lọc đều số 0, "Mới nhất ở trên", bảng trống (câu U4), dòng "Hiển thị 0 yêu cầu ..." đổi theo bộ lọc, menu "Yêu cầu rút tiền" không có số tròn; đổi bộ lọc thì địa chỉ đổi, tải lại trang giữ bộ lọc; ba bề rộng 1280, 768, 375px.
- P01-19 (trang mới không có chân trang), CTM-01 (khung chờ, mờ dần, gói tải khi cần).

Bấm tay cần yêu cầu thật (từ 08/12/2026 14:18): đưa vào nhóm "Chờ ngày 08/12/2026" của cho_bam_tay.md ở đợt 3, làm sau ca P17-15 (gửi yêu cầu), theo thứ tự:
1. P17-15 (đã có trong nhóm): an03 gửi yêu cầu 100.000đ (thử nút "Rút tối đa" nhưng không gửi số tối đa, để còn tiền cho các ca sau).
2. Ca "Đã chuyển" có mã (P23-07, P17-15 sau xử lý, P18-09 rút tiền): admin an123 thấy số tròn 1 ở menu, dòng của an03 có hai nút; bấm "Đã chuyển", gõ "FT26120800001", bấm "Đã chuyển": ô thông báo nhỏ "Đã xác nhận chuyển tiền", số tròn mất, dòng thành "Đã chuyển", mã giao dịch, dòng người xử lý "Lê Việt An (an123), [ngày giờ]". an03: chuông tăng 1 với câu có mã, /ho-so#rut-tien có mã, mục Ví "Đã rút" 100.000đ.
3. Ca "Từ chối": an03 gửi tiếp 100.000đ; admin bấm "Từ chối", để trống bấm "Từ chối" thấy chữ đỏ "Vui lòng nhập lý do"; gõ "Tên chủ tài khoản không khớp" rồi gửi: "Đã từ chối yêu cầu", khung lý do đỏ nhạt. an03: chuông có câu kèm lý do, tiền quay lại "Có thể rút", gửi được yêu cầu mới.
4. Ca hai thẻ và mã trống: an03 gửi 100.000đ; admin mở /quan-tri/rut-tien ở hai thẻ; thẻ 1 bấm "Đã chuyển" để trống mã (câu thông báo của an03 dừng ở "đã được chuyển."); thẻ 2 (chưa tải lại) bấm "Từ chối" có lý do: ô thông báo nhỏ đỏ "Yêu cầu này đã được xử lý.", bảng tự tải lại. an03 chỉ có một thông báo cho yêu cầu này. Sau ca này an03 còn 159.100đ có thể rút.
5. (Người dùng đã bỏ ca này ngày 07/12/2026, đã kiểm bằng P21-03 và P21-12; không đưa vào cho_bam_tay.md.) P18-09 khóa tài khoản: dùng nguyentuan (lưu thông tin nhận tiền trước, có 419.400đ); sau khi khóa, trang /quan-tri/rut-tien có dòng "Từ chối", "Lý do từ chối: Tài khoản bị khóa", người xử lý là admin đã khóa.

### Đợt 3 (chốt)
- frontend/CLAUDE.md (api mới), backend/CLAUDE.md (soát lại), docs/kiem_thu/cho_bam_tay.md: chuyển hai dòng của nhóm "Chờ Phần 23" (P17-15 sau xử lý, P18-09 rút tiền) vào nhóm "Chờ ngày 08/12/2026" kèm các ca của mục trên, xóa tiêu đề "Chờ Phần 23"; cập nhật mục 1 của file này.
- Chạy lại toàn bộ: npm test backend, vitest, lint hai bên, npm run build.

## 6. Câu hỏi

Người dùng trả lời ngày 07/12/2026:
- NGHIỆP VỤ: N1 a (không chặn mã giao dịch trùng, giữ đúng đặc tả).
- NGƯỜI DÙNG THẤY: U1 b (phần đã xử lý ở cột Hành động theo thiết kế; dòng "Người xử lý: Họ tên (tên đăng nhập), ngày giờ" thay dòng "Ngày xử lý"; sửa câu 23.3 cho khớp). U2 đến U10 đồng ý như đề xuất (U5: dòng "Người cung cấp: Họ tên (tên đăng nhập), số tiền" ở cả hai hộp; U6: ghi bổ sung C10).
- KỸ THUẬT: K1 đến K6 đồng ý hết. Khi code thêm hai hằng LY_DO_TU_CHOI_RUT_TOI_DA = 255, MA_GIAO_DICH_TOI_DA = 50 vào constants/nghiepVu.js (số lấy đúng mục 23.3); đoạn kiểm lý do dùng chung là hàm oLyDoBatBuoc(toiDa) trong quanTriKhoaHoc.kiemTra.js.

Các câu hỏi gốc:

### [NGHIỆP VỤ]
- N1. Mã giao dịch ngân hàng trùng với mã đã ghi ở một yêu cầu khác. Đặc tả và file SQL không có luật trùng (cột không có khóa không trùng).
  - Cách a: không kiểm trùng, đúng đặc tả. Admin gõ nhầm mã trùng thì vẫn ghi được.
  - Cách b: báo lỗi khi mã đã dùng ở yêu cầu khác. Đây là luật mới, cần thêm câu báo mới vào đặc tả 23.7.
  - Không gợi ý (nhóm NGHIỆP VỤ người dùng tự quyết theo CLAUDE.md).
  - Người dùng có thấy khác không: Có (chỉ khi gõ mã trùng).

Ghi chú (không phải câu hỏi): "Đã chuyển" không cần kiểm lại ví. Số tiền yêu cầu đã không quá "Có thể rút" lúc gửi và đã bị trừ khỏi "Có thể rút" từ lúc đó; hoàn tiền (Phần 22) chỉ làm được trong 7 ngày nên không đụng tiền đã qua tạm giữ, và Phần 22 đã khóa dòng người cung cấp cho đúng mốc 7 ngày.

### [NGƯỜI DÙNG THẤY]
- U1. Chỗ đặt phần "đã xử lý" (mã giao dịch hoặc lý do, người xử lý). Đặc tả: "Đã chuyển" kèm mã, "Từ chối" kèm lý do ở cột Trạng thái; lời dặn: thêm dòng "Người xử lý: Họ tên (tên đăng nhập), [ngày giờ xử lý]" dưới đó. Thiết kế: cột Trạng thái (rộng 116px) chỉ có nhãn; cột Hành động (rộng 230px) của dòng đã xử lý có dòng "Ngày xử lý: 09/10/2026" (chỉ ngày) rồi mã giao dịch hoặc khung lý do.
  - Cách a (đúng đặc tả và lời dặn): mọi thứ ở cột Trạng thái: nhãn, mã hoặc khung lý do, dòng người xử lý; bỏ dòng "Ngày xử lý" của thiết kế (ngày giờ đã có trong dòng người xử lý); cột Hành động của dòng đã xử lý để trống; đổi độ rộng hai cột (Trạng thái khoảng 230px, Hành động khoảng 150px) để khung lý do không bị ép hẹp.
  - Cách b (theo bố cục thiết kế): cột Trạng thái chỉ có nhãn; cột Hành động của dòng đã xử lý: mã hoặc khung lý do như thiết kế, rồi dòng xám nhỏ "Người xử lý: Lê Việt An (an123), 09/10/2026 14:30" thay cho dòng "Ngày xử lý" của thiết kế. Giữ độ rộng cột của thiết kế.
  - Cách c: như b nhưng giữ thêm dòng "Ngày xử lý: 09/10/2026" của thiết kế (ngày hiện hai lần).
  - Đề xuất b: nội dung đúng lời dặn, chỉ khác cột; giữ bố cục và độ rộng cột của thiết kế, cột Hành động có sẵn chỗ rộng cho khung lý do dài tới 255 ký tự, ngày không lặp. Chọn cách nào thì ghi rõ vào 23.3 và C10.
  - Người dùng có thấy khác không: Có.
- U2. Dạng dòng người xử lý: "Người xử lý: Lê Việt An (an123), 08/12/2026 14:30" (chữ xám nhỏ 13px; ngày giờ dd/mm/yyyy HH:mm; họ tên admin trống thì chỉ tên đăng nhập, theo sqlTenKemDangNhap). Đề xuất như vậy. Người dùng có thấy khác không: Có.
- U3. Thứ tự dòng ở lựa chọn "Tất cả". Đặc tả và dòng chữ "Mới nhất ở trên": theo ngày gửi giảm dần. Bảng mẫu trong thiết kế xếp theo nhóm trạng thái (4 dòng chờ, rồi 3 đã chuyển, rồi 3 từ chối; dòng từ chối 10/10 nằm dưới dòng 02/10), có lẽ do cách vẽ thiết kế lọc dòng theo nhóm.
  - Cách a: chỉ theo ngày gửi giảm dần, đúng đặc tả và dòng chữ.
  - Cách b: dòng "Chờ duyệt" luôn ở trên, mỗi nhóm mới nhất ở trên (giống bảng mẫu).
  - Đề xuất a: khớp chữ "Mới nhất ở trên"; muốn xem riêng yêu cầu chờ đã có nút "Chờ duyệt". Người dùng có thấy khác không: Có.
- U4. Bảng trống (database ava hiện chưa có yêu cầu nào, admin sẽ thấy ngay). Thiết kế không vẽ.
  - Cách a: câu giữa bảng theo bộ lọc, cùng mẫu trang Đơn hàng: "Chưa có yêu cầu rút tiền nào.", "Chưa có yêu cầu nào chờ duyệt.", "Chưa có yêu cầu nào đã chuyển.", "Chưa có yêu cầu nào bị từ chối."; dòng dưới bảng "Hiển thị 0 yêu cầu ... (20 dòng mỗi trang)".
  - Cách b: không có câu giữa bảng, chỉ dòng dưới bảng.
  - Đề xuất a, giống Phần 22; ghi các câu vào 23.3 và 23.7. Người dùng có thấy khác không: Có.
- U5. Hai hộp chỉ có câu "Bạn đã chuyển khoản cho người cung cấp này?" và tiêu đề, không ghi yêu cầu nào.
  - Cách a: giữ đúng thiết kế.
  - Cách b: thêm một dòng dưới tiêu đề ở cả hai hộp: "Người cung cấp: Trần Thị Bích (ncc01), 500.000đ" (giống dòng "Tài khoản:" Phần 21, "Khóa học:" Phần 22 người dùng đã chọn).
  - Đề xuất b, để admin không bấm nhầm dòng; ghi vào 23.3. Người dùng có thấy khác không: Có.
- U6. Cột "Người cung cấp" (lời dặn: phải có họ tên để so với tên chủ tài khoản; C10: khu quản trị hiện tên đăng nhập trừ các chỗ liệt kê).
  - Cách a: "Họ tên (tên đăng nhập)" chữ đậm như thiết kế, ví dụ "Trần Thị Bích (ncc01)"; họ tên trống thì chỉ tên đăng nhập. Thêm cột này vào danh sách ngoại lệ của C10.
  - Cách b: họ tên đậm ở dòng trên, tên đăng nhập chữ xám nhỏ ở dòng dưới.
  - Cách c: chỉ họ tên như thiết kế (trống thì "-").
  - Đề xuất a: cùng dạng mọi chỗ khác của C10 và dòng người xử lý ngay trong trang; có tên đăng nhập thì admin tìm được tài khoản ở trang Người dùng (trang này tìm theo tên đăng nhập). Người dùng có thấy khác không: Có.
- U7. Cột "Ngày gửi": thiết kế chỉ có ngày (12/10/2026). Cách a: chỉ ngày như thiết kế; cách b: ngày, dưới là giờ chữ xám (như cột ngày ở trang Đơn hàng). Đề xuất a, đúng thiết kế; giờ xử lý đã có ở dòng người xử lý. Người dùng có thấy khác không: Có.
- U8. Sau khi bấm nút trong hộp: nút mờ trong lúc gửi, không đóng được hộp. Thành công: đóng hộp, ô thông báo nhỏ "Đã xác nhận chuyển tiền" hoặc "Đã từ chối yêu cầu", bảng tải lại tại chỗ giữ bộ lọc và trang (bảng cũ hơi mờ tới khi có bảng mới), số trên bốn nút và số tròn menu cập nhật; trang đang xem hết dòng (ví dụ lọc "Chờ duyệt" và vừa xử lý dòng cuối của trang 2) thì tự về trang cuối. 409 hoặc 404: đóng hộp, ô thông báo nhỏ màu đỏ đúng câu máy chủ, tải lại bảng và số tròn (như Phần 21, 22). Lỗi dưới ô (lý do trống): hộp giữ mở, chữ đỏ dưới ô. Đề xuất như vậy. Người dùng có thấy khác không: Có.
- U9. Ô mã giao dịch: bỏ dấu cách hai đầu; trống hoặc chỉ có dấu cách thì lưu NULL; ô chặn gõ quá 50 ký tự; không giới hạn loại ký tự (đặc tả không có). Ô lý do: ô chặn gõ quá 255 ký tự, bỏ dấu cách hai đầu. Đề xuất như vậy. Người dùng có thấy khác không: Có.
- U10. Cách dùng như trang Đơn hàng: ghi trang_thai, trang lên địa chỉ (?trang_thai=cho-duyet&trang=2), tải lại trang giữ bộ lọc; không có ô tìm (đặc tả không có); hộp không ghi lên địa chỉ. Màn 375px: bảng kéo ngang trong khung, nút lọc và dòng "Mới nhất ở trên" xuống dòng. Đề xuất như vậy. Người dùng có thấy khác không: Có.

### [KỸ THUẬT]
- K1. Tên và chỗ đặt file như mục 5: backend/chuc_nang/quan_tri_rut_tien (quanTriRutTien.*), frontend pages/quan_tri/quan_tri_rut_tien (TrangQuanTriRutTien, cac_phan/HopDaChuyenTien, HopTuChoiRutTien, ManChoQuanTriRutTien), api/quanTriRutTien.js, utils/quanTriRutTien.js. Người dùng có thấy khác không: Không.
- K2. Giao dịch: đọc thường id người cung cấp, khóa dòng nguoi_cung_cap (khoaDong của Phần 22), khóa dòng yêu cầu, kiểm, cập nhật có điều kiện trang_thai = 'Chờ duyệt', tạo thông báo; tất cả trong một withTransaction. yeuCauRutTienRepo.tuChoi (Phần 21) thêm "AND trang_thai = 'Chờ duyệt'" và trả số dòng đã đổi để nút "Từ chối" dùng lại; Phần 21 đã khóa dòng trước khi gọi nên chạy y như cũ (kiểm lại bằng kiểm thử Phần 21). Thêm hàm daChuyen cùng kiểu. Người dùng có thấy khác không: Không.
- K3. Mã lỗi: 404 câu chung (id không có); 409 mã YEU_CAU_DA_XU_LY câu "Yêu cầu này đã được xử lý."; 400 lý do trống "Vui lòng nhập lý do" gắn cac_o.ly_do; lý do quá 255 ký tự và mã quá 50 ký tự: 400 "Nội dung quá dài." (QUA_DAI có sẵn, Phần 19 đang dùng cho lý do quá dài) gắn đúng ô; chỉ gặp khi gọi thẳng API vì ô trên trang đã chặn độ dài. Đếm độ dài theo ký tự như Phần 19 (soKyTu). Đoạn kiểm lý do của Phần 19 tách thành hằng dùng chung trong quanTriKhoaHoc.kiemTra.js, Phần 19 và Phần 23 cùng dùng. Người dùng có thấy khác không: Không.
- K4. Hai đường POST trả { id, trang_thai }; trang gọi lại GET danh sách và demLaiSo để vẽ lại (không trả nguyên dòng, vì số đếm bốn nút cũng phải đổi). Người dùng có thấy khác không: Không.
- K5. Kiểm thử: thêm vào tests/troGiup.js hàm tạo một yêu cầu 'Chờ duyệt' của người cung cấp mới (tạo khóa, lượt bán thanh toán 8 ngày trước bằng taoDonHang, lưu thông tin nhận tiền "Vietcombank", "0123456789", "TRAN THI BICH", gửi bằng guiYeuCauRut của Phần 17), để yêu cầu đi đúng đường thật. Yêu cầu 'Đã chuyển', 'Từ chối' cũ tạo bằng chính đường của Phần 23. Không sửa file kiểm thử Phần 17 (hàm chèn thẳng ở đó vẫn đúng; ghi ở mục đề xuất của báo cáo). Người dùng có thấy khác không: Không.
- K6. Nút "Từ chối" viền đỏ trong bảng viết trong .css của trang (trang Danh mục, Báo cáo đánh giá đang làm vậy), không thêm kiểu mới vào styles/base.css. Hộp lý do viết file riêng theo cách của HopAnGoKhoa (chữ, chữ mờ, khung nhắc khác nhau), không sửa file của Phần 19, 20. Người dùng có thấy khác không: Không.

## 7. Chỗ cần chú ý
- Giao dịch MySQL đọc theo ảnh chụp lúc đọc thường lần đầu: trạng thái yêu cầu dùng để quyết định phải đọc có khóa (FOR UPDATE) hoặc dựa vào câu cập nhật có điều kiện.
- Thông báo tạo trong cùng giao dịch: lỗi ở bước tạo thông báo thì yêu cầu cũng không đổi.
- Không ghi lich_su_khoa_hoc, không đụng ví (ví tự tính lại).
- Số tiền là DECIMAL(12,0): mysql2 trả số, cauDaChuyenTien đã định dạng 500.000đ (Phần 18 đã kiểm).
- Ngày xử lý lấy NOW() của MySQL (C10), không lấy giờ Node.
