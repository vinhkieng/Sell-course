# Danh sách kiểm thử Phần 20. Quản trị báo cáo khóa học và báo cáo đánh giá

- Đặc tả: docs/dac_ta/phan_20_quan_tri_bao_cao.md
- Code kiểm thử tự động: backend/tests/phan_20_quan_tri_bao_cao.test.js
- Cách kiểm: "Tự động" là Claude Code viết code kiểm thử và chạy bằng npm test; "Bấm tay" là người dùng mở web và làm theo các bước.
- Dữ liệu chung: admin; khóa K1 của "ncc01" có bài 05; học viên "hv1", "hv2", "hv3" đã mua K1; đánh giá D của "hvviet" ở K1.

## P20-01 Gom phiếu báo cáo khóa học thành dòng
- Mục tiêu: các phiếu chờ của một mục gom một dòng; đã xử lý tách dòng theo kết quả.
- Dữ liệu: hv1, hv2, hv3 báo cáo bài 05 (chờ); một phiếu cũ của bài 05 đã 'Không vi phạm'; hv1 báo cáo phần giới thiệu K1 (chờ).
- Các bước: gọi GET /api/quan-tri/bao-cao-khoa-hoc?loc=tat-ca.
- Kết quả mong đợi: bài 05 có một dòng "Chưa xử lý" với 3 báo cáo (lý do, ghi chú, ngày của phiếu mới nhất) và một dòng "Không vi phạm"; phần giới thiệu một dòng "Chưa xử lý"; dòng xếp theo ngày phiếu mới nhất; số đếm Tất cả 3, Chưa xử lý 2, Đã xử lý 1; 20 dòng mỗi trang; mỗi dòng có den_phieu (id lớn nhất trong các phiếu của dòng), người xử lý (tên admin của phiếu mới nhất; dòng "Chưa xử lý" không có) và danh sách mọi phiếu của dòng, mới nhất ở trên (tên người báo cáo, lý do, ghi chú, ngày gửi, người xử lý).
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.3, 20.6, 20.9

## P20-02 Số tròn ở menu
- Mục tiêu: đếm đúng.
- Dữ liệu: như P20-01; thêm 2 phiếu chờ cho đánh giá D và 1 phiếu chờ cho đánh giá E.
- Các bước: gọi GET /api/quan-tri/so-cho-xu-ly.
- Kết quả mong đợi: "Báo cáo khóa học" 2 (số dòng chưa xử lý); "Báo cáo đánh giá" 2 (số đánh giá có phiếu chờ).
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.3; Phần 1 mục 1.4

## P20-03 Mở khóa học từ dòng chưa xử lý
- Mục tiêu: phiếu chờ của mục đó thành 'Không vi phạm'.
- Dữ liệu: dòng bài 05 có 3 phiếu chờ.
- Các bước: gọi POST /api/quan-tri/bao-cao-khoa-hoc/mo với { muc: { loai "bai", id bài 05 }, den_phieu: den_phieu của dòng đó trong P20-01 }.
- Kết quả mong đợi: trả id K1; 3 phiếu thành 'Không vi phạm', id_quan_tri_vien là admin; phiếu phần giới thiệu vẫn chờ; số tròn giảm 1.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.4, 20.6, 20.9

## P20-04 Mở từ dòng đã xử lý
- Mục tiêu: không đổi phiếu.
- Dữ liệu: dòng bài 05 đã 'Không vi phạm', không còn phiếu chờ.
- Các bước: gọi POST .../mo lần nữa; gọi với mục chưa có phiếu nào (bài của khóa khác chưa bị báo cáo, id bài không tồn tại).
- Kết quả mong đợi: trả id K1; không phiếu nào đổi; mục chưa có phiếu nào thì 404.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.4

