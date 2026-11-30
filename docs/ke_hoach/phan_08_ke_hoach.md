# Kế hoạch Phần 8. Quản lý khóa học của người cung cấp (đã xong)

- Đặc tả: docs/dac_ta/phan_08_quan_ly_khoa_hoc.md. Danh sách kiểm thử: docs/kiem_thu/phan_08_quan_ly_khoa_hoc.md.
- Dùng lại Phần 7: docs/ke_hoach/phan_07_ke_hoach.md (mọi câu trả lời N1-N5, T1-T9, D1-D5, E1-E8, K1-K8 của Phần 7 vẫn giữ nguyên khi trang quản lý dùng lại thành phần của trang tạo khóa).
- Mỗi đợt làm xong: chạy npm test, npm run lint ở backend và frontend, npm run build ở frontend, báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Mục 8 ghi toàn bộ câu trả lời của người dùng (30/11/2026). Chỗ nào mục 3 đến 7 nói khác mục 8 thì làm theo mục 8.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | 6 đường API của quản lý khóa, thêm id_bai_hoc_dang_thay và id_bai_hoc_cho_xoa vào đường file tạm, kiểm thử P08-01 đến P08-22 và P08-26 đến P08-28 | Đã xong 30/11/2026 (npm test backend 136/136, lint đạt), chờ người dùng báo đạt |
| 2. Hồ sơ, ẩn, đăng lại, xóa | Danh sách khóa ở hồ sơ, sao chép link, trang quản lý bước 1 (tạm chỉ xem), khối Ẩn và Xóa, chuyển thành phần dùng chung | Đã xong 30/11/2026, người dùng báo đạt bấm tay (trừ hai ca SQL, chuyển sang chờ Phần 19) |
| 3. Sửa khóa và sửa bài | Bật sửa bước 1, bước 2, thêm, sửa, xóa bài, thay file, cảnh báo bài học thử, sửa trắc nghiệm, Đăng thay đổi, hỏi khi rời trang | Đã xong 30/11/2026, người dùng báo đạt bấm tay (bỏ qua ca hồ sơ thiếu số điện thoại, đã có kiểm thử tự động P08-30) |

Phần 8 đã xong ngày 30/11/2026: npm test backend 138/138 (thêm P08-30 khi chốt), vitest 56/56, lint hai bên, build đạt. Các ca còn chờ phần sau ghi ở docs/kiem_thu/cho_bam_tay.md (Chờ Phần 11, 13, 14, 16, 19). Vitest 5 từng hỏng do bộ nhớ đệm node_modules/.vitest-cache bị ghi hỏng; người dùng đồng ý chạy npx vitest --clearCache, sau đó chạy lại bình thường.

## 2. Cách chia 3 đợt

| Đợt | Mã P08 | Cách kiểm | Xong đợt thì chạy được gì |
| --- | --- | --- | --- |
| 1 | P08-01 đến P08-22 | Tự động (npm test) | npm test qua hết; chưa có trang |
| 2 | P08-23, P08-25; P01-16 (phần khóa bị ẩn) | Bấm tay; vitest cho hàm thuần | Hồ sơ có danh sách khóa và nút sao chép link; mở /nguoi-cung-cap/khoa-hoc/:id thấy bước 1 điền sẵn (các ô tạm mờ, nút "Tiếp tục" tạm mờ), ẩn, đăng lại, xóa khóa chạy thật |
| 3 | P08-24 | Bấm tay; vitest cho hàm thuần | Đủ Phần 8 |

Lý do chia như vậy: khối "Ẩn khóa học" và "Xóa khóa học" nằm dưới bước 1 của trang quản lý, nên đợt 2 phải dựng sẵn bước 1 (dùng lại Buoc1ThongTinKhoaHoc ở chế độ chỉ xem, chế độ này cũng cần cho khóa bị gỡ vĩnh viễn). Đợt 3 mới bật sửa và nút "Đăng".

## 3. Danh sách file

### Đợt 1 (máy chủ)

