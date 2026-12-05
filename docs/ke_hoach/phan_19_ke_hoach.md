# Kế hoạch Phần 19. Quản trị khóa học (danh sách, chi tiết, ẩn, gỡ vĩnh viễn, lịch sử thay đổi)

- Đặc tả: docs/dac_ta/phan_19_quan_tri_khoa_hoc.md. Danh sách kiểm thử: docs/kiem_thu/phan_19_quan_tri_khoa_hoc.md.
- Màn thiết kế: thiet_ke/quan_tri_khoa_hoc/ (10 màn).
- Dùng lại: canVaiTro chặn nhóm /quan-tri ở tatCaDuongDan.js; withTransaction; HANH_DONG_LICH_SU, BIEN_PHAP_BAO_CAO_KHOA_HOC, LOAI_THONG_BAO; ghiLichSu (Phần 8); taoThongBao, cauAdminAnKhoa, cauGoKhoa (Phần 18); guiFile (Phần 14); QUA_DAI, SAI_CHUNG, soKyTu (Phần 7); khung khu quản trị, PhanTrang, NhanTrangThaiKhoa, AnhBiaNho, AnhGiuCho, HopThoai, KhoiCho (Phần 1, 6, chuyển trang mượt); HopXemTracNghiem (Phần 11), KhungXemTaiLieu (Phần 14); dinhDangThoiLuong, dinhDangDungLuong (Phần 7); nhanLoaiBai, soHaiChuSo (Phần 11).
- Mỗi lần dừng: chạy đủ kiểm thử (npm test backend; đợt có trang thì thêm vitest, lint hai bên, npm run build), báo kết quả rồi chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

Đã chốt Phần 19 ngày 05/12/2026: mọi đợt xong, người dùng đã báo đạt bấm tay mọi lần dừng (đợt 3 và 4, đợt 5 và 6, sửa giao diện, nới bề rộng). Kết quả cuối: npm test backend 285/285, vitest 157/157, lint hai bên, build đạt. Ca "Bị ẩn (hệ thống - khóa tài khoản)" ở trang admin và thẻ khóa hệ thống ẩn chờ nút khóa tài khoản của Phần 21 (nhóm Chờ Phần 21 trong docs/kiem_thu/cho_bam_tay.md). Người dùng tự commit.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1 và 2. Máy chủ và kiểm thử máy chủ | 9 đường của mục 19.8, hàm gỡ vĩnh viễn dùng chung (Phần 21 gọi lại); kiểm thử P19-01 đến P19-12, thêm P19-15 (hai admin ẩn cùng lúc) | Đã xong 05/12/2026 (npm test backend 285/285, lint đạt), người dùng đồng ý |
| 3. Dời hai mảnh dùng chung | HopXemTracNghiem sang components/hop_thoai, KhungXemTaiLieu sang components/xem_bai (người dùng đã đồng ý) | Đã xong 05/12/2026, người dùng đã báo đạt bấm tay |
| 4. Trang danh sách | /quan-tri/khoa-hoc | Đã xong 05/12/2026 (npm test backend 285/285, vitest 151/151, lint hai bên, build đạt), người dùng đã báo đạt bấm tay |
| 4b. Gom kiểu bảng quản trị | .hop-bang-qt, .khung-bang-qt, .bang-qt (.gon), .nut-bang-qt trong styles/base.css; trang Danh mục và trang Khóa học dùng chung; quy tắc ghi ở frontend/CLAUDE.md (người dùng đồng ý đề xuất sau đợt 4) | Đã xong 05/12/2026, người dùng đã báo đạt bấm tay |
| 5. Trang chi tiết | /quan-tri/khoa-hoc/:id, các hộp, tab lịch sử, số tròn menu | Đã xong 05/12/2026 (npm test backend 285/285, vitest 157/157, lint hai bên, build đạt), người dùng đã báo đạt bấm tay |
| 6. Kết thúc | vitest, lint, build, frontend/CLAUDE.md, cho_bam_tay.md, hướng dẫn bấm tay | Đã xong 05/12/2026, người dùng đã báo đạt bấm tay |
| 7. Sửa giao diện trước khi chốt | Nới khu quản trị (--rong-quan-tri 1600px, cột phải trang chi tiết 320px); ba khối mỗi khối một hàng, ý chia 2 cột, chấm nhỏ; bỏ dòng "Học viên đã mua:" (máy chủ thôi trả hoc_vien_hoc_duoc), khối xám chỉ khi có lý do; cả dòng bài bấm được ở Phần 11, 14 và bảng bài admin; gom nút lọc, tab vào styles/base.css (.nhom-nut-tab, .nut-tab) | Đã xong 05/12/2026, người dùng đã báo đạt bấm tay |
| 8. Nới bề rộng các trang | Khu quản trị và trang học rộng hết màn (lề 32px từ 1600px), cột bài trang học 320 đến 420px; trang công khai, đầu trang, chân trang 1600px (--rong-toi-da); lưới thẻ giữ số cột; đoạn chữ dài tối đa 80ch; ảnh bìa admin cao tối đa 360px | Đã xong 05/12/2026, người dùng đã báo đạt bấm tay |