## P20-05 Đổi ý và ẩn khóa sau khi đã "Không vi phạm"
- Mục tiêu: ẩn kèm ?muc= thì phiếu của mục đổi theo; phiếu chờ khác của khóa cũng đổi.
- Dữ liệu: sau P20-03; phiếu phần giới thiệu vẫn chờ.
- Các bước: admin ẩn K1 với muc "bai-<bài 05>" (Phần 19).
- Kết quả mong đợi: 3 phiếu bài 05 thành 'Ẩn khóa'; phiếu phần giới thiệu thành 'Ẩn khóa'.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.4, 20.9; Phần 19 mục 19.6

## P20-06 Phiếu của bài đã xóa và khóa đã xóa
- Mục tiêu: hiện đúng chữ.
- Dữ liệu: phiếu chờ cho bài 07 đã bị người cung cấp xóa; phiếu của khóa K9 đã bị xóa.
- Các bước: gọi GET /api/quan-tri/bao-cao-khoa-hoc.
- Kết quả mong đợi: dòng bài 07 có cờ đã xóa (trang hiện "Bài 07 - <tên> (đã xóa)"); dòng K9 có cờ khóa đã bị xóa (trang hiện "Khóa đã bị xóa", không bấm được).
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.4

## P20-07 Gom phiếu báo cáo đánh giá và nhãn đã sửa
- Mục tiêu: gom theo đánh giá, phát hiện sửa sau khi báo cáo.
- Dữ liệu: hv1, hv2 báo cáo D lúc D là "1 sao - Tệ"; sau đó hvviet sửa D thành 3 sao.
- Các bước: gọi GET /api/quan-tri/bao-cao-danh-gia?loc=chua-xu-ly.
- Kết quả mong đợi: một dòng của D, 2 báo cáo, nội dung lúc bị báo cáo của phiếu mới nhất, cờ "Đã sửa sau khi bị báo cáo", tên người viết, người xử lý trống (dòng chưa xử lý).
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.3, 20.5, 20.9

## P20-08 Xem chi tiết đánh giá
- Mục tiêu: mở hộp thì phiếu chờ thành 'Không vi phạm'; trả đủ dữ liệu.
- Dữ liệu: D có 2 phiếu chờ, 1 phiếu cũ 'Không vi phạm'.
- Các bước: gọi POST /api/quan-tri/danh-gia/<D>/xem-chi-tiet với { den_phieu: den_phieu của dòng "Chưa xử lý" của D }.
- Kết quả mong đợi: 2 phiếu chờ thành 'Không vi phạm', id_quan_tri_vien là admin; dữ liệu có khóa học, người viết, đánh giá hiện tại kèm cờ "Đã sửa sau khi bị báo cáo" (bật khi có ít nhất một phiếu có nội dung lúc báo cáo khác hiện tại), danh sách 3 phiếu mới nhất ở trên (tên người báo cáo, lý do, ghi chú, ngày, tên admin xử lý, nội dung lúc báo cáo khi khác hiện tại, nhận xét lúc báo cáo trống thì chỉ có số sao); D vẫn hiện công khai.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.5, 20.6

## P20-09 Ẩn đánh giá
- Mục tiêu: ẩn và đổi mọi phiếu của đánh giá.
- Dữ liệu: D có phiếu 'Không vi phạm' và phiếu chờ.
- Các bước: gọi POST /api/quan-tri/danh-gia/<D>/an với ly_do rỗng; với ly_do 256 ký tự; với ly_do "Ngôn từ xúc phạm"; gọi lần nữa.
- Kết quả mong đợi: rỗng báo "Vui lòng nhập lý do"; quá dài bị từ chối; lần đúng: danh_gia bi_an 1, ly_do_an, id_quan_tri_vien là admin; mọi phiếu của D thành 'Ẩn đánh giá'; D biến khỏi danh sách công khai, điểm trung bình tính lại; gọi lần nữa thì 409 "Đánh giá này đã bị ẩn.", không đổi gì.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.5, 20.9

