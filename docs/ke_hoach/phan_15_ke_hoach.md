# Kế hoạch Phần 15. Bài trắc nghiệm (học viên làm bài)

- Đặc tả: docs/dac_ta/phan_15_trac_nghiem.md. Danh sách kiểm thử: docs/kiem_thu/phan_15_trac_nghiem.md.
- Màn thiết kế: thiet_ke/trac_nghiem/ (6 màn: gioi_thieu_chua_lam, gioi_thieu_da_lam, dang_lam, hoi_lai_khi_nop, hoan_thanh, xem_dap_an).
- Dùng lại: hàm chấm lượt chamLuot (backend/chuc_nang/trac_nghiem/tracNghiem.xuLy.js, Phần 8 tạo sớm), luotLamBaiRepository.js, tienDoHocRepository.luuKetQuaTracNghiem (giữ điểm cao hơn, đánh dấu học xong), luật xét quyền mở bài xetMoBai của trang học (Phần 14), đường GET /api/khoa-hoc/:id/bai/:idBai/trac-nghiem-xem của chủ khóa và admin (Phần 11), hàm dinhDangDiemTracNghiem, nhanLoaiBai, dinhDangThoiLuong, themBaiDaXong ở frontend, hộp thoại dùng chung HopThoai, ô thông báo nhỏ useThongBao.
- Bài số 1 không bao giờ là bài trắc nghiệm (Phần 7), nên chế độ học thử không gặp bài trắc nghiệm.
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt có trang thì thêm vitest và npm run build), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | 4 đường làm bài của học viên; kiểm thử P15-01 đến P15-12, P15-17 | Đã xong 02/12/2026 (npm test backend 233/233, lint đạt), chờ người dùng xem |
| 2. Trang | Bài trắc nghiệm trên trang học (giới thiệu, làm bài, hỏi lại khi nộp, hộp kết quả, xem đáp án, chủ khóa và admin xem câu hỏi); vitest hàm thuần; cập nhật cho_bam_tay.md và tài liệu; hướng dẫn bấm tay. Kèm hai sửa nhỏ ngoài Phần 15: ô thông báo "Đăng nhập thành công.", "Bạn đã đăng xuất." (sửa đặc tả 3.3, 3.7, kiểm thử P03-24, P03-25, P03-28, thêm P03-29); lưới "Khóa học của tôi" cố định 3 cột (sửa đặc tả 14.7, thêm P14-20) | Đã xong 02/12/2026 (npm test backend 233/233, vitest 119/119, lint hai bên, build đạt), chờ người dùng bấm tay |

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/trac_nghiem/tracNghiem.duongDan.js: GET /bai-hoc/:id/trac-nghiem, POST /bai-hoc/:id/lam-bai, PUT /bai-hoc/:id/lam-bai/cau-tra-loi, POST /bai-hoc/:id/lam-bai/nop. Mỗi đường gắn canVaiTro(HOC_VIEN) (khách 401, người cung cấp và admin 403), vì nhóm /bai-hoc còn đường video và tài liệu công khai nên không chặn theo nhóm.
- backend/chuc_nang/trac_nghiem/tracNghiem.kiemTra.js: id bài; { id_luot, so_thu_tu (1 đến 50), lua_chon (A, B, C, D) }; { id_luot }.
- backend/chuc_nang/trac_nghiem/tracNghiem.nhanYeuCau.js.
- backend/tests/phan_15_trac_nghiem.test.js.

Sửa:
- backend/chuc_nang/trac_nghiem/tracNghiem.xuLy.js: tách hàm tinhDiem(dung, tong); thêm layTracNghiem, batDauLamBai, luuCauTraLoi, nopBai.
- backend/chuc_nang/trang_hoc/trangHoc.xuLy.js: export xetMoBai.
- backend/repositories/luotLamBaiRepository.js: tạo lượt nếu chưa có, khóa dòng lượt kèm số giây đã qua (TIMESTAMPDIFF với NOW()), lưu một câu bằng JSON_SET, xóa một lượt.
- backend/repositories/baiHocRepository.js: layCauHoiLamBai (không có cột dap_an_dung).
- backend/repositories/tienDoHocRepository.js: đọc điểm cao nhất của một bài.
- backend/chuc_nang/tatCaDuongDan.js: gắn trac_nghiem.

### Đợt 2 (trang)
Tạo mới:
- frontend/src/api/tracNghiem.js.
- frontend/src/utils/tracNghiem.js, tracNghiem.test.js: chữ "5 câu, 10 phút", đếm câu đã làm, giây còn lại từ hạn chót, định dạng đồng hồ và thời gian làm, màu từng lựa chọn ở màn đáp án, cập nhật tiến độ cột bài sau khi chấm.
- frontend/src/pages/chung/trang_hoc/cac_phan/: KhungTracNghiem.jsx (điều phối), ManGioiThieuTracNghiem.jsx, ManLamBai.jsx (đồng hồ, câu hỏi, hàng đợi lưu, hộp hỏi lại), HopKetQuaTracNghiem.jsx, DanhSachDapAn.jsx (học viên sau khi nộp; chủ khóa và admin), TracNghiem.css.