## 2. Danh sách file

### Đợt 1 và 2 (máy chủ)
Tạo mới:
- backend/chuc_nang/quan_tri_khoa_hoc/quanTriKhoaHoc.duongDan.js: 9 đường của mục 19.8 (chỉ admin; nhóm /quan-tri đã chặn ở tatCaDuongDan.js).
- quanTriKhoaHoc.kiemTra.js: trang_thai (tat-ca, dang-ban, bi-an, bi-go), trang, id, ly_do (trim, trống "Vui lòng nhập lý do", quá 255 ký tự "Nội dung quá dài."), muc (null, "gioi-thieu", "bai-<số>"), trang_thai_luc_mo { trang_thai, bi_an_boi }.
- quanTriKhoaHoc.nhanYeuCau.js: nhận yêu cầu, gọi xử lý; video, PDF và file cũ gửi bằng guiFile (theo từng đoạn).
- quanTriKhoaHoc.xuLy.js: CHỨC NĂNG danh sách, chi tiết, xem bài (file, trắc nghiệm), ẩn, gỡ vĩnh viễn, lịch sử, file cũ; DÙNG CHUNG chữ trạng thái C11, gỡ vĩnh viễn trong giao dịch đang mở (Phần 21 gọi lại), câu báo.
- backend/tests/phan_19_quan_tri_khoa_hoc.test.js: P19-01 đến P19-12.

Sửa:
- chuc_nang/tatCaDuongDan.js: gắn chức năng mới.
- repositories/khoaHocRepository.js: một trang danh sách cho admin, đếm bốn bộ lọc, một khóa cho admin (có thể khóa dòng).
- repositories/baiHocRepository.js: bài chưa xóa của khóa chưa xóa theo id bài; đặt khong_chan_ma_bam = 1 cho mọi bài của khóa (kể cả bài đã xóa); bài (kể cả đã xóa) thuộc khóa.
- repositories/baoCaoKhoaHocRepository.js: đổi kết quả phiếu theo 19.6.
- repositories/lichSuKhoaHocRepository.js: đếm số lần ẩn, đếm dòng, một trang lịch sử kèm tên đăng nhập, đường dẫn file cũ của một dòng.
- constants/nghiepVu.js: LY_DO_AN_TOI_DA = 255.
- chuc_nang/trang_hoc/trangHoc.nhanYeuCau.js: export guiFile (câu K2).
- backend/CLAUDE.md: thêm chức năng quan_tri_khoa_hoc.

### Đợt 3 (dời mảnh dùng chung)
Khác kế hoạch ban đầu: lớp CSS đổi tên theo chỗ mới (ctk-tn-* thành xtn-*, th-pdf-* thành xem-pdf-*); nhãn "PDF, 1,2 MB" có lớp riêng xem-pdf-nhan (trước dùng th-nhan-loai sang của trang học); trang chi tiết khóa học truyền hàm lấy câu hỏi bằng useCallback; HopXemTracNghiem nhận layCauHoi(idBai) thay cho idKhoa.
- pages/chung/chi_tiet_khoa_hoc/cac_phan/HopXemTracNghiem.jsx sang components/hop_thoai/HopXemTracNghiem.jsx kèm .css riêng (lớp ctk-tn-* tách khỏi TrangChiTietKhoaHoc.css), nhận hàm lấy câu hỏi từ ngoài; sửa import ở TrangChiTietKhoaHoc.jsx.
- pages/chung/trang_hoc/cac_phan/KhungXemTaiLieu.jsx sang components/xem_bai/KhungXemTaiLieu.jsx kèm CSS th-pdf-*, nhận đường dẫn file, tên file, dung lượng, có nút "Tải về" hay không; sửa import ở TrangHoc.jsx.

