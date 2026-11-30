# Kế hoạch Phần 9. Trang chủ (đã xong)

- Đặc tả: docs/dac_ta/phan_09_trang_chu.md. Danh sách kiểm thử: docs/kiem_thu/phan_09_trang_chu.md.
- Khối mở đầu đổi thành 3 banner ảnh tự chuyển (người dùng yêu cầu 30/11/2026, đã ghi vào đặc tả 9.3, 9.5 và kiểm thử P09-09 đến P09-12).
- Chức năng admin thay banner là phần riêng làm sau Phần 24, không có trong luận văn (đã ghi ở Phần chung, mục "Cách dùng file này", và đặc tả 9.5). Phần đó chỉ sửa luu_tru/noi_dung/banner.json và thư mục luu_tru/anh_banner, không sửa trang chủ.
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt 2 thêm vitest và npm run build ở frontend), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | GET /api/trang-chu, GET /api/trang-chu/banner, chép banner mặc định lúc khởi động, đường lấy ảnh nhận thư mục anh_banner, kiểm thử P09-01 đến P09-08, P09-10, P09-11 | Đã xong 30/11/2026 (npm test backend 148/148, lint đạt), người dùng báo đạt |
| 2. Trang | Thẻ khóa dùng chung, khối banner, trang chủ, gắn vào địa chỉ /, hàm định dạng kèm vitest; sửa sau bấm tay: đầu trang màn hẹp, ba con số một hàng (mục 4) | Đã xong 30/11/2026, người dùng báo đạt bấm tay P09-09 (phần kiểm được), P09-12, P09-13, P01-30 |

Phần 9 đã xong ngày 30/11/2026: npm test backend 148/148, vitest 57/57, lint hai bên, build đạt; người dùng báo đạt mọi ca bấm tay kiểm được ở Phần 9. Các phần của P09-09 còn chờ trang đích (Phần 10, 11), số học viên thật (Phần 13) và điểm đánh giá thật (Phần 16) ghi ở docs/kiem_thu/cho_bam_tay.md.

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/trang_chu/trangChu.duongDan.js: GET /trang-chu, GET /trang-chu/banner (ai cũng gọi được).
- backend/chuc_nang/trang_chu/trangChu.nhanYeuCau.js, trangChu.xuLy.js (CHỨC NĂNG: DỮ LIỆU TRANG CHỦ; CHỨC NĂNG: DANH SÁCH BANNER).
- backend/repositories/nguoiCungCapRepository.js: đếm người cung cấp có khóa đang bán, lấy chuyên gia.
- backend/repositories/danhGiaRepository.js: bảng phụ điểm và số lượt đánh giá hợp lệ của từng khóa (Phần 16 mục 16.4), Phần 16 thêm phần còn lại.
- backend/du_lieu_mac_dinh/banner.json và du_lieu_mac_dinh/anh_banner (3 ảnh chép từ thiet_ke/trang_chu/Banner_trang_chu_co_chu).
- backend/luu_tru/anh_banner/.gitkeep.
- backend/tests/phan_09_trang_chu.test.js.

Sửa:
- backend/repositories/khoaHocRepository.js: dữ liệu thẻ khóa học (Phần 10, 11 dùng lại), đếm khóa công khai.
- backend/repositories/donHangRepository.js: bảng phụ số học viên của từng khóa (Phần 10, 11 dùng lại), đếm học viên đã mua.
- backend/lib/khoiDong.js: thêm thư mục con anh_banner, hàm chepBannerMacDinh. backend/server.js: gọi hàm đó lúc khởi động. backend/config.js: duongDanBanner, thuMucMacDinh.
- backend/chuc_nang/lay_anh/layAnh.nhanYeuCau.js: nhận thư mục anh_banner, xuất mẫu tên ảnh để trang_chu dùng lại.
- backend/chuc_nang/tatCaDuongDan.js: gắn trang_chu. backend/constants/nghiepVu.js: SO_KHOA_TRANG_CHU = 4, SO_CHUYEN_GIA_TRANG_CHU = 6.
- backend/tests/troGiup.js: taoKhoaHoc nhận thêm tên, giá, số ngày lùi ngày tạo; thêm taoBaiHoc, taoDanhGia, khoaTaiKhoan.
- CLAUDE.md, docs/dac_ta/phan_00_chung.md (mục "Cách dùng file này", C12), backend/CLAUDE.md, .gitignore (chú thích 8 thư mục con).
- docs/dac_ta/phan_09_trang_chu.md, docs/kiem_thu/phan_09_trang_chu.md.