Tạo mới:
- backend/chuc_nang/quan_ly_khoa_hoc/quanLyKhoaHoc.duongDan.js: 6 địa chỉ ở mục 4, chỉ người cung cấp (đã chặn nhóm /nguoi-cung-cap ở tatCaDuongDan.js).
- backend/chuc_nang/quan_ly_khoa_hoc/quanLyKhoaHoc.kiemTra.js: khuôn kiểm id khóa trên địa chỉ, khuôn "Đăng thay đổi" (dùng lại các mảnh của taoKhoaHoc.kiemTra.js: thông tin bước 1, tên bài, số thứ tự, câu hỏi, thời gian làm bài), khuôn "Đăng lại" (cam_ket = true).
- backend/chuc_nang/quan_ly_khoa_hoc/quanLyKhoaHoc.nhanYeuCau.js: nhận và trả cho 6 đường.
- backend/chuc_nang/quan_ly_khoa_hoc/quanLyKhoaHoc.xuLy.js, các khu:
  - CHỨC NĂNG: DANH SÁCH KHÓA CỦA TÔI; CHI TIẾT KHÓA ĐỂ SỬA.
  - CHỨC NĂNG: ĐĂNG THAY ĐỔI, các BƯỚC: khóa dòng và kiểm trạng thái (409 khi vừa bị admin ẩn hoặc gỡ); so danh sách bài gửi lên với bài hiện có; kiểm 3 đến 50 bài, bài số 1, lý do xóa, giá 24 giờ, file tạm và file trùng; xóa bài; thay file; thêm bài; đổi số thứ tự; sửa trắc nghiệm (chấm lượt hết giờ trước); sửa thông tin, giá, danh mục, ảnh bìa; đưa khóa ẩn về "Đang bán"; ghi lịch sử; chuyển file.
  - CHỨC NĂNG: TỰ ẨN KHÓA; ĐĂNG LẠI KHÓA TỰ ẨN; XÓA KHÓA HỌC.
  - DÙNG CHUNG: CÂU BÁO; ĐIỀU KIỆN XÓA KHÓA; CHUYỂN FILE CŨ VÀO KHO LƯU TRỮ.
- backend/repositories/tienDoHocRepository.js: đặt moc_luu_video và vi_tri_xem_cu về 0 cho học viên chưa xong bài video; cập nhật điểm cao nhất và da_hoc_xong khi chấm lượt hết giờ.
- backend/repositories/luotLamBaiRepository.js: đọc các lượt dở của một bài (kèm cờ hết giờ tính bằng NOW() trong SQL), xóa lượt.
- backend/repositories/baoCaoKhoaHocRepository.js: khóa còn phiếu chưa xử lý (phiếu về phần giới thiệu hoặc về bất kỳ bài nào của khóa).
- backend/chuc_nang/trac_nghiem/tracNghiem.xuLy.js (câu K2): hàm chấm một lượt trắc nghiệm theo các câu đã lưu (Phần 15 mục 15.4); Phần 15 thêm phần còn lại vào thư mục này.
- backend/tests/phan_08_quan_ly_khoa_hoc.test.js: P08-01 đến P08-22.

Sửa:
- backend/chuc_nang/tatCaDuongDan.js: gắn quanLyKhoaHoc.
- backend/chuc_nang/tao_khoa_hoc/taoKhoaHoc.kiemTra.js: xuất (export) các mảnh để Phần 8 dùng lại; schemaFileTam nhận thêm id_bai_hoc_dang_thay (không bắt buộc).
- backend/chuc_nang/tao_khoa_hoc/taoKhoaHoc.xuLy.js: nhanFileTam xử lý id_bai_hoc_dang_thay (bài phải của chính người đó, chưa xóa, khóa chưa xóa và chưa bị gỡ; mã băm bằng mã băm file hiện tại của bài đó thì báo "File giống hệt file hiện tại"; hạn mức 5GB trừ dung lượng file cũ của bài đang thay); xuất layDanhMuc, duongDanChinhThuc và hàm đọc file tạm để Phần 8 dùng lại. Hành vi của Phần 7 không đổi.
- backend/repositories/khoaHocRepository.js: danh sách khóa của người cung cấp, đọc một khóa của người cung cấp (có FOR UPDATE), cập nhật thông tin, đổi trạng thái, xóa mềm.
- backend/repositories/baiHocRepository.js: đọc bài chưa xóa kèm câu hỏi, khóa các bài, xóa mềm, đổi số thứ tự, thay file, xóa và ghi lại câu hỏi, đường dẫn file đang dùng của khóa.
- backend/repositories/lichSuKhoaHocRepository.js: thời điểm dòng 'Đổi giá' gần nhất và đã qua 24 giờ chưa (tính bằng NOW() trong SQL).
- backend/repositories/donHangRepository.js: khóa đã có người mua; khóa có đơn 'Chờ thanh toán', 'Hết hạn', 'Thất bại' tạo trong 24 giờ qua.
- backend/repositories/gioHangRepository.js: xóa khóa khỏi giỏ của mọi học viên.
- backend/constants/nghiepVu.js: thêm DOI_GIA_CACH_GIO = 24, LY_DO_XOA_BAI_TOI_DA = 255 (số của Phần 8 mục 8.4).
- backend/CLAUDE.md, frontend/CLAUDE.md: thêm quan_ly_khoa_hoc vào danh sách chức năng và file api.
- docs/dac_ta/phan_08_quan_ly_khoa_hoc.md mục 8.5: ghi thêm các trường mới nếu người dùng duyệt câu K3.