### Đợt 4 (trang danh sách)
- frontend/src/api/quanTriKhoaHoc.js; utils/quanTriKhoaHoc.js và quanTriKhoaHoc.test.js.
- pages/quan_tri/quan_tri_khoa_hoc/TrangQuanTriKhoaHoc.jsx và .css; cac_phan/ManChoQuanTriKhoaHoc.jsx.
- router/AppRouter.jsx: hai trang mới tải khi cần (taiKhiCan).

### Đợt 5 (trang chi tiết)
- pages/quan_tri/quan_tri_khoa_hoc/TrangQuanTriChiTietKhoaHoc.jsx và .css.
- cac_phan/: ManChoChiTietKhoaHoc.jsx, KhoiNoiDungKhoa.jsx, KhoiXuLyKhoa.jsx, HopAnGoKhoa.jsx, HopXemBai.jsx, MucLichSuThayDoi.jsx, HopFileCu.jsx.
- components/khung_trang/quan_tri/KhungQuanTri.jsx: cho trang con đếm lại số tròn (câu U9).

Khác kế hoạch ban đầu (đợt 5): utils/quanTriKhoaHoc.js dùng TRANG_THAI_KHOA, TU_AN (utils/quanLyKhoaHoc.js) và LOAI_BAI
(utils/soanKhoaHoc.js) có sẵn; hai tab của trang chi tiết có kiểu riêng .qtct-tab (giống nút lọc của trang danh sách);
KhungQuanTri truyền demLaiSo qua Outlet context; ba khối "Bạn sẽ học được gì", "Yêu cầu trước khi học", "Dành cho ai"
trống thì không hiện (như trang chi tiết khóa học Phần 11); khóa chưa có ảnh bìa thì khối trang trí như ảnh bìa nhỏ.

### Đợt 6 (kết thúc)
- frontend/CLAUDE.md (api mới, thư mục components/xem_bai, chỗ HopXemTracNghiem), docs/kiem_thu/cho_bam_tay.md, hướng dẫn bấm tay.

## 3. Câu trả lời của người dùng (05/12/2026)

### Nghiệp vụ
- N1 (b): trang gửi kèm trạng thái lúc mở trang (trang_thai, bi_an_boi) khi ẩn và khi gỡ; máy chủ khóa dòng rồi kiểm, khác lúc mở hoặc không cho phép theo bảng 19.4 thì 409 "Trạng thái khóa học vừa thay đổi, vui lòng tải lại trang.", giống Phần 8. Đã sửa đặc tả 19.5, 19.8 và kiểm thử P19-07.