Sửa:
- frontend/src/pages/chung/trang_hoc/TrangHoc.jsx, TrangHoc.css: thay chỗ tạm bằng KhungTracNghiem, bỏ lớp .th-trac-nghiem-tam, truyền hàm cập nhật tiến độ.
- frontend/src/pages/chung/trang_hoc/cac_phan/PhanDuoiBaiHoc.jsx: bài trắc nghiệm không lặp tên và loại bài (câu U1).
- frontend/src/components/hop_thoai/HopThoai.jsx (và .css): thêm lựa chọn nutX, chiDongBangNut (câu K5); các hộp cũ không đổi.
- docs/kiem_thu/cho_bam_tay.md, docs/ban_do_du_an.md, docs/tra_cuu_chuc_nang.md, backend/CLAUDE.md, frontend/CLAUDE.md.

## 3. Các chỗ cần chú ý

- Giờ còn lại tính ở máy chủ trong câu SQL: số giây đã qua = TIMESTAMPDIFF(SECOND, thoi_diem_bat_dau, NOW()); giây còn lại = thoi_gian_lam_bai x 60 trừ số giây đã qua, nhỏ nhất 0; còn lại 0 là hết giờ (khớp cách Phần 8 so). Thời gian làm = số giây đã qua, không quá thời gian làm bài.
- Máy chủ chấm lượt hết giờ ở ba chỗ, mỗi chỗ trong một giao dịch có khóa dòng lượt: GET (chấm, xóa lượt, trả ket_qua có het_gio true), POST bắt đầu (chấm lượt cũ, xóa, tạo lượt mới có id mới), POST nộp (chấm, het_gio true). PUT lưu câu khi đã hết giờ không chấm, trả 409 mã HET_GIO để trang tự nộp.
- Không lộ đáp án: câu hỏi gửi học viên lấy từ câu SQL riêng không có cột dap_an_dung; đáp án chỉ đọc lúc chấm và chỉ trả trong kết quả sau khi chấm. Kiểm thử dò toàn bộ dữ liệu trả về khi đang làm, không được có dap_an_dung hay dap_an ở bất kỳ tầng nào.
- Hàng đợi lưu: mọi lần lưu nối tiếp nhau (lần sau chờ lần trước xong), nên chọn A rồi B thật nhanh thì máy chủ giữ B. Nộp (bấm hoặc hết giờ): khóa nút chọn, làm mờ nút nộp, chờ hàng đợi chạy hết rồi mới gửi lệnh nộp; trong lúc chờ có lần lưu nhận LUOT_DA_HUY thì dừng, không nộp.
- Tạo lượt chống bấm hai lần cùng lúc: INSERT ... ON DUPLICATE KEY UPDATE id = id rồi mới SELECT ... FOR UPDATE, không sinh hai lượt, không kẹt khóa giữa hai giao dịch.
- Hai thẻ cùng làm: cả hai ghi vào cùng dòng lượt, câu chọn sau cùng được giữ. Trang gửi kèm id_luot (câu U6): lượt không còn hoặc đã là lượt khác thì 409 LUOT_DA_HUY.
- Kiểm thử đồng hồ không phải chờ: lùi thoi_diem_bat_dau bằng NOW() - INTERVAL ... trong database. Trang: hàm tính giây còn lại nhận hạn chót và giờ hiện tại làm tham số, vitest truyền giờ giả. Đồng hồ trên trang tính theo hạn chót (lúc nhận số giây cộng số giây), không đếm từng tiếng tích, nên thẻ ẩn hoặc máy ngủ dậy vẫn đúng.

## 4. Câu trả lời của người dùng (02/12/2026)

### Ký hiệu (C18)
- "5 câu · 10 phút" thành "5 câu, 10 phút"; "Điểm lần này: 6,00/10 · Đúng 3/5 câu" thành "Điểm lần này: 6,00/10, đúng 3/5 câu" (đúng chữ đặc tả). Nhãn cột bài, mũi tên ở "Bài trước", "Học bài tiếp theo", "Ẩn" giữ như Phần 11, 14. Giữ nút ✕ của hộp kết quả. Hình đồng hồ và hình tròn đúng, sai trước "Câu N." là hình SVG, giữ như thiết kế.

### Nghiệp vụ
- N1 (c). Phần 15 giữ đúng đặc tả: lượt hết giờ chỉ được chấm khi học viên mở lại, bấm bắt đầu, nộp, hoặc khi người cung cấp sửa bài. Ghi vào đặc tả Phần 22 mục 22.5: khi xét mốc 30%, lượt làm bài trắc nghiệm đã hết giờ mà chưa chấm (còn dòng luot_lam_bai, thời gian còn lại bằng 0) thì tính là bài đã học xong.
- Sau đợt 1 (02/12/2026), người dùng cho sửa thêm đặc tả Phần 22 (chỉ tài liệu, code làm ở Phần 22): hộp chi tiết đơn có ô "Tiến độ học: x/y bài (z%)" và nhãn đỏ "Đã học quá 30%" (so số nguyên: số bài xong x 10 > tổng số bài x 3), lượt trắc nghiệm hết giờ chưa chấm tính đã học xong, nhãn không chặn hoàn tiền; thêm kiểm thử P22-12 đến P22-15.

