# Kế hoạch Phần 24 (Quản trị chính sách) và Phần 25 (Quản trị banner trang chủ)

- Cả hai là chức năng thêm, không có trong luận văn.
- Đặc tả: docs/dac_ta/phan_24_quan_tri_chinh_sach.md (đang chờ sửa theo mục 4), docs/dac_ta/phan_25_quan_tri_banner.md (mới, còn các chỗ "[chờ câu ...]").
- Danh sách kiểm thử: docs/kiem_thu/phan_24_quan_tri_chinh_sach.md (chờ thêm ca ở mục 5), docs/kiem_thu/phan_25_quan_tri_banner.md (mới).
- Màn thiết kế: thiet_ke/quan_tri_chinh_sach/ (4 màn). Banner không có màn riêng: theo cách trình bày các trang quản trị đã làm (Phần 25 mục 25.2).
- Dùng lại, không viết bản thứ hai:
  - Máy chủ: docChinhSach (chuc_nang/chinh_sach, Phần 1), layBanner và schemaBanner (chuc_nang/trang_chu, Phần 9), chepBannerMacDinh (lib/khoiDong.js), MAU_TEN_ANH và đường /api/anh (chuc_nang/lay_anh), kiểm loại file bằng byte đầu (lib/loaiFile.js, Phần 5), cách nhận một ảnh bằng multer và câu "Ảnh phải là jpg hoặc png, tối đa 2MB" (chuc_nang/ho_so, Phần 5), sqlTenKemDangNhap (repositories/nguoiDungRepository.js), loi400, loi404, loi409, loi413 (lib/httpError.js), canVaiTro ở tatCaDuongDan.js, checkOrigin.
  - Trang: KhungQuanTri (thêm mục thứ 9), HopThoai, PhanTrang, moTaPhanTrang, KhoiCho, useThongBao, dinhDangNgay, dinhDangNgayGio, hàm dựng nội dung theo luật gõ utils/dungNoiDungChinhSach.js (Phần 1, đã có vitest), kiểu bảng .hop-bang-qt, .khung-bang-qt, .bang-qt, độ rộng --rong-quan-tri.
- Mỗi lần dừng: chạy đủ kiểm thử (npm test backend; đợt có trang thì thêm vitest, lint hai bên, npm run build), báo kết quả rồi chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không mở backend/.env. Nhật ký không ghi nội dung gửi lên.

## 1. Tình trạng

Đã đọc và lập kế hoạch ngày 07/12/2026. Người dùng đã trả lời mục 6 cùng ngày (trừ U6); đặc tả và danh sách kiểm thử Phần 25 đã sửa theo câu trả lời, không còn chỗ chờ. Kiểm dung lượng ảnh (câu U5): cả 3 ảnh banner ở thiet_ke/trang_chu/Banner_trang_chu_co_chu, backend/du_lieu_mac_dinh/anh_banner và backend/luu_tru/anh_banner (đang dùng) đều dưới 2MB (444.873, 176.996, 133.629 byte), nên giữ 2MB. Còn chờ người dùng duyệt: chữ của trang Banner (câu U6, mục 25.3 và 25.7 của đặc tả Phần 25) và câu cũ, câu mới ở mục 4. Người dùng đã duyệt U6 (mục 25.3, 25.7) và toàn bộ mục 4 ngày 07/12/2026; đã kiểm 3 banner mặc định (file mặc định và file đang dùng) đều dẫn tới /khoa-hoc nên giữ nguyên các câu đã viết. Đã sửa tài liệu cũ đúng mục 4 (phan_00_chung.md, CLAUDE.md, phan_01, phan_09, phan_24, frontend/CLAUDE.md, backend/CLAUDE.md) và thêm P24-15 đến P24-18 vào docs/kiem_thu/phan_24_quan_tri_chinh_sach.md. Đợt 1 xong ngày 07/12/2026: npm test 351/351 đạt (chạy hai lần liền, cả hai lần đạt; 14 ca mới của Phần 24), npm run lint backend không lỗi. Người dùng đã đồng ý đợt 1 (kể cả P24-15 đến P24-18). Đợt 2 xong ngày 07/12/2026: npm test backend 351/351 đạt, vitest 200/200 đạt (thêm 7 ca hàm kiểm ô, nút mờ và 1 ca thẻ script của P24-12), npm run lint hai bên không lỗi, npm run build đạt; file chinh_sach.json thật vẫn giống hệt file mặc định. Người dùng đã bấm tay P24-13, P24-14, P24-18 (đạt) và đồng ý đợt 2 cùng ngày, kể cả bốn chỗ tự chọn U-a đến U-d (ghi ở cuối mục 6). Kiểm sau bấm tay (07/12/2026 15:38): backend/luu_tru/noi_dung/chinh_sach.json chưa giống file mặc định (Điều 1 thêm chữ " AAA" ở cuối, phien_ban 4, cap_nhat_luc 07/12/2026 15:35) và lich_su_chinh_sach.json vẫn còn (3 dòng lúc 15:33 đến 15:35); đã báo người dùng, chưa tự sửa. Đợt 3 xong ngày 07/12/2026: npm test 365/365 đạt (chạy hai lần liền, cả hai lần đạt; 14 ca mới P25-01 đến P25-14, P09-10, P09-11 vẫn đạt), npm run lint backend không lỗi; banner.json và ảnh banner thật không bị đụng. Người dùng đồng ý đợt 3 (giữ K-a, K-b, K-c) và đồng ý trả lại file chính sách thật cùng ngày: đã chép backend/du_lieu_mac_dinh/chinh_sach.json đè lên backend/luu_tru/noi_dung/chinh_sach.json, xóa lich_su_chinh_sach.json; so từng byte hai file giống hệt (cùng mã SHA-256), file lịch sử không còn. Đợt 4 xong ngày 07/12/2026: npm test backend 365/365 đạt, vitest 205/205 đạt (thêm 5 ca kiểm ảnh, mô tả và nút mờ của banner), npm run lint hai bên không lỗi, npm run build đạt. Người dùng đồng ý đợt 4 cùng ngày (U-e, U-f, U-g; U-h đồng ý ba ý đầu, ý cuối đổi: xóa bị từ chối thì đóng hộp, ô thông báo đỏ, tự tải lại danh sách và khối lịch sử; đã sửa trang, câu 25.3 của đặc tả và kết quả mong đợi P25-17; ghi ở cuối mục 6). Sửa lại ngày 07/12/2026 theo người dùng: người dùng CHƯA bấm tay P25-15, P25-16, P25-17 và quyết định bỏ qua, vì máy chủ đã có kiểm thử tự động P25-01 đến P25-14 (ghi ở nhóm "Người dùng bỏ qua" của docs/kiem_thu/cho_bam_tay.md; câu "đã bấm tay đạt" ghi trước đó là sai). Vì không bấm tay nên banner thật không bị đổi: banner.json đúng 3 mục, thứ tự, mô tả, địa chỉ giống file mặc định, từng ảnh giống từng byte ảnh gốc, không có lich_su_banner.json; tên ảnh và giờ của banner.json vẫn là lần chép đầu ngày 30/11/2026 14:40 (khớp với việc chưa bấm tay). Riêng chính sách: lúc 16:29:54 ngày 07/12/2026 có một lần "Chuyển Điều 2. Tài khoản lên Điều 1" (admin id 1) ghi vào chinh_sach.json thật và tạo lich_su_chinh_sach.json; đã báo người dùng, chờ đồng ý trả lại. Đợt 5 xong ngày 07/12/2026: cập nhật docs/kiem_thu/cho_bam_tay.md, CLAUDE.md (dòng Phần 24 ở mục "Phần nào làm phần hạ tầng nào"), frontend/CLAUDE.md (khung_trang), chạy lại toàn bộ kiểm thử (kết quả ở báo cáo đợt 5).

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Phần 24 máy chủ | Sửa tài liệu theo mục 4 và câu trả lời; hàm ghi file an toàn, hàm lịch sử dùng chung; 6 đường của Phần 24; kiểm thử P24-01 đến P24-11, P24-15 đến P24-17 | Xong 07/12/2026 |
| 2. Phần 24 trang | /quan-tri/chinh-sach, hộp soạn, hộp xóa, khối lịch sử dùng chung; vitest; bấm tay | Xong 07/12/2026, bấm tay đạt |
| 3. Phần 25 máy chủ | 4 đường của Phần 25; kiểm thử P25-01 đến P25-14; chạy lại P09-10, P09-11 | Xong 07/12/2026 |
| 4. Phần 25 trang | /quan-tri/banner, mục menu thứ 9, hộp thêm, hộp xóa; vitest; bấm tay | Xong 07/12/2026; bấm tay P25-15, P25-16, P25-17 người dùng bỏ qua (đã có P25-01 đến P25-14) |
| 5. Chốt | Cập nhật tài liệu, docs/kiem_thu/cho_bam_tay.md, chạy lại toàn bộ | Xong 07/12/2026 |

