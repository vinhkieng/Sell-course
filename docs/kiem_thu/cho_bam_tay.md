# Danh sách bấm tay còn chờ

File này theo dõi các trường hợp "Cách kiểm: Bấm tay" chưa kiểm được trọn vì cần trang hoặc dữ liệu của phần làm sau. Mã trường hợp tra trong docs/kiem_thu/phan_XX_<tên>.md.

Cách cập nhật (Claude Code làm mỗi khi xong một phần):
- Thêm vào đúng nhóm "Chờ Phần N" các trường hợp bấm tay của phần vừa làm mà chưa kiểm được trọn.
- Xem lại mọi trường hợp trong file: trường hợp nào nay đã kiểm được nhờ phần vừa làm thì đưa vào hướng dẫn bấm tay của lần đó và chuyển xuống nhóm "Đã kiểm được, chờ người dùng báo đạt".
- Chỉ xóa một trường hợp khỏi file sau khi người dùng báo đã kiểm đạt.
- Nhóm nào hết trường hợp thì xóa luôn tiêu đề nhóm đó.

Đã soát sau: chốt Phần 10 (người dùng đã báo đạt bấm tay đợt 2 ở 1280, 768, 375px: P10-09 phần kiểm được ở Phần 10, P09-09 phần trang đích /khoa-hoc nên xóa khỏi nhóm "Đã kiểm được, chờ người dùng báo đạt", P01-19 cho trang /khoa-hoc có chân trang). Các dòng P10-09, P10-10 ở nhóm Chờ Phần 13, 16 vẫn giữ vì cần dữ liệu của phần sau. Trước đó: Phần 10 đợt 2 (trang danh sách khóa học): mở khóa P09-09 ở nhóm Chờ Phần 10 (chuyển xuống nhóm "Đã kiểm được, chờ người dùng báo đạt", bỏ nhóm Chờ Phần 10); thêm phần sắp "Nhiều học viên nhất" với số học viên thật của P10-09 và nhãn "Đã sở hữu" (P10-10, phần bấm tay) vào nhóm Chờ Phần 13, phần điểm đánh giá thật trên thẻ ở trang danh sách (P10-09) vào nhóm Chờ Phần 16; P01-19 cần kiểm thêm trang /khoa-hoc (có chân trang). Trước đó: chốt Phần 9 (người dùng đã báo đạt bấm tay: P09-09 phần kiểm được ở Phần 9, P09-12, P09-13, P01-30 mới thêm ở Phần 9 cho đầu trang màn hẹp, P01-19 cho trang / có chân trang; các ca này không nằm trong file nên không phải xóa dòng nào). Bốn dòng P09-09 ở nhóm Chờ Phần 10, 11, 13, 16 vẫn giữ vì cần trang hoặc dữ liệu của phần sau. Trước đó: Phần 9 đợt 2 (trang chủ): thêm phần số học viên thật của P09-09 vào nhóm Chờ Phần 13, phần điểm đánh giá thật vào nhóm Chờ Phần 16, phần trang đích (/khoa-hoc, /khoa-hoc/<id>) vào nhóm Chờ Phần 10 và Chờ Phần 11; không mở khóa trường hợp cũ nào; P01-19 cần kiểm thêm trang / (có chân trang). Trước đó: chốt Phần 8 (người dùng đã báo đạt bấm tay đợt 3: P08-24 trừ phần ô "Lý do xóa" đang chờ Phần 13; đã báo đạt đợt 2 gồm P01-16 phần khóa bị ẩn nên xóa khỏi nhóm chờ báo đạt; P01-19 đã kiểm cho /nguoi-cung-cap/khoa-hoc/:id); người dùng bỏ qua ca "hồ sơ thiếu số điện thoại" của trang quản lý khóa vì cần câu SQL, đã có kiểm thử tự động P08-30, ghi ở nhóm "Người dùng bỏ qua". Các dòng Phần 8 còn lại trong file đều chờ phần sau. Phần 8 đợt 3: không mở khóa thêm trường hợp nào; phần "ô Lý do xóa" của P08-24 vẫn chờ Phần 13 (đã có trong nhóm); P01-19 cần kiểm thêm màn thêm, sửa bài ở /nguoi-cung-cap/khoa-hoc/:id (có chân trang). Phần 8 đợt 2 (người dùng đã báo đạt bấm tay đợt 2, trừ hai ca cần câu SQL): thêm vào nhóm Chờ Phần 19 phần khóa admin ẩn và khóa bị gỡ của P08-23, P08-25 (người dùng chọn thử bằng nút admin thật ở Phần 19). Phần 8 đợt 2: P01-16 (phần khóa bị ẩn) nay kiểm được, chuyển xuống nhóm chờ báo đạt, bỏ nhóm Chờ Phần 8; thêm phần "khóa có người mua", "khóa có đơn chờ thanh toán" của P08-25 và phần "hộp xóa bài có ô Lý do xóa" của P08-24 vào nhóm Chờ Phần 13, phần "khóa có phiếu báo cáo" của P08-25 vào nhóm Chờ Phần 16, phần "mở link vừa sao chép" của P08-23 vào nhóm Chờ Phần 11 (khóa admin ẩn, bị gỡ thì đổi bằng câu SQL trong phpMyAdmin, kế hoạch Phần 8 câu K10); P01-19 cần kiểm thêm trang /nguoi-cung-cap/khoa-hoc/:id (có chân trang). Phần 8 đợt 1 (máy chủ): thêm nhóm Chờ Phần 11 và Chờ Phần 14 cho hai bước kiểm thử tự động của Phần 8 phải chờ trang của phần sau (kế hoạch Phần 8 câu K11); chưa có trang mới nên không mở khóa trường hợp nào. Phần 7 đợt 3. Người dùng đã báo đạt bấm tay đợt 3: P07-25, P07-27 (phần trắc nghiệm) và đăng thử khóa có bài trắc nghiệm (P07-28). Phần 7 đợt 3: phần trắc nghiệm của P07-25, P07-27 nay kiểm được, chuyển xuống nhóm chờ báo đạt; không thêm trường hợp chờ mới; P01-19 không có trang mới (trang soạn bài trắc nghiệm vẫn là /nguoi-cung-cap/tao-khoa-hoc). Phần 7 đợt 2. Người dùng đã báo đạt bấm tay đợt 2: P07-23 đến P07-29 (phần video và tài liệu), P05-17, P01-23, P06-12 (phần cần khóa học), P01-18, P01-16 (phần menu Danh mục), P01-19 cho trang tạo khóa. Phần 7 đợt 2: mở khóa P05-17, P01-18, phần cần khóa học của P06-12 (trừ dòng lịch sử gộp, chờ Phần 19), phần menu của P01-16 (trừ "danh mục chỉ có khóa bị ẩn", chờ Phần 8); P01-23 (ô "Đã đăng khóa học" hiện sau khi chuyển về hồ sơ); thêm phần trắc nghiệm của P07-25, P07-27 vào nhóm chờ Phần 7 đợt 3; P01-19 cần kiểm thêm trang /nguoi-cung-cap/tao-khoa-hoc (có chân trang, cả lúc thêm và sửa bài). Phần 6: thêm phần cần khóa học của P06-12 vào nhóm chờ Phần 7 (phần còn lại kiểm được ngay); không mở khóa trường hợp nào (P01-16, P01-18 vẫn cần khóa đang bán của Phần 7); P01-19 cần kiểm thêm trang /quan-tri/danh-muc (không có chân trang). Phần 4: không có trường hợp phải chờ, không trường hợp nào được mở khóa; P01-19 đã kiểm đạt cho các trang tới hết Phần 4. Phần 5: P03-28 đã kiểm đạt; thêm P05-17 vào nhóm chờ Phần 7; P01-19 đã kiểm đạt cho trang /ho-so (học viên, người cung cấp có chân trang, admin không có).

