# Kế hoạch Phần 12. Giỏ hàng (đã xong)

- Đặc tả: docs/dac_ta/phan_12_gio_hang.md. Danh sách kiểm thử: docs/kiem_thu/phan_12_gio_hang.md.
- Màn thiết kế: thiet_ke/gio_hang/ (5 màn) và thiet_ke/dang_nhap/tu_nut_mua*.html.
- Dùng lại: khung mua hàng ở trang chi tiết khóa (Phần 11), trang đăng nhập và xác nhận đăng nhập (Phần 3, đã có ?tu=mua và ?quay_lai), đầu trang DauTrang (số trên biểu tượng giỏ), số khóa trong giỏ ở GET /api/tai-khoan/toi (Phần 1), xóa khóa khỏi giỏ khi xóa khóa (Phần 8), câu SQL "học viên đã mua" và bảng nối khóa công khai trong repositories (Phần 9, 10, 11), hộp thoại HopThoai, ô thông báo nhỏ useThongBao.
- Mỗi đợt làm xong: chạy npm test, npm run lint ở bên đã sửa (đợt 2, 3 thêm vitest và npm run build ở frontend), báo kết quả rồi dừng chờ người dùng. Chưa commit khi người dùng chưa bảo.
- Cuối Phần 12: báo nguyên văn các câu đặc tả đã đổi để người dùng dán vào file Word.

## 1. Tình trạng

| Đợt | Nội dung | Tình trạng |
| --- | --- | --- |
| 1. Máy chủ | GET, POST, DELETE /api/gio-hang, DELETE /api/gio-hang/:id_khoa_hoc, POST /api/gio-hang/gop, POST /api/gio-hang/xem-tam; kiểm thử P12-01 đến P12-07 | Đã xong 01/12/2026 (npm test backend 176/176, lint đạt), người dùng báo đạt |
| 2. Giỏ trên trang | Giỏ tạm của khách (localStorage), số trên biểu tượng giỏ, nối "Thêm vào giỏ hàng", "Đã có trong giỏ - Xem giỏ hàng", "Mua ngay" ở trang chi tiết, trang /gio-hang ở 1280, 768, 375px; vitest hàm thuần | Đã xong 01/12/2026 (npm test backend 176/176, vitest 86/86, lint hai bên, build đạt), người dùng báo đạt bấm tay ở 1280, 768, 375px (bỏ qua bước B8, đã có kiểm thử tự động) |
| 3. Đăng nhập và tài liệu | Gộp giỏ tạm sau đăng nhập (đăng nhập thường và sau khi nhập mã xác nhận), đi tiếp khi đến từ "Mua", "Mua ngay"; cập nhật tài liệu, cho_bam_tay.md | Đã xong 01/12/2026 (npm test backend 176/176, vitest 87/87, lint hai bên, build đạt), người dùng báo đạt bấm tay ca 1 đến 6, 8, 9 (bỏ qua ca 7 nhập mã xác nhận) |

Phần 12 đã xong ngày 01/12/2026: npm test backend 176/176, vitest 87/87, lint hai bên, build đạt; người dùng báo đạt mọi ca bấm tay kiểm được ở Phần 12 (P12-08 đến P12-12 phần kiểm được, P03-23, P11-11 phần nút mua và giỏ, P01-19 cho /gio-hang). Người dùng bỏ qua bước B8 của đợt 2 (khóa bị xóa tự biến khỏi giỏ, đã có P12-03, P12-06) và ca 7 của đợt 3 (gộp giỏ sau khi nhập mã xác nhận, trang xác nhận dùng chung hook với trang đăng nhập), ghi ở nhóm "Người dùng bỏ qua" của docs/kiem_thu/cho_bam_tay.md. Người dùng chốt giữ ô thông báo đỏ cho câu "Tài khoản này không mua được khóa học". Các phần còn chờ Phần 13 (nhãn "Bạn đã sở hữu khóa học này" trong giỏ, trang đích /thong-tin-don-hang của "Mua", "Mua ngay") ghi ở docs/kiem_thu/cho_bam_tay.md. Đã báo người dùng nguyên văn các câu đặc tả Phần 12 đã đổi (mục 12.3, 12.4, 12.5) và một dòng ở Phần 3 mục 3.3.