## 2. Hiện trạng code (đọc ngày 07/12/2026)

- Trang /quan-tri/chinh-sach mới là chỗ giữ tạm: router/AppRouter.jsx có mảng TRANG_QUAN_TRI chỉ vẽ tiêu đề "Chính sách và điều khoản". Phần 24 phải làm cả máy chủ và trang.
- Máy chủ đã có GET /api/chinh-sach (chuc_nang/chinh_sach/chinhSach.xuLy.js). Hàm docChinhSach chưa trả phien_ban và chưa có đoạn "file hỏng thì dùng file mặc định" (P24-09): đợt 1 thêm.
- config.js: duongDanChinhSach đổi được bằng DUONG_DAN_CHINH_SACH (npm test trỏ vào thư mục tạm ava_kiem_thu); duongDanBanner nằm trong THU_MUC_LUU_TRU (npm test cũng trỏ vào thư mục tạm). Hai file lịch sử đặt cùng thư mục với hai file này nên khi kiểm thử cũng nằm trong thư mục tạm, không đụng file thật.
- banner.json mỗi mục có anh ("anh_banner/<uuid>.png"), duong_dan, thu_tu, chu_thay_the. Trang chủ bỏ qua mục sai; chu_thay_the bắt buộc (không rỗng). Đường /api/anh chỉ phát file .jpg và .png.
- Khung banner trang chủ (KhoiBanner.css) có tỉ lệ cố định 3:1 và object-fit: contain: ảnh lệch tỉ lệ được hiện đủ, phần thừa để trống, không bị cắt.
- Ba ảnh banner mặc định nặng 131KB, 173KB, 444KB (PNG 1920x640).
- KhungQuanTri.jsx: mảng MUC 8 mục; thêm mục thứ 9 là thêm một dòng vào mảng.
- Đặc tả Phần 24 đã ghi đúng nút "Lên", "Xuống" (mục 24.3) và ô thông báo ở giữa phía trên (mục 24.2): không cần sửa hai ý này.

## 3. Các đợt

### Đợt 1. Phần 24 máy chủ
- Sửa tài liệu theo mục 4 (đã duyệt) và điền câu trả lời mục 6 vào đặc tả, danh sách kiểm thử Phần 24 và 25.
- Thêm:
  - backend/lib/ghiFileJson.js: đọc file JSON; ghi an toàn (ghi file tạm cùng thư mục rồi đổi tên đè lên); hàng đợi ghi lần lượt theo từng file.
  - backend/lib/lichSuNoiDung.js: thêm một dòng lịch sử; đọc một trang lịch sử, mới nhất trước, kèm tên người (gọi repository).
  - backend/chuc_nang/quan_tri_chinh_sach/quanTriChinhSach.duongDan.js, quanTriChinhSach.kiemTra.js, quanTriChinhSach.nhanYeuCau.js, quanTriChinhSach.xuLy.js: 5 đường của mục 24.5 và đường lich-su.
  - backend/tests/phan_24_quan_tri_chinh_sach.test.js.
- Sửa:
  - backend/chuc_nang/tatCaDuongDan.js: gắn chức năng mới.
  - backend/chuc_nang/chinh_sach/chinhSach.xuLy.js: đọc thêm phien_ban; file hỏng thì ghi nhật ký và dùng file mặc định (P24-09).
  - backend/config.js: thêm đường dẫn lich_su_chinh_sach.json và lich_su_banner.json (cùng thư mục với file nội dung).
  - backend/repositories/nguoiDungRepository.js: hàm lấy "Họ tên (tên đăng nhập)" theo danh sách id (dùng sqlTenKemDangNhap), nếu chưa có hàm dùng được.
- Ca kiểm thử: P24-01 đến P24-11, P24-15, P24-16, P24-17 (mục 5).

### Đợt 2. Phần 24 trang
- Thêm:
  - frontend/src/api/quanTriChinhSach.js.
  - frontend/src/pages/quan_tri/quan_tri_chinh_sach/TrangQuanTriChinhSach.jsx và .css.
  - frontend/src/pages/quan_tri/quan_tri_chinh_sach/cac_phan/HopSoanDieu.jsx (hộp "Sửa Điều N" và "Thêm điều", có khung "Xem trước"), ManChoQuanTriChinhSach.jsx (khung chờ). Hộp xóa viết thẳng trong trang bằng HopThoai (như trang Danh mục), không tách file HopXoaDieu.jsx vì chỉ có tiêu đề và hai nút.
  - frontend/src/components/khung_trang/quan_tri/MucLichSuQuanTri.jsx và .css: khối "Lịch sử thay đổi" ba cột, dùng chung cho Phần 24 và 25 (nhận hàm gọi máy chủ layTrang và số lanTai).
  - frontend/src/utils/quanTriChinhSach.js và .test.js: kiểm ô tên, nội dung phía trang; nút nào mờ.
- Sửa: frontend/src/router/AppRouter.jsx (bỏ chỗ giữ tạm TRANG_QUAN_TRI, thêm đường /quan-tri/chinh-sach); components/hop_thoai/HopThoai.jsx và .css (thêm kiểu hộp rộng 960px "lon" cho hộp soạn); utils/dungNoiDungChinhSach.test.js (thêm ca thẻ script của P24-12); frontend/CLAUDE.md (thêm quanTriChinhSach vào danh sách file api).
- Ca kiểm thử: P24-12 (vitest đã có từ Phần 1, chạy lại, thêm ca còn thiếu), vitest hàm kiểm ô; bấm tay P24-13, P24-14, P24-18.

