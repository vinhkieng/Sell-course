# Danh sách bấm tay còn chờ

File này theo dõi các trường hợp "Cách kiểm: Bấm tay" chưa kiểm được trọn vì cần trang hoặc dữ liệu của phần làm sau. Mã trường hợp tra trong docs/kiem_thu/phan_XX_<tên>.md.

Cách cập nhật (Claude Code làm mỗi khi xong một phần):
- Thêm vào đúng nhóm "Chờ Phần N" các trường hợp bấm tay của phần vừa làm mà chưa kiểm được trọn.
- Xem lại mọi trường hợp trong file: trường hợp nào nay đã kiểm được nhờ phần vừa làm thì đưa vào hướng dẫn bấm tay của lần đó và chuyển xuống nhóm "Đã kiểm được, chờ người dùng báo đạt".
- Chỉ xóa một trường hợp khỏi file sau khi người dùng báo đã kiểm đạt.
- Nhóm nào hết trường hợp thì xóa luôn tiêu đề nhóm đó.

Đã soát sau: chốt Phần 11 (người dùng đã báo đạt bấm tay đợt 3: P11-12 hộp xem bài trắc nghiệm của chủ khóa và admin, P11-11 khối đánh giá khi chưa có đánh giá, P11-13 ghi nhớ link giới thiệu xem bằng F12, P11-14 phần ẩn khối khi trống, ba bề rộng 1280, 768, 375; các ca này không nằm trong file nên không phải xóa dòng nào). Các dòng P11 ở nhóm Chờ Phần 12, 13, 14, 15, 16, 19 vẫn giữ vì cần trang hoặc dữ liệu của phần sau. Trước đó: Phần 11 đợt 3 (trang chi tiết khóa học). Người dùng đã báo đạt bấm tay đợt 2, gồm P09-09 (bấm thẻ khóa ở trang chủ mở đúng trang chi tiết) và P08-23 (dán link vừa sao chép mở đúng trang khóa), nên xóa hai dòng này; P08-21 đã thành kiểm thử tự động ở Phần 11 đợt 1 (bước GET /api/khoa-hoc/<id> trả 404 trong backend/tests/phan_08_quan_ly_khoa_hoc.test.js), xóa dòng này; bỏ nhóm "Chờ Phần 11". Thêm phần chưa kiểm được của P11-11, P11-12, P11-03, P11-14 vào nhóm Chờ Phần 12, 13, 14, 15, 16, 19 (thêm nhóm Chờ Phần 15); P10-10 ghi thêm thẻ ở khối "Khóa học cùng danh mục". P01-19 cần kiểm thêm trang /khoa-hoc/:id (có chân trang, đã kiểm ở đợt 2) và màn "Khóa học không khả dụng" (có chân trang, chờ Phần 19). Trước đó: chốt Phần 10 (người dùng đã báo đạt bấm tay đợt 2 ở 1280, 768, 375px: P10-09 phần kiểm được ở Phần 10, P09-09 phần trang đích /khoa-hoc nên xóa khỏi nhóm "Đã kiểm được, chờ người dùng báo đạt", P01-19 cho trang /khoa-hoc có chân trang). Các dòng P10-09, P10-10 ở nhóm Chờ Phần 13, 16 vẫn giữ vì cần dữ liệu của phần sau. Trước đó: Phần 10 đợt 2 (trang danh sách khóa học): mở khóa P09-09 ở nhóm Chờ Phần 10 (chuyển xuống nhóm "Đã kiểm được, chờ người dùng báo đạt", bỏ nhóm Chờ Phần 10); thêm phần sắp "Nhiều học viên nhất" với số học viên thật của P10-09 và nhãn "Đã sở hữu" (P10-10, phần bấm tay) vào nhóm Chờ Phần 13, phần điểm đánh giá thật trên thẻ ở trang danh sách (P10-09) vào nhóm Chờ Phần 16; P01-19 cần kiểm thêm trang /khoa-hoc (có chân trang). Trước đó: chốt Phần 9 (người dùng đã báo đạt bấm tay: P09-09 phần kiểm được ở Phần 9, P09-12, P09-13, P01-30 mới thêm ở Phần 9 cho đầu trang màn hẹp, P01-19 cho trang / có chân trang; các ca này không nằm trong file nên không phải xóa dòng nào). Bốn dòng P09-09 ở nhóm Chờ Phần 10, 11, 13, 16 vẫn giữ vì cần trang hoặc dữ liệu của phần sau. Trước đó: Phần 9 đợt 2 (trang chủ): thêm phần số học viên thật của P09-09 vào nhóm Chờ Phần 13, phần điểm đánh giá thật vào nhóm Chờ Phần 16, phần trang đích (/khoa-hoc, /khoa-hoc/<id>) vào nhóm Chờ Phần 10 và Chờ Phần 11; không mở khóa trường hợp cũ nào; P01-19 cần kiểm thêm trang / (có chân trang). Trước đó: chốt Phần 8 (người dùng đã báo đạt bấm tay đợt 3: P08-24 trừ phần ô "Lý do xóa" đang chờ Phần 13; đã báo đạt đợt 2 gồm P01-16 phần khóa bị ẩn nên xóa khỏi nhóm chờ báo đạt; P01-19 đã kiểm cho /nguoi-cung-cap/khoa-hoc/:id); người dùng bỏ qua ca "hồ sơ thiếu số điện thoại" của trang quản lý khóa vì cần câu SQL, đã có kiểm thử tự động P08-30, ghi ở nhóm "Người dùng bỏ qua". Các dòng Phần 8 còn lại trong file đều chờ phần sau. Phần 8 đợt 3: không mở khóa thêm trường hợp nào; phần "ô Lý do xóa" của P08-24 vẫn chờ Phần 13 (đã có trong nhóm); P01-19 cần kiểm thêm màn thêm, sửa bài ở /nguoi-cung-cap/khoa-hoc/:id (có chân trang). Phần 8 đợt 2 (người dùng đã báo đạt bấm tay đợt 2, trừ hai ca cần câu SQL): thêm vào nhóm Chờ Phần 19 phần khóa admin ẩn và khóa bị gỡ của P08-23, P08-25 (người dùng chọn thử bằng nút admin thật ở Phần 19). Phần 8 đợt 2: P01-16 (phần khóa bị ẩn) nay kiểm được, chuyển xuống nhóm chờ báo đạt, bỏ nhóm Chờ Phần 8; thêm phần "khóa có người mua", "khóa có đơn chờ thanh toán" của P08-25 và phần "hộp xóa bài có ô Lý do xóa" của P08-24 vào nhóm Chờ Phần 13, phần "khóa có phiếu báo cáo" của P08-25 vào nhóm Chờ Phần 16, phần "mở link vừa sao chép" của P08-23 vào nhóm Chờ Phần 11 (khóa admin ẩn, bị gỡ thì đổi bằng câu SQL trong phpMyAdmin, kế hoạch Phần 8 câu K10); P01-19 cần kiểm thêm trang /nguoi-cung-cap/khoa-hoc/:id (có chân trang). Phần 8 đợt 1 (máy chủ): thêm nhóm Chờ Phần 11 và Chờ Phần 14 cho hai bước kiểm thử tự động của Phần 8 phải chờ trang của phần sau (kế hoạch Phần 8 câu K11); chưa có trang mới nên không mở khóa trường hợp nào. Phần 7 đợt 3. Người dùng đã báo đạt bấm tay đợt 3: P07-25, P07-27 (phần trắc nghiệm) và đăng thử khóa có bài trắc nghiệm (P07-28). Phần 7 đợt 3: phần trắc nghiệm của P07-25, P07-27 nay kiểm được, chuyển xuống nhóm chờ báo đạt; không thêm trường hợp chờ mới; P01-19 không có trang mới (trang soạn bài trắc nghiệm vẫn là /nguoi-cung-cap/tao-khoa-hoc). Phần 7 đợt 2. Người dùng đã báo đạt bấm tay đợt 2: P07-23 đến P07-29 (phần video và tài liệu), P05-17, P01-23, P06-12 (phần cần khóa học), P01-18, P01-16 (phần menu Danh mục), P01-19 cho trang tạo khóa. Phần 7 đợt 2: mở khóa P05-17, P01-18, phần cần khóa học của P06-12 (trừ dòng lịch sử gộp, chờ Phần 19), phần menu của P01-16 (trừ "danh mục chỉ có khóa bị ẩn", chờ Phần 8); P01-23 (ô "Đã đăng khóa học" hiện sau khi chuyển về hồ sơ); thêm phần trắc nghiệm của P07-25, P07-27 vào nhóm chờ Phần 7 đợt 3; P01-19 cần kiểm thêm trang /nguoi-cung-cap/tao-khoa-hoc (có chân trang, cả lúc thêm và sửa bài). Phần 6: thêm phần cần khóa học của P06-12 vào nhóm chờ Phần 7 (phần còn lại kiểm được ngay); không mở khóa trường hợp nào (P01-16, P01-18 vẫn cần khóa đang bán của Phần 7); P01-19 cần kiểm thêm trang /quan-tri/danh-muc (không có chân trang). Phần 4: không có trường hợp phải chờ, không trường hợp nào được mở khóa; P01-19 đã kiểm đạt cho các trang tới hết Phần 4. Phần 5: P03-28 đã kiểm đạt; thêm P05-17 vào nhóm chờ Phần 7; P01-19 đã kiểm đạt cho trang /ho-so (học viên, người cung cấp có chân trang, admin không có).