## Chờ Phần 19 (lịch sử khóa học)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-23 | Thẻ khóa admin ẩn, hệ thống ẩn, bị gỡ ở hồ sơ | Admin ẩn một khóa (nhập lý do), gỡ vĩnh viễn một khóa khác bằng nút ở /quan-tri/khoa-hoc/:id: ở /ho-so#quan-ly-khoa-hoc thẻ khóa ẩn có nhãn "Bị ẩn (admin ẩn)" và khung xám "Lý do: [lý do]", thẻ khóa gỡ có nhãn "Bị gỡ vĩnh viễn" và khung đỏ nhạt "Lý do: [lý do]"; cả hai có nút sao chép mờ kèm "Chỉ khóa đang bán mới có link giới thiệu". |
| P08-25 | Trang quản lý khóa admin ẩn, bị gỡ | Khóa admin ẩn: khung đỏ "Lý do: ..." dưới tiêu đề, nhãn "Bị ẩn (admin ẩn)", nút "Ẩn khóa học" mờ, sửa rồi bấm "Đăng" ở bước 2 thì khóa về "Đang bán". Khóa bị gỡ: chỉ xem, mọi ô và nút mờ (cả "Hủy", "+ Thêm bài học", "Sửa", "Xóa", "Đăng"), dưới nút "Xóa khóa học" không có dòng lý do. |
| P06-12 | Dòng lịch sử khi gộp danh mục | Gộp danh mục có khóa: xem lịch sử của khóa ở /quan-tri/khoa-hoc/:id có dòng đổi danh mục. Phần còn lại của P06-12 đã kiểm đạt ở Phần 7. |

