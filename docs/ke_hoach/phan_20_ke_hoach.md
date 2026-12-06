# Kế hoạch Phần 20. Quản trị báo cáo khóa học và báo cáo đánh giá

- Đặc tả: docs/dac_ta/phan_20_quan_tri_bao_cao.md. Danh sách kiểm thử: docs/kiem_thu/phan_20_quan_tri_bao_cao.md.
- Màn thiết kế: thiet_ke/quan_tri_bao_cao/ (3 màn: bao_cao_khoa_hoc.html, bao_cao_danh_gia.html, bao_cao_danh_gia_hop_chi_tiet.html).
- Dùng lại: canVaiTro chặn nhóm /quan-tri ở tatCaDuongDan.js; withTransaction; BIEN_PHAP_BAO_CAO_KHOA_HOC, BIEN_PHAP_BAO_CAO_DANH_GIA; câu "đánh giá hợp lệ" và điểm trung bình (Phần 16); doiKetQuaKhiXuLyKhoa và ?muc= (Phần 19); demChoXuLy và số tròn menu (Phần 1); LY_DO_AN_TOI_DA, SAI_CHUNG; khung khu quản trị (demLaiSo), PhanTrang, HopThoai, KhoiCho; chuBienPhapBaoCaoKhoaHoc, chuBienPhapBaoCaoDanhGia, dinhDangNgay, soHaiChuSo; kiểu bảng, nút lọc chung trong styles/base.css.
- Mỗi lần dừng: chạy đủ kiểm thử (npm test backend; đợt có trang thì thêm vitest, lint hai bên, npm run build), báo kết quả rồi chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

Đã chốt Phần 20 ngày 06/12/2026: mọi đợt xong, người dùng đã báo đạt bấm tay mọi lần dừng (đợt 2 và 3 cả 10 ca, gồm P16-14, P16-15, P16-16; đợt 4; đợt 5). Kết quả cuối: npm test backend 302/302, vitest 168/168, lint hai bên, build đạt. Không có ca bấm tay nào phải chờ phần sau. Người dùng tự commit.

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ và kiểm thử máy chủ | 5 đường của mục 20.6; sửa câu thêm phiếu báo cáo đánh giá của Phần 16 (câu K2); kiểm thử P20-01 đến P20-10, P20-13 đến P20-16; chạy lại kiểm thử Phần 16 | Đã xong 06/12/2026 (npm test backend 299/299, lint đạt), người dùng đồng ý (cả cách đặt hộp "Các báo cáo (N)") |
| 2. Trang "Báo cáo khóa học" | /quan-tri/bao-cao-khoa-hoc, hộp "N báo cáo", phần dùng chung của hai trang | Đã xong 06/12/2026 (làm liền với đợt 3), người dùng đã báo đạt bấm tay |
| 3. Trang "Báo cáo đánh giá" và kết thúc | /quan-tri/bao-cao-danh-gia, hộp chi tiết, hộp ẩn; frontend/CLAUDE.md, cho_bam_tay.md, hướng dẫn bấm tay | Đã xong 06/12/2026 (npm test backend 299/299, vitest 167/167, lint hai bên, build đạt), người dùng đã báo đạt bấm tay |
| 4. Người xử lý và người ẩn (người dùng yêu cầu sau khi bấm tay đạt đợt 2 và 3) | Cột "Người xử lý" ở hai bảng trang và bảng phiếu trong hai hộp; dòng "Người ẩn: ... Lý do: ..." trong hộp chi tiết đánh giá đã ẩn; kiểm thử P20-17 | Đã xong 06/12/2026 (npm test backend 300/300, vitest 168/168, lint hai bên, build đạt), người dùng đã báo đạt bấm tay và đồng ý hai chỗ tự quyết |
| 5. Tên người dạng họ tên (người dùng yêu cầu sau đợt 4) | Hai trang báo cáo, các hộp và tab "Lịch sử thay đổi" (Phần 19) hiện "Họ tên (tên đăng nhập)", họ tên trống thì tên đăng nhập; sửa Phần chung C10; kiểm thử P19-16, P20-18 | Đã xong 06/12/2026 (npm test backend 302/302, vitest 168/168, lint hai bên, build đạt), người dùng đã báo đạt bấm tay |