### Đợt 3. Phần 25 máy chủ
- Thêm:
  - backend/chuc_nang/quan_tri_banner/quanTriBanner.duongDan.js, quanTriBanner.kiemTra.js, quanTriBanner.nhanYeuCau.js (multer nhận một ảnh), quanTriBanner.xuLy.js: 4 đường của mục 25.5.
  - backend/tests/phan_25_quan_tri_banner.test.js.
- Sửa:
  - backend/chuc_nang/tatCaDuongDan.js.
  - backend/chuc_nang/trang_chu/trangChu.xuLy.js: tách phần đọc và lọc banner.json thành hàm dùng chung cho trang chủ và trang quản trị, không đổi kết quả của GET /api/trang-chu/banner.
  - backend/constants/nghiepVu.js: dung lượng ảnh banner, độ dài mô tả, số banner tối đa (lấy đúng số đã chốt).
- Ca kiểm thử: P25-01 đến P25-14; chạy lại P09-10, P09-11 của Phần 9.

### Đợt 4. Phần 25 trang
- Thêm:
  - frontend/src/api/quanTriBanner.js.
  - frontend/src/pages/quan_tri/quan_tri_banner/TrangQuanTriBanner.jsx và .css.
  - frontend/src/pages/quan_tri/quan_tri_banner/cac_phan/HopThemBanner.jsx, HopXoaBanner.jsx, ManChoQuanTriBanner.jsx.
  - frontend/src/utils/quanTriBanner.js và .test.js: kiểm ảnh chọn (loại theo đuôi và dung lượng, để báo sớm; máy chủ vẫn kiểm byte đầu) và mô tả phía trang.
- Sửa: frontend/src/components/khung_trang/quan_tri/KhungQuanTri.jsx (mục thứ 9 "Banner" kèm hình, chú thích "8 mục" thành "9 mục"), frontend/src/router/AppRouter.jsx. Thêm quanTriBanner vào danh sách file api trong frontend/CLAUDE.md. Khối "Lịch sử thay đổi" dùng lại components/khung_trang/quan_tri/MucLichSuQuanTri.jsx của đợt 2.
- Ca kiểm thử: vitest; bấm tay P25-15, P25-16, P25-17 (người dùng bỏ qua ngày 07/12/2026, đã có kiểm thử tự động P25-01 đến P25-14).

### Đợt 5. Chốt
- Cập nhật docs/kiem_thu/cho_bam_tay.md, bảng tình trạng ở mục 1.
- Chạy lại toàn bộ: npm test backend, vitest, npm run lint hai bên, npm run build.

## 4. Đề xuất sửa tài liệu cũ (chờ duyệt, CHƯA sửa)

Mỗi mục ghi nguyên văn câu cũ và câu mới, đã cập nhật theo câu trả lời ở mục 6 (ngày 07/12/2026).

### 4.1 docs/dac_ta/phan_00_chung.md và CLAUDE.md (hai file có cùng các câu này, sửa giống nhau)

(a) Mục "Cách dùng file này"
- Cũ: "- File gồm "Phần chung" và 24 phần chức năng, đánh số theo thứ tự nên làm. Phần 1 đến Phần 23 theo luận văn. Phần 24 là chức năng thêm, không có trong luận văn. Chức năng admin thay banner trang chủ là phần riêng làm sau Phần 24, cũng không có trong luận văn (Phần 9 mục 9.5)."
- Mới: "- File gồm "Phần chung" và 25 phần chức năng, đánh số theo thứ tự nên làm. Phần 1 đến Phần 23 theo luận văn. Phần 24 (quản trị trang Chính sách) và Phần 25 (quản trị banner trang chủ) là chức năng thêm, không có trong luận văn."

(b) C2
- Cũ: "khung khu quản trị (menu dọc 8 mục)"
- Mới: "khung khu quản trị (menu dọc 9 mục)"

(c) C5, dòng cuối bảng
- Cũ: "| Thêm, sửa, xóa, đổi thứ tự các điều của chính sách (Phần 24, chức năng thêm, không có trong luận văn) | Không | Không | Không | Có |"
- Mới: "| Thêm, sửa, xóa, đổi thứ tự các điều của chính sách; thêm, xóa ảnh banner trang chủ; xem lịch sử thay đổi của hai mục này (Phần 24 và 25, chức năng thêm, không có trong luận văn) | Không | Không | Không | Có |"

(d) C7
- Cũ: "/quan-tri/don-hang, /quan-tri/rut-tien, /quan-tri/chinh-sach."
- Mới: "/quan-tri/don-hang, /quan-tri/rut-tien, /quan-tri/chinh-sach, /quan-tri/banner."

(e) C9
- Cũ: "- Khu quản trị có đầu trang gọn chữ "Quản trị" và menu dọc 8 mục: Khóa học, Báo cáo khóa học, Báo cáo đánh giá, Người dùng, Danh mục, Đơn hàng, Yêu cầu rút tiền, Chính sách."
- Mới: "- Khu quản trị có đầu trang gọn chữ "Quản trị" và menu dọc 9 mục: Khóa học, Báo cáo khóa học, Báo cáo đánh giá, Người dùng, Danh mục, Đơn hàng, Yêu cầu rút tiền, Chính sách, Banner (mục "Banner" không có trong các màn thiết kế, Phần 25)."
- Cũ: "Số bằng 0 thì không hiện. Mục "Chính sách" không có số tròn."
- Mới: "Số bằng 0 thì không hiện. Hai mục "Chính sách" và "Banner" không có số tròn."

(f) C10, câu giờ
- Cũ: "Ngoại lệ thứ nhất: ngày "Cập nhật lần cuối" của trang Chính sách lấy theo giờ Node ở múi giờ Asia/Ho_Chi_Minh, vì nội dung chính sách nằm trong file, không nằm trong MySQL (Phần 24 mục 24.4)."
- Mới: "Ngoại lệ thứ nhất: ngày "Cập nhật lần cuối" của trang Chính sách và thời điểm trong lịch sử thay đổi của chính sách và banner lấy theo giờ Node ở múi giờ Asia/Ho_Chi_Minh, vì các nội dung này nằm trong file, không nằm trong MySQL (Phần 24 mục 24.4, Phần 25 mục 25.4)."

(g) C10, câu cách hiện tên
- Cũ: "(Phần 22 mục 22.4), và cột "Người cung cấp", dòng "Người xử lý", dòng "Người cung cấp:" trong hai hộp ở trang Yêu cầu rút tiền (Phần 23 mục 23.3): ở đó hiện họ tên kèm tên đăng nhập trong ngoặc"
- Mới: "(Phần 22 mục 22.4), cột "Người cung cấp", dòng "Người xử lý", dòng "Người cung cấp:" trong hai hộp ở trang Yêu cầu rút tiền (Phần 23 mục 23.3), và cột "Người thực hiện" của khối "Lịch sử thay đổi" ở hai trang Chính sách, Banner của khu quản trị (Phần 24 mục 24.3, Phần 25 mục 25.3): ở đó hiện họ tên kèm tên đăng nhập trong ngoặc"