### Đợt 2 (hồ sơ, ẩn, đăng lại, xóa)

Chuyển chỗ (theo câu K7 đã chốt ở Phần 7 và frontend/CLAUDE.md: "Các thành phần dùng chung cho khóa học ở Phần 8 đặt trong components/khoa_hoc/"):
- Từ frontend/src/pages/nguoi_cung_cap/tao_khoa_hoc/cac_phan/ sang frontend/src/components/khoa_hoc/: ThanhBuoc.jsx, Buoc1ThongTinKhoaHoc.jsx, Buoc2BaiHoc.jsx, ChonAnhBia.jsx, ChonFileBai.jsx, ManSoanBai.jsx, SoanTracNghiem.jsx, ONhapTaoKhoaHoc.jsx (đổi tên theo câu K1).
- Phần CSS dùng chung trong TrangTaoKhoaHoc.css chuyển sang components/khoa_hoc/ (câu K1); TrangTaoKhoaHoc.css chỉ giữ kiểu riêng của trang tạo khóa.
- Dòng chú thích đầu các file đã chuyển đổi từ "Phần của trang Tạo khóa học mới: ..." sang câu nói thành phần đó là gì, dùng ở trang tạo khóa và trang quản lý khóa.
- Chuyển xong thì thư mục tao_khoa_hoc/cac_phan trống. Xin phép xóa thư mục trống này (không xóa file nào).

Tạo mới:
- frontend/src/pages/nguoi_cung_cap/quan_ly_khoa_hoc/TrangQuanLyKhoaHoc.jsx + .css: "Trang Quản lý khóa học, địa chỉ /nguoi-cung-cap/khoa-hoc/:id". Mở trang thì xóa mọi file tạm cũ (như Phần 7) và tải chi tiết khóa. Khóa của người khác hoặc đã xóa thì hiện trang 404.
- frontend/src/pages/nguoi_cung_cap/quan_ly_khoa_hoc/cac_phan/KhoiAnXoaKhoaHoc.jsx: khối "Quản lý khóa học" dưới bước 1 (hàng "Ẩn khóa học" với nút "Ẩn khóa học" hoặc "Đăng", hàng "Xóa khóa học" với dòng lý do không xóa được), hộp cam kết đăng lại, hộp "Xóa khóa học này?".
- frontend/src/pages/chung/ho_so/cac_phan/TheKhoaHocCuaToi.jsx: một thẻ khóa trong mục "Quản lý khóa học" ở hồ sơ.
- frontend/src/api/quanLyKhoaHoc.js: 6 lời gọi máy chủ.
- frontend/src/utils/quanLyKhoaHoc.js + .test.js (câu K12): hàm thuần như chữ "N bài, giá", dòng không xóa được theo các cờ, đổi dữ liệu máy chủ sang dữ liệu trang, tạo dữ liệu gửi "Đăng thay đổi", câu cảnh báo bài học thử.
- frontend/src/utils/saoChepChu.js: chép chữ vào bộ nhớ tạm (câu K5).

Sửa:
- frontend/src/router/AppRouter.jsx: thêm nguoi-cung-cap/khoa-hoc/:id trong khung công khai (có chân trang), chỉ người cung cấp.
- frontend/src/pages/chung/ho_so/cac_phan/MucQuanLyKhoaHoc.jsx (+ kiểu trong TrangHoSo.css): danh sách thẻ khóa.
- frontend/src/pages/nguoi_cung_cap/tao_khoa_hoc/TrangTaoKhoaHoc.jsx: đổi đường import sang components/khoa_hoc/.
- frontend/src/components/khoa_hoc/Buoc1ThongTinKhoaHoc.jsx, ChonAnhBia.jsx: chế độ chỉ xem (các ô mờ, không sửa được), ảnh bìa đang có trên máy chủ (câu T4).
- frontend/src/components/khoa_hoc/ThanhBuoc.jsx: hiện "2. Bài học (N)" ở trang quản lý (câu T1).
- frontend/src/styles/variables.css: màu còn thiếu của thiet_ke/quan_ly_khoa_hoc/ (nếu có).