Khác kế hoạch ban đầu (đợt 2 và 3): thêm cac_phan/KhungHopBaoCao.jsx (khung hộp rộng 680px, nút ✕, dòng thông tin) dùng chung cho hộp "Các báo cáo (N)" và hộp chi tiết; biến màu mới --mau-dong-cho (nền dòng "Chưa xử lý") trong styles/variables.css; hai trang cũ chỉ có tiêu đề trong danh sách TRANG_QUAN_TRI của router/AppRouter.jsx được thay bằng trang thật.

Đợt 4 (người dùng yêu cầu 06/12/2026): người xử lý lấy từ id_quan_tri_vien của phiếu, dòng đã gom lấy của phiếu mới nhất như lý do và ngày; dòng "Chưa xử lý" và phiếu chờ hiện "-". Hộp chi tiết đánh giá đã ẩn: "Đánh giá này đã bị ẩn. Người ẩn: [tên admin]. Lý do: [lý do ẩn]." (lý do đã kết thúc bằng ".", "?" hoặc "!" thì không thêm dấu chấm), đặt thành khối riêng ngay trên hàng nút vì lý do dài tới 255 ký tự; chỉ đường xem chi tiết của admin trả người ẩn và lý do ẩn. Bảng trang thêm cột 110px (khóa học 1042px, đánh giá 1070px), bảng phiếu trong hộp 560px, màn hẹp vẫn kéo ngang trong khung. Đã sửa đặc tả 20.4, 20.5, 20.6, 20.8 và danh sách kiểm thử (P20-01, P20-07, P20-08, P20-11, P20-12, thêm P20-17).

Đợt 5 (người dùng yêu cầu 06/12/2026): đổi tên người sang họ tên; vì trái Phần chung C10 ("Khu quản trị hiện tên đăng nhập") nên đã hỏi, người dùng chọn "Họ tên (tên đăng nhập)" để vẫn phân biệt người trùng họ tên. Đoạn SQL dùng chung sqlTenKemDangNhap(bí danh) trong repositories/nguoiDungRepository.js (phần sau cần hiện tên kiểu này thì dùng lại); tab lịch sử đổi trường ten_dang_nhap thành nguoi_thuc_hien. Đã sửa C10 (CLAUDE.md và docs/dac_ta/phan_00_chung.md), đặc tả 19.7, 20.3, 20.4, 20.5, 20.8 và danh sách kiểm thử Phần 19 (P19-11, thêm P19-16), Phần 20 (thêm P20-18).

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/quan_tri_bao_cao/quanTriBaoCao.duongDan.js: 5 đường của mục 20.6 (chỉ admin; nhóm /quan-tri đã chặn ở tatCaDuongDan.js).
- quanTriBaoCao.kiemTra.js: loc (tat-ca, chua-xu-ly, da-xu-ly), trang; muc { loai: "bai" | "gioi_thieu", id } và den_phieu; id; den_phieu không bắt buộc của xem chi tiết; ly_do (trim, trống "Vui lòng nhập lý do", tối đa 255 ký tự).
- quanTriBaoCao.nhanYeuCau.js: nhận yêu cầu, gọi xử lý, trả kết quả.
- quanTriBaoCao.xuLy.js: CHỨC NĂNG danh sách báo cáo khóa học, mở mục báo cáo, danh sách báo cáo đánh giá, xem chi tiết đánh giá, ẩn đánh giá (một giao dịch).
- backend/tests/phan_20_quan_tri_bao_cao.test.js.