(h) C12
- Cũ: "luu_tru/anh_banner (ảnh banner trang chủ, Phần 9)"
- Mới: "luu_tru/anh_banner (ảnh banner trang chủ, Phần 9 và 25)"
- Cũ: "luu_tru/noi_dung (file chinh_sach.json chứa nội dung trang Chính sách, Phần 24, và file banner.json chứa danh sách banner trang chủ, Phần 9)"
- Mới: "luu_tru/noi_dung (file chinh_sach.json chứa nội dung trang Chính sách, Phần 24; file banner.json chứa danh sách banner trang chủ, Phần 9 và 25; hai file lich_su_chinh_sach.json và lich_su_banner.json ghi lịch sử thay đổi của hai file đó)"

(i) C17
- Cũ: "- Trang Chính sách không lưu các bản cũ khi admin sửa (Phần 24)."
- Mới: "- Trang Chính sách không lưu nội dung các bản cũ khi admin sửa, chỉ ghi lịch sử ai làm, lúc nào, làm gì (Phần 24). Banner cũng vậy (Phần 25)."
- Thêm dòng mới ngay dưới: "- Lịch sử thay đổi của chính sách và banner nằm trong file, không nằm trong MySQL. Máy chủ tắt đúng lúc đã ghi xong nội dung mà chưa kịp ghi lịch sử thì mất dòng lịch sử của lần đó (Phần 24, 25)."

### 4.2 Chỉ ở CLAUDE.md

(a) Mục "Tài liệu trong thư mục này"
- Cũ: "- docs/dac_ta/phan_01_... đến phan_24_...: đặc tả từng phần chức năng."
- Mới: "- docs/dac_ta/phan_01_... đến phan_25_...: đặc tả từng phần chức năng."
- Cũ: "- docs/kiem_thu/phan_01_... đến phan_24_...: danh sách trường hợp kiểm thử"
- Mới: "- docs/kiem_thu/phan_01_... đến phan_25_...: danh sách trường hợp kiểm thử"

(b) Mục "Phần nào làm phần hạ tầng nào", thêm dòng mới sau dòng Phần 13
- Mới: "- Phần 24: ghi file JSON an toàn (ghi file tạm rồi đổi tên, xếp hàng ghi lần lượt) và ghi, đọc lịch sử thay đổi trong file (lib/ghiFileJson.js, lib/lichSuNoiDung.js), khối "Lịch sử thay đổi" ba cột ở trang; Phần 25 dùng lại."

### 4.3 docs/dac_ta/phan_01_khung_trang_chinh_sach_loi.md (mục 1.3)
Người dùng chưa nhắc file này nhưng câu menu 8 mục nằm ở đây.
- Cũ: "- Khung khu quản trị: menu dọc 8 mục theo đúng thứ tự Khóa học, Báo cáo khóa học, Báo cáo đánh giá, Người dùng, Danh mục, Đơn hàng, Yêu cầu rút tiền, Chính sách. Mục đang mở được tô màu như thiết kế. Mục "Chính sách" mở /quan-tri/chinh-sach (trang này làm ở Phần 24)."
- Mới: "- Khung khu quản trị: menu dọc 9 mục theo đúng thứ tự Khóa học, Báo cáo khóa học, Báo cáo đánh giá, Người dùng, Danh mục, Đơn hàng, Yêu cầu rút tiền, Chính sách, Banner. Mục đang mở được tô màu như thiết kế. Mục "Chính sách" mở /quan-tri/chinh-sach (trang này làm ở Phần 24). Mục "Banner" mở /quan-tri/banner (trang này làm ở Phần 25; các màn thiết kế chỉ vẽ 8 mục, mục thứ 9 làm cùng kiểu các mục khác)."

### 4.4 docs/dac_ta/phan_09_trang_chu.md (mục 9.5)
- Cũ: "- Chức năng admin thay banner là phần riêng làm sau Phần 24 (không có trong luận văn). Phần đó chỉ sửa banner.json và thư mục anh_banner, không phải sửa trang chủ."
- Mới: "- Admin thêm, xóa ảnh banner ở trang /quan-tri/banner (Phần 25, chức năng thêm, không có trong luận văn). Phần 25 chỉ sửa banner.json và thư mục anh_banner, không phải sửa trang chủ. Admin không đổi thứ tự và không gắn địa chỉ riêng, nên banner do admin thêm luôn mở /khoa-hoc. Trên trang quản trị danh sách luôn có từ 1 đến 5 banner; danh sách rỗng chỉ xảy ra khi file banner.json bị sửa tay hoặc hỏng."

### 4.5 docs/dac_ta/phan_24_quan_tri_chinh_sach.md
Đặc tả hiện tại không có câu "không lưu gì thêm"; câu gần nhất là "Không lưu các bản cũ" ở 24.1, không mâu thuẫn với việc ghi lịch sử, chỉ cần nói rõ là không lưu nội dung bản cũ.

(a) 24.1, gạch thứ ba
- Cũ: "- Không lưu các bản cũ, không gửi thông báo cho ai, không ghi vào lich_su_khoa_hoc. Database giữ nguyên 23 bảng."
- Mới (hai gạch):
  "- Mọi thay đổi thành công (thêm, sửa, xóa, đổi thứ tự điều) ghi một dòng lịch sử gồm ai làm (admin), lúc nào (ngày giờ Việt Nam), làm gì (ví dụ "Sửa Điều 2. Tài khoản"). Lịch sử nằm trong file riêng lich_su_chinh_sach.json đặt cạnh chinh_sach.json (24.6), không nằm trong database.
  - Không lưu nội dung các bản cũ, không gửi thông báo cho ai, không ghi vào lich_su_khoa_hoc. Database giữ nguyên 23 bảng."

(b) 24.3, gạch đầu
- Cũ: "- Mục thứ 8 "Chính sách" của menu quản trị (đứng cuối, sau "Yêu cầu rút tiền", không có số tròn) mở /quan-tri/chinh-sach. Trang không có chân trang (khu quản trị)."
- Mới: "- Mục thứ 8 "Chính sách" của menu quản trị (sau "Yêu cầu rút tiền", trên mục "Banner" của Phần 25, không có số tròn) mở /quan-tri/chinh-sach. Trang không có chân trang (khu quản trị)."

(c) 24.3, thêm gạch mới sau gạch "Khi đã có 50 điều thì nút "+ Thêm điều" bị mờ."
- Mới: "- Khối "Lịch sử thay đổi" nằm dưới danh sách các điều: dòng "Mọi thay đổi đều được ghi lại. Mới nhất ở trên."; bảng ba cột Thời điểm (dd/mm/yyyy HH:mm), Người thực hiện (họ tên kèm tên đăng nhập trong ngoặc, ví dụ "Lê Việt An (an123)"; họ tên trống thì chỉ tên đăng nhập; Phần chung C10), Hành động. Chữ Hành động: "Thêm Điều 13. <tên>", "Sửa Điều 2. <tên sau khi sửa>", "Xóa Điều 3. <tên>", "Chuyển Điều 1. <tên> xuống Điều 2", "Chuyển Điều 3. <tên> lên Điều 2" (số và tên lúc làm); dài thì cắt một dòng, CSS tự thêm dấu ba chấm, rê chuột thấy đủ. 20 dòng mỗi trang, dòng "Hiển thị a-b trên M thay đổi" và nút "Trước", "Sau" (Phần chung C16). Chưa có dòng nào thì hiện "Chưa có thay đổi nào.". Lưu, thêm, xóa, đổi thứ tự xong thì khối về trang 1 và đọc lại."