## Chờ Phần 11 (chi tiết khóa học)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P09-09 | Bấm thẻ khóa ở trang chủ | Bấm một thẻ khóa ở trang chủ: mở đúng trang chi tiết khóa đó. Phần 9 chỉ kiểm được địa chỉ /khoa-hoc/<id> (trang tạm hiện 404). |
| P08-23 | Mở link giới thiệu vừa sao chép | Dán link vừa sao chép vào thanh địa chỉ: mở đúng trang chi tiết khóa (Phần 11 làm trang này; tới lúc đó hiện trang 404 tạm). Phần còn lại của P08-23 đã kiểm ở Phần 8 đợt 2. |
| P08-21 | Khóa đã xóa thì trang chi tiết trả 404 | Thêm vào kiểm thử tự động backend/tests/phan_08_quan_ly_khoa_hoc.test.js (P08-21): sau khi xóa khóa, GET /api/khoa-hoc/<id> trả 404. Phần còn lại của P08-21 đã kiểm tự động ở Phần 8. |

## Chờ Phần 14 (trang học)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-11 | Bài đã xóa không còn với học viên | Thêm vào kiểm thử tự động backend/tests/phan_08_quan_ly_khoa_hoc.test.js (P08-11): học viên đã mua gọi đường xem khóa của Phần 14 không còn thấy bài 2 đã xóa. Phần còn lại của P08-11 đã kiểm tự động ở Phần 8. |

## Chờ Phần 13 (đặt hàng, thanh toán)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-25 | Nút xóa khóa khi khóa có người mua, có đơn chờ | Học viên mua một khóa (đơn "Đã thanh toán"): ở trang quản lý khóa đó nút "Xóa khóa học" mờ kèm "Khóa đã có người mua chỉ được ẩn.". Học viên tạo đơn rồi bỏ dở (đơn "Chờ thanh toán" hoặc "Hết hạn" trong 24 giờ): nút mờ kèm "Khóa đang có đơn chờ thanh toán, vui lòng thử lại sau.". Phần còn lại của P08-25 đã kiểm ở Phần 8 đợt 2. |
| P08-24 | Hộp xóa bài có ô "Lý do xóa" | Khóa đã có người mua: ở bước 2 bấm "Xóa" một bài, hộp "Xóa bài học này?" có ô "Lý do xóa" bắt buộc. Phần còn lại của P08-24 kiểm ở Phần 8 đợt 3. |
| P09-09 | Số học viên thật ở trang chủ | Hai học viên mua khóa (một người mua hai lần), một khóa khác được mua bởi một học viên: ở trang chủ ô "Học viên" tăng đúng, thẻ khóa hiện đúng "N học viên", khóa nhiều học viên hơn đứng trước trong "Khóa học nổi bật", dòng chuyên gia hiện tổng học viên. Phần tính toán đã kiểm tự động (P09-01, P09-03, P09-04, P09-07). |
| P10-09 | Sắp "Nhiều học viên nhất" với số học viên thật | Vài học viên mua các khóa khác nhau (số người mua mỗi khóa khác nhau): ở /khoa-hoc (mặc định "Nhiều học viên nhất") khóa nhiều học viên hơn đứng trước, thẻ hiện đúng "N học viên". Phần tính toán đã kiểm tự động (P10-01). |
| P10-10 | Nhãn "Đã sở hữu" trên thẻ khóa | Học viên mua một khóa: ở /khoa-hoc và trang chủ thẻ khóa đó có nhãn "Đã sở hữu" ở góc trên bên trái ảnh bìa (thẻ ngang ở "Khóa học mới nhất" cũng có); các khóa khác không có. Đăng xuất (khách), đăng nhập người cung cấp, admin: không thẻ nào có nhãn. Phần dữ liệu đã kiểm tự động (P10-10). |