Sửa:
- chuc_nang/tatCaDuongDan.js: gắn chức năng mới.
- repositories/baoCaoKhoaHocRepository.js: gom phiếu thành dòng kèm số đếm (một câu SQL), mọi phiếu của các dòng đang hiện (hộp "N báo cáo"), đổi phiếu chờ của một mục tới id den_phieu thành 'Không vi phạm'.
- repositories/baoCaoDanhGiaRepository.js: gom phiếu theo đánh giá kèm số đếm, mọi phiếu của một đánh giá kèm tên đăng nhập người báo cáo, đổi phiếu chờ tới id den_phieu thành 'Không vi phạm', đổi mọi phiếu thành 'Ẩn đánh giá'; câu thêm phiếu (Phần 16) thêm điều kiện bi_an = 0 và trả số dòng đã thêm (câu K2).
- repositories/danhGiaRepository.js: một đánh giá cho admin (có thể khóa dòng), ẩn đánh giá.
- chuc_nang/danh_gia_bao_cao/danhGiaBaoCao.xuLy.js: câu thêm phiếu không thêm dòng nào (đánh giá vừa bị ẩn) thì 404 như đánh giá không hợp lệ (câu K2).
- backend/CLAUDE.md: thêm chức năng quan_tri_bao_cao nếu file có danh sách chức năng.

### Đợt 2 (trang "Báo cáo khóa học")
- frontend/src/api/quanTriBaoCao.js: 5 hàm gọi máy chủ.
- utils/quanTriBaoCao.js và quanTriBaoCao.test.js: ba lựa chọn lọc, chữ dòng "Hiển thị ...", địa chỉ trang (?loc=, ?trang=), "Bài 05 - Tên (đã xóa)", "Phần giới thiệu khóa học", "N báo cáo", ?muc= của dòng, "N sao", "Nội dung lúc báo cáo: 1 sao - ...", ô trống thành "-".
- components/nhan/quan_tri/NhanKetQuaBaoCao.jsx và .css: nhãn "Chưa xử lý" vàng, "Không vi phạm" xanh, "Đã ẩn khóa", "Đã gỡ vĩnh viễn", "Đã ẩn đánh giá" đỏ.
- pages/quan_tri/quan_tri_bao_cao/TrangBaoCaoKhoaHoc.jsx và .css.
- cac_phan/KhungBangBaoCao.jsx và .css: phần dùng chung của hai trang (ba nút lọc kèm số, "Mới nhất ở trên", khung bảng, phân trang).
- cac_phan/ManChoBaoCao.jsx: khung chờ dùng chung của hai trang.
- cac_phan/BangCacBaoCao.jsx: bảng "Người báo cáo, Lý do, Ghi chú, Ngày gửi" dùng chung cho hộp "N báo cáo" và hộp chi tiết đánh giá.
- cac_phan/HopCacBaoCao.jsx: hộp "N báo cáo".
- router/AppRouter.jsx: hai trang mới tải khi cần (taiKhiCan).

### Đợt 3 (trang "Báo cáo đánh giá" và kết thúc)
- pages/quan_tri/quan_tri_bao_cao/TrangBaoCaoDanhGia.jsx và .css.
- cac_phan/HopChiTietDanhGia.jsx và .css, cac_phan/HopAnDanhGia.jsx.
- frontend/CLAUDE.md (api mới), docs/kiem_thu/cho_bam_tay.md, hướng dẫn bấm tay.

## 3. Câu trả lời của người dùng (06/12/2026)

### Nghiệp vụ
- N1 (b): chỉ đổi các phiếu admin đang thấy trên dòng. Máy chủ trả kèm mỗi dòng id phiếu mới nhất của dòng (den_phieu, lớn nhất trong dòng); trang gửi lại số này khi bấm "Mở khóa học" hoặc "Xem chi tiết" ở dòng "Chưa xử lý"; máy chủ chỉ đổi phiếu đang chờ của mục có id không lớn hơn số đó. Phiếu tới sau vẫn chờ, thành dòng "Chưa xử lý" khi tải lại. Bấm ở dòng đã xử lý không gửi số này, không đổi phiếu nào (cả báo cáo khóa học và báo cáo đánh giá). Đã sửa đặc tả 20.4, 20.5, 20.6 và danh sách kiểm thử (thêm P20-13, P20-14).