## 2. Danh sách file

### Đợt 1 (máy chủ)
Tạo mới:
- backend/chuc_nang/gio_hang/: gioHang.duongDan.js, gioHang.kiemTra.js, gioHang.nhanYeuCau.js, gioHang.xuLy.js.
- backend/tests/phan_12_gio_hang.test.js.

Sửa:
- backend/repositories/gioHangRepository.js: giỏ của học viên kèm thông tin khóa và tình trạng; xóa dòng của khóa đã xóa; thêm, xóa một, xóa hết; gộp.
- backend/repositories/khoaHocRepository.js: thông tin hiện tại của một danh sách id (giỏ của khách); tình trạng một khóa khi thêm vào giỏ.
- backend/chuc_nang/tatCaDuongDan.js: gắn chức năng gio_hang.

Khác kế hoạch ban đầu (đợt 1): constants/nghiepVu.js thêm SO_ID_GIO_TOI_DA = 200 (câu N1); POST /api/gio-hang trả 201 như các đường tạo mới khác; kiểm thử thêm khóa bị ẩn mà đã mua (câu U3), khóa của người cung cấp bị khóa tài khoản (câu K2), khóa bị gỡ, id không có (404), thứ tự khóa (câu U5), quá 200 id (câu N1), các đường DELETE trong P12-07; docs/kiem_thu/phan_12_gio_hang.md ghi thêm ở đợt 3.

Đường API: GET, POST, DELETE /api/gio-hang, DELETE /api/gio-hang/:id_khoa_hoc, POST /api/gio-hang/gop chỉ học viên (mỗi đường gắn canVaiTro: khách 401, người cung cấp và admin 403); POST /api/gio-hang/xem-tam ai cũng gọi được. Không chặn cả nhóm /gio-hang ở tatCaDuongDan.js vì có đường xem-tam.

### Đợt 2 (giỏ trên trang)
Tạo mới:
- frontend/src/api/gioHang.js.
- frontend/src/contexts/GioHangProvider.jsx, contexts/gioHangContext.js, hooks/useGioHang.js: giữ giỏ tạm và số trên biểu tượng giỏ.
- frontend/src/utils/gioTam.js, .test.js: đọc, ghi localStorage có bọc try/catch.
- frontend/src/utils/gioHang.js, .test.js: hàm thuần (số khóa tích được, tổng tiền, đường dẫn ?khoa=).
- frontend/src/pages/chung/gio_hang/TrangGioHang.jsx, .css (thư mục chung vì khách và học viên cùng dùng, Phần chung C2).
- frontend/src/pages/chung/gio_hang/cac_phan/: DongKhoaTrongGio.jsx, KhungTomTatDonHang.jsx, GioHangTrong.jsx.

Sửa:
- frontend/src/App.jsx: bọc GioHangProvider.
- frontend/src/router/AppRouter.jsx: trang /gio-hang thật thay trang 404 tạm.
- frontend/src/components/khung_trang/DauTrang.jsx: số trên giỏ lấy từ useGioHang.
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/KhungMuaHang.jsx: nối ba nút, gỡ chú thích "tạm".
- frontend/src/pages/chung/chi_tiet_khoa_hoc/TrangChiTietKhoaHoc.jsx: khách lấy cờ "đã có trong giỏ" từ giỏ tạm.

Khác kế hoạch ban đầu (đợt 2): TrangChiTietKhoaHoc.jsx thêm hàm tải lại dữ liệu (khi máy chủ báo đã sở hữu, câu U4) và đặt key theo id khóa cho khung mua; hộp "Xóa tất cả khóa học khỏi giỏ hàng?" dùng HopThoai kiểu gon, nút "Xóa" đỏ và "Hủy" như các hộp xóa khác (thiết kế không vẽ hộp này); ảnh trang trí của dòng khóa viết riêng trong TrangGioHang.css (cỡ 150x100 như thiết kế), cùng 4 bộ màu với thẻ khóa.

