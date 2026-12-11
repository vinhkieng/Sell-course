# PHẦN 10. DANH SÁCH KHÓA HỌC, TÌM KIẾM, LỌC, SẮP XẾP

Làm sau Phần 9.

## 10.1 Mục đích và ai dùng
- Mọi người, kể cả khách.

## 10.2 Màn thiết kế
- thiet_ke/danh_sach_khoa_hoc/chua_dang_nhap.html (màn "Danh sách khóa học (chưa đăng nhập)"): danh sách khi chưa đăng nhập.
- thiet_ke/danh_sach_khoa_hoc/da_dang_nhap.html (màn "Danh sách khóa học (đã đăng nhập)"): danh sách khi đã đăng nhập (học viên thấy nhãn "Đã sở hữu" trên thẻ khóa đang có quyền học).
- thiet_ke/danh_sach_khoa_hoc/dang_loc.html (màn "Danh sách khóa học (đang lọc)"): đang lọc (có nhãn bộ lọc dưới tiêu đề). Ở mọi màn của trang này, bảng bộ lọc nằm bên phải danh sách.
- thiet_ke/danh_sach_khoa_hoc/khong_co_ket_qua.html (màn "Danh sách khóa học (không có kết quả)"): không có kết quả.

## 10.3 Giao diện và hành vi
- Trang /khoa-hoc. Đường dẫn vị trí trên cùng luôn ghi "Trang chủ / Khóa học nổi bật" như thiết kế. Tiêu đề lớn chọn theo thứ tự: có từ khóa tìm kiếm thì "Kết quả cho "từ khóa"" (ngoặc thẳng); không có từ khóa mà lọc đúng 1 danh mục thì tên danh mục đó; không lọc danh mục, không lọc giá mà sắp "Mới nhất" thì "Khóa học mới nhất"; còn lại "Khóa học nổi bật".
- Dưới tiêu đề có hàng nhãn bộ lọc đang dùng (theo màn dang_loc): mỗi danh mục đang lọc một nhãn "Danh mục: <tên danh mục>"; giá một nhãn "Giá: Dưới 200.000đ", "Giá: 200.000đ - 500.000đ", "Giá: Trên 500.000đ", "Giá: <từ> - <đến>" (ví dụ "Giá: 300.000đ - 450.000đ"), "Giá: Từ <từ>" hoặc "Giá: Đến <đến>". Có từ khóa thì thêm nhãn "Từ khóa: <từ khóa>" đứng đầu hàng (để người dùng thấy từ khóa vẫn đang được áp dụng cùng bộ lọc; thiết kế không vẽ nhãn này, làm cùng kiểu các nhãn khác), nằm một dòng, dài thì cắt bằng dấu ba chấm. Mỗi nhãn có nút ✕, bấm thì bỏ ngay mục đó và về trang 1; bấm ✕ trên nhãn từ khóa thì bỏ từ khóa, giữ danh mục, giá và cách sắp (tiêu đề đổi theo luật ở trên, ô tìm ở đầu trang trống). Khoảng giá không hợp lệ không có nhãn.
- Dòng "Hiển thị N khóa học" (N là tổng số khóa thỏa điều kiện). Ô "Sắp xếp": Nhiều học viên nhất (mặc định), Mới nhất, Giá thấp đến cao, Giá cao đến thấp, Nhiều bài nhất. Hai khóa bằng nhau theo cách đang sắp thì khóa mới hơn đứng trước. Ô "Sắp xếp" mở khi bấm, bấm ra ngoài hoặc bấm Esc thì đóng; chọn cách sắp khác thì sắp lại ngay và về trang 1.
- Bảng "Bộ lọc" nằm bên phải danh sách: Danh mục (tích một hoặc nhiều, chỉ liệt kê danh mục đang có khóa đang bán, giống menu "Danh mục"), Giá bán (Dưới 200.000đ, 200.000đ - 500.000đ, Trên 500.000đ, hoặc tự nhập "Từ" "Đến"), nút "Áp dụng bộ lọc", "Xóa tất cả". Bộ lọc dùng chung được với nhau và với tìm kiếm.
  - Tích danh mục và chọn giá chỉ lọc khi bấm "Áp dụng bộ lọc"; bấm xong thì về trang 1. Lựa chọn chưa áp dụng mất đi khi chuyển trang hoặc tải lại trang.
  - Gõ vào ô "Từ" hoặc "Đến" thì bỏ chọn khoảng giá có sẵn; chọn khoảng giá có sẵn thì xóa hai ô.
  - Bấm "Áp dụng bộ lọc" khi "Từ" lớn hơn "Đến" thì hiện chữ đỏ "Khoảng giá không hợp lệ" ngay dưới hai ô, không lọc theo giá, danh mục vẫn được áp dụng. Mở đường dẫn có khoảng giá như vậy thì cũng hiện câu đó và điền sẵn hai ô.
  - "Xóa tất cả" bỏ danh mục và giá ngay, giữ từ khóa và cách sắp.