### Người dùng thấy
- U1 (a): "Mở khóa học" là liên kết thật. Bấm trái: đổi phiếu xong mới mở trang chi tiết trong cùng thẻ. Bấm chuột giữa hoặc Ctrl (hoặc Shift, Cmd) kèm bấm: đổi phiếu, trình duyệt mở thẻ mới, bảng ở thẻ cũ tự tải lại. Mở bằng menu chuột phải thì không đổi phiếu (hạn chế đã biết, ghi vào đặc tả 20.4).
- U2: chỉ nút "Mở khóa học", "Xem chi tiết" (và chữ "N báo cáo") bấm được, cả dòng không bấm được, vì bấm là đổi phiếu.
- U3 (a): bấm "Ẩn đánh giá" thì hộp chi tiết tạm ẩn, chỉ còn hộp "Ẩn đánh giá này?" như thiết kế; "Hủy" quay lại hộp chi tiết; ẩn xong đóng cả hai hộp, ô thông báo "Đã ẩn đánh giá", bảng tải lại.
- U4: số tròn menu đếm lại ngay khi mở hộp chi tiết; bảng tải lại khi đóng hộp.
- U5: nhận xét lúc báo cáo trống thì "Nội dung lúc báo cáo: 1 sao" (bỏ " - ").
- U6 (a): nhãn "Đã sửa sau khi bị báo cáo" trong hộp chi tiết hiện khi có ít nhất một phiếu mà nội dung lúc báo cáo khác nội dung hiện tại. Trên dòng bảng so với phiếu mới nhất của dòng (đặc tả có sẵn).
- U7: ghi chú trống hiện "-"; chữ dài cắt 2 dòng như thiết kế, rê chuột thấy đủ chữ (title).
- U8: ẩn đánh giá vừa bị admin khác ẩn: 409 "Đánh giá này đã bị ẩn.", ô thông báo nhỏ màu đỏ, đóng hộp, bảng tải lại.
- U9: lỗi khi bấm "Mở khóa học": ô thông báo nhỏ màu đỏ, ở lại trang.
- Đề xuất thêm (người dùng đồng ý): ở trang "Báo cáo khóa học", chữ "N báo cáo" bấm được, mở hộp liệt kê mọi phiếu của dòng đó (Người báo cáo là tên đăng nhập, Lý do, Ghi chú hoặc "-", Ngày gửi), cùng kiểu bảng "Các báo cáo" của hộp chi tiết đánh giá, nút "Đóng". Mở hộp không đổi kết quả phiếu nào. Danh sách phiếu trả kèm từng dòng trong GET /api/quan-tri/bao-cao-khoa-hoc (đúng các phiếu lúc tải bảng). Hộp có tiêu đề "Các báo cáo (N)", dưới tiêu đề hai dòng "Khóa học" và "Nội dung bị báo cáo" theo kiểu khung thông tin của hộp chi tiết đánh giá, nút ✕ ở góc như hộp chi tiết đánh giá. Đã ghi vào đặc tả 20.4, 20.6, 20.8 và danh sách kiểm thử (P20-15).