### Đợt 3 (sửa khóa và sửa bài)

Sửa:
- TrangQuanLyKhoaHoc.jsx: bật sửa bước 1, sang bước 2, màn thêm và sửa bài, "Đăng" thay đổi, "Hủy", hỏi khi rời trang (dùng lại useHoiKhiRoiTrang), xử lý lỗi máy chủ (giá 24 giờ, trùng file, file tạm không còn, khóa vừa bị admin ẩn hoặc gỡ, danh sách bài không khớp).
- components/khoa_hoc/Buoc2BaiHoc.jsx: chữ nhỏ "Quản lý khóa học" và nhãn trạng thái cạnh tên khóa; nút "Xóa" mờ khi còn đúng 3 bài kèm chữ hiện khi rê chuột "Khóa học cần ít nhất 3 bài. Hãy thêm bài mới trước khi xóa."; ô "Lý do xóa" trong hộp "Xóa bài học này?" khi khóa đã có người mua; chế độ chỉ xem cho khóa bị gỡ.
- components/khoa_hoc/ManSoanBai.jsx: sửa bài đã có trên AVA (file đang dùng hiện tên file, dung lượng, nút "Thay file"); câu cảnh báo bài học thử; nhãn trạng thái cạnh "Khóa: <tên khóa>"; đường dẫn vị trí "Hồ sơ / Quản lý khóa học / Khóa học / Sửa bài học" (câu T2).
- components/khoa_hoc/ChonFileBai.jsx và frontend/src/api/taoKhoaHoc.js: gửi kèm id_bai_hoc_dang_thay khi thay file; báo "File giống hệt file hiện tại".
- utils/quanLyKhoaHoc.js + .test.js: thêm các hàm của đợt 3.

## 4. Các đường API (đợt 1)

Mọi đường nằm trong nhóm /api/nguoi-cung-cap: chỉ người cung cấp (khách 401, vai trò khác 403). Khóa của người khác hoặc đã xóa trả 404.

| Đường | Làm gì |
| --- | --- |
| GET /api/nguoi-cung-cap/khoa-hoc | { co_du_ho_so, khoa_hoc: [ { id, ten_khoa_hoc, anh_bia, trang_thai, bi_an_boi, ly_do_an, so_bai, gia_ban, link_gioi_thieu (chỉ khi 'Đang bán') } ] }, mới tạo ở trên |
| GET /api/nguoi-cung-cap/khoa-hoc/:id | Thông tin khóa (cả tên danh mục, ảnh bìa), bài chưa xóa theo số thứ tự (bài video, tài liệu có ten_file, dung_luong, thoi_luong; bài trắc nghiệm có thoi_gian_lam_bai và cau_hoi kèm đáp án), co_nguoi_mua, co_don_chua_thanh_toan_24h, co_bao_cao_chua_xu_ly, co_the_doi_gia, doi_gia_lai_tu (khi chưa đổi được), trang_thai, bi_an_boi, ly_do_an |
| PUT /api/nguoi-cung-cap/khoa-hoc/:id | Đăng thay đổi theo mục 8.5 của đặc tả (cộng các trường của câu K3). Nhận tới 20MB (app.js đã đặt cho mọi đường bắt đầu bằng /api/nguoi-cung-cap/khoa-hoc). Đúng thì trả 200 { id } |
| POST /api/nguoi-cung-cap/khoa-hoc/:id/an | Chỉ khi 'Đang bán'. Trả 200 |
| POST /api/nguoi-cung-cap/khoa-hoc/:id/dang-lai | Nhận { cam_ket: true }; chỉ khi 'Bị ẩn' + 'Tự ẩn'. Trả 200 |
| DELETE /api/nguoi-cung-cap/khoa-hoc/:id | Kiểm 3 điều kiện xóa trong giao dịch; không đủ trả 409 kèm câu tương ứng. Trả 200 |
| POST /api/nguoi-cung-cap/file-tam (Phần 7, sửa) | Nhận thêm id_bai_hoc_dang_thay khi thay file |

Mã lỗi đề xuất: câu K4 ở mục 8.

## 5. Các luật dính tới phần chưa làm