Khác kế hoạch ban đầu: không tạo hocVienRepository.js (đếm học viên đã mua là câu trên don_hang nên đặt ở donHangRepository.js); tạo thêm danhGiaRepository.js cho bảng phụ đánh giá hợp lệ.

### Đợt 2 (trang)
Tạo mới:
- frontend/src/api/trangChu.js.
- frontend/src/components/khoa_hoc/TheKhoaHoc.jsx, TheKhoaHoc.css: thẻ dùng chung, kiểu dọc (nổi bật, Phần 10, 11) và kiểu ngang (mới nhất).
- frontend/src/pages/chung/trang_chu/TrangChu.jsx, TrangChu.css.
- frontend/src/pages/chung/trang_chu/cac_phan/KhoiBanner.jsx, KhoiBanner.css.

Sửa:
- frontend/src/router/AppRouter.jsx: thay phần giữa đang để trống của địa chỉ /.
- frontend/src/utils/dinhDang.js và dinhDang.test.js: định dạng số "1.250", điểm "4,5", tên công khai "Học viên AVA".
- frontend/src/styles/variables.css: màu các ô danh mục, ảnh bìa mặc định, chấm banner theo thiết kế.
- frontend/CLAUDE.md, docs/kiem_thu/cho_bam_tay.md, docs/ban_do_du_an.md.

Dòng nhỏ của thẻ khóa và dòng chuyên gia dùng khoảng trắng CSS (câu U1) nên không cần hàm ghép chuỗi bằng dấu phẩy; không tạo utils/theKhoaHoc.js. Biến màu tím hồng của thiết kế đặt tên --mau-tim-hong-nen, --mau-tim-hong vì tên --mau-tim-nen đã dùng cho nhãn "Tài liệu". Đã cập nhật thêm docs/tra_cuu_chuc_nang.md (mục "Trang chủ", "Banner trang chủ").

## 3. Câu trả lời của người dùng (30/11/2026)

### Nghiệp vụ
- N1. Số "Học viên" ở khối ba con số không tính học viên đã được hoàn tiền mọi khóa: chỉ đếm học viên còn ít nhất một dòng chi_tiet_don_hang da_hoan_tien = 0 trong đơn 'Đã thanh toán' (cùng cách tính với số học viên từng khóa ở 9.4), tài khoản không bị khóa.
- N2. Số "Khóa học" loại khóa của người cung cấp bị khóa tài khoản (cùng luật 9.4).
- N3. Tổng học viên của chuyên gia cộng số học viên từng khóa chưa xóa đang 'Đang bán' hoặc 'Bị ẩn'; không tính khóa 'Bị gỡ vĩnh viễn'.