## Chờ Phần 19 (lịch sử khóa học)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-23 | Thẻ khóa admin ẩn, hệ thống ẩn, bị gỡ ở hồ sơ | Admin ẩn một khóa (nhập lý do), gỡ vĩnh viễn một khóa khác bằng nút ở /quan-tri/khoa-hoc/:id: ở /ho-so#quan-ly-khoa-hoc thẻ khóa ẩn có nhãn "Bị ẩn (admin ẩn)" và khung xám "Lý do: [lý do]", thẻ khóa gỡ có nhãn "Bị gỡ vĩnh viễn" và khung đỏ nhạt "Lý do: [lý do]"; cả hai có nút sao chép mờ kèm "Chỉ khóa đang bán mới có link giới thiệu". |
| P08-25 | Trang quản lý khóa admin ẩn, bị gỡ | Khóa admin ẩn: khung đỏ "Lý do: ..." dưới tiêu đề, nhãn "Bị ẩn (admin ẩn)", nút "Ẩn khóa học" mờ, sửa rồi bấm "Đăng" ở bước 2 thì khóa về "Đang bán". Khóa bị gỡ: chỉ xem, mọi ô và nút mờ (cả "Hủy", "+ Thêm bài học", "Sửa", "Xóa", "Đăng"), dưới nút "Xóa khóa học" không có dòng lý do. |
| P06-12 | Dòng lịch sử khi gộp danh mục | Gộp danh mục có khóa: xem lịch sử của khóa ở /quan-tri/khoa-hoc/:id có dòng đổi danh mục. Phần còn lại của P06-12 đã kiểm đạt ở Phần 7. |
| P11-03 | Khóa bị admin ẩn ở trang chi tiết | Admin ẩn một khóa: chủ khóa và admin vẫn mở /khoa-hoc/<id>, không có khối chia sẻ; khách, học viên chưa mua, người cung cấp khác thấy trang 404. Phần khóa tự ẩn đã kiểm ở Phần 11 đợt 2. |
| P11-12 | Chủ khóa xem khóa bị gỡ vĩnh viễn | Admin gỡ vĩnh viễn một khóa: chủ khóa mở /khoa-hoc/<id> thấy trang chỉ xem, mọi bài không bấm được (không có dòng nhắc, bài trắc nghiệm không mở hộp); admin vẫn bấm được bài và mở hộp xem câu hỏi. Phần dữ liệu đã kiểm tự động (P11-04, P11-10). |
| P11-14 | Màn "Khóa học không khả dụng" | Cần cả đơn đã thanh toán (Phần 13). Học viên đã mua khóa bị admin gỡ vĩnh viễn mở /khoa-hoc/<id>: thấy màn như thiet_ke/trang_hoc/khoa_hoc_khong_kha_dung.html (hình tam giác đỏ, "Khóa học không khả dụng", "Vui lòng liên hệ hỗ trợ nếu bạn cần được hỗ trợ.", nút "Về Khóa học của tôi" mở /ho-so#khoa-hoc-cua-toi), có đầu trang và chân trang, tên thẻ trình duyệt "Khóa học không khả dụng"; học viên chưa mua, khách thấy 404. Phần dữ liệu đã kiểm tự động (P11-04, P11-05). |

## Chờ Phần 14 (trang học)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-11 | Bài đã xóa không còn với học viên | Thêm vào kiểm thử tự động backend/tests/phan_08_quan_ly_khoa_hoc.test.js (P08-11): học viên đã mua gọi đường xem khóa của Phần 14 không còn thấy bài 2 đã xóa. Phần còn lại của P08-11 đã kiểm tự động ở Phần 8. |
| P11-12 | Mở bài từ trang chi tiết | Ở /khoa-hoc/<id>: khách, học viên chưa mua, người cung cấp khác bấm tên bài 1 hoặc "Xem thử" thì mở trang học ở chế độ học thử; học viên có quyền học, chủ khóa, admin bấm bài video, tài liệu thì mở đúng bài đó; nút "Vào học" mở bài học gần nhất (Phần 14 đổi "Vào học" từ bài số 1 sang gọi GET /api/khoa-hoc/:id/vao-hoc). Phần dòng nhắc và hộp xem bài trắc nghiệm đã kiểm ở Phần 11. |
| P11-11 | Nhãn "Đã học" ở trang chi tiết | Học viên đã mua học xong một bài (mở bài tài liệu, hoặc xem video tới 90%): ở /khoa-hoc/<id> bài đó có nhãn "Đã học", khung mua hiện "Đã học x/y bài" và phần trăm tăng đúng. |

## Chờ Phần 15 (trắc nghiệm)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P11-11 | Điểm bài trắc nghiệm ở trang chi tiết | Học viên đã mua nộp bài trắc nghiệm được 8 điểm: ở /khoa-hoc/<id> dòng bài đó có nhãn "Đã học" và "8,00/10, trắc nghiệm, N câu, M phút"; làm lại được điểm thấp hơn thì vẫn hiện điểm cao nhất. |

## Chờ Phần 13 (đặt hàng, thanh toán)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-25 | Nút xóa khóa khi khóa có người mua, có đơn chờ | Học viên mua một khóa (đơn "Đã thanh toán"): ở trang quản lý khóa đó nút "Xóa khóa học" mờ kèm "Khóa đã có người mua chỉ được ẩn.". Học viên tạo đơn rồi bỏ dở (đơn "Chờ thanh toán" hoặc "Hết hạn" trong 24 giờ): nút mờ kèm "Khóa đang có đơn chờ thanh toán, vui lòng thử lại sau.". Phần còn lại của P08-25 đã kiểm ở Phần 8 đợt 2. |
| P08-24 | Hộp xóa bài có ô "Lý do xóa" | Khóa đã có người mua: ở bước 2 bấm "Xóa" một bài, hộp "Xóa bài học này?" có ô "Lý do xóa" bắt buộc. Phần còn lại của P08-24 kiểm ở Phần 8 đợt 3. |
| P09-09 | Số học viên thật ở trang chủ | Hai học viên mua khóa (một người mua hai lần), một khóa khác được mua bởi một học viên: ở trang chủ ô "Học viên" tăng đúng, thẻ khóa hiện đúng "N học viên", khóa nhiều học viên hơn đứng trước trong "Khóa học nổi bật", dòng chuyên gia hiện tổng học viên. Phần tính toán đã kiểm tự động (P09-01, P09-03, P09-04, P09-07). |
| P10-09 | Sắp "Nhiều học viên nhất" với số học viên thật | Vài học viên mua các khóa khác nhau (số người mua mỗi khóa khác nhau): ở /khoa-hoc (mặc định "Nhiều học viên nhất") khóa nhiều học viên hơn đứng trước, thẻ hiện đúng "N học viên". Phần tính toán đã kiểm tự động (P10-01). |
| P10-10 | Nhãn "Đã sở hữu" trên thẻ khóa | Học viên mua một khóa: ở /khoa-hoc và trang chủ thẻ khóa đó có nhãn "Đã sở hữu" ở góc trên bên trái ảnh bìa (thẻ ngang ở "Khóa học mới nhất" cũng có), ở khối "Khóa học cùng danh mục" của trang chi tiết một khóa khác cùng danh mục cũng có; các khóa khác không có. Đăng xuất (khách), đăng nhập người cung cấp, admin: không thẻ nào có nhãn. Phần dữ liệu đã kiểm tự động (P10-10). |
| P11-11 | Khung "Đã sở hữu" ở trang chi tiết | Học viên vừa mua khóa mở /khoa-hoc/<id>: khung mua có thẻ "Đã sở hữu", "Đã học 0/y bài", thanh tiến độ 0%, nút "Vào học" và ba dòng "Học mãi mãi sau khi mua", "N bài học", "Tiến độ học tự động cập nhật"; không còn "Mua ngay", "Thêm vào giỏ hàng"; bài 1 vẫn có nhãn "Học thử miễn phí" nhưng không có "Xem thử"; không có ổ khóa, bấm bài nào cũng không có dòng nhắc; khối chia sẻ có ?ref=<mã của học viên>. Phần dữ liệu đã kiểm tự động (P11-01). |
| P11-03 | Học viên đã mua xem khóa bị ẩn | Chủ khóa tự ẩn khóa đã có người mua: học viên đã mua vẫn mở được /khoa-hoc/<id> (khung "Đã sở hữu", không có khối chia sẻ); học viên chưa mua và khách thấy trang 404. Phần dữ liệu đã kiểm tự động (P11-03). |

## Chờ Phần 16 (đánh giá, báo cáo vi phạm)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P08-25 | Nút xóa khóa khi có phiếu báo cáo chưa xử lý | Học viên báo cáo một bài của khóa: ở trang quản lý khóa đó nút "Xóa khóa học" mờ kèm "Khóa đang có báo cáo vi phạm chưa được xử lý, chưa xóa được.". |
| P09-09 | Điểm đánh giá trên thẻ khóa | Hai học viên đã mua đánh giá 5 và 4 sao: thẻ khóa ở trang chủ hiện "★ 4,5 (2)"; khóa chưa có đánh giá hiện "Chưa có đánh giá". Phần tính toán đã kiểm tự động (P09-06). |
| P10-09 | Điểm đánh giá trên thẻ ở trang danh sách | Khóa có đánh giá: thẻ ở /khoa-hoc hiện "★ <điểm> (<số lượt>)" giống trang chủ. |
| P11-11 | Khối đánh giá có dữ liệu thật ở trang chi tiết | Bốn học viên đã mua đánh giá 5, 4, 5, 3 sao: ở /khoa-hoc/<id> khối đầu ghi "★ 4,3 (4 đánh giá)"; khối "Đánh giá khóa học" có số 4,3 to, hàng sao tô tới khoảng 4 sao rưỡi, "4 đánh giá", thanh "5 sao" 50%, "4 sao" 25%, "3 sao" 25%, "2 sao" và "1 sao" 0%; 3 đánh giá mới nhất (chữ cái đầu, tên, số sao, ngày dd/mm/yyyy, nhận xét), dòng "Hiển thị 3 trên 4 đánh giá". Phần dữ liệu đã kiểm tự động (P11-01). |

## Chờ Phần 12 (giỏ hàng)
| Mã | Tên ngắn | Việc cần làm khi tới lúc |
| --- | --- | --- |
| P03-23 | Đăng nhập từ nút Mua (phần đi tiếp) | Khách bấm "Mua" hoặc "Mua ngay", đăng nhập ở /dang-nhap?tu=mua: đi tiếp theo Phần 12 mục 12.3 (gộp giỏ tạm). Phần hiển thị dòng vàng và các lỗi đã kiểm được từ Phần 3. |
| P11-11 | Nút mua và giỏ ở trang chi tiết | Ở /khoa-hoc/<id>: học viên bấm "Thêm vào giỏ hàng" thì nút đổi thành "Đã có trong giỏ - Xem giỏ hàng" (bấm mở /gio-hang), tải lại trang vẫn là nút này; khách thêm vào giỏ tạm cũng đổi nút; "Mua ngay" đi theo Phần 12 mục 12.3. Phần 11 đã hiện đủ hai nút nhưng bấm chưa làm gì. |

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