| Chỗ | Phần làm sau | Định làm bây giờ | Phải chờ phần sau |
| --- | --- | --- | --- |
| "Khóa đã có người mua" (lý do xóa bài, chặn xóa khóa) | 13 (đơn hàng), 22 (hoàn tiền) | Câu SQL đọc chi_tiet_don_hang và don_hang có sẵn trong file SQL. Kiểm thử chèn thẳng đơn 'Đã thanh toán' vào ava_test (cần thêm một dòng giao_dich_thanh_toan vì ràng buộc của bảng don_hang) | Bấm tay "khóa có người mua" cần đơn thật (Phần 13) hoặc câu SQL chèn tay (câu K10) |
| Đơn 'Chờ thanh toán', 'Hết hạn', 'Thất bại' trong 24 giờ chặn xóa khóa | 13 | Câu SQL đọc don_hang, so 24 giờ bằng NOW(). Kiểm thử chèn đơn và lùi ngay_tao | Bấm tay chờ Phần 13 |
| Đơn đã tạo giữ giá cũ (P08-06) | 13 | Phần 8 không đụng chi_tiet_don_hang.gia nên tự đúng. Kiểm thử chèn đơn rồi đổi giá | Ghi chú cho Phần 13: lúc tạo đơn phải chép giá vào chi_tiet_don_hang (đặc tả Phần 13 đã ghi) |
| Xóa khóa khỏi giỏ hàng | 12 | Câu DELETE trên gio_hang. Kiểm thử chèn dòng giỏ | Không |
| Thay video: đặt lại vị trí xem của học viên chưa xong | 14 | Câu UPDATE trên tien_do_hoc. Kiểm thử chèn dòng tiến độ | Không |
| Bài đã xóa biến mất với học viên, tiến độ tính lại theo số bài còn | 14 | Không phải làm gì: chỉ cần đặt da_xoa = 1 | P08-11 bước "bài 2 không còn trong GET của học viên" chờ Phần 14 (câu K11) |
| Chấm lượt trắc nghiệm hết giờ khi sửa bài, xóa lượt còn giờ | 15 | Viết hàm chấm theo đặc tả Phần 15 mục 15.4 (điểm = Math.round(dung * 1000 / tong) / 100, câu chưa làm tính sai, tien_do_hoc da_hoc_xong = 1, diem_cao_nhat lấy điểm lớn hơn). Chỗ đặt hàm theo câu K2. Kiểm thử chèn luot_lam_bai | Phía học viên báo "lượt làm này đã bị hủy" (mã LUOT_DA_HUY) do Phần 15 làm |
| Phiếu báo cáo chưa xử lý chặn xóa khóa | 16 (học viên báo cáo), 20 (admin xử lý) | Câu SQL đọc bao_cao_khoa_hoc. Kiểm thử chèn phiếu | Bấm tay chờ Phần 16 hoặc câu SQL chèn tay (câu K10) |
| Khóa bị admin ẩn hoặc gỡ (409 khi đăng, khóa bị gỡ chỉ xem) | 19 | Đọc trang_thai, bi_an_boi. Kiểm thử đổi thẳng dòng khoa_hoc trong ava_test | Bấm tay chờ Phần 19 hoặc câu SQL (câu K10) |
| Kho lưu trữ chỉ admin mở | 19 | Chỉ chuyển file vào luu_tru/kho_luu_tru và ghi duong_dan_file_cu | Xem file cũ ở Phần 19 |
| Trang chi tiết khóa trả 404 sau khi xóa; link giới thiệu mở /khoa-hoc/:id | 11 | Không phải làm gì | P08-21 bước "GET /api/khoa-hoc/<id> trả 404" chờ Phần 11 (câu K11); link sao chép hiện mở ra trang 404 tạm |
| Khóa bị hệ thống ẩn do khóa tài khoản | 21 | Chỉ hiện chữ trạng thái và lý do ở hồ sơ | Không |
| Phần 13 tạo đơn cùng lúc người cung cấp xóa khóa | 13 | Xóa khóa khóa dòng khoa_hoc bằng FOR UPDATE | Ghi chú cho Phần 13: lúc tạo đơn và lúc hoàn tất đơn phải khóa dòng khoa_hoc và bỏ khóa đã xóa |

## 6. Chỗ đặc tả hoặc thiết kế dùng ký hiệu cấm (làm theo C18)