- Mọi lựa chọn ghi lên đường dẫn (?tu_khoa=&danh_muc=1,3&gia=duoi-200|200-500|tren-500|<từ>-<đến>&sap_xep=&trang=) để tải lại trang hoặc chia sẻ vẫn giữ nguyên; mục trống và giá trị mặc định (Nhiều học viên nhất, trang 1) không ghi. Mỗi lần đổi bộ lọc, cách sắp hoặc trang thì trang cuộn lên đầu; nút quay lại của trình duyệt đưa về lựa chọn trước đó.
- Đường dẫn có giá trị sai định dạng (danh mục không phải số, giá không đúng mẫu, cách sắp không có, trang không phải số nguyên từ 1) thì coi như không có giá trị đó, không báo lỗi. Id danh mục không tồn tại thì vẫn lọc theo (ra màn không có kết quả). Trang vượt số trang thì tự chuyển về trang cuối.
- 9 khóa mỗi trang, có phân trang theo thiết kế: nút "Trang trước", các số trang hình tròn (trang đang xem tô xanh), nút "Trang tiếp theo", bên dưới dòng "Trang x trên y". Ở trang đầu nút "Trang trước" mờ, ở trang cuối nút "Trang tiếp theo" mờ. Nhiều trang thì hiện trang đầu, trang cuối, các trang quanh trang đang xem, chỗ lược ghi "..." (như phân trang khu quản trị). Có ít nhất một khóa thì hiện phân trang, kể cả khi chỉ có 1 trang.
- Thẻ khóa học như Phần 9, kể cả nhãn "Đã sở hữu" và "Khóa học của tôi" (Phần 9 mục 9.3).
- Không có kết quả: dòng "Hiển thị 0 khóa học", không có ô "Sắp xếp" và phân trang; khung "Không tìm thấy khóa học phù hợp", "Hãy thử đổi từ khóa hoặc bỏ bớt bộ lọc", nút "Xóa bộ lọc". Nút "Xóa bộ lọc" bỏ từ khóa, danh mục và giá, giữ cách sắp. Khi có từ khóa và đang lọc thêm ít nhất một danh mục hoặc một khoảng giá hợp lệ thì cạnh "Xóa bộ lọc" có thêm nút viền "Bỏ từ khóa, giữ bộ lọc" (không có trong thiết kế): bỏ từ khóa, giữ danh mục, giá, cách sắp, về trang 1 (giống bấm ✕ trên nhãn từ khóa). Màn hẹp thì hai nút xuống hàng.
- Ô tìm kiếm trên đầu trang: đang ở /khoa-hoc có từ khóa thì ô hiện sẵn từ khóa đó, sang trang khác thì ô trống. Tìm từ ô này thì mở /khoa-hoc?tu_khoa=<chữ đã gõ> (Phần chung C9), các bộ lọc đang dùng bị bỏ.
- Màn hẹp (dưới 1024px): bảng bộ lọc nằm trên danh sách, mặc định gập lại; phía trên có nút "Bộ lọc", bấm thì bảng mở ra ngay tại chỗ, bấm lần nữa thì gập; bấm "Áp dụng bộ lọc" thì bảng gập lại. Thẻ khóa xếp 2 cột (từ 600px đến dưới 1024px) hoặc 1 cột (dưới 600px); dòng "Hiển thị N khóa học" và ô "Sắp xếp" xuống hàng khi không đủ chỗ.
- Không tải được danh sách thì hiện ô thông báo nhỏ với câu lỗi của máy chủ, chỗ danh sách để trống. Đang tải trang mới hoặc bộ lọc mới thì danh sách cũ vẫn hiện tới khi có dữ liệu mới.