### Đợt 3 (đăng nhập và tài liệu)
Tạo mới:
- frontend/src/hooks/useHoanTatDangNhap.js: gộp hoặc xóa giỏ tạm, báo câu, chọn trang đi tiếp; hai trang đăng nhập cùng gọi.

Sửa (Phần 3, chỉ frontend; backend Phần 3 không đổi):
- frontend/src/pages/chung/dang_nhap/TrangDangNhap.jsx: thay hai dòng chuyển trang sau khi đăng nhập bằng lời gọi hook.
- frontend/src/pages/chung/dang_nhap/TrangXacNhanDangNhap.jsx: như trên, sau khi xác nhận mã xong.
- frontend/src/utils/trangSauDangNhap.js, .test.js: thêm tham số tu=mua (người cung cấp, admin đến từ nút mua thì bỏ quay_lai).

Đăng ký (Phần 2) không tự đăng nhập nên không phải sửa; hai trang trên là mọi đường đăng nhập.

Khác kế hoạch ban đầu (đợt 3): câu "Tài khoản này không mua được khóa học" hiện bằng ô thông báo nhỏ màu đỏ (kiểu lỗi có sẵn). docs/dac_ta/phan_03_dang_nhap.md sửa một dòng ở mục 3.3 (ngoại lệ quay_lai của người cung cấp, admin đến từ nút mua). Bước B8 của bấm tay đợt 2 người dùng bỏ qua (đã có kiểm thử tự động P12-03, P12-06), ghi ở nhóm "Người dùng bỏ qua" của cho_bam_tay.md.

Tài liệu: docs/kiem_thu/cho_bam_tay.md, backend/CLAUDE.md, frontend/CLAUDE.md, docs/ban_do_du_an.md, docs/tra_cuu_chuc_nang.md; docs/dac_ta/phan_12_gio_hang.md và docs/kiem_thu/phan_12_gio_hang.md ghi thêm các câu trả lời ở mục 4.

## 3. Ký hiệu cấm trong thiết kế (Phần chung C18)

| Chỗ | Thiết kế | Khi code |
| --- | --- | --- |
| Menu Danh mục | "Xem tất cả khóa học" kèm mũi tên | đầu trang Phần 1 đã bỏ |
| Ô tìm kiếm | "Tìm khóa học" kèm ba chấm liền | đầu trang Phần 1 đã bỏ |
| Nút "Mua" | "Mua&nbsp;" (thừa khoảng trắng) | "Mua" |

Không có dấu chấm giữa, ngoặc cong, gạch dài trong 5 màn giỏ hàng và các màn tu_nut_mua.

## 4. Câu trả lời của người dùng (01/12/2026)

### Nghiệp vụ
- N1 (a). Không giới hạn số khóa trong giỏ (giỏ tạm và giỏ tài khoản). Máy chủ chỉ chặn mỗi lần gửi quá 200 id (gộp, xem giỏ tạm) để chống dữ liệu rác.