## P20-10 Phân quyền
- Mục tiêu: chỉ admin.
- Dữ liệu: học viên, người cung cấp, khách.
- Các bước: gọi các đường của phần này.
- Kết quả mong đợi: học viên và người cung cấp 403; khách 401.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.6

## P20-11 Trang "Báo cáo khóa học"
- Mục tiêu: giao diện đúng thiết kế.
- Dữ liệu: như P20-01 và P20-06.
- Các bước: mở /quan-tri/bao-cao-khoa-hoc; đổi bộ lọc; bấm chữ "3 báo cáo"; bấm chỗ khác trên dòng; bấm "Mở khóa học" ở dòng chưa xử lý; quay lại, bấm chuột giữa vào "Mở khóa học" của một dòng chưa xử lý khác.
- Kết quả mong đợi: cột Khóa học, Nội dung bị báo cáo ("Bài 05 - <tên>" kèm "3 báo cáo", hoặc "Phần giới thiệu khóa học" kèm "1 báo cáo"), Lý do, Ghi chú (trống thì "-"), Ngày gửi, Trạng thái, Hành động; dòng "Mới nhất ở trên"; "Hiển thị 1-N trên M mục bị báo cáo (20 dòng mỗi trang)"; cột Người xử lý trước cột Trạng thái (dòng "Chưa xử lý" hiện "-", dòng đã xử lý hiện tên admin dạng "Họ tên (tên đăng nhập)", chưa có họ tên thì chỉ tên đăng nhập); bấm "3 báo cáo" mở hộp "Các báo cáo (3)" đủ 3 phiếu kèm cột Người xử lý, đóng hộp thì dòng vẫn "Chưa xử lý"; bấm chỗ khác trên dòng không làm gì; bấm "Mở khóa học" thì mở /quan-tri/khoa-hoc/<id>?muc=bai-<id>, quay lại thì dòng đổi "Không vi phạm", số tròn giảm; bấm chuột giữa thì thẻ mới mở trang chi tiết, thẻ cũ tự tải lại bảng, dòng đổi "Không vi phạm"; giống thiet_ke/quan_tri_bao_cao/bao_cao_khoa_hoc.html.
- Cách kiểm: Bấm tay
- Nguồn: Phần 20 mục 20.3, 20.4, 20.8

## P20-12 Trang "Báo cáo đánh giá" và hộp chi tiết
- Mục tiêu: giao diện đúng thiết kế.
- Dữ liệu: như P20-07.
- Các bước: mở /quan-tri/bao-cao-danh-gia; bấm "Xem chi tiết"; bấm "Ẩn đánh giá" rồi "Hủy"; bấm "Ẩn đánh giá" lần nữa, gửi trống rồi gửi có lý do; mở lại chi tiết; học viên hvviet mở trang khóa.
- Kết quả mong đợi: cột Khóa học, Người viết, Nội dung đánh giá (nhận xét trống thì "N sao"), nhãn "Đã sửa sau khi bị báo cáo", Lý do (kèm "Ghi chú: [ghi chú]" khi "Lý do khác"), Ngày gửi, Trạng thái, "Xem chi tiết"; hộp "Chi tiết đánh giá bị báo cáo" có "Đánh giá hiện tại", "Các báo cáo (N)", "Nội dung lúc báo cáo: [nội dung lúc báo cáo]", nút "Đóng" và "Ẩn đánh giá"; mở hộp thì số tròn menu giảm ngay, đóng hộp thì dòng đổi "Không vi phạm"; hộp "Ẩn đánh giá này?" đúng hai dòng chữ, hộp chi tiết tạm ẩn, "Hủy" quay lại hộp chi tiết; trống báo "Vui lòng nhập lý do"; xong đóng cả hai hộp, có "Đã ẩn đánh giá", dòng đổi "Đã ẩn đánh giá"; bảng có cột Người xử lý trước cột Trạng thái, bảng phiếu trong hộp có cột Người xử lý; mở lại thì thấy "Đánh giá này đã bị ẩn. Người ẩn: [tên admin]. Lý do: [lý do ẩn]." thay nút ẩn; hvviet thấy "Đánh giá này đã bị ẩn khỏi trang khóa học."; giống thiet_ke/quan_tri_bao_cao/bao_cao_danh_gia.html và bao_cao_danh_gia_hop_chi_tiet.html.
- Cách kiểm: Bấm tay
- Nguồn: Phần 20 mục 20.5, 20.8, 20.9