File đặc tả và file kiểm thử Phần 8 không có ký hiệu cấm nào (đã dò: không có "·", "…", ngoặc cong, mũi tên, gạch dài). Các chỗ có ký hiệu cấm nằm trong thiết kế:
1. Thẻ khóa ở hồ sơ "24 bài · 299.000đ": người dùng chốt sau đợt 2 là hai phần "24 bài" và "299.000đ" cách nhau khoảng trắng CSS 12px, không có dấu phẩy (ngoại lệ của C18 chỉ cho dòng này, đã ghi vào đặc tả 8.3).
2. Nhãn bài ở bước 2 "Video · 05:30", "Trắc nghiệm · 5 câu · 10 phút": làm "Video, 05:30", "Trắc nghiệm, 5 câu, 10 phút" (đã làm ở Phần 7, câu E7 và mục 9.3).
3. "← Quay lại" ở bước 2 và trang sửa bài: làm "Quay lại".
4. Câu cảnh báo bài học thử dùng ngoặc cong: làm ngoặc thẳng, đúng đặc tả: Đổi số thứ tự này sẽ làm bài học thử đổi từ "Giới thiệu khóa học" sang "Khung lưới và bố cục".
5. "Tìm khóa học…", "Xem tất cả khóa học →" ở đầu trang: đầu trang dùng chung (Phần 1) đã làm đúng C18, không đổi.

## 7. Kiểm thử

- Tự động (đợt 1): P08-01 đến P08-22 trong backend/tests/phan_08_quan_ly_khoa_hoc.test.js. Khóa mẫu đăng qua chính đường POST của Phần 7 (file mẫu tạo trong bộ nhớ như Phần 7). Dữ liệu của phần chưa làm chèn thẳng vào ava_test (mục 5, câu K9).
- Vitest (đợt 2, 3): các hàm trong utils/quanLyKhoaHoc.js.
- Bấm tay: P08-23 (đợt 2), P08-25 (đợt 2), P08-24 (đợt 3), P01-16 phần khóa bị ẩn (đợt 2), P01-19 cho trang /nguoi-cung-cap/khoa-hoc/:id (có chân trang).
- docs/kiem_thu/cho_bam_tay.md (cập nhật khi làm xong từng đợt):
  - Bỏ nhóm "Chờ Phần 8" sau khi người dùng báo đạt P01-16 (chuyển xuống nhóm chờ báo đạt khi xong đợt 2).
  - Thêm vào nhóm "Chờ Phần 13": P08-23 và P08-25 phần "khóa có người mua" (nút xóa mờ kèm "Khóa đã có người mua chỉ được ẩn."), P08-24 phần "hộp xóa bài có ô Lý do xóa", phần "khóa có đơn chờ thanh toán" (tùy câu K10).
  - Thêm vào nhóm "Chờ Phần 16": phần "khóa có phiếu báo cáo chưa xử lý thì nút xóa mờ" (tùy câu K10).
  - Thêm vào nhóm "Chờ Phần 19": P08-23 phần khóa admin ẩn có lý do và khóa bị gỡ; P08-25 phần khóa admin ẩn và khóa bị gỡ chỉ xem (tùy câu K10).
  - Thêm vào nhóm "Chờ Phần 11": bấm link vừa sao chép mở đúng trang chi tiết khóa; P08-21 bước trang chi tiết trả 404 (câu K11).
  - Thêm vào nhóm "Chờ Phần 14": P08-11 bước bài đã xóa không còn với học viên (câu K11).

## 8. Câu hỏi chờ người dùng trả lời

Người dùng trả lời ngày 30/11/2026.

Sau đợt 2 (người dùng yêu cầu thêm): thẻ khóa ở hồ sơ ghi "3 bài" và giá thành hai phần cách nhau khoảng trắng CSS 12px, không có dấu phẩy (ngoại lệ C18 chỉ cho dòng này, đã ghi đặc tả 8.3); chân trang cố ý không có dòng "Thanh toán an toàn qua ..." (đã sửa C9 trong phan_00_chung.md và CLAUDE.md, phan_01 mục 1.3, kiểm thử P01-18), bỏ tham số tenCong của ChanTrang.jsx và lời gọi lấy tên cổng ở KhungCongKhai.jsx, api/khungTrang.js; đường GET /api/cong-thanh-toan/mac-dinh giữ cho Phần 13.

Sau đợt 1 (người dùng yêu cầu thêm): lượt hết giờ bị chấm do người cung cấp sửa bài trắc nghiệm chỉ cập nhật diem_cao_nhat và da_hoc_xong, giữ nguyên lan_mo_gan_nhat; học viên tự nộp (Phần 15) vẫn đặt lan_mo_gan_nhat = NOW(). Kiểm thử: P08-14 (thêm kiểm lan_mo_gan_nhat), P08-29.