### Người dùng thấy
- U1. Dòng nhỏ của thẻ khóa học dùng chung (họ tên người cung cấp, số bài, số học viên, "đăng dd/mm/yyyy" ở thẻ mới nhất) và dòng chuyên gia (họ tên, số học viên): các phần cách nhau bằng khoảng trắng CSS khoảng 12px, không gõ nhiều dấu cách, không dấu phẩy; mỗi phần không bị cắt đôi khi xuống dòng, dòng dài thì xuống hàng giữa các phần. Ngoại lệ C18, ghi ở đặc tả 9.3; Phần 10, 11 dùng lại.
- U2. Chuyên gia không bấm được.
- U3. Ảnh bìa mặc định: 4 kiểu khối màu theo thiết kế, chọn theo id khóa.
- U4. Khối không có dữ liệu thì ẩn cả khối, kể cả tiêu đề.
- U5. Chỉ có 1 banner thì không có chấm, không tự chuyển; bấm chấm thì đếm lại 5 giây; điện thoại không rê chuột nên chạy liên tục.
- U6. Banner trong khung rộng tối đa 1200px, bo góc 36px (điện thoại 20px); chấm tròn 10px, đang hiện màu #2F6B62, chấm khác #B8CCC6.
- U7. Chữ thay thế của 3 banner chép theo chữ trong ảnh, bỏ chữ của nút (ghi trong backend/du_lieu_mac_dinh/banner.json).
- U8. Chuyên gia bằng tổng học viên thì người tham gia AVA trước (id nhỏ hơn) đứng trước; ba con số có dấu chấm ngăn nghìn.
- U9. Không tải được dữ liệu trang chủ thì hiện ô thông báo nhỏ với câu lỗi của máy chủ, các khối dữ liệu để trống; khối banner tải riêng.

### Kỹ thuật
- K1. Banner lấy bằng đường riêng GET /api/trang-chu/banner.
- K2. Ảnh banner mặc định được đặt tên uuid lúc chép sang luu_tru/anh_banner (đúng C12); ảnh trong du_lieu_mac_dinh giữ tên dễ đọc.
- K3. Mục sai trong banner.json (ảnh sai mẫu tên, địa chỉ không bắt đầu bằng một dấu "/") bị bỏ qua; file hỏng thì trả 500, trang ẩn khối banner.
- K4. Điểm trung bình làm tròn bằng ROUND(AVG(so_sao), 1); nhãn "MỚI" tính bằng ngay_tao >= NOW() - INTERVAL 7 DAY; đánh giá hợp lệ lọc đủ 4 điều Phần 16 mục 16.4.
- K5. Kiểm thử: đầu mỗi trường hợp đánh dấu đã xóa mọi khóa đang có trong ava_test (dữ liệu của file kiểm thử trước); số học viên ở khối ba con số so theo phần tăng thêm.

## 4. Sửa sau bấm tay đợt 2 (người dùng yêu cầu 30/11/2026)
- Đầu trang công khai ở màn hẹp (dưới 1024px) luôn một hàng: logo sát trái; khách có giỏ, "Đăng nhập", nút "Đăng ký" nhỏ, nút ba gạch; người đã đăng nhập giữ giỏ hoặc chuông, ảnh đại diện, nút ba gạch. "Đăng nhập", "Đăng ký" không còn nằm trong menu ba gạch. Dưới 360px ẩn chữ "AVA" cạnh logo. Nguyên nhân thanh bị dồn vào giữa: thanh nằm trong khung xếp dọc, có margin tự động nhưng thiếu width nên co lại vừa nội dung; đã thêm width 100%. Màn hẹp dùng lưới 4 cột, cột logo co lại được nên không bao giờ phải kéo ngang. File: frontend/src/components/khung_trang/DauTrang.jsx, DauTrang.css. Đã ghi vào Phần chung C9 (CLAUDE.md, phan_00_chung.md), đặc tả Phần 1 mục 1.3, kiểm thử P01-30.
- Khối ba con số luôn 3 cột một hàng; màn hẹp thu nhỏ số và chữ, "Người cung cấp khóa học" xuống 2 dòng trong cột. File: TrangChu.css. Đã ghi vào đặc tả 9.3, kiểm thử P09-13.
- Tên khóa dài quá 2 dòng giữ dấu ba chấm do CSS vẽ: ghi vào đặc tả 9.3 là ngoại lệ thứ hai của C18, chỉ cho chỗ cắt tên khóa trên thẻ khóa học.
