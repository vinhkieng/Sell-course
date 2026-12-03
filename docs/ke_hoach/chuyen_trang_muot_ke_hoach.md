# Kế hoạch việc riêng: chuyển trang mượt hơn

- Việc riêng ngoài 24 phần, chỉ sửa frontend. Không cài thêm thư viện (Phần chung C2).
- Nguyên nhân tìm được ở bước 1: không có chỗ nào tải lại cả trang; trang chớp vì lúc chờ dữ liệu các trang để trống phần giữa rồi nội dung hiện bụp ra, đẩy chân trang tụt xuống; đầu trang và chân trang bị dựng lại khi đi qua trang hồ sơ, trang học nên mất danh sách danh mục trong chốc lát; cuộn lên đầu chạy sau khi trình duyệt đã vẽ trang mới; gói code chính 570KB (thư viện khoảng 360KB, code AVA khoảng 185KB).
- Mỗi đợt làm xong: chạy npm test (backend), vitest, npm run lint hai bên và npm run build, báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Không in, không ghi nhật ký, không chép vào file nào các giá trị trong backend/.env.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Nền chung | Cuộn trang, nhớ danh mục, kiểu mờ dần và giảm chuyển động, ảnh giữ chỗ, khung banner lúc tải; sửa đặc tả C9 | Đã xong 03/12/2026 (npm test backend 249/249, vitest 129/129, lint hai bên, build đạt; cảnh báo 500KB còn, đợt 3 xử lý). Người dùng đã báo đạt bấm tay |
| 2. Khung chờ | Khung chờ cho 5 trang chính, giữ nội dung cũ khi chuyển giữa hai trang cùng loại, mờ dần cho các trang còn lại. Kèm ngoại lệ vòng xoay khi giảm chuyển động (người dùng yêu cầu sau đợt 1) | Đã xong 03/12/2026. Lỗi chồng bài ở trang học đã sửa (mục 5), người dùng đã báo đạt bấm tay |
| 3. Chia nhỏ code | Tách thư viện ra gói riêng, mỗi trang ít dùng một gói tải khi cần (14 trang), tải trước lúc rảnh; preview cổng 5173; cập nhật cho_bam_tay.md, hướng dẫn bấm tay | Đã xong 03/12/2026 (npm test backend 249/249, vitest 134/134, lint hai bên, build đạt, hết cảnh báo 500KB: gói chính 89,6KB, thu-vien 371,3KB), chờ người dùng bấm tay |

## 2. Câu đã chốt (03/12/2026)

[NGHIỆP VỤ] Không có.

[NGƯỜI DÙNG THẤY]
- U1: khung chờ có vệt sáng chạy qua nhẹ; máy bật giảm chuyển động thì đứng yên.
- U2: chuyển giữa hai trang cùng loại (bài sang bài, khóa sang khóa, đổi bộ lọc) thì giữ nội dung cũ hơi mờ đi tới khi có nội dung mới; ở trang học cột danh sách bài giữ nguyên.
- U3: đến hồ sơ từ trang khác kèm #mục thì nhảy thẳng tới mục đó; bấm menu trái ngay trong trang hồ sơ vẫn trượt mượt.
- U4: trang chủ vẽ sẵn khung banner 3:1 (màu nền như khung hiện tại) lúc tải; tải xong không có banner thì khung thu lại.
- U5: chỗ ảnh đang tải có nền màu nhạt, ảnh tải xong hiện mờ dần.
- U6: máy bật giảm chuyển động thì tắt mọi hiệu ứng, kể cả mờ dần 0,8 giây khi đổi banner (banner vẫn tự chuyển sau 5 giây, đổi ảnh ngay).
- U10 (người dùng thêm sau đợt 1): riêng vòng xoay báo đang xử lý (ví dụ cạnh "Đang kiểm tra với VNPay") vẫn quay, chậm hơn (2 giây một vòng), vì đứng yên trông như web bị treo. Mọi vòng xoay dùng lớp .vong-xoay trong styles/base.css. Khung chờ đứng yên như U1.
- U7: khung chờ có hình dáng riêng chỉ làm cho 5 trang chính (trang chủ, danh sách, chi tiết, hồ sơ, trang học); các trang còn lại chỉ mờ dần và giữ chiều cao để chân trang không nhảy.
- U8: ghi luật vào cuối mục C9 (docs/dac_ta/phan_00_chung.md và CLAUDE.md), thêm một dòng trỏ tới trong frontend/CLAUDE.md mục 4. Người dùng tự chép vào file Word.
- U9: không dùng hiệu ứng chuyển cảnh của trình duyệt (View Transitions).