## 10.4 Quy tắc
- Chỉ hiện khóa 'Đang bán', chưa xóa, người cung cấp không bị khóa.
- Tìm kiếm: khóa khớp khi từ khóa nằm trong tên khóa hoặc tên danh mục, không phân biệt chữ hoa chữ thường, không phân biệt dấu và bỏ qua mọi dấu cách (gõ "lap trinh", "laptrinh" hay "LapTrinh" đều ra "Lập trình"; "do hoa", "dohoa" ra "Đồ Họa"; "laptrinhpython coban" ra "Lập trình Python cơ bản"). Hai cột ten_khoa_hoc và danh_muc.ten dùng bảng mã so sánh utf8mb4_0900_ai_ci nên câu LIKE '%…%' tự bỏ qua hoa thường và dấu (kể cả "đ" với "d"); dấu cách thường được bỏ ở cả tên (REPLACE trong câu SQL) và từ khóa trước khi so (hàm dùng chung backend/lib/mauTimKiem.js). Vì bỏ dấu cách nên từ khóa có thể khớp xuyên qua chỗ nối hai chữ (ví dụ "goc" ra "Go cơ bản"), chấp nhận được.
- Từ đồng nghĩa (chức năng thêm, không có trong luận văn): danh sách nhóm viết cố định trong backend/constants/tuDongNghia.js, không có bảng, không có trang quản trị. Các nhóm: (1) nhiếp ảnh, chụp hình, chụp ảnh, photography; (2) lập trình, code, coding, viết phần mềm; (3) công nghệ, tin học, công nghệ thông tin; (4) thiết kế, design, đồ họa; (5) kinh tế, kinh doanh, bán hàng, buôn bán; (6) nấu ăn, ẩm thực, nấu nướng, làm bếp; (7) ngôn ngữ, ngoại ngữ; (8) tiếng anh, anh văn, english; (9) giao tiếp, nói chuyện, thuyết trình; (10) marketing, tiếp thị.
  - Luật khớp (thay đúng phần khớp, giữ phần còn lại): từ khóa và các cụm được đưa về chữ thường, bỏ dấu, "đ" thành "d", bỏ mọi dấu cách. Quét từ khóa từ trái sang phải, ở mỗi chỗ chọn cụm dài nhất khớp được (ví dụ "công nghệ thông tin" là một cụm), các chỗ khớp không chồng nhau. Mỗi chỗ khớp được thay bằng từng cụm cùng nhóm, phần còn lại giữ nguyên. Khóa khớp khi tên khóa hoặc tên danh mục chứa từ khóa gốc hoặc một cách viết đó (cùng luật bỏ dấu cách ở trên).
  - Ví dụ: "chụp hình" ra cả khóa "Nhiếp ảnh" (nhưng không ra "Photoshop"); "chụp hình cơ bản" ra "Nhiếp ảnh cơ bản" nhưng không ra "Nhiếp ảnh nâng cao"; "khóa chụp hình cơ bản" chỉ ra tên có chữ "khóa ... cơ bản" (như khi không có từ đồng nghĩa); "photoshop" chỉ ra "Photoshop".
  - Từ khóa chứa cụm của nhiều nhóm thì ghép mọi cách (ví dụ "giao tiếp tiếng anh" có 3 x 3 = 9 cách, ra cả "Thuyết trình tiếng Anh" và "Nói chuyện English"). Tổng số cách viết, kể cả từ khóa gốc, tối đa 20; quá thì các chỗ khớp phía sau giữ nguyên.
  - Không có dòng nào trên trang báo là đang tìm kèm từ đồng nghĩa; tiêu đề vẫn là "Kết quả cho "<chữ đã gõ>"". Câu lấy thẻ và câu đếm dùng chung một điều kiện nên "Hiển thị N khóa học", bộ lọc danh mục, giá, sắp xếp và phân trang chạy như cũ. Ô tìm Người dùng ở khu quản trị (Phần 21) không dùng từ đồng nghĩa. Từ khóa để trống thì không tìm (Phần chung C9). Từ khóa được gộp nhiều dấu cách liền nhau thành một, bỏ dấu cách ở hai đầu, tối đa 200 ký tự. Các ký tự %, _ và \ trong từ khóa được tìm đúng như chữ.