### Kỹ thuật
- K1 (a): hộp "Ẩn đánh giá này?" viết riêng (HopAnDanhGia), không sửa HopAnGoKhoa của Phần 19; tới Phần 21 nếu cần dùng lại thì gom một lần.
- K2: câu thêm phiếu báo cáo đánh giá (Phần 16) thêm điều kiện bi_an = 0, để phiếu không lọt vào đánh giá vừa bị ẩn đúng lúc học viên gửi; không thêm được dòng nào thì 404 như đánh giá không hợp lệ. Chạy lại kiểm thử Phần 16.
- K3: xem chi tiết hoặc ẩn đánh giá chưa có phiếu nào: 404. Mở mục báo cáo không có phiếu nào: 404.
- K4: máy chủ trả giá trị ENUM gốc, trang đổi chữ bằng hàm có sẵn. Danh sách trả { loc, trang, so_dem: { tat_ca, chua_xu_ly, da_xu_ly }, tong, dong }. Địa chỉ trang ?loc=chua-xu-ly&trang=2; "Tất cả" và trang 1 bỏ khỏi địa chỉ.
- K5: backend chuc_nang/quan_tri_bao_cao/quanTriBaoCao.*.js; frontend api/quanTriBaoCao.js, pages/quan_tri/quan_tri_bao_cao/TrangBaoCaoKhoaHoc.jsx và TrangBaoCaoDanhGia.jsx; components/nhan/quan_tri/NhanKetQuaBaoCao.jsx.

### Ký hiệu (C18) và chỗ làm theo thiết kế
- "‹ Trước", "Sau ›" thành "Trước", "Sau" (PhanTrang). Giữ sao ★ và nút ✕ đóng hộp. Không có "…", "·" trên giao diện.
- Dòng "Chưa xử lý" có nền vàng nhạt và vạch cam bên trái (.hot trong thiết kế).
- Ngày ở "Đánh giá hiện tại" là danh_gia.ngay_tao (Phần 16 giữ ngày này khi sửa), như thiết kế.

## 4. Chỗ cần chú ý
- Kiểm thử Phần 20 (backend/tests/phan_20_quan_tri_bao_cao.test.js) xóa sạch hai bảng bao_cao_khoa_hoc và bao_cao_danh_gia ở đầu mỗi ca. Kiểm thử các phần sau (nhất là Phần 21: khóa tài khoản đổi hoặc xóa phiếu chưa xử lý) phải tự tạo phiếu của riêng mình, không dựa vào phiếu có sẵn từ file chạy trước (đã ghi ở backend/CLAUDE.md mục 6).
- Gom phiếu: mỗi dòng là một bộ (id_bai_hoc, id_khoa_hoc, bien_phap_xu_ly) (báo cáo đánh giá: (id_danh_gia, bien_phap_xu_ly)). Hàm cửa sổ ROW_NUMBER đánh số phiếu trong nhóm theo ngay_tao rồi id giảm dần; phiếu số 1 cho lý do, ghi chú, ngày; COUNT, MAX(id) trong nhóm cho "N báo cáo" và den_phieu. Ba số đếm, tổng và một trang 20 dòng tính trong cùng một câu SQL nên luôn khớp nhau. Số dòng "Chưa xử lý" bằng số tròn menu (demChoXuLy của Phần 1).
- Mở xem: UPDATE ... WHERE bien_phap_xu_ly IS NULL AND id <= den_phieu. Hai admin cùng bấm thì người sau đổi 0 phiếu, cả hai vẫn mở được; phiếu ghi admin bấm trước.
- Ẩn đánh giá trong một giao dịch: khóa dòng danh_gia (FOR UPDATE), đã ẩn thì 409, chưa có phiếu thì 404, ghi bi_an = 1, ly_do_an, id_quan_tri_vien, đổi mọi phiếu sang 'Ẩn đánh giá'. Điểm trung bình tính lại tự động vì câu "đánh giá hợp lệ" đã lọc bi_an = 0. Học viên sửa đánh giá cùng lúc không ghi đè được (Phần 16 giữ nội dung khi bi_an = 1).
- "Đã sửa sau khi bị báo cáo": so số sao và nhận xét hiện tại với hai cột chụp lúc báo cáo, so an toàn với NULL (<=>) và so từng byte (COLLATE utf8mb4_0900_bin), vì kiểu so mặc định không phân biệt dấu, hoa thường. Hạn chế: sửa rồi sửa lại y như cũ thì không có nhãn.