### Người dùng thấy
- U1 (a). Bài trắc nghiệm không lặp số thứ tự, tên và loại bài dưới khung (theo thiết kế); dưới khung chỉ có "Báo cáo bài học này".
- U2 (a). Chủ khóa và admin: trong khung trắng, bố cục màn đáp án: tên bài, "5 câu, 10 phút", từng câu với lựa chọn đúng tô xanh kèm "Đáp án đúng"; không điểm, không tô đỏ, không nút. Không tạo dòng luot_lam_bai.
- U3 (a). Đồng hồ và "Thời gian làm": dưới 1 giờ "08:42", từ 1 giờ "1:05:30" (như thời lượng video Phần 7).
- U4 (a). Hộp "Hoàn thành bài tập" chỉ đóng bằng nút ✕ (Esc và bấm ra nền tối không đóng).
- U5 (a). Lưu một câu lỗi (mất mạng, máy chủ lỗi): nút tròn quay về lựa chọn máy chủ đã lưu trước đó, ô thông báo đỏ hiện câu lỗi máy chủ trả về.
- U6 (b). Trang gửi kèm id_luot khi lưu và khi nộp; lượt không còn hoặc đã là lượt khác thì 409 LUOT_DA_HUY, dùng câu báo có sẵn của đặc tả, không thêm câu mới; trang về trang giới thiệu. Sửa đặc tả 15.4, 15.5 và danh sách kiểm thử (thêm P15-17).
- U7 (a). Sau khi chấm (nộp, tự nộp, mở lại lượt hết giờ), cột bài và khối "Bài tiếp theo" đổi ngay: dấu đã học, "Đã học x/y bài", phần trăm, nhãn điểm.
- U8. Câu báo lượt bị hủy hiện ô thông báo nhỏ kiểu đỏ rồi về trang giới thiệu; lúc đang gửi lệnh nộp, nút chọn và nút "Nộp bài" mờ, chữ nút giữ nguyên; không thêm màu cảnh báo cho đồng hồ.

### Kỹ thuật
- K1 (a). Các phần trang đặt trong pages/chung/trang_hoc/cac_phan/.
- K2. 409 LUOT_DA_HUY (không còn lượt hoặc id_luot khác); 409 HET_GIO khi lưu lúc đã hết giờ, loi là "Đã hết giờ, bài được tự nộp."; 400 câu chung "Thông tin chưa hợp lệ, vui lòng kiểm tra lại." khi so_thu_tu lớn hơn số câu; 404 trơn khi mất quyền học hoặc bài không phải trắc nghiệm, trang gặp 404 thì tải lại dữ liệu trang học để đi theo Phần 14 mục 14.3.
- K3 (a). Lựa chọn trả dạng cac_lua_chon: { A, B, C, D } cho cả lúc làm bài và lúc xem đáp án.
- K4. Chủ khóa và admin lấy câu hỏi qua đường có sẵn GET /api/khoa-hoc/:id/bai/:idBai/trac-nghiem-xem.
- K5 (a). Thêm lựa chọn nutX và chiDongBangNut vào HopThoai dùng chung.
- K6. Đồng hồ về 00:00 thì chờ thêm 1 giây rồi mới gửi lệnh nộp, để máy chủ chắc chắn thấy hết giờ (giờ máy chủ tính theo giây tròn).

### Sau bấm tay đợt 2 (02/12/2026)
- S1. Lỗi: mở lại bài sau khi lượt đã hết giờ thì hộp kết quả thiếu dòng "Đã hết giờ, bài được tự nộp." (tái hiện trên Chrome: hộp mất hẳn). Nguyên nhân: ở chế độ phát triển, React chạy thử phần tải dữ liệu hai lần nên trang gửi hai GET /api/bai-hoc/:id/trac-nghiem gần như cùng lúc; lần đầu được máy chủ chấm và trả het_gio true nhưng trang bỏ câu trả lời đó vì coi là lần cũ, lần sau lượt đã bị xóa nên không có gì. Sửa ở trang: utils/tracNghiem.js thêm docTraLoiMoBai (câu trả lời cũ vẫn được dùng nếu có ket_qua) và chuHopKetQua (chữ trong hộp); KhungTracNghiem.jsx, HopKetQuaTracNghiem.jsx dùng hai hàm này. Máy chủ không đổi. Thêm kiểm thử P15-14 ở máy chủ và vitest.

## 5. Bấm tay
Đợt 2 (02/12/2026): P15-13, P15-14, P15-15, P15-16, P11-11 (điểm ở trang chi tiết), P03-24, P03-28 (ô thông báo đăng nhập, đăng xuất), P14-20 (lưới Khóa học của tôi với 1 khóa và 4 khóa), P01-19 (trang học có bài trắc nghiệm không có chân trang).