## P20-13 Phiếu báo cáo khóa học tới sau lúc tải bảng
- Mục tiêu: "Mở khóa học" chỉ đổi các phiếu admin đang thấy trên dòng.
- Dữ liệu: hv1, hv2, hv3 báo cáo bài 05 (chờ); admin gọi GET /api/quan-tri/bao-cao-khoa-hoc, ghi lại den_phieu của dòng; sau đó hv4 (đã mua K1) báo cáo bài 05.
- Các bước: gọi POST /api/quan-tri/bao-cao-khoa-hoc/mo với { muc: { loai "bai", id bài 05 }, den_phieu đã ghi lại }; gọi lại GET danh sách và GET /api/quan-tri/so-cho-xu-ly.
- Kết quả mong đợi: 3 phiếu đầu thành 'Không vi phạm'; phiếu của hv4 vẫn chờ; bài 05 có một dòng "Chưa xử lý" 1 báo cáo và một dòng "Không vi phạm" 3 báo cáo; số tròn "Báo cáo khóa học" vẫn đếm bài 05.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.4, 20.6, 20.9

## P20-14 Phiếu báo cáo đánh giá tới sau, mở từ dòng đã xử lý
- Mục tiêu: "Xem chi tiết" chỉ đổi các phiếu admin đang thấy; mở từ dòng đã xử lý không đổi phiếu nào.
- Dữ liệu: hv1 báo cáo D (chờ); admin ghi lại den_phieu của dòng; sau đó hv2 báo cáo D.
- Các bước: gọi POST /api/quan-tri/danh-gia/<D>/xem-chi-tiet với den_phieu đã ghi lại; gọi lần nữa không có den_phieu (như bấm ở dòng "Không vi phạm"); gọi xem chi tiết một đánh giá chưa có phiếu nào.
- Kết quả mong đợi: lần đầu chỉ phiếu của hv1 thành 'Không vi phạm', phiếu của hv2 vẫn chờ, hộp vẫn liệt kê đủ 2 phiếu; lần không có den_phieu không phiếu nào đổi; đánh giá chưa có phiếu nào thì 404.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.5, 20.6

## P20-15 Hộp "Các báo cáo (N)" ở trang "Báo cáo khóa học"
- Mục tiêu: xem đủ các phiếu của một dòng, không đổi kết quả.
- Dữ liệu: như P20-01.
- Các bước: gọi GET /api/quan-tri/bao-cao-khoa-hoc (tự động); mở trang, bấm chữ "3 báo cáo", đóng hộp, bấm chữ "1 báo cáo" ở dòng phần giới thiệu (bấm tay).
- Kết quả mong đợi: dòng bài 05 "Chưa xử lý" có danh sách 3 phiếu (tên người báo cáo, lý do, ghi chú, ngày), dòng "Không vi phạm" có danh sách 1 phiếu, không có phiếu của dòng khác; hộp có tiêu đề "Các báo cáo (3)", dòng "Khóa học", "Nội dung bị báo cáo", bảng Người báo cáo, Lý do, Ghi chú (trống thì "-"), Ngày gửi, nút ✕ và "Đóng"; đóng hộp thì 3 phiếu vẫn "Chưa xử lý"; bấm "1 báo cáo" mở hộp "Các báo cáo (1)" cùng các phần như trên với đúng 1 phiếu, đóng hộp thì phiếu vẫn "Chưa xử lý".
- Cách kiểm: Tự động (dữ liệu) và bấm tay (hộp)
- Nguồn: Phần 20 mục 20.4, 20.6