### Người dùng thấy
- U1 (a): khóa đang bán vẫn có khối xám chỉ gồm "Học viên đã mua: vẫn học được" (làm theo đặc tả, thiết kế không vẽ). Sau đợt 6 người dùng đổi ý: bỏ hẳn dòng "Học viên đã mua:", khối xám chỉ khi có lý do (đã sửa đặc tả 19.4, 19.8, 19.10).
- U2 (a): bộ lọc và số trang của danh sách ghi lên địa chỉ (?trang_thai=bi-an&trang=2), quay lại vẫn đúng.
- U3 (a): hai tab chỉ đổi trong trang, địa chỉ giữ nguyên kể cả ?muc=.
- U4 (a): giá trị cũ, mới ghi đủ từng bước: lần ẩn thứ hai thì 'Quản trị viên ẩn khóa' cũ là chữ trạng thái cũ, mới "Bị ẩn (admin ẩn)"; 'Hệ thống gỡ vĩnh viễn' cũ "Bị ẩn (admin ẩn)", mới "Bị gỡ vĩnh viễn"; admin gỡ thì cũ là chữ trạng thái lúc đó, mới "Bị gỡ vĩnh viễn"; mọi dòng có ghi_chu là lý do. Đã sửa đặc tả 19.5 và kiểm thử P19-05, P19-08.
- U5 (b): dòng dưới bảng lịch sử dạng "Hiển thị 21-25 trên 25 thay đổi" như các bảng khác (không có đuôi "(20 dòng mỗi trang)", như thiết kế). Đã sửa đặc tả 19.7 và kiểm thử P19-13.
- U6 (a): chỉ "Giá trị cũ", "Giá trị mới" cắt một dòng, CSS tự thêm dấu ba chấm, rê chuột thấy đủ bằng ô chú thích của trình duyệt (title); "Hành động", "Ghi chú" xuống dòng bình thường.
- U7 (a): hộp tài liệu: tiêu đề "Bài 04 - <tên bài>", khung xem PDF như trang học (tên file, "PDF, 1,2 MB", −, phần trăm, +, "Trước", "x / y", "Sau") không có nút "Tải về", nút "Đóng", rộng 780px.
- U8 (a): hộp file cũ: tiêu đề là chữ cột Hành động của dòng đó; video, PDF (không có tên file, dung lượng) hoặc ảnh; nút "Đóng".
- U9 (a): số tròn menu đếm lại ngay sau khi ẩn hoặc gỡ thành công.
- U10 (a): lỗi khi gửi hộp ẩn hoặc gỡ: đóng hộp, ô thông báo nhỏ màu đỏ, tải lại dữ liệu trang; "trang tải lại" khi thành công là tải lại dữ liệu tại chỗ.
- Ô thông báo khi admin bấm "Ẩn khóa học" mà đó là lần ẩn thứ hai: "Đã gỡ vĩnh viễn khóa học" (người dùng chọn (b) sau đợt 1 và 2; đã ghi vào đặc tả 19.5).
- U11 (a): người cung cấp chưa có họ tên thì hiện tên đăng nhập (danh sách và trang chi tiết).

### Kỹ thuật
- K1: backend/chuc_nang/quan_tri_khoa_hoc; frontend pages/quan_tri/quan_tri_khoa_hoc/ có TrangQuanTriKhoaHoc và TrangQuanTriChiTietKhoaHoc; api/quanTriKhoaHoc.js.
- K2 (a): export guiFile từ trangHoc.nhanYeuCau.js.
- K3 (a): thư mục công dụng mới components/xem_bai/ cho KhungXemTaiLieu; HopXemTracNghiem vào components/hop_thoai/.
- K4: /api/quan-tri/bai-hoc/:id/... chỉ bài chưa xóa của khóa chưa xóa, đúng loại; sai thì 404. Đường trắc nghiệm trả tên, số thứ tự, thời gian, câu hỏi kèm đáp án đúng.
- K5 (a): ?muc= trỏ tới bài không thuộc khóa: 400 "Thông tin chưa hợp lệ, vui lòng kiểm tra lại.", không đổi gì.
- K6: đường lịch sử không trả đường dẫn kho, chỉ co_file_cu và loai_file_cu (video, tai_lieu, anh theo đuôi .mp4, .pdf, .jpg, .png).
- K7: 409 mã TRANG_THAI_DA_DOI như Phần 8.

### Ký hiệu (C18) và chỗ làm theo đặc tả
- "…" ở ô giá trị cũ: CSS tự cắt. "·" thành dấu phẩy ("Độ dài 12:00, 48 MB", "Trắc nghiệm, 5 câu, 10 phút"). "‹ Trước", "Sau ›" thành "Trước", "Sau". Dấu "*" sau "Lý do ẩn" giữ.
- "File cũ" mở hộp (đặc tả 19.7), không mở thẻ mới như thiết kế.
- Khung phát video là khung có sẵn của trình duyệt (như Phần 14 câu U12).