(d) 24.4, thêm gạch mới cuối mục
- Mới: "- Lịch sử: mỗi thay đổi thành công ghi đúng một dòng gồm id_nguoi_dung của admin, thời điểm (giờ Node ở múi giờ Asia/Ho_Chi_Minh, như ngày "Cập nhật lần cuối") và chữ hành động (24.3). Thao tác bị từ chối (400, 404, 409) không ghi. Bấm "Lưu" mà không đổi chữ nào vẫn là một lần lưu thành công (phien_ban và ngày cập nhật đổi), nên vẫn ghi dòng "Sửa ...". Không có chức năng sửa hay xóa dòng lịch sử; lịch sử giữ mãi, không tự bỏ dòng cũ. Tên người thực hiện tra từ bảng nguoi_dung lúc hiện, nên luôn là họ tên hiện tại của admin đó."

(e) 24.5, câu mở đầu
- Cũ: "Thành công thì tăng phien_ban thêm 1, cập nhật ngày, ghi file và trả lại toàn bộ chính sách mới (danh sách các điều, phien_ban, ngày cập nhật)."
- Mới: "Thành công thì tăng phien_ban thêm 1, cập nhật ngày, ghi file, ghi thêm một dòng lịch sử (24.4) và trả lại toàn bộ chính sách mới (danh sách các điều, phien_ban, ngày cập nhật)."

(f) 24.5, thêm hai gạch sau gạch POST .../doi-thu-tu
- Mới: "- GET /api/quan-tri/chinh-sach/lich-su?trang=: 20 dòng mỗi trang, mới nhất ở trên, kèm tổng số dòng; mỗi dòng có thời điểm, người thực hiện (dạng ở 24.3), hành động. Trang sai thì 400; trang vượt quá thì danh sách rỗng, vẫn có tổng."
- Mới: "- File lich_su_chinh_sach.json hỏng hoặc không đọc được: máy chủ ghi lỗi vào nhật ký, đổi tên file hỏng thành lich_su_chinh_sach.hong-<yyyymmdd-HHmmss>.json (giữ lại để xem bằng tay) và bắt đầu file lịch sử mới; thêm, sửa, xóa, đổi thứ tự điều vẫn làm được."

(g) 24.5, gạch ghi file an toàn
- Cũ: "Các yêu cầu ghi được xếp hàng làm lần lượt, không ghi chồng lên nhau."
- Mới: "Các yêu cầu ghi được xếp hàng làm lần lượt, không ghi chồng lên nhau. Ghi chinh_sach.json và ghi dòng lịch sử nằm trong cùng một lượt của hàng đợi: ghi nội dung trước, lịch sử sau."

(h) 24.6, gạch đầu
- Cũ: "- Không dùng bảng nào. Nội dung nằm trong file backend/luu_tru/noi_dung/chinh_sach.json (cấu trúc ở Phần 1 mục 1.3); file mặc định backend/du_lieu_mac_dinh/chinh_sach.json."
- Mới: "- Không thêm bảng. Chỉ đọc bảng nguoi_dung để lấy tên người thực hiện trong lịch sử (đoạn SQL dùng chung sqlTenKemDangNhap). Nội dung nằm trong file backend/luu_tru/noi_dung/chinh_sach.json (cấu trúc ở Phần 1 mục 1.3); file mặc định backend/du_lieu_mac_dinh/chinh_sach.json. Lịch sử nằm trong file lich_su_chinh_sach.json cùng thư mục với chinh_sach.json, dạng { "cac_dong": [ { "thoi_diem", "id_nguoi_dung", "hanh_dong" } ] }, dòng mới thêm vào cuối."

(i) 24.7, thêm gạch
- Mới: "- Khối lịch sử: "Lịch sử thay đổi", "Mọi thay đổi đều được ghi lại. Mới nhất ở trên.", "Chưa có thay đổi nào."."

(j) 24.8, thêm gạch trước gạch "Danh sách kiểm thử đầy đủ"
- Mới: "- Mỗi lần sửa, thêm, xóa, đổi thứ tự thành công thì khối "Lịch sử thay đổi" có thêm đúng một dòng đúng người, đúng giờ Việt Nam, đúng việc; lần bị 409 không thêm dòng nào."

### 4.6 frontend/CLAUDE.md và backend/CLAUDE.md
- frontend/CLAUDE.md, cũ: "khung khu quản trị (đầu trang "Quản trị" và menu dọc 8 mục)"; mới: "khung khu quản trị (đầu trang "Quản trị" và menu dọc 9 mục)".
- backend/CLAUDE.md, cũ: "luu_tru/           file người dùng tải lên, chinh_sach.json và banner.json đang dùng"; mới: "luu_tru/           file người dùng tải lên, chinh_sach.json, banner.json và hai file lịch sử thay đổi của chúng đang dùng".
- backend/CLAUDE.md, cũ: "Hai ngoại lệ: ngày cập nhật chính sách (Phần 24)"; mới: "Hai ngoại lệ: ngày cập nhật chính sách và thời điểm trong lịch sử thay đổi chính sách, banner (Phần 24, 25)".

## 5. Ca kiểm thử mới đề xuất cho Phần 24 (thêm vào docs/kiem_thu/phan_24_quan_tri_chinh_sach.md khi được duyệt)

- Dòng "Dữ liệu chung" thêm: "file lich_su_chinh_sach.json của kiểm thử bị xóa trước mỗi trường hợp; admin thứ hai có họ tên trống."

### P24-15 Ghi lịch sử mỗi thay đổi
- Mục tiêu: mỗi thay đổi thành công đúng một dòng; thất bại không ghi.
- Dữ liệu: file ban đầu; admin và admin thứ hai.
- Các bước: admin sửa điều 2; admin thứ hai thêm điều; admin xóa điều 3; admin đổi thứ tự điều 1 xuống; thêm các lần bị từ chối: ô sai (400), điều 99 (404), phien_ban cũ (409), điều 1 lên (400); đọc file lich_su_chinh_sach.json.
- Kết quả mong đợi: đúng 4 dòng theo thứ tự làm, mỗi dòng có id_nguoi_dung đúng người, thời điểm giờ Việt Nam lúc gọi (lệch không quá 1 phút), hành động "Sửa Điều 2. <tên mới>", "Thêm Điều 13. <tên>", "Xóa Điều 3. <tên>", "Chuyển Điều 1. <tên> xuống Điều 2"; các lần bị từ chối không thêm dòng. Ở P24-08 (5 yêu cầu cùng lúc) lịch sử có đúng 1 dòng.
- Cách kiểm: Tự động
- Nguồn: Phần 24 mục 24.1, 24.4, 24.5

### P24-16 Đọc lịch sử và phân trang
- Mục tiêu: 20 dòng mỗi trang, mới nhất ở trên, tên dạng C10.
- Dữ liệu: file lịch sử ghi sẵn 25 dòng của hai admin (một có họ tên, một họ tên trống).
- Các bước: gọi GET /api/quan-tri/chinh-sach/lich-su?trang=1, 2, 3, 0, abc; học viên, người cung cấp, khách gọi đường này.
- Kết quả mong đợi: trang 1 có 20 dòng mới nhất, trang 2 có 5 dòng, tổng 25; người thực hiện "<họ tên> (<tên đăng nhập>)" hoặc chỉ tên đăng nhập; trang 3 rỗng vẫn có tổng; trang 0, abc: 400; học viên, người cung cấp 403, khách 401.
- Cách kiểm: Tự động
- Nguồn: Phần 24 mục 24.3, 24.5; Phần chung C10, C16