[KỸ THUẬT]
- K1: components/hien_thi/KhoiCho.jsx, .css (khối xám dùng chung); components/khoa_hoc/TheKhoaHocCho.jsx (thẻ khóa chờ); mỗi trang chính một file cac_phan/ManCho...jsx. Thêm components/hien_thi/AnhGiuCho.jsx (ảnh có nền giữ chỗ, tải xong mờ dần) để làm U5.
- K2: nhớ danh sách danh mục bằng biến dùng chung ngay trong KhungCongKhai.jsx.
- K3: thư viện một gói riêng; tài khoản, hồ sơ, trang học, đặt hàng, người cung cấp, quản trị tải khi cần; tải trước các gói đó khi trình duyệt rảnh. Trang chủ, danh sách, chi tiết nằm trong gói chính.
- K4: thêm mục "Chuyển trang mượt" vào docs/kiem_thu/cho_bam_tay.md; cập nhật docs/ban_do_du_an.md cho các file mới.

## 3. Danh sách file

### Đợt 1 (nền chung)
Tạo mới:
- frontend/src/components/hien_thi/AnhGiuCho.jsx: thẻ ảnh có nền màu nhạt lúc đang tải; tải xong thì hiện mờ dần, ảnh đã có sẵn trong bộ nhớ trình duyệt thì hiện ngay (không chớp).

Sửa:
- frontend/src/components/he_thong/TuCuonTrang.jsx: cuộn trước khi trình duyệt vẽ trang mới; từ trang khác có #mục thì nhảy thẳng (U3); máy bật giảm chuyển động thì không trượt.
- frontend/src/components/khung_trang/KhungCongKhai.jsx: nhớ danh mục của lần tải trước (K2).
- frontend/src/styles/variables.css: màu khối chờ.
- frontend/src/styles/base.css: kiểu mờ dần dùng chung (.hien-dan), nền ảnh giữ chỗ, tắt mọi hiệu ứng khi máy bật giảm chuyển động (U6).
- frontend/src/pages/chung/trang_chu/cac_phan/KhoiBanner.jsx, KhoiBanner.css: vẽ sẵn khung 3:1 và hàng chấm lúc tải (U4).
- Đổi thẻ ảnh sang AnhGiuCho: TheKhoaHoc.jsx, AnhBiaNho.jsx, AnhDaiDien.jsx, chi_tiet_khoa_hoc/cac_phan/KhoiThongTinKhoa.jsx, gio_hang/cac_phan/DongKhoaTrongGio.jsx, ho_so/cac_phan/MucKhoaHocCuaToi.jsx, ho_so/cac_phan/TheKhoaHocCuaToi.jsx.
- docs/dac_ta/phan_00_chung.md, CLAUDE.md (C9), frontend/CLAUDE.md (mục 4): luật U8.
- docs/ban_do_du_an.md: file mới.

### Đợt 2 (khung chờ)
Tạo mới:
- frontend/src/components/hien_thi/KhoiCho.jsx, KhoiCho.css.
- frontend/src/components/khoa_hoc/TheKhoaHocCho.jsx.
- cac_phan/ManCho...jsx của trang chủ, danh sách khóa học, chi tiết khóa học, hồ sơ, trang học.