### Nghiệp vụ
- N1. Làm đủ ngay các luật dính phần chưa làm, đọc và ghi các bảng có sẵn trong file SQL; chấm lượt hết giờ theo đúng công thức Phần 15. Kiểm thử bằng dữ liệu chèn thẳng vào ava_test.
- N2. Xóa bài vừa thêm trong lần sửa này (chưa đăng) không cần lý do, kể cả khi khóa đã có người mua (bài chưa lên AVA, không ghi lịch sử).
- N3. Chỉ coi là "sửa bài trắc nghiệm" khi câu hỏi, đáp án hoặc thời gian thật sự khác; giống hệt thì không chấm, không xóa lượt, không ghi 'Sửa bài'.
- N4. Hồ sơ thiếu họ tên hoặc số điện thoại thì chặn "Đăng" thay đổi như Phần 7 (máy chủ trả 400 THIEU_HO_SO; trang chỉ hiện dòng nhắc và liên kết "Cập nhật hồ sơ"). Ẩn, đăng lại, xóa khóa không chặn.
- N5. Xóa bài trắc nghiệm: xóa luôn mọi lượt làm dở của bài đó, không chấm.

### Người dùng thấy
- T1. Trang quản lý luôn hiện "2. Bài học (N)" với số bài đang có trên trang; trang tạo khóa giữ nguyên.
- T2. Đường dẫn vị trí giữ chữ "Khóa học" như thiết kế; ở trang thêm, sửa bài chữ "Khóa học" bấm được, làm giống "Quay lại".
- T3. Thẻ khóa không có ảnh bìa: khối màu trang trí như thiết kế, không có chữ.
- T4. Ảnh bìa đang có ở bước 1: hiện ảnh và dung lượng (máy chủ đọc kích thước file), bỏ dòng tên file.
- T5. Chưa có khóa nào: mục chỉ có tiêu đề và nút "+ Tạo khóa học mới".
- T6. "Đã sao chép" giữ 2 giây rồi trở lại "Sao chép link giới thiệu".
- T7. Đăng thay đổi xong về /ho-so#quan-ly-khoa-hoc kèm ô "Đã đăng thay đổi".
- T8. Ẩn hoặc đăng lại ở bước 1 khi có thay đổi chưa đăng: chỉ đổi trạng thái khóa, nhãn trạng thái đổi theo, thay đổi trên trang vẫn giữ (chưa lưu).
- T9. Rời trang khi có thay đổi chưa đăng: hộp "Rời trang?" như Phần 7, dòng "Các thay đổi chưa đăng sẽ bị mất.", hai nút "Ở lại", "Rời trang"; tải lại, đóng tab dùng hộp hỏi của trình duyệt. Chưa đổi gì thì về luôn.
- T10. Máy chủ báo khóa vừa bị admin ẩn hoặc gỡ: đóng hộp "Đăng", ô đỏ với câu của đặc tả, chuyển về /ho-so#quan-ly-khoa-hoc; thay đổi bị bỏ, file tạm bị xóa.
- T11. Giá chưa qua 24 giờ: chỉ báo "Giá chỉ được đổi 1 lần mỗi 24 giờ." dưới ô Giá bán khi bấm "Tiếp tục", không hiện thêm thời điểm.
- T12. Câu cảnh báo bài học thử chỉ hiện ở trang "Sửa bài học" (đúng đặc tả).
- T13. Cho bấm "Xóa ảnh" khi sửa: khóa không còn ảnh bìa, ảnh cũ vào kho lưu trữ, ghi dòng 'Đổi ảnh bìa'.
- T14. Trạng thái hoặc danh sách bài vừa đổi ở nơi khác: 409 với câu "Trạng thái khóa học vừa thay đổi, vui lòng tải lại trang." (câu của Phần 19).
- T15. Lịch sử (admin xem ở Phần 19): 'Đổi giá' giá trị dạng "349.000đ", không có noi_dung_thay_doi; 'Đổi danh mục' tên cũ và mới; 'Đổi ảnh bìa' không có giá trị, chỉ có file cũ; sửa trắc nghiệm giá trị dạng "5 câu, 10 phút"; số "Bài 05" là số sau khi đăng, riêng 'Xóa bài' là số trước khi xóa; bài vừa đổi tên vừa sửa trắc nghiệm ghi 2 dòng 'Sửa bài'.
- T16. Ở bước 1 bấm "2. Bài học (N)" làm giống "Tiếp tục"; khóa bị gỡ thì sang thẳng để xem.
- T17 (không theo gợi ý). Bài đang nằm trong danh sách chờ xóa của chính lần sửa này thì file của nó không tính là trùng: chọn đúng file đó cho bài khác (thay file hoặc bài mới) thì không báo "File này đã có trên AVA". Trang gửi kèm danh sách id bài chờ xóa khi gửi file tạm (trường id_bai_hoc_cho_xoa). Lúc bấm "Đăng", máy chủ kiểm lại: file mới trùng với bài nằm trong bai_xoa của chính lần đăng này thì cho qua; trùng bài khác thì vẫn báo như cũ. Kiểm thử thêm: (1) dùng file của bài chờ xóa cho bài khác, cả lúc gửi file tạm và lúc đăng; (2) bài mới thêm trong lần sửa (chưa đăng), tải video, lưu, rồi xóa bài đó, dùng lại video đó cho bài khác thì không bị báo trùng.
- T18. Ô "Lý do xóa" chặn ở 255 ký tự, không có bộ đếm.