### P24-17 File lịch sử hỏng
- Mục tiêu: theo câu U10.
- Dữ liệu: ghi chữ "khong phai json" vào lich_su_chinh_sach.json.
- Các bước: gọi đường lich-su; sửa điều 2.
- Kết quả mong đợi: file hỏng được đổi tên thành lich_su_chinh_sach.hong-<yyyymmdd-HHmmss>.json, nội dung giữ nguyên; lich-su trả danh sách rỗng; sửa điều 2 thành công; lich-su lần sau có đúng 1 dòng mới; nhật ký có dòng lỗi; chinh_sach.json không bị hỏng.
- Cách kiểm: Tự động
- Nguồn: Phần 24 mục 24.5

### P24-18 Khối lịch sử trên trang
- Mục tiêu: khối lịch sử hiện đúng và cập nhật sau mỗi thay đổi.
- Dữ liệu: tài khoản admin (ví dụ an123).
- Các bước: mở /quan-tri/chinh-sach; bấm "Xuống" ở Điều 1; sửa Điều 2 rồi lưu; thêm một điều; xóa điều vừa thêm; sang trang 2 của khối lịch sử (nếu đủ dòng); thu nhỏ 375px.
- Kết quả mong đợi: lần đầu hiện "Chưa có thay đổi nào."; sau mỗi thao tác khối về trang 1 và có dòng mới ở trên cùng với giờ hiện tại, tên "Họ tên (tên đăng nhập)", hành động đúng; ở 375px bảng kéo ngang trong khung, cả trang không kéo ngang.
- Cách kiểm: Bấm tay
- Nguồn: Phần 24 mục 24.3

## 6. Câu hỏi và câu trả lời

Người dùng trả lời ngày 07/12/2026:
- N1: cách 2, phải còn ít nhất 1 banner (nút "Xóa" mờ khi còn 1, máy chủ trả CON_MOT_BANNER).
- N2: tối đa 5 banner; đủ 5 thì nút "+ Thêm banner" mờ, máy chủ cũng chặn (QUA_SO_BANNER).
- N3: cách 1, xóa hẳn file ảnh.
- N4: cách 1, giữ lịch sử mãi.
- U1: khối "Lịch sử thay đổi" dưới danh sách, 20 dòng mỗi trang, có phân trang.
- U2, U3, U4, U7, U8, U9, U10: như gợi ý.
- U5: JPG, PNG, chỉ nhắc tỉ lệ 3:1 không chặn; 2MB với điều kiện 3 ảnh banner hiện có không ảnh nào nặng hơn 2MB (đã kiểm: ảnh nặng nhất 444.873 byte, giữ 2MB).
- U6: chưa duyệt; người dùng xem nguyên văn mục 25.3 và 25.7 rồi duyệt.
- K1 đến K5: như gợi ý; K1 ghi vào C17.

Phần dưới giữ nguyên các câu hỏi lúc gửi. Theo CLAUDE.md, câu nhóm NGHIỆP VỤ không có gợi ý mặc định: tôi chỉ nêu các cách và hệ quả của từng cách.

### [NGHIỆP VỤ]

N1. Có cho xóa hết banner không?
- Cách 1: Được xóa hết. Còn 0 banner thì trang chủ ẩn cả khối banner (Phần 9 mục 9.3 đã có luật này nên trang chủ không phải sửa), các khối khác vẫn bình thường. Trang quản trị hiện "Chưa có banner nào. Khối banner trên trang chủ đang ẩn.".
- Cách 2: Phải còn ít nhất 1 banner, giống chính sách phải còn ít nhất 1 điều. Còn 1 thì nút "Xóa" mờ, máy chủ trả 400 mã CON_MOT_BANNER. Muốn thay banner cuối cùng thì thêm banner mới trước rồi xóa banner cũ.
- Người dùng có thấy khác không: Có.

N2. Số banner tối đa?
- Cách 1: Không giới hạn. Nhiều banner thì mỗi banner chờ lâu mới tới lượt (10 banner là 50 giây một vòng), hàng chấm dài, trang chủ tải nhiều ảnh hơn.
- Cách 2: Giới hạn một số (ví dụ 5 hoặc 10; số cụ thể do bạn chọn). Đủ số thì nút "+ Thêm banner" mờ, máy chủ trả 400 mã QUA_SO_BANNER.
- Người dùng có thấy khác không: Có.

N3. Xóa banner thì file ảnh trên máy chủ xử lý thế nào?
- Cách 1: Xóa hẳn khỏi luu_tru/anh_banner, giống ảnh đại diện cũ ở Phần 5. Gọn ổ đĩa; không xem lại được ảnh đã xóa.
- Cách 2: Chuyển vào luu_tru/kho_luu_tru giữ làm bằng chứng, giống file cũ của khóa học ở Phần 8. Trên website vẫn không có chỗ xem lại (không thêm chức năng), chỉ mở được trên máy chủ.
- Cả hai cách: ba ảnh mặc định trong backend/du_lieu_mac_dinh/anh_banner không bị đụng. Trang chủ đang mở sẵn ở máy khác (chưa tải lại) sẽ thấy ảnh đã xóa bị trống tới khi tải lại.
- Người dùng có thấy khác không: Không trên web; khác ở ổ đĩa máy chủ.

N4. Giữ lịch sử (chính sách và banner) bao lâu?
- Cách 1: Giữ mãi, không bao giờ xóa dòng, giống lich_su_khoa_hoc (C15). File lớn dần nhưng rất chậm (mỗi dòng khoảng 150 byte, 10.000 lần sửa khoảng 1,5MB).
- Cách 2: Chỉ giữ N dòng mới nhất (ví dụ 1.000), dòng cũ hơn tự bỏ khi ghi dòng mới.
- Cách 3: Giữ theo thời gian (ví dụ 1 năm), dòng cũ hơn tự bỏ khi ghi dòng mới.
- Người dùng có thấy khác không: Có (cách 2, 3 làm mất dòng cũ).

### [NGƯỜI DÙNG THẤY]

U1. Lịch sử xem ở đâu, bao nhiêu dòng, có phân trang không?
- Cách 1: Khối "Lịch sử thay đổi" ngay dưới danh sách điều (hoặc danh sách banner) trên cùng trang.
- Cách 2: Hai tab "Nội dung" và "Lịch sử thay đổi" như trang chi tiết khóa học quản trị (Phần 19).
- Cách 3: Nút "Xem lịch sử" mở hộp.
- Số dòng: 20 dòng mỗi trang, có phân trang "Hiển thị a-b trên M thay đổi", "Trước", "Sau", vì C16 đã ghi mọi bảng khu quản trị 20 dòng mỗi trang.
- Người dùng có thấy khác không: Có.
- Đề xuất: Cách 1 kèm 20 dòng mỗi trang. Lý do: đầu trang giữ đúng màn thiet_ke/quan_tri_chinh_sach/chinh_sach.html (cách 2 phải chèn thanh tab mà thiết kế không có), làm xong một việc là thấy ngay dòng vừa ghi; dùng chung một khối cho cả hai trang.