## Chờ Phần 16 (đánh giá, báo cáo vi phạm)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-25 | Nút xóa khóa khi có phiếu báo cáo chưa xử lý | Học viên báo cáo một bài của khóa: ở trang quản lý khóa đó nút "Xóa khóa học" mờ kèm "Khóa đang có báo cáo vi phạm chưa được xử lý, chưa xóa được.". |
| P09-09 | Điểm đánh giá trên thẻ khóa | Hai học viên đã mua đánh giá 5 và 4 sao: thẻ khóa ở trang chủ hiện "★ 4,5 (2)"; khóa chưa có đánh giá hiện "Chưa có đánh giá". Phần tính toán đã kiểm tự động (P09-06). |
| P10-09 | Điểm đánh giá trên thẻ ở trang danh sách | Khóa có đánh giá: thẻ ở /khoa-hoc hiện "★ <điểm> (<số lượt>)" giống trang chủ. |

## Chờ Phần 12 (giỏ hàng)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P03-23 | Đăng nhập từ nút Mua (phần đi tiếp) | Khách bấm "Mua" hoặc "Mua ngay", đăng nhập ở /dang-nhap?tu=mua: đi tiếp theo Phần 12 mục 12.3 (gộp giỏ tạm). Phần hiển thị dòng vàng và các lỗi đã kiểm được từ Phần 3. |

## Người dùng bỏ qua (đã có kiểm thử tự động)
Các ca bấm tay cần chạy câu SQL mà người dùng chọn không thử bằng tay vì máy chủ đã có kiểm thử tự động. Không cần làm lại; giữ để biết đã bỏ qua gì.

| Mã | Tên ngắn | Kiểm thử tự động thay thế |
| --- | --- | --- |
| P08-24 (ca thêm) | Trang quản lý khóa khi hồ sơ thiếu số điện thoại | P08-30 (backend/tests/phan_08_quan_ly_khoa_hoc.test.js): "Đăng" thay đổi bị chặn 400 THIEU_HO_SO, khóa không đổi, vẫn ẩn được. Phần trang (dòng nhắc "Cập nhật hồ sơ", các ô mờ) chưa bấm tay. |

## Kiểm lại mỗi khi làm xong một phần có trang mới
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P01-19 | Trang có và không có chân trang | Mở các trang mới của phần vừa làm: đúng danh sách có hoặc không có chân trang ở Phần chung C9. Giữ dòng này tới khi làm xong mọi phần có trang. |

## Đã kiểm được, chờ người dùng báo đạt
Các trường hợp này trước đây chờ phần sau và đã có trong hướng dẫn bấm tay của phần mở khóa chúng (ghi ở cột Ghi chú nếu không phải Phần 3).

| Mã | Tên ngắn | Ghi chú |
| --- | --- | --- |
| P01-06 | Bị khóa hoặc đăng nhập nơi khác thì về trang đăng nhập | Trường hợp đăng nhập nơi khác kiểm cùng P03-25. |
| P01-14 | Đầu trang theo bốn kiểu người xem | |
| P01-15 | Ảnh đại diện khi chưa có ảnh | Từ Phần 5 điền họ tên ở trang hồ sơ, không cần phpMyAdmin. |
| P01-17 | Logo về trang chủ (admin ở khu quản trị) | Phần khách ở /chinh-sach đã kiểm từ Phần 1. |
| P01-21 | Trang 403 hiện tại chỗ | |
| P01-22 | Khung khu quản trị | |
| P01-28 | Khu quản trị ở ba độ rộng | Trang Chính sách, 404 ở ba độ rộng đã kiểm từ Phần 1. |
| P02-19 | Đăng ký thành công (phần còn lại) | |
| P02-20 | Người đã đăng nhập mở trang đăng ký | |