### Kỹ thuật
- K1. Đổi ONhapTaoKhoaHoc thành ONhapKhoaHoc, các file khác giữ tên; CSS dùng chung sang components/khoa_hoc/SoanKhoaHoc.css, giữ tiền tố lớp tkh-. Người dùng đồng ý chuyển 8 file và xóa thư mục tao_khoa_hoc/cac_phan trống; cập nhật đường dẫn mới trong docs/ban_do_du_an.md và docs/tra_cuu_chuc_nang.md.
- K2. Hàm chấm lượt hết giờ đặt ở backend/chuc_nang/trac_nghiem/tracNghiem.xuLy.js (tạo sớm thư mục của Phần 15); Phần 15 dùng lại.
- K3. Thêm trường bai_hoc[].doi_so_thu_tu và thong_tin.xoa_anh_bia; ghi thêm vào đặc tả 8.5 (cùng trường id_bai_hoc_cho_xoa của T17).
- K4. Mã lỗi như đề xuất: 409 KHOA_VUA_BI_AN_GO, 409 TRANG_THAI_DA_DOI, 400 DOI_GIA_QUA_SOM (ô thong_tin.gia_ban), 400 "Vui lòng nhập lý do" (ô bai_xoa.N.ly_do_xoa), 409 CO_NGUOI_MUA, CO_DON_CHO, CO_BAO_CAO, 409 FILE_GIONG_HIEN_TAI (ô file).
- K5. Link giới thiệu do máy chủ ghép từ CLIENT_ORIGIN; sao chép dùng navigator.clipboard, không có thì dùng cách cũ (utils/saoChepChu.js).
- K6. Hạn mức 5GB khi gửi file tạm: trừ dung lượng file cũ của bài đang thay; bài chờ xóa vẫn tính, trừ khi file mới chính là file của bài chờ xóa đó (theo T17, không tính dung lượng hai lần).
- K7. Bài đã xóa giữ nguyên cột duong_dan_file cũ; đường dẫn trong kho ghi ở lịch sử.
- K8. Đăng thay đổi chạy trong một giao dịch, khóa dòng khóa và các bài bằng FOR UPDATE; file chuyển trước khi giao dịch xong, lỗi thì trả file về như Phần 7.
- K9. Kiểm thử chèn thẳng dữ liệu của phần chưa làm vào ava_test; hàm phụ ở tests/troGiup.js.
- K10. Bấm tay "admin ẩn" và "bị gỡ": viết sẵn câu SQL chạy trong phpMyAdmin (chọn database ava, thẻ SQL, dán, bấm Go), ghi rõ câu chạy trước khi thử và câu chạy để trả lại như cũ sau khi thử. "Có người mua", "có đơn chờ" chờ Phần 13; "có phiếu báo cáo" chờ Phần 16 (ghi vào cho_bam_tay.md).
- K11. P08-11 bước "bài không còn với học viên" và P08-21 bước "trang chi tiết trả 404" ghi vào cho_bam_tay.md nhóm Chờ Phần 14 và Chờ Phần 11, kèm ghi chú thêm vào kiểm thử tự động phan_08 khi làm phần đó.
- K12. Hàm thuần của trang quản lý ở file mới utils/quanLyKhoaHoc.js.