U2. Chữ trong cột "Hành động".
- Đề xuất:
  - Chính sách: "Thêm Điều 13. <tên>", "Sửa Điều 2. <tên sau khi sửa>", "Xóa Điều 3. <tên>", "Chuyển Điều 1. <tên> xuống Điều 2", "Chuyển Điều 3. <tên> lên Điều 2". Số và tên ghi theo lúc làm (sau này điều đổi số thì dòng cũ vẫn giữ số cũ).
  - Banner: "Thêm Banner 4: <mô tả ảnh>", "Xóa Banner 2: <mô tả ảnh>".
  - Bấm "Lưu" mà không đổi chữ nào: Phần 24 mục 24.4 coi là một lần lưu thành công (phiên bản, ngày cập nhật đều đổi), nên vẫn ghi dòng "Sửa ...".
- Cách khác: khi sửa có đổi tên điều thì ghi thêm tên cũ, ví dụ "Sửa Điều 2. Tài khoản người dùng (tên cũ: Tài khoản)".
- Người dùng có thấy khác không: Có.
- Lý do đề xuất: đúng mẫu "Sửa Điều 2. Tên điều" bạn đã chốt, ngắn, đọc một dòng là hiểu.

U3. Khi thêm banner có ô "Mô tả ảnh" bắt buộc không?
- Phần 9 bắt mỗi banner phải có chữ thay thế (chu_thay_the không rỗng), nếu không trang chủ bỏ qua banner đó.
- Cách 1: Có ô "Mô tả ảnh" bắt buộc, 1 đến 300 ký tự, dòng nhắc "Chữ này được đọc cho người khiếm thị và hiện khi ảnh không tải được. Hãy ghi lại nội dung chữ trong ảnh.". Lịch sử dùng mô tả này để chỉ banner nào.
- Cách 2: Không có ô; máy tự đặt chữ thay thế cố định (ví dụ "Banner AVA"); lịch sử chỉ ghi "Thêm Banner 4". Đúng chữ "chỉ thêm ảnh" hơn nhưng người khiếm thị không biết banner nói gì, và lịch sử khó nhận ra banner nào.
- Người dùng có thấy khác không: Có.
- Đề xuất: Cách 1. Lý do: ảnh banner chứa toàn bộ chữ và nút (Phần 9), thiếu mô tả thì phần chữ đó mất với người dùng trình đọc màn hình; ba banner mặc định đều có mô tả đầy đủ.

U4. Banner mới đứng đầu hay cuối?
- Cách 1: Cuối danh sách. Cách 2: Đầu danh sách (hiện ngay khi mở trang chủ).
- Người dùng có thấy khác không: Có.
- Đề xuất: Cuối. Lý do: giống "điều mới được thêm vào cuối" của Phần 24; không đổi thứ tự các banner đang có. Nếu muốn banner mới hiện trước thì chọn cách 2 (vì admin không đổi được thứ tự sau đó).

U5. Ảnh banner: loại file, dung lượng, kích thước, tỉ lệ.
- Loại file: chỉ JPG và PNG thật (kiểm byte đầu). Đây gần như bắt buộc: đường /api/anh hiện chỉ phát .jpg và .png; nhận thêm loại khác (WebP) phải sửa đường đó và mục C12.
- Dung lượng: Cách 1 tối đa 2MB, dùng lại đúng câu "Ảnh phải là jpg hoặc png, tối đa 2MB" của ảnh đại diện, ảnh bìa; ba banner mặc định chỉ 131KB đến 444KB. Cách 2 tối đa 5MB, cho ảnh PNG nhiều màu, nhưng trang chủ tải chậm hơn, phải có câu báo mới.
- Kích thước, tỉ lệ: Cách 1 chỉ có dòng nhắc "Nên dùng ảnh 1920x640 (tỉ lệ 3:1), chữ và nút vẽ sẵn trong ảnh.", không chặn; ảnh lệch tỉ lệ thì trang chủ vẫn hiện đủ ảnh, phần thừa để trống (khung hiện tại là 3:1, không cắt). Cách 2 máy chủ đọc kích thước trong đầu file và từ chối ảnh không đúng 3:1 (tự viết đoạn đọc, không thêm thư viện; phải có câu báo mới).
- Người dùng có thấy khác không: Có.
- Đề xuất: JPG, PNG; 2MB; chỉ nhắc, không chặn tỉ lệ. Lý do: dùng lại luật và câu báo đã có, ít code mới, admin vẫn xem trước được ảnh trước khi lưu.

U6. Bố cục và chữ của trang Banner (không có thiết kế).
- Đề xuất (chi tiết ở docs/dac_ta/phan_25_quan_tri_banner.md mục 25.3, 25.7): tiêu đề "Banner trang chủ"; dòng nhắc "Các ảnh dưới đây hiện ở khối đầu trang chủ theo thứ tự từ trên xuống, tự chuyển mỗi 5 giây. Bấm vào banner trên trang chủ sẽ mở trang danh sách khóa học."; nút "+ Thêm banner"; mỗi dòng: ảnh thu nhỏ 3:1, "Banner N", mô tả, nút "Xóa"; hộp "Thêm banner" (nút "Chọn ảnh", "Chọn ảnh khác", khung xem trước, ô "Mô tả ảnh", "Hủy", "Lưu"); hộp "Xóa Banner N?" kèm ảnh nhỏ và dòng "Banner sẽ không còn hiện trên trang chủ."; ô thông báo "Đã thêm banner", "Đã xóa banner"; câu lỗi "Vui lòng chọn ảnh", "Vui lòng nhập mô tả ảnh"; danh sách trống "Chưa có banner nào. Khối banner trên trang chủ đang ẩn."; lịch sử trống "Chưa có thay đổi nào.".
- Người dùng có thấy khác không: Có.
- Lý do: theo đúng cách trình bày của trang Chính sách quản trị (hàng tiêu đề kèm nút, hộp soạn, hộp hỏi lại), chữ ngắn theo mẫu các câu đã có ("Đã thêm điều", "Vui lòng nhập tên điều").

U7. Hai admin cùng lúc ở trang Banner.
- Cách 1: Nhận diện banner bằng tên file ảnh. Chỉ khi banner định xóa đã bị admin khác xóa trước thì báo 409 "Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang."; thêm banner luôn được (nếu chưa đủ tối đa).
- Cách 2: Dùng số phiên bản như Phần 24: admin khác vừa thêm hoặc xóa bất kỳ banner nào thì mọi thao tác của trang cũ đều bị 409, phải tải lại. Phải thêm trường phien_ban vào banner.json.
- Cách 3: Banner đã bị xóa thì coi như xóa xong, không báo gì.
- Người dùng có thấy khác không: Có.
- Đề xuất: Cách 1. Lý do: không bao giờ xóa nhầm banner, ít khi bắt tải lại vô cớ (thêm banner không đụng banner khác), banner.json giữ nguyên cấu trúc Phần 9.

U8. Đang mở hộp "Thêm banner" (đã chọn ảnh hoặc gõ mô tả, chưa lưu) mà rời trang thì trình duyệt có hỏi lại không?
- Cách 1: Có, giống hộp soạn điều của Phần 24 mục 24.3. Cách 2: Không.
- Người dùng có thấy khác không: Có.
- Đề xuất: Cách 1. Lý do: hai trang quản trị cùng kiểu cư xử, tránh mất mô tả đã gõ.