Sửa:
- TrangChu.jsx, TrangDanhSachKhoaHoc.jsx, TrangChiTietKhoaHoc.jsx, TrangHoSo.jsx, TrangHoc.jsx và file .css của chúng: khung chờ, mờ dần, giữ nội dung cũ khi chuyển giữa hai trang cùng loại (U2).
- TrangGioHang.jsx, TrangThongTinDonHang.jsx, TrangKetQuaThanhToan.jsx, TrangChiTietDonHang.jsx, TrangTaoKhoaHoc.jsx, TrangQuanLyKhoaHoc.jsx, TrangQuanTriDanhMuc.jsx: mờ dần và giữ chiều cao (U7).
- frontend/CLAUDE.md, docs/ban_do_du_an.md: file mới.

### Đợt 3 (chia nhỏ code)
Sửa:
- frontend/vite.config.js: tách thư viện ra gói riêng.
- frontend/src/router/AppRouter.jsx: tải code theo nhóm trang khi cần, tải trước khi trình duyệt rảnh.
- frontend/src/App.jsx, KhungCongKhai.jsx, KhungQuanTri.jsx: chỗ chờ code (Suspense).
- docs/kiem_thu/cho_bam_tay.md (K4), docs/ban_do_du_an.md.

## 4. Các chỗ cần chú ý
- Không có hàm tính toán mới nên không thêm kiểm thử vitest; kiểm bằng lint, build (hết cảnh báo 500KB ở đợt 3) và bấm tay.
- Trang hồ sơ của học viên: hai mục "Khóa học của tôi", "Tiến độ học" tải sau phần còn lại, nên khi nhảy tới #lich-su-don-hang mục có thể dịch xuống một chút lúc hai mục trên có dữ liệu; khung chờ ở đợt 2 giữ chiều cao gần đúng để giảm việc này.
- Giữ nguyên 5 chỗ không dùng cách chuyển trang của React Router (VNPay, Chính sách mở tab mới ở trang đăng ký, tải PDF, mailto, nút tải lại khi web lỗi) vì đều đúng ý đồ.

## 5. Lỗi bấm tay đợt 2 (03/12/2026): bài cũ nằm đè dưới bài mới ở trang học
- Hiện tượng: đang xem bài tài liệu PDF, bấm sang bài video thì video nằm chồng lên khung PDF cũ ("Trang 1 / 23", nút "Trước" lòi lên); các lần chuyển sau khung video không biến mất; dòng "Lần trước bạn dừng ở" hiện lẫn.
- Nguyên nhân: do đợt 2, không có từ Phần 14. Đợt 2 gắn key={bai.id} cho khung nội dung bài để dựng lại khung khi đổi bài, nhưng cột bài nằm cùng cha cũng đang có key={bai.id}. Hai thành phần cùng cha trùng key thì React không gỡ được khung cũ, khung bài cũ (cả video còn chạy) nằm lại trong trang.
- Sửa: key có tiền tố riêng ("noi-dung-" cho khung bài, "cot-" cho cột bài). Theo đúng dòng "Chuyển trang" ở C9, lúc chờ bài mới thì bài cũ hơi mờ, không bấm được (đợt 2 trước đó thay bằng khối chờ); bài mới về thì khung cũ bị gỡ hẳn. Video cũ: gửi vị trí lần cuối nếu đang phát, dừng, thôi gửi (KhungPhatVideo.jsx, dangRoi). Bài trắc nghiệm cũ: dừng đồng hồ, không tự nộp (ManLamBai.jsx, dangRoi). Kết quả về muộn (video học xong, bài trắc nghiệm chấm xong) ghi theo đúng id bài đó và chỉ khi bài thuộc khóa đang hiện (trước đó điểm trắc nghiệm ghi theo bài đang mở, có thể ghi nhầm sang bài mới; chỗ này có từ Phần 15).
- Kiểm thử: utils/trangHoc.test.js thêm 5 ca (chonBaiDangHien, baiThuocKhoaDangHien). Lỗi trùng key nằm ở cách React dựng trang, không kiểm tự động được vì vitest chỉ kiểm hàm thuần (Phần chung C2); kiểm bằng bấm tay.
- Kết quả: npm test backend 249/249, vitest 134/134, lint hai bên, build đạt. Chờ người dùng bấm tay lại các đường chuyển bài.