## P20-16 Phiếu không lọt vào đánh giá vừa bị ẩn
- Mục tiêu: học viên gửi báo cáo đúng lúc admin ẩn đánh giá thì không có phiếu chờ nằm ở đánh giá đã ẩn.
- Dữ liệu: D đã bị ẩn.
- Các bước: gọi thẳng hàm thêm phiếu báo cáo đánh giá (bước học viên đã qua kiểm tra đánh giá hợp lệ ngay trước khi admin ẩn); ẩn D với một đánh giá chưa có phiếu nào.
- Kết quả mong đợi: không thêm phiếu nào; đường báo cáo trả 404 như đánh giá không hợp lệ; ẩn đánh giá chưa có phiếu nào thì 404.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.5, 20.6; Phần 16 mục 16.6

## P20-17 Người xử lý và người ẩn
- Mục tiêu: admin tra cứu được ai đã xử lý phiếu, ai đã ẩn đánh giá và vì sao; học viên và người viết không thấy.
- Dữ liệu: admin thứ hai (tạo thêm); phiếu bài 05 do admin thứ hai xử lý 'Không vi phạm' (cũ hơn) và phiếu do admin chính xử lý (mới hơn); D có phiếu, bị admin thứ hai ẩn với lý do "Spam quảng cáo".
- Các bước: gọi GET /api/quan-tri/bao-cao-khoa-hoc, GET /api/quan-tri/bao-cao-danh-gia, POST /api/quan-tri/danh-gia/<D>/xem-chi-tiet; học viên hvviet và khách gọi GET /api/khoa-hoc/<K1>.
- Kết quả mong đợi: dòng "Không vi phạm" của bài 05 có người xử lý là admin của phiếu mới nhất, danh sách phiếu có đúng người xử lý từng phiếu, phiếu chờ không có người xử lý; dòng của D có người xử lý là admin thứ hai; hộp chi tiết có người ẩn là admin thứ hai và lý do "Spam quảng cáo", mỗi phiếu có người xử lý; dữ liệu trả cho hvviet và khách không có người ẩn, lý do ẩn.
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.4, 20.5, 20.6

## P20-18 Tên người: họ tên kèm tên đăng nhập
- Mục tiêu: tên người trên hai trang và trong các hộp hiện "Họ tên (tên đăng nhập)"; họ tên trống thì chỉ tên đăng nhập (ngoại lệ của Phần chung C10).
- Dữ liệu: admin thứ ba có họ tên "Phạm Quản Trị"; hv1 có họ tên "Lê Thị Một", hvviet có họ tên "Nguyễn Văn Viết"; admin kiểm thử và hv2 chưa có họ tên; phiếu bài 05 mới nhất của hv1 do admin thứ ba xử lý, phiếu cũ của hv2 do admin kiểm thử xử lý; hv1, hv2 báo cáo D, admin thứ ba ẩn D.
- Các bước: gọi GET /api/quan-tri/bao-cao-khoa-hoc, GET /api/quan-tri/bao-cao-danh-gia, POST /api/quan-tri/danh-gia/<D>/xem-chi-tiet; đổi họ tên hvviet thành toàn dấu cách rồi gọi lại danh sách đánh giá.
- Kết quả mong đợi: người xử lý của dòng là "Phạm Quản Trị (p20admin3)"; phiếu của hv1 có người báo cáo "Lê Thị Một (p20hv1)", phiếu của hv2 có "p20hv2" và người xử lý "adminkiemthu"; người viết "Nguyễn Văn Viết (p20hvviet)" ở dòng và hộp; người ẩn "Phạm Quản Trị (p20admin3)"; họ tên toàn dấu cách thì người viết là "p20hvviet".
- Cách kiểm: Tự động
- Nguồn: Phần 20 mục 20.3; Phần chung C10