U9. Tên người trong lịch sử: lưu id rồi tra tên lúc hiện, hay lưu sẵn chữ tên lúc làm?
- Cách 1: Lưu id_nguoi_dung, lúc hiện tra bảng nguoi_dung. Admin đổi họ tên ở hồ sơ thì mọi dòng cũ hiện tên mới. Giống lich_su_khoa_hoc (Phần 19 tra tên lúc hiện).
- Cách 2: Lưu sẵn chữ "Họ tên (tên đăng nhập)" lúc làm. Dòng cũ giữ tên cũ; không cần đọc database khi xem lịch sử.
- Người dùng có thấy khác không: Có (chỉ khi admin đổi họ tên).
- Đề xuất: Cách 1. Lý do: cùng cách với lịch sử khóa học; tên đăng nhập không đổi được nên luôn nhận ra đúng người; tài khoản admin không bị xóa nên id luôn tra được.

U10. File bị hỏng (sửa tay sai, tắt máy giữa chừng).
- banner.json hỏng: đề xuất giữ như Phần 9: trang quản trị báo lỗi máy chủ (500), không cho thêm, xóa, không tự thay bằng file mặc định (thay thì mất các banner admin đã thêm). Trang chủ đã ẩn khối banner trong trường hợp này.
- lich_su_chinh_sach.json, lich_su_banner.json hỏng:
  - Cách 1: Ghi nhật ký, đổi tên file hỏng thành lich_su_<...>.hong-<ngày giờ>.json (giữ lại để xem bằng tay), bắt đầu file lịch sử mới; việc sửa chính sách, banner vẫn làm được. Khối lịch sử hiện lại từ đầu.
  - Cách 2: Từ chối mọi thay đổi (500) tới khi có người sửa file bằng tay; khối lịch sử báo lỗi.
- Người dùng có thấy khác không: Có (chỉ khi file hỏng).
- Đề xuất: Cách 1. Lý do: hỏng file lịch sử không làm admin kẹt việc chính, và không mất dữ liệu cũ (file hỏng vẫn còn).

### [KỸ THUẬT]

K1. Thứ tự ghi hai file (nội dung và lịch sử).
- Đề xuất: trong cùng một lượt của hàng đợi, ghi file nội dung trước, ghi lịch sử sau, cả hai đều ghi an toàn. Tắt máy đúng giữa hai lần ghi thì mất một dòng lịch sử, nội dung không hỏng; ghi vào C17 như hạn chế đã biết (câu ở mục 4.1 (i)). Cách khác là gộp lịch sử vào chung chinh_sach.json, banner.json để ghi một lần, nhưng bạn đã chốt file riêng.
- Người dùng có thấy khác không: Không (trừ trường hợp tắt máy rất hiếm).

K2. Hàm dùng chung và chỗ đặt.
- Đề xuất: backend/lib/ghiFileJson.js (đọc JSON, ghi an toàn, hàng đợi theo từng file), backend/lib/lichSuNoiDung.js (thêm dòng, đọc trang kèm tên); frontend/src/components/khung_trang/quan_tri/MucLichSuQuanTri.jsx (khối "Lịch sử thay đổi" ba cột). Phần 24 viết, Phần 25 dùng lại; ghi vào CLAUDE.md mục "Phần nào làm phần hạ tầng nào" (mục 4.2 (b)).
- Người dùng có thấy khác không: Không.

K3. Tên thư mục và đường API.
- Đề xuất: backend/chuc_nang/quan_tri_chinh_sach và frontend/src/pages/quan_tri/quan_tri_chinh_sach (theo thư mục thiết kế); backend/chuc_nang/quan_tri_banner và frontend/src/pages/quan_tri/quan_tri_banner (không có thiết kế, đặt theo việc, cùng kiểu tên các trang quản trị). Đường: các đường Phần 24 như đặc tả, thêm GET /api/quan-tri/chinh-sach/lich-su?trang=; Phần 25: GET, POST /api/quan-tri/banner, DELETE /api/quan-tri/banner/:tenAnh, GET /api/quan-tri/banner/lich-su?trang=. Đường trang /quan-tri/banner.
- Người dùng có thấy khác không: Không.

K4. Cấu trúc file lịch sử.
- Đề xuất: { "cac_dong": [ { "thoi_diem": "2026-12-07T14:05:00+07:00", "id_nguoi_dung": 1, "hanh_dong": "Sửa Điều 2. Tài khoản" } ] }, dòng mới thêm vào cuối mảng, khi đọc thì đảo để mới nhất ở trên. Lưu id_nguoi_dung (bảng nguoi_dung) giống lich_su_khoa_hoc, không lưu id_quan_tri_vien. Tên file lich_su_chinh_sach.json và lich_su_banner.json, đặt cùng thư mục với chinh_sach.json và banner.json.
- Người dùng có thấy khác không: Không.

K5. Mục sai trong banner.json (do sửa tay) khi admin thêm, xóa.
- Đề xuất: không hiện, không đếm (giống trang chủ), nhưng giữ nguyên trong file khi ghi lại, không tự xóa; ghi nhật ký như Phần 9 đang làm.
- Người dùng có thấy khác không: Không.

### Chỗ tự chọn ở đợt 2 (người dùng đồng ý ngày 07/12/2026)
- U-a. Lưu trong hộp soạn bị 409: câu báo hiện ở ô thông báo nhỏ, hộp vẫn mở để admin chép lại chữ đã gõ.
- U-b. Đã gõ thay đổi trong hộp soạn thì bấm ra ngoài hộp hoặc phím Esc không đóng hộp, chỉ "Hủy" đóng được.
- U-c. Rời trang khi đang soạn: đóng thẻ, tải lại thì trình duyệt tự hỏi; nút quay lại của trình duyệt thì hiện hộp "Rời trang?" với "Ở lại", "Rời trang" (chữ của Phần 7).
- U-d. Đang gửi một lần "Lên" hoặc "Xuống" thì mọi nút Lên, Xuống tạm mờ.

### Chỗ tự chọn ở đợt 4 (người dùng trả lời ngày 07/12/2026)
- U-e. Chọn ảnh xong kiểm ngay đuôi tên và dung lượng (ảnh trình duyệt không đọc được cũng báo), ảnh sai không có khung xem trước: đồng ý.
- U-f. Hiện tên file đã chọn cạnh nút "Chọn ảnh khác": đồng ý.
- U-g. Nhãn "Ảnh banner *" cho ô chọn ảnh: đồng ý giữ.
- U-h. Hộp thêm rộng 960px; nền xanh ở phần thừa khung 3:1; hộp thêm làm như U-a, U-b, U-c của Phần 24: đồng ý. Ý cuối đổi lại: xóa bị từ chối (409 hoặc 400) thì đóng hộp xóa, ô thông báo nhỏ màu đỏ đúng câu máy chủ, rồi tự tải lại danh sách banner và khối lịch sử (giống Phần 21, 22, 23); đã sửa câu ở đặc tả 25.3 và kết quả mong đợi P25-17 (chưa bấm tay, người dùng bỏ qua).