### Sửa giao diện sau đợt 6 (người dùng yêu cầu, 05/12/2026)
- Khu quản trị rộng tối đa 1600px (--rong-quan-tri); đầu trang "Quản trị" ở trang hồ sơ admin giữ 1280px như cũ.
- Ba khối của trang chi tiết admin: mỗi khối một hàng, ý chia 2 cột (1 cột dưới 600px), chấm đầu dòng 8px. Trang chi tiết công khai (Phần 11) giữ nguyên như thiết kế; người dùng chọn giữ nguyên, không đồng bộ hai trang.
- Khối trống thì không hiện (người dùng đồng ý).
- Cả dòng bài bấm được: Phần 11 và 14 bằng lớp trong suốt của tên bài phủ cả dòng (ô tích báo cáo, nút "Xem thử" nổi trên lớp đó); bảng bài admin bằng onClick ở dòng, nút "Xem" giữ cho bàn phím. Đã sửa đặc tả Phần 11 mục 11.3, Phần 14 mục 14.3, 14.4, Phần 19 mục 19.4.
- Gom nút lọc và tab vào styles/base.css (người dùng đồng ý).

### Nới bề rộng các trang (người dùng yêu cầu sau sửa giao diện, 05/12/2026)
- Biến mới trong styles/variables.css: --rong-toi-da 1600px (trước 1200px), --rong-quan-tri và --rong-trang-hoc none, --le-man-rong 32px, --do-dai-dong-chu 80ch.
- Đầu trang "Quản trị" mặc định rộng --rong-toi-da (thẳng hàng khung hồ sơ admin); trong khu quản trị rộng hết.
- Trang học: cột "Nội dung khóa học" clamp(320px, 22vw, 420px); khung PDF giữ 620px.
- Lưới thẻ: trang chủ khối nổi bật tối đa 4 cột, chuyên gia tối đa 6, danh sách tối đa 3, ô hồ sơ tối đa 3; khối "Khóa học mới nhất" (thẻ ngang) để tự thêm cột, màn 1600px thành 4 thẻ một hàng.
- Trang chi tiết công khai: cột phải một phần ba nhưng tối đa 420px. Mô tả khóa và nội dung Chính sách tối đa 80ch. Trang Thông báo giữ 900px như thiết kế.
- Đặc tả Phần 9 mục 9.3 sửa bề rộng banner; Phần chung không ghi bề rộng trang nên không sửa.
- Người dùng chốt: banner trang chủ không chặn chiều cao (giữ tỉ lệ 3:1); trang Thông báo giữ khung 900px; trang chi tiết công khai (Phần 11) giữ ba khối như thiết kế (câu chọn (a)).

## 4. Chỗ cần chú ý
- Số lần ẩn: đếm dòng 'Quản trị viên ẩn khóa' và 'Hệ thống ẩn do khóa tài khoản' của khóa, sau khi đã khóa dòng khoa_hoc trong giao dịch. Người cung cấp tự ẩn không tính, "Hệ thống bán lại do mở khóa tài khoản" không trừ. Đếm 0: ẩn thường. Từ 1: ghi 'Quản trị viên ẩn khóa' rồi 'Hệ thống gỡ vĩnh viễn', gỡ với lý do vừa gõ, một thông báo gỡ, phiếu 'Gỡ vĩnh viễn'. Ẩn đè khóa tự ẩn được tính một lần. Lịch sử sắp ngay_tao rồi id giảm dần.
- Một giao dịch: khóa dòng khoa_hoc, kiểm bảng 19.4 và trạng thái lúc mở, đếm, đổi khoa_hoc, (gỡ) khong_chan_ma_bam cho mọi bài, ghi lịch sử, taoThongBao(conn, ...), đổi phiếu. Lỗi ở bất kỳ bước nào thì hủy hết. Không chép file.
- Hai admin cùng lúc: người sau chờ người trước xong, đọc lại trạng thái, khác lúc mở thì 409. Học viên gửi báo cáo (FOR SHARE) và người cung cấp "Đăng" (FOR UPDATE) cùng khóa dòng khoa_hoc. Thứ tự khóa khoa_hoc rồi bai_hoc như Phần 8.
- File cũ: chỉ nhận số id dòng lịch sử, đường dẫn đọc từ database, phải bắt đầu bằng "kho_luu_tru/", khóa đã xóa hoặc thiếu file thì 404; không trả đường dẫn ra ngoài.
- Phân quyền: nhóm /quan-tri chặn một lần, khách 401, học viên và người cung cấp 403.