### Người dùng thấy
- U1 (a). Dưới 1024px: danh sách khóa ở trên, khung "Tóm tắt đơn hàng" ngay dưới, không dính. Ở 375px mỗi dòng khóa: ô tích, ảnh nhỏ, tên trên một hàng; giá và nút "Xóa" xuống hàng dưới. Màn rộng giữ khung tóm tắt dính như thiết kế.
- U2 (a). Trình duyệt chặn localStorage: giỏ tạm vẫn chạy nhưng chỉ giữ trong thẻ đang mở (tải lại thì mất), không báo gì.
- U3 (a). Khóa "Bị ẩn" mà học viên đã mua (vẫn có quyền học, Phần chung C5) hiện "Bạn đã sở hữu khóa học này". Khóa bị gỡ vĩnh viễn luôn là "Không còn bán".
- U4. Thêm khóa bị ẩn, bị gỡ: 409 "Không còn bán" (ma KHONG_CON_BAN); khóa đã xóa hoặc không có: 404 câu mặc định. Trang hiện ô thông báo đỏ với câu đó. Máy chủ báo "Khóa học đã có trong giỏ hàng" thì nút cũng đổi thành "Đã có trong giỏ - Xem giỏ hàng"; báo "Bạn đã sở hữu khóa học này" thì tải lại trang để hiện khung "Đã sở hữu".
- U5 (a). Khóa thêm sau nằm trên cùng; khóa vừa gộp từ giỏ tạm nằm trên các khóa đã có.
- U6 (a). Tên và ảnh khóa bấm được, mở /khoa-hoc/:id, với khóa mua được và đã sở hữu; khóa "Không còn bán" không bấm được.
- U7 (a). Người cung cấp hoặc admin đăng nhập từ nút mua (?tu=mua) dù giỏ tạm trống: hiện "Tài khoản này không mua được khóa học" rồi về trang mặc định của vai trò. Có giỏ tạm nhưng đăng nhập thường (không ?tu=mua): xóa giỏ tạm, báo câu, đi tiếp như bình thường (theo quay_lai nếu có).
- U8. Gộp lỗi (mất mạng): vẫn đi tiếp, ô thông báo đỏ với câu lỗi, giữ giỏ tạm; lần sau đăng nhập học viên thì gộp lại.
- U9. Số trên giỏ của khách đếm mọi id trong giỏ tạm; khóa đã xóa chỉ bị bỏ khỏi giỏ tạm khi mở /gio-hang (số giảm theo). Nhiều thẻ trình duyệt thì số tự khớp (sự kiện storage).
- U10. "Chọn tất cả (0)" mờ khi không khóa nào tích được. Ảnh: có ảnh bìa thì hiện ảnh, chưa có thì khối trang trí theo thiết kế chọn theo id khóa. Đang tải chưa hiện gì; lỗi tải hiện ô thông báo đỏ. Tên thẻ trình duyệt để mặc định. Liên kết "Đăng ký" ở trang đăng nhập từ nút mua giữ như Phần 2 (giỏ tạm vẫn còn, gộp khi đăng nhập sau đó).

### Kỹ thuật
- K1. GET /api/gio-hang trả { khoa_hoc, so_khoa_trong_gio }; POST /api/gio-hang/xem-tam trả { khoa_hoc }. Mỗi khóa: id, ten_khoa_hoc, anh_bia, gia_ban, so_bai, ho_ten_nguoi_cung_cap, tinh_trang ('mua_duoc', 'khong_con_ban', 'da_so_huu'; xem-tam không có 'da_so_huu'). Thêm, xóa, gộp trả { so_khoa_trong_gio }, trang cập nhật đầu trang ngay (không gọi lại /tai-khoan/toi). Gộp và xem-tam nhận { ids_khoa_hoc: [...] }. Xóa khóa không còn trong giỏ vẫn trả 200.
- K2. "Mua được" = 'Đang bán', chưa xóa, người cung cấp không bị khóa tài khoản (giống khóa công khai); không đủ thì "Không còn bán". Đường thêm vào giỏ kiểm cùng điều kiện.
- K3. Gộp bằng một câu INSERT IGNORE ... SELECT các khóa chưa xóa trong danh sách; dòng đã có bỏ qua nhờ ràng buộc không trùng (id_hoc_vien, id_khoa_hoc); không cần giao dịch.
- K4. Giỏ tạm ở localStorage tên "ava_gio_tam", khi đọc chỉ giữ số nguyên dương, bỏ trùng. Gộp sau đăng nhập ở hook dùng chung useHoanTatDangNhap; hàm chọn trang đi tiếp là hàm thuần có vitest.

## 5. Bấm tay
- Hướng dẫn gọi tài khoản bằng vai trò (ví dụ "học viên (ví dụ hv01)", "tài khoản người cung cấp (ví dụ ncc01)") và khóa bằng tên ("khóa đang bán dùng để thử", "khóa đã ẩn"). Thử ở 1280, 768, 375px.
- Khi người dùng báo đạt: bỏ P03-23 và P11-11 khỏi nhóm Chờ Phần 12 (hết dòng thì bỏ nhóm).
- Thêm vào nhóm Chờ Phần 13: bấm "Mua" ở giỏ hoặc "Mua ngay" thì sang /thong-tin-don-hang?khoa=... hoặc ?mua_ngay=... đúng danh sách (hiện ra 404 tạm, Phần 13 kiểm trang thật).