- Giá: "Dưới 200.000đ" là nhỏ hơn 200.000; "200.000đ - 500.000đ" là từ 200.000 tới 500.000; "Trên 500.000đ" là lớn hơn 500.000; tự nhập thì lấy từ "Từ" tới "Đến" (được bỏ trống một đầu; nhập "Từ" lớn hơn "Đến" thì báo "Khoảng giá không hợp lệ" và không lọc theo giá, danh mục và từ khóa vẫn lọc). Hai ô "Từ", "Đến" chỉ nhận số nguyên từ 0 (đồng).
- Số học viên, số bài, điểm: như Phần 9 mục 9.4.

## 10.5 Đường xử lý ở máy chủ
- GET /api/khoa-hoc?tu_khoa=&danh_muc=&gia_tu=&gia_den=&sap_xep=nhieu-hoc-vien|moi-nhat|gia-tang|gia-giam|nhieu-bai&trang=: ai cũng gọi được, trả { khoa_hoc, tong }: 9 khóa của trang đó (mỗi khóa đủ dữ liệu cho thẻ khóa học như Phần 9, kể cả cờ "Đã sở hữu" khi người xem là học viên và cờ "Khóa học của tôi" khi người xem là người cung cấp chủ khóa) và tổng số khóa thỏa điều kiện.
  - danh_muc là các id cách nhau bằng dấu phẩy (ví dụ 1,3); gia_tu, gia_den là số nguyên đồng từ 0 (trang đổi "Dưới 200.000đ" thành gia_den=199999, "Trên 500.000đ" thành gia_tu=500001). Thiếu sap_xep thì là nhieu-hoc-vien, thiếu trang thì là 1. Tham số để trống coi như không gửi.
  - gia_tu lớn hơn gia_den thì không lọc theo giá, các điều kiện khác vẫn lọc.
  - Trang vượt số trang thì trả danh sách rỗng kèm tổng số đúng.
  - Tham số sai định dạng (trang không phải số nguyên từ 1, danh_muc không phải các id, giá âm hoặc không phải số nguyên, sap_xep lạ, từ khóa quá 200 ký tự) thì trả 400 "Thông tin chưa hợp lệ, vui lòng kiểm tra lại.". Trang đã bỏ các giá trị sai trên đường dẫn trước khi gửi nên người dùng không gặp lỗi này.
- Cột 2 của menu "Danh mục" ở đầu trang (Phần chung C9) dùng lại đường này với danh_muc=<id> và cách sắp mặc định, lấy 6 khóa đầu.

## 10.6 Bảng dữ liệu dùng
- Như Phần 9.

## 10.7 Kiểm tra khi làm xong
- Gõ "lap trinh" hoặc "laptrinh" ra các khóa có chữ "Lập trình" trong tên hoặc thuộc danh mục "Lập Trình".
- Gõ "chụp hình" ra cả các khóa có tên hoặc danh mục chứa "nhiếp ảnh"; "chụp hình cơ bản" không ra khóa "nâng cao".
- Lọc hai danh mục cùng khoảng giá cùng từ khóa cho đúng kết quả; tải lại trang vẫn giữ bộ lọc.
- Có từ khóa thì hàng nhãn có "Từ khóa: ..." đứng đầu; bấm ✕ trên nhãn này (hoặc nút "Bỏ từ khóa, giữ bộ lọc" ở màn không có kết quả) thì chỉ mất từ khóa, danh mục và giá còn nguyên.
- Ô tìm kiếm để trống bấm Enter không đổi trang.
- Học viên đã mua một khóa thấy nhãn "Đã sở hữu" trên thẻ khóa đó ở trang danh sách và trang chủ; khách, người cung cấp, admin không thấy.
- Người cung cấp thấy nhãn "Khóa học của tôi" trên thẻ các khóa của chính mình ở trang danh sách, trang chủ và khối "Khóa học cùng danh mục"; khách, học viên, admin, người cung cấp khác không thấy.
- Danh sách kiểm thử đầy đủ: docs/kiem_thu/phan_10_danh_sach_khoa_hoc.md
