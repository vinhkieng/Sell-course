# Bản đồ dự án AVA (thư mục Do_An)

File này giải thích toàn bộ thư mục Do_An: có những thư mục và file nào, mỗi cái làm gì, thuộc phần chức năng nào, và khi bị hỏi "chức năng này nằm ở đâu" thì mở file nào. File chỉ để đọc, không điều khiển chương trình.

- Ngày soát: 28/11/2026, theo code ở commit "tao khoa hoc done".
- Cập nhật 29/11/2026: code được sắp xếp lại theo chức năng (backend/chuc_nang; hai thư mục repositories và middleware giữ tên cũ; frontend đổi tên một số file và tách api theo chức năng). Tài liệu này đã ghi theo tên mới.
- Cập nhật 30/11/2026, Phần 9 (trang chủ): mục "Phần 9 đã thêm những file nào" ở cuối file liệt kê các file mới; các dòng có nhắc tới trang chủ đã sửa theo code mới.
- Cập nhật 03/12/2026, Phần 16 (đánh giá, báo cáo đánh giá, báo cáo khóa học) kèm hai sửa nhỏ (nhãn "Khóa học của tôi" trên thẻ khóa; bấm tên, ảnh bìa ở mục "Quản lý khóa học" mở trang chi tiết): mục "Phần 16 đã thêm những file nào" ở cuối file liệt kê các file mới. Trước đó, cập nhật 02/12/2026, Phần 15 (bài trắc nghiệm) kèm hai sửa nhỏ (ô thông báo đăng nhập, đăng xuất; lưới "Khóa học của tôi"): mục "Phần 15 đã thêm những file nào" ở cuối file liệt kê các file mới. Trước đó, cập nhật 02/12/2026, Phần 14 (trang học, tiến độ, Khóa học của tôi): mục "Phần 14 đã thêm những file nào" ở cuối file liệt kê các file mới; bảng đường API, bảng địa chỉ trang và các dòng có nhắc tới tiến độ, trang học đã sửa theo code mới. Trước đó, cập nhật 01/12/2026, Phần 13 (đặt hàng, thanh toán VNPay, lịch sử và chi tiết đơn): mục "Phần 13 đã thêm những file nào" ở cuối file liệt kê các file mới; các dòng có nhắc tới đơn hàng, VNPay, việc chạy mỗi phút đã sửa theo code mới. Trước đó: Phần 12 (giỏ hàng).
- Tình trạng: Phần 1 đến Phần 16 đã làm xong (cả máy chủ và trang); Phần 16 làm 3 đợt ngày 03/12/2026, người dùng đã báo đạt bấm tay, đã chốt (docs/ke_hoach/phan_16_ke_hoach.md). Phần 15 làm 2 đợt ngày 02/12/2026 (docs/ke_hoach/phan_15_ke_hoach.md). Phần 14 làm xong 3 đợt ngày 02/12/2026, người dùng đã báo đạt bấm tay cả 3 đợt (docs/ke_hoach/phan_14_ke_hoach.md). Phần 17 đến Phần 24 chưa làm; một số file đã chừa sẵn chỗ cho các phần đó và được ghi rõ là "chừa sẵn".
- Các thư mục chỉ nói là gì, không liệt kê bên trong: node_modules, .git, dist, backend/luu_tru.
- File backend/.env chỉ nêu tên biến, không ghi giá trị.

## Mục lục
- Một số từ hay gặp
- PHẦN A. Sơ đồ cây thư mục
- PHẦN B. Giải thích chi tiết từng thư mục và từng file
  - B1. Các file ở gốc Do_An
  - B2. Thư mục .github
  - B3. Thư mục backend
  - B4. Thư mục frontend
  - B5. Thư mục database
  - B6. Thư mục docs
  - B7. Thư mục thiet_ke
- PHẦN C. Bảng tra ngược theo chức năng
  - Bảng tất cả đường API đang có
  - Bảng tất cả địa chỉ trang đang có
  - Từng chức năng đã làm
  - Một yêu cầu chạy như thế nào (ví dụ bấm nút Đăng nhập)
- Những file hoặc thư mục thấy thừa, trùng hoặc chưa dùng tới

## Một số từ hay gặp

Đọc trước bảng này để các phần sau dễ hiểu hơn.

| Từ | Nghĩa dễ hiểu |
| --- | --- |
| Frontend | Phần giao diện chạy trong trình duyệt (những trang người dùng nhìn thấy và bấm). Ở dự án này là thư mục frontend, viết bằng React. |
| Backend | Phần máy chủ (chạy trên máy tính, không hiện ra màn hình), nhận yêu cầu từ trang, đọc ghi database rồi trả kết quả. Ở dự án này là thư mục backend, viết bằng Node.js và Express. |
| Database | Cơ sở dữ liệu MySQL tên ava, nơi lưu tài khoản, khóa học, đơn hàng. Gồm 23 bảng. |
| API (đường xử lý ở máy chủ) | Một địa chỉ ở máy chủ mà trang gọi tới để làm một việc, ví dụ POST /api/tai-khoan/dang-nhap là "đăng nhập". |
| GET, POST, PUT, DELETE | Kiểu của yêu cầu: GET là xin đọc dữ liệu, POST là gửi dữ liệu mới hoặc làm một thao tác, PUT là sửa, DELETE là xóa. |
| Route (đường dẫn) | Ở backend là bảng ghi "địa chỉ API này thì gọi hàm nào" (file .duongDan.js). Ở frontend là bảng ghi "địa chỉ trang này thì hiện trang nào" (router/AppRouter.jsx). |
| Middleware (lớp kiểm tra trung gian) | Hàm chạy trước khi tới phần xử lý chính, ví dụ kiểm tra đã đăng nhập chưa, kiểm tra dữ liệu gửi lên có đúng không. Phần dùng cho mọi địa chỉ nằm ở backend/middleware. |
| Thư mục chức năng | Thư mục backend/chuc_nang/<tên>, mỗi chức năng một thư mục, tên giống thư mục trang ở frontend. Gồm tối đa 4 file .duongDan, .kiemTra, .nhanYeuCau, .xuLy. |
| duongDan (địa chỉ API) | File ghi các địa chỉ API của một chức năng và ai được gọi. |
| kiemTra (bộ kiểm dữ liệu) | Bộ luật kiểm dữ liệu gửi lên (độ dài, định dạng), viết bằng thư viện Zod. |
| nhanYeuCau (bộ nhận yêu cầu) | Hàm nhận yêu cầu, gọi phần luật, rồi gửi kết quả về trang. Không chứa câu SQL. |
| xuLy (luật nghiệp vụ) | Nơi chứa luật nghiệp vụ theo đặc tả, ví dụ "sai 5 lần thì chặn 5 phút". |
| Repository (bộ truy cập dữ liệu) | Nơi chứa câu SQL đọc ghi database, trong thư mục backend/repositories, mỗi bảng một file tên <tên bảng>Repository.js. |
| Component (thành phần giao diện) | Một mảnh giao diện React dùng lại được, ví dụ đầu trang, ô nhập, hộp thoại. |
| Hook | Hàm đặc biệt của React (tên bắt đầu bằng use) để dùng chung một cách xử lý, ví dụ useAuth lấy người đang đăng nhập. |
| Context | Cách React chia sẻ một dữ liệu cho mọi trang mà không phải truyền tay, ví dụ thông tin người đang đăng nhập. |
| Cookie | Mẩu dữ liệu nhỏ trình duyệt cất và tự gửi kèm mỗi yêu cầu. Phiên đăng nhập của AVA nằm trong cookie tên ava_phien. |
| JWT | Một chuỗi có chữ ký điện tử, chứa id người dùng và vai trò. Máy chủ kiểm chữ ký để biết chuỗi không bị sửa. |
| Transaction (giao dịch) | Nhóm câu SQL chạy "trọn gói hoặc không gì cả": lỗi giữa chừng thì hoàn tác hết. |
| Proxy (máy trung gian) | Vite đứng giữa trình duyệt và backend, chuyển mọi yêu cầu /api sang cổng 8000. |
| Kiểm thử tự động | Đoạn code tự gửi yêu cầu vào API rồi so kết quả với đặc tả. Chạy bằng lệnh npm test. |
| Lint | Công cụ đọc code tìm lỗi cách viết. Dự án dùng oxlint, chạy bằng npm run lint. |
| Build (dựng) | Gói code frontend thành bản chạy thật, nằm trong thư mục dist. Chạy bằng npm run build. |

---

# PHẦN A. Sơ đồ cây thư mục

Cách đọc: mỗi dòng là một thư mục (tên có dấu "/" ở cuối) hoặc một file, bên phải là câu ngắn nói nó là gì. Thụt vào hai dấu cách là nằm bên trong thư mục ở dòng trên.

```
Do_An/                                     Thư mục gốc của đồ án
  .git/                                    Lịch sử Git (máy tự quản lý, không mở sửa tay)
  .gitattributes                           Thống nhất kiểu xuống dòng giữa Windows và máy của GitHub
  .gitignore                               Danh sách file không đưa lên GitHub (.env, node_modules, dist, file tải lên)
  .nvmrc                                   Ghi số bản Node.js dùng cho dự án (24)
  CLAUDE.md                                Nội quy cho Claude Code và Phần chung của đặc tả (C1 đến C18)
  README.md                                Hướng dẫn cài đặt và chạy dự án cho người mới
  .github/
    workflows/
      ci.yml                               GitHub Actions: tự kiểm tra code mỗi lần đẩy lên GitHub
  backend/                                 Máy chủ (Node.js, Express, MySQL), chạy ở cổng 8000
    .env                                   Cấu hình thật có mật khẩu (không đưa lên GitHub)
    .env.example                           Mẫu tên các biến cấu hình, giá trị bí mật để trống
    .oxlintrc.json                         Cấu hình công cụ kiểm cách viết code oxlint cho backend
    CLAUDE.md                              Quy tắc riêng khi viết code backend
    package.json                           Tên dự án backend, các lệnh npm, danh sách thư viện
    package-lock.json                      Ghi chính xác bản của từng thư viện đã cài (máy tự tạo)
    app.js                                 Tạo ứng dụng Express, gắn các lớp bảo vệ và mọi địa chỉ API
    server.js                              Điểm khởi động máy chủ, việc chạy định kỳ mỗi giờ
    config.js                              Đọc và kiểm tra file .env một lần
    node_modules/                          Thư viện đã cài bằng npm install (rất nặng, không đưa lên GitHub)
    chuc_nang/                             Mỗi chức năng một thư mục, tên theo thư mục thiết kế
      tatCaDuongDan.js                     Gom địa chỉ API của mọi chức năng; chặn nhóm /quan-tri, /nguoi-cung-cap, /ho-so
      chinh_sach/                          Trang Chính sách (Phần 1)
        chinhSach.duongDan.js              Địa chỉ GET /api/chinh-sach
        chinhSach.nhanYeuCau.js            Nhận yêu cầu, trả nội dung chính sách
        chinhSach.xuLy.js                  Đọc file chinh_sach.json, đánh số các điều
      dang_ky/                             Đăng ký (Phần 2)
        dangKy.duongDan.js                 Địa chỉ POST /api/tai-khoan/dang-ky
        dangKy.kiemTra.js                  Luật ô đăng ký; ô Gmail, mật khẩu dùng lại ở Phần 3, 4, 5
        dangKy.nhanYeuCau.js               Nhận yêu cầu đăng ký
        dangKy.xuLy.js                     Chặn trùng tên, Gmail rồi tạo tài khoản
      dang_nhap/                           Đăng nhập và xác nhận bằng mã (Phần 3)
        dangNhap.duongDan.js               Địa chỉ đăng nhập, xác nhận mã, gửi lại mã
        dangNhap.kiemTra.js                Luật ô đăng nhập và ô mã
        dangNhap.nhanYeuCau.js             Nhận yêu cầu, đặt cookie phiên hoặc cookie chờ xác nhận
        dangNhap.xuLy.js                   Tạm chặn, so mật khẩu, tài khoản bị khóa, địa chỉ mạng mới, gửi mã
      dang_xuat/                           Đăng xuất (Phần 3)
        dangXuat.duongDan.js               Địa chỉ POST /api/tai-khoan/dang-xuat
        dangXuat.nhanYeuCau.js             Xóa cookie phiên
      doi_gmail/                           Trang Đổi Gmail (Phần 5)
        doiGmail.duongDan.js               Xem lượt, gửi mã, xác nhận mã, đổi, hủy
        doiGmail.kiemTra.js                Luật ô "Gmail mới"
        doiGmail.nhanYeuCau.js             Nhận yêu cầu, trả kết quả
        doiGmail.xuLy.js                   Gửi mã tới Gmail hiện tại, so mã, đổi Gmail, hủy mã cũ
      doi_mat_khau/                        Trang Đổi mật khẩu (Phần 5)
        doiMatKhau.duongDan.js             Kiểm mật khẩu hiện tại, đổi mật khẩu
        doiMatKhau.kiemTra.js              Luật ô mật khẩu của hai bước
        doiMatKhau.nhanYeuCau.js           Nhận yêu cầu, trả kết quả
        doiMatKhau.xuLy.js                 So mật khẩu hiện tại, chặn khi sai 5 lần, đổi mật khẩu
      ho_so/                               Hồ sơ cá nhân và hợp đồng admin (Phần 5)
        hoSo.duongDan.js                   Địa chỉ /api/ho-so (cần đăng nhập)
        hoSo.kiemTra.js                    Luật ô hồ sơ
        hoSo.nhanYeuCau.js                 Nhận yêu cầu, nhận file ảnh đại diện
        hoSo.xuLy.js                       Xem, sửa hồ sơ, đổi ảnh đại diện
      khung_trang/                         Khung trang dùng chung (Phần 1)
        khungTrang.duongDan.js             Người đang xem, menu danh mục, cổng thanh toán, số tròn, kiểm tra kết nối
        khungTrang.nhanYeuCau.js           Trả dữ liệu cho đầu trang, chân trang, menu quản trị
        khungTrang.xuLy.js                 Gom thông tin người đang xem trang
      lay_anh/                             Lấy ảnh bìa, ảnh đại diện (C12)
        layAnh.duongDan.js                 Địa chỉ GET /api/anh/...
        layAnh.nhanYeuCau.js               Trả file ảnh, chặn thư mục và tên file lạ
      quan_ly_khoa_hoc/                    Quản lý khóa học của người cung cấp (Phần 8)
        quanLyKhoaHoc.duongDan.js          Danh sách khóa của mình, chi tiết, đăng thay đổi, ẩn, đăng lại, xóa
        quanLyKhoaHoc.kiemTra.js           Luật id khóa, dữ liệu đăng thay đổi, đăng lại
        quanLyKhoaHoc.nhanYeuCau.js        Nhận yêu cầu, trả kết quả
        quanLyKhoaHoc.xuLy.js              Danh sách, chi tiết, đăng thay đổi, tự ẩn, đăng lại, xóa khóa
      quan_tri_danh_muc/                   Quản trị danh mục (Phần 6)
        quanTriDanhMuc.duongDan.js         Địa chỉ /api/quan-tri/danh-muc (chỉ admin)
        quanTriDanhMuc.kiemTra.js          Luật tên danh mục, gộp, số trang
        quanTriDanhMuc.nhanYeuCau.js       Nhận yêu cầu xem, thêm, sửa tên, xóa, gộp
        quanTriDanhMuc.xuLy.js             Luật thêm, đổi tên, xóa, gộp danh mục
      quen_mat_khau/                       Quên và đặt lại mật khẩu (Phần 4)
        quenMatKhau.duongDan.js            Địa chỉ quên mật khẩu, gửi lại mã, đặt lại mật khẩu
        quenMatKhau.kiemTra.js             Luật ô Gmail, mã, mật khẩu mới
        quenMatKhau.nhanYeuCau.js          Nhận yêu cầu, trả câu báo
        quenMatKhau.xuLy.js                Gửi mã đặt lại, so mã, đổi mật khẩu
      tao_admin/                           Tạo admin cho lệnh npm run seed (C2)
        taoAdmin.kiemTra.js                Luật ba dòng ADMIN_ trong .env
        taoAdmin.xuLy.js                   Tạo admin kèm hợp đồng mẫu (dùng cho seed và kiểm thử)
      tao_khoa_hoc/                        Tạo khóa học (Phần 7)
        taoKhoaHoc.duongDan.js             Danh mục cho bước 1, file tạm, đăng khóa
        taoKhoaHoc.kiemTra.js              Luật bước 1, bài học, câu trắc nghiệm, file tạm
        taoKhoaHoc.nhanYeuCau.js           Nhận yêu cầu, nhận file gửi lên bằng multer
        taoKhoaHoc.xuLy.js                 Hai khu: tải file khi tạo khóa, đăng khóa học; dọn file tạm quá 24 giờ
      trac_nghiem/                         Bài trắc nghiệm (Phần 15; Phần 8 tạo sớm hàm chấm)
        tracNghiem.duongDan.js             4 đường làm bài của học viên
        tracNghiem.kiemTra.js              Luật mã lượt, số thứ tự câu, lựa chọn A B C D
        tracNghiem.nhanYeuCau.js           Nhận yêu cầu, trả kết quả
        tracNghiem.xuLy.js                 Giờ còn lại, bắt đầu, lưu câu, nộp, chấm một lượt (Phần 8 dùng khi sửa bài trắc nghiệm)
      danh_gia_bao_cao/                    Đánh giá, báo cáo đánh giá, báo cáo khóa học (Phần 16)
        danhGiaBaoCao.duongDan.js          4 đường: tải thêm đánh giá, viết hoặc sửa đánh giá, báo cáo đánh giá, báo cáo khóa học
        danhGiaBaoCao.kiemTra.js           Luật số sao, nhận xét, lý do, ghi chú, mục báo cáo, tu và so
        danhGiaBaoCao.nhanYeuCau.js        Nhận yêu cầu, trả kết quả
        danhGiaBaoCao.xuLy.js              Quyền học, điều kiện viết lần đầu, chống báo cáo trùng, thêm phiếu trong một giao dịch
    constants/
      nghiepVu.js                          Các con số nghiệp vụ (90%, 60%, 7 ngày, 5 lần, 300MB...)
      trangThai.js                         Các giá trị ENUM chép đúng file SQL
      tuDongNghia.js                       Nhóm từ đồng nghĩa của ô tìm khóa học (tối đa 20 cách viết)
      vaiTro.js                            Số vai trò: 1 admin, 2 học viên, 3 người cung cấp
    database/
      db.js                                Nhóm kết nối MySQL dùng chung và hàm chạy giao dịch
    du_lieu_mac_dinh/
      chinh_sach.json                      Nội dung mặc định 12 điều của trang Chính sách
    lib/
      boDem.js                             Các bộ đếm trong bộ nhớ (sai mật khẩu, chặn IP, số lần gửi mã)
      chuViet.js                           Bảng chữ cái tiếng Việt có dấu được chấp nhận
      diaChiIp.js                          Lấy và chuẩn hóa địa chỉ IP
      email.js                             Gửi email qua Gmail, hộp thư giả khi kiểm thử
      httpError.js                         Lớp lỗi có mã HTTP và các hàm tắt loi400, loi404...
      khoiDong.js                          Tạo thư mục luu_tru, chép file chính sách mặc định
      loaiFile.js                          Nhận biết loại file thật bằng mấy byte đầu
      logger.js                            Ghi nhật ký, không ghi mật khẩu hay dữ liệu bí mật
      luotDoiTaiKhoan.js                   Lượt đổi mật khẩu, đổi Gmail đang làm dở, trong bộ nhớ (Phần 5)
      maGioiThieu.js                       Sinh mã giới thiệu 8 ký tự
      mauTimKiem.js                        Mẫu tìm LIKE: bỏ dấu cách, đổi "đ" thành "d", mở rộng từ đồng nghĩa
      taoMa6So.js                          Tạo mã 6 chữ số gửi qua Gmail (Phần 3, 4, 5)
      token.js                             Tạo, đọc, xóa cookie phiên ava_phien và cookie chờ xác nhận
    luu_tru/                               File người dùng tải lên và chinh_sach.json đang dùng (không đưa lên GitHub)
    middleware/
      auth.js                              Đọc phiên, kiểm đã đăng nhập, kiểm vai trò
      checkOrigin.js                       Chống trang web lạ gửi thao tác thay người dùng (CSRF)
      errorHandler.js                      Bắt mọi lỗi, trả về đúng mẫu { loi, ma, cac_o }
      validate.js                          Chạy bộ luật Zod với dữ liệu gửi lên
    repositories/
      baiHocRepository.js                  Câu SQL bảng bai_hoc và cau_hoi_bai_tap
      baoCaoKhoaHocRepository.js           Câu SQL bảng bao_cao_khoa_hoc (mới có 1 hàm)
      congThanhToanRepository.js           Câu SQL bảng cong_thanh_toan
      danhMucRepository.js                 Câu SQL bảng danh_muc
      donHangRepository.js                 Câu SQL bảng don_hang và chi_tiet_don_hang (tạo đơn, hết hạn, lịch sử, chi tiết)
      giaoDichThanhToanRepository.js       Câu SQL bảng giao_dich_thanh_toan (sổ kết quả thanh toán, chỉ thêm)
      gioHangRepository.js                 Câu SQL bảng gio_hang (đếm, thêm, xóa, gộp giỏ tạm)
      heThongRepository.js                 Thử kết nối MySQL, so ngày với hôm nay
      khoaHocRepository.js                 Câu SQL bảng khoa_hoc
      lichSuKhoaHocRepository.js           Ghi dòng vào bảng lich_su_khoa_hoc, xét luật đổi giá 24 giờ
      luotLamBaiRepository.js              Câu SQL bảng luot_lam_bai (tạo, khóa, lưu từng câu, xóa lượt trắc nghiệm)
      maDatLaiMatKhauRepository.js         Câu SQL bảng ma_dat_lai_mat_khau
      nguoiDungRepository.js               Câu SQL bảng nguoi_dung và ba bảng con
      quanTriRepository.js                 Đếm số chờ xử lý cho menu quản trị
      quanTriVienRepository.js             Câu SQL bảng quan_tri_vien (hợp đồng admin)
      thongBaoRepository.js                Câu SQL bảng thong_bao (mới có 1 hàm đếm)
      tienDoHocRepository.js               Câu SQL bảng tien_do_hoc (đặt lại vị trí video, lưu điểm trắc nghiệm, ghi lần mở, vị trí xem, bài mở gần nhất)
      xacMinhIpRepository.js               Câu SQL bảng xac_minh_ip (mã xác nhận đăng nhập)
    scripts/
      kiemThu.js                           Lệnh npm test: tạo lại database ava_test rồi chạy kiểm thử
      seed.js                              Lệnh npm run seed: tạo tài khoản admin
    tests/
      duLieuKiemThu.js                     Dữ liệu dùng chung cho kiểm thử (admin kiểm thử, Origin)
      troGiup.js                           Hàm tạo nhanh người dùng, danh mục, khóa học, đơn hàng cho kiểm thử
      khung_kiem_tra_ket_noi.test.js       Kiểm đường kiểm tra kết nối và trang 404 của API
      khung_seed.test.js                   Kiểm lệnh tạo admin
      phan_01_khung_trang_chinh_sach_loi.test.js   Kiểm thử Phần 1
      phan_02_dang_ky.test.js              Kiểm thử Phần 2
      phan_03_dang_nhap.test.js            Kiểm thử Phần 3
      phan_04_quen_mat_khau.test.js        Kiểm thử Phần 4
      phan_05_doi_mat_khau_gmail.test.js   Kiểm thử Phần 5: hai trang Đổi mật khẩu, Đổi Gmail
      phan_05_ho_so.test.js                Kiểm thử Phần 5
      phan_06_quan_tri_danh_muc.test.js    Kiểm thử Phần 6
      phan_07_tao_khoa_hoc.test.js         Kiểm thử Phần 7
      phan_08_quan_ly_khoa_hoc.test.js     Kiểm thử Phần 8
  database/
    AVA_CSDL_18-11.sql                     File tạo database ava gồm 23 bảng
  docs/
    ban_do_du_an.md                        File bạn đang đọc
    dac_ta/                                Đặc tả nghiệp vụ: Phần chung và 24 phần chức năng
      phan_00_chung.md                     Phần chung C1 đến C18 và Phụ lục A (128 màn thiết kế)
      phan_01_khung_trang_chinh_sach_loi.md    Đặc tả Phần 1
      phan_02_dang_ky.md                   Đặc tả Phần 2
      phan_03_dang_nhap.md                 Đặc tả Phần 3
      phan_04_quen_mat_khau.md             Đặc tả Phần 4
      phan_05_ho_so.md                     Đặc tả Phần 5
      phan_06_quan_tri_danh_muc.md         Đặc tả Phần 6
      phan_07_tao_khoa_hoc.md              Đặc tả Phần 7
      phan_08_quan_ly_khoa_hoc.md          Đặc tả Phần 8
      phan_09_trang_chu.md                 Đặc tả Phần 9 (đã làm)
      phan_10_danh_sach_khoa_hoc.md        Đặc tả Phần 10 (đã làm)
      phan_11_chi_tiet_khoa_hoc.md         Đặc tả Phần 11 (đã làm)
      phan_12_gio_hang.md                  Đặc tả Phần 12 (đã làm)
      phan_13_dat_hang_thanh_toan.md       Đặc tả Phần 13 (đã làm)
      phan_14_trang_hoc.md                 Đặc tả Phần 14 (đã làm)
      phan_15_trac_nghiem.md               Đặc tả Phần 15 (đã làm)
      phan_16_danh_gia_bao_cao.md          Đặc tả Phần 16 (đã làm)
      phan_17_vi_rut_tien.md               Đặc tả Phần 17 (chưa làm)
      phan_18_thong_bao.md                 Đặc tả Phần 18 (chưa làm)
      phan_19_quan_tri_khoa_hoc.md         Đặc tả Phần 19 (chưa làm)
      phan_20_quan_tri_bao_cao.md          Đặc tả Phần 20 (chưa làm)
      phan_21_quan_tri_nguoi_dung.md       Đặc tả Phần 21 (chưa làm)
      phan_22_quan_tri_don_hang.md         Đặc tả Phần 22 (chưa làm)
      phan_23_quan_tri_rut_tien.md         Đặc tả Phần 23 (chưa làm)
      phan_24_quan_tri_chinh_sach.md       Đặc tả Phần 24 (chưa làm)
    ke_hoach/
      phan_07_ke_hoach.md                  Kế hoạch Phần 7 đã duyệt và các câu trả lời đã chốt
    kiem_thu/                              Danh sách trường hợp kiểm thử của từng phần
      cho_bam_tay.md                       Các trường hợp bấm tay còn chờ phần sau
      phan_01_khung_trang_chinh_sach_loi.md    Kiểm thử Phần 1 (P01-01 đến P01-29)
      phan_02_dang_ky.md                   Kiểm thử Phần 2
      phan_03_dang_nhap.md                 Kiểm thử Phần 3
      phan_04_quen_mat_khau.md             Kiểm thử Phần 4
      phan_05_ho_so.md                     Kiểm thử Phần 5
      phan_06_quan_tri_danh_muc.md         Kiểm thử Phần 6
      phan_07_tao_khoa_hoc.md              Kiểm thử Phần 7
      phan_08_quan_ly_khoa_hoc.md          Kiểm thử Phần 8
      phan_09_trang_chu.md                 Kiểm thử Phần 9 (đã làm)
      phan_10_danh_sach_khoa_hoc.md        Kiểm thử Phần 10 (đã làm)
      phan_11_chi_tiet_khoa_hoc.md         Kiểm thử Phần 11 (đã làm)
      phan_12_gio_hang.md                  Kiểm thử Phần 12 (đã làm)
      phan_13_dat_hang_thanh_toan.md       Kiểm thử Phần 13 (đã làm)
      phan_14_trang_hoc.md                 Kiểm thử Phần 14 (đã làm)
      phan_15_trac_nghiem.md               Kiểm thử Phần 15 (đã làm)
      phan_16_danh_gia_bao_cao.md          Kiểm thử Phần 16 (đã làm)
      phan_17_vi_rut_tien.md               Kiểm thử Phần 17 (chưa làm)
      phan_18_thong_bao.md                 Kiểm thử Phần 18 (chưa làm)
      phan_19_quan_tri_khoa_hoc.md         Kiểm thử Phần 19 (chưa làm)
      phan_20_quan_tri_bao_cao.md          Kiểm thử Phần 20 (chưa làm)
      phan_21_quan_tri_nguoi_dung.md       Kiểm thử Phần 21 (chưa làm)
      phan_22_quan_tri_don_hang.md         Kiểm thử Phần 22 (chưa làm)
      phan_23_quan_tri_rut_tien.md         Kiểm thử Phần 23 (chưa làm)
      phan_24_quan_tri_chinh_sach.md       Kiểm thử Phần 24 (chưa làm)
    tra_cuu_chuc_nang.md                   Tra nhanh: chức năng X nằm ở thư mục và file nào
  frontend/                                Giao diện (React, Vite), chạy ở cổng 5173
    .gitignore                             Danh sách file không đưa lên GitHub (do Vite tự tạo)
    .oxlintrc.json                         Cấu hình oxlint cho frontend
    CLAUDE.md                              Quy tắc riêng khi viết code frontend
    index.html                             Trang HTML gốc, nạp phông Be Vietnam Pro và file main.jsx
    package.json                           Tên dự án frontend, các lệnh npm, danh sách thư viện
    package-lock.json                      Ghi chính xác bản của từng thư viện (máy tự tạo)
    vite.config.js                         Cấu hình Vite: cổng 5173, chuyển /api sang backend
    dist/                                  Bản dựng chạy thật do npm run build tạo ra (không đưa lên GitHub)
    node_modules/                          Thư viện đã cài (không đưa lên GitHub)
    src/
      main.jsx                             Điểm khởi động: nạp CSS chung, vẽ App vào trang
      App.jsx                              Bọc toàn web: bộ chuyển trang, đăng nhập, thông báo nhỏ, bắt lỗi
      api/
        ApiError.js                        Lớp lỗi thống nhất khi gọi máy chủ
        client.js                          Axios dùng chung: gọi /api, gửi kèm cookie, đổi lỗi
        chinhSach.js                       Gọi API trang Chính sách
        dangKy.js                          Gọi API đăng ký
        dangNhap.js                        Gọi API đăng nhập, xác nhận mã, gửi lại mã
        dangXuat.js                        Gọi API đăng xuất
        doiGmail.js                        Gọi API trang Đổi Gmail
        doiMatKhau.js                      Gọi API trang Đổi mật khẩu
        hoSo.js                            Gọi API hồ sơ
        khungTrang.js                      Gọi API cho khung trang (người đang xem, menu, cổng thanh toán, số tròn)
        quanLyKhoaHoc.js                   Gọi API quản lý khóa học (danh sách, chi tiết, đăng thay đổi, ẩn, đăng lại, xóa)
        quanTriDanhMuc.js                  Gọi API quản trị danh mục
        quenMatKhau.js                     Gọi API quên và đặt lại mật khẩu
        taoKhoaHoc.js                      Gọi API danh mục cho bước 1, file tạm và đăng khóa
      components/                          Mảnh dùng chung từ hai nơi trở lên. Chia theo công dụng; mảnh chỉ một vai trò dùng nằm trong thư mục con hoc_vien, nguoi_cung_cap, quan_tri
        anh/
          AnhGiuCho.jsx                    Ảnh có nền giữ chỗ lúc đang tải, tải xong hiện mờ dần
          AnhDaiDien.jsx                   Ảnh đại diện tròn hoặc chữ cái đầu
          AnhBiaNho.jsx, .css              Ảnh bìa nhỏ hoặc khối trang trí (đơn hàng; Phần 19 admin dùng lại)
        bieu_mau/
          ONhapChung.jsx, .css             Một ô nhập có nhãn, chữ gợi ý, chữ lỗi đỏ (trang tài khoản, hồ sơ, hộp danh mục)
        cho_tai/
          KhoiCho.jsx, .css                Một khối xám của khung chờ (vệt sáng chạy qua), lớp .cot-cho xếp các khối dọc
        dieu_huong/
          PhanTrang.jsx, .css              Thanh phân trang "Trước", số trang, "Sau" dưới bảng
        he_thong/
          BatLoiTrang.jsx                  Bắt lỗi nặng để web không bị trắng trang
          ChanTheoVaiTro.jsx               Chặn trang theo vai trò (chuyển đăng nhập hoặc hiện 403)
          TuCuonTrang.jsx                  Cuộn tới neo #ten-muc hoặc lên đầu trang khi chuyển trang
        hop_thoai/
          HopThoai.jsx, .css               Hộp thoại dùng chung (lớp tối, tiêu đề, nút)
          hoc_vien/
            HopBaoCao.jsx, .css            Hộp báo cáo đánh giá và báo cáo bài học (Phần 16)
        khoi_bao/
          hoc_vien/
            DaiKiemTraLai.jsx, .css        Dải báo "Kiểm tra lại thanh toán" (Phần 13)
            KhoaHocKhongKhaDung.jsx, .css  Màn "Khóa học không khả dụng" (Phần 11, 14)
        khung_trang/
          ChanTrang.jsx, .css              Chân trang chuẩn
          DauTrang.jsx, .css               Đầu trang công khai 4 kiểu theo người xem
          KhungCongKhai.jsx, .css          Khung đầu trang + nội dung + chân trang
          KhungHoSo.jsx, .css              Khung trang hồ sơ có menu trái
          KhungTaiKhoan.jsx, .css          Khung hai cột của trang đăng ký, đăng nhập, quên mật khẩu, đổi mật khẩu, đổi Gmail
          Logo.jsx                         Logo AVA, bấm về trang chủ
          nguoi_cung_cap/
            ChuongThongBao.jsx, .css       Chuông và bảng "Thông báo" ở đầu trang (Phần 18)
            DongThongBao.jsx, .css         Một dòng thông báo (bảng chuông và trang Thông báo)
          quan_tri/
            DauTrangQuanTri.jsx, .css      Đầu trang gọn chữ "Quản trị" (khu quản trị, hồ sơ admin)
            KhungQuanTri.jsx, .css         Khung khu quản trị có menu dọc 8 mục
        nhan/                              Nhãn màu (đều dùng chung vì admin dùng lại ở Phần 19, 22, 23)
          NhanTrangThaiKhoa.jsx, .css      Nhãn trạng thái khóa ("Đang bán", "Bị ẩn (tự ẩn)"...)
          NhanTrangThaiDon.jsx, .css       Nhãn trạng thái đơn hàng
          NhanTrangThaiRutTien.jsx, .css   Nhãn trạng thái yêu cầu rút tiền
          NhanNguonBan.jsx, .css           Nhãn nguồn bán "Giới thiệu", "Tự nhiên", "Học viên giới thiệu"
        noi_dung/
          NoiDungChinhSach.jsx, .css       Dựng nội dung một điều chính sách thành đoạn, danh sách (Phần 24 dùng lại)
        soan_khoa_hoc/                     Bộ màn soạn khóa dùng chung của trang tạo khóa và trang quản lý khóa (Phần 7, 8)
          nguoi_cung_cap/
            ThanhBuoc.jsx                  Thanh "1. Thông tin khóa học", "2. Bài học" (trang quản lý có số bài)
            Buoc1ThongTinKhoaHoc.jsx       Bước 1: thông tin khóa học (có chế độ chỉ xem)
            ChonAnhBia.jsx                 Ô chọn ảnh bìa ở bước 1 (hiện được ảnh bìa đang có của khóa)
            Buoc2BaiHoc.jsx                Bước 2: danh sách bài, hộp xóa bài (có ô Lý do xóa khi cần), nút Đăng
            HopCamKet.jsx                  Hộp tích cam kết khi bấm "Đăng" (bước 2, đăng lại khóa tự ẩn)
            ManSoanBai.jsx                 Màn thêm hoặc sửa một bài (trang quản lý: thay file, câu đổi bài học thử)
            ChonFileBai.jsx                Ô chọn file video hoặc tài liệu, tải lên ngay
            SoanTracNghiem.jsx             Khu soạn câu hỏi trắc nghiệm
            ONhapKhoaHoc.jsx               Một ô của form khóa học (nhãn, lỗi, gợi ý); trước tên là ONhapTaoKhoaHoc.jsx
            SoanKhoaHoc.css                Kiểu dùng chung của trang tạo khóa, trang quản lý khóa (trước tên là TrangTaoKhoaHoc.css)
        the_khoa_hoc/
          TheKhoaHoc.jsx, .css             Thẻ khóa học (trang chủ, danh sách, khóa cùng danh mục)
          TheKhoaHocCho.jsx                Thẻ khóa học dạng chờ, cùng cỡ TheKhoaHoc
      constants/
        vaiTro.js                          Số vai trò và chữ hiển thị của vai trò
      contexts/
        authContext.js                     Tạo "hộp chứa" người đang đăng nhập
        AuthProvider.jsx                   Hỏi máy chủ ai đang xem, xử lý bị đẩy ra, đăng xuất
        thongBaoContext.js                 Tạo "hộp chứa" hàm hiện ô thông báo nhỏ
        ThongBaoProvider.jsx               Ô thông báo nhỏ giữa, phía trên, tự tắt sau 5 giây
        ThongBaoProvider.css               Kiểu ô thông báo nhỏ
      hooks/
        useAuth.js                         Lấy người đang đăng nhập
        useDemNguoc.js                     Đếm ngược số giây (nút "Gửi lại mã")
        useHoiKhiRoiTrang.js               Hỏi lại khi rời trang đang có dữ liệu chưa lưu
        useThongBao.js                     Lấy hàm hiện ô thông báo nhỏ
      pages/
        chung/
          .gitkeep                         File rỗng giữ thư mục (nay không cần nữa)
          chinh_sach_loi/
            TrangChinhSach.jsx             Trang /chinh-sach
            TrangChinhSach.css             Kiểu trang Chính sách
            TrangLoi.jsx                   Trang lỗi 403 và 404
            TrangLoi.css                   Kiểu trang lỗi
          dang_ky/
            TrangDangKy.jsx                Trang /dang-ky
            TrangDangKy.css                Kiểu trang đăng ký
          dang_nhap/
            TrangDangNhap.jsx              Trang /dang-nhap
            TrangDangNhap.css              Kiểu trang đăng nhập
            TrangXacNhanDangNhap.jsx       Trang /xac-nhan-dang-nhap (nhập mã 6 số)
            TrangXacNhanDangNhap.css       Kiểu trang xác nhận đăng nhập
          doi_gmail/
            TrangDoiGmail.jsx              Trang /doi-gmail (hai bước)
          doi_mat_khau/
            TrangDoiMatKhau.jsx            Trang /doi-mat-khau (hai bước)
          ho_so/
            TrangHoSo.jsx                  Trang /ho-so, ghép các mục theo vai trò
            TrangHoSo.css                  Kiểu chung của các mục hồ sơ
            cac_phan/                      Mục chung của cả ba vai trò để ngoài; mục của một vai trò nằm trong thư mục vai trò rồi tới thư mục theo tên mục
              ManChoHoSo.jsx               Khung chờ cột phải lúc đang tải hồ sơ
              MucThongTinCaNhan.jsx        Mục "Thông tin cá nhân" và đổi ảnh đại diện
              hoc_vien/
                khoa_hoc_cua_toi/
                  MucKhoaHocCuaToi.jsx, .cssMục "Khóa học của tôi" (Phần 14)
                tien_do_hoc/
                  MucTienDoHoc.jsx, .css   Mục "Tiến độ học" (Phần 14)
                lich_su_don_hang/
                  MucLichSuDonHang.jsx, .cssMục "Lịch sử đơn hàng", kiểm tra lại thanh toán (Phần 13)
              nguoi_cung_cap/
                quan_ly_khoa_hoc/
                  MucQuanLyKhoaHoc.jsx     Mục "Quản lý khóa học" (nút tạo khóa, danh sách khóa)
                  TheKhoaQuanLy.jsx        Một thẻ khóa: tên, trạng thái, "N bài, giá", lý do, nút quản lý, sao chép link (trước tên là TheKhoaHocCuaToi.jsx)
                vi_rut_tien/               Mục "Ví" và "Rút tiền" (Phần 17)
                  MucVi.jsx, .css          Mục "Ví": bốn thẻ số tiền, bảng "Doanh thu gần đây"
                  MucRutTien.jsx, .css     Mục "Rút tiền": ghép hai khung và bảng lịch sử
                  KhungThongTinNhanTien.jsxKhung "Thông tin nhận tiền"
                  ChonNganHang.jsx         Ô chọn "Ngân hàng"
                  KhungGuiYeuCauRut.jsx    Khung "Rút tiền" (gửi yêu cầu rút)
                  BangLichSuYeuCau.jsx     Bảng "Lịch sử yêu cầu"
              quan_tri/
                thong_tin_hop_dong/
                  MucHopDong.jsx           Mục "Thông tin hợp đồng" của admin (chỉ xem)
          quen_mat_khau/
            TrangQuenMatKhau.jsx           Trang /quen-mat-khau
            TrangQuenMatKhau.css           Kiểu trang quên mật khẩu
            TrangDatLaiMatKhau.jsx         Trang /dat-lai-mat-khau
            TrangDatLaiMatKhau.css         Kiểu trang đặt lại mật khẩu
        hoc_vien/
          .gitkeep                         File rỗng giữ thư mục (nay không cần nữa)
          dat_hang_thanh_toan/
            TrangThongTinDonHang.jsx       Trang /thong-tin-don-hang (Phần 13)
            TrangKetQuaThanhToan.jsx       Trang /thanh-toan/ket-qua (thành công, không thành công, hết hạn)
            TrangChiTietDonHang.jsx        Trang /don-hang/:id
            (mỗi trang kèm file .css cùng tên)
            cac_phan/
              ManKetQuaThanhToan.jsx       Thân trang kết quả theo từng trường hợp
              KhungThongTinDon.jsx         Khung xám nhạt: các dòng thông tin, khóa trong đơn, tổng tiền (kèm .css)
              DongThongTin.jsx             Một dòng "nhãn - giá trị"
        nguoi_cung_cap/
          .gitkeep                         File rỗng giữ thư mục (nay không cần nữa)
          quan_ly_khoa_hoc/
            TrangQuanLyKhoaHoc.jsx         Trang /nguoi-cung-cap/khoa-hoc/:id (quản lý một khóa)
            TrangQuanLyKhoaHoc.css         Kiểu riêng của trang quản lý khóa
            cac_phan/
              KhoiAnXoaKhoaHoc.jsx         Khối "Quản lý khóa học": ẩn, đăng lại, xóa khóa
          tao_khoa_hoc/
            TrangTaoKhoaHoc.jsx            Trang /nguoi-cung-cap/tao-khoa-hoc, giữ mọi dữ liệu đang tạo (các phần nằm ở components/soan_khoa_hoc/nguoi_cung_cap)
        quan_tri/
          .gitkeep                         File rỗng giữ thư mục (nay không cần nữa)
          quan_tri_danh_muc/
            TrangQuanTriDanhMuc.jsx        Trang /quan-tri/danh-muc
            TrangQuanTriDanhMuc.css        Kiểu trang quản trị danh mục
            cac_phan/
              HopTenDanhMuc.jsx            Hộp có một ô tên: thêm, sửa tên, gộp danh mục
      router/
        AppRouter.jsx                      Bảng địa chỉ trang: địa chỉ nào hiện trang nào
      styles/
        variables.css                      Biến màu, phông dùng chung cho toàn web
        base.css                           CSS chung cho toàn web (nút, hộp, nhãn...)
      utils/
        chuViet.js                         Bảng chữ cái tiếng Việt có dấu (bản giống backend)
        dinhDang.js                        Định dạng tiền, ngày, ngày giờ, mã đơn, chữ trạng thái
        dinhDang.test.js                   Kiểm thử vitest cho dinhDang.js
        dungNoiDungChinhSach.js            Đổi chữ một điều chính sách thành các khối
        dungNoiDungChinhSach.test.js       Kiểm thử vitest cho dungNoiDungChinhSach.js
        kiemTraDangKy.js                   Kiểm trước các ô đăng ký
        kiemTraDangKy.test.js              Kiểm thử vitest cho kiemTraDangKy.js
        kiemTraDanhMuc.js                  Chuẩn hóa và kiểm tên danh mục
        kiemTraDanhMuc.test.js             Kiểm thử vitest cho kiemTraDanhMuc.js
        kiemTraHoSo.js                     Kiểm trước các ô hồ sơ và mật khẩu mới
        kiemTraHoSo.test.js                Kiểm thử vitest cho kiemTraHoSo.js
        thoiGianChoGuiLaiMa.js             Nhớ Gmail và đếm ngược của lượt chờ nhập mã
        phanTrang.js                       Tính các số trang và dòng "Hiển thị a-b trên N"
        phanTrang.test.js                  Kiểm thử vitest cho phanTrang.js
        quanLyKhoaHoc.js                   Hàm thuần của trang quản lý khóa và thẻ khóa ở hồ sơ
        quanLyKhoaHoc.test.js              Kiểm thử vitest cho quanLyKhoaHoc.js
        saoChepChu.js                      Chép chữ vào bộ nhớ tạm (nút sao chép link giới thiệu)
        soanKhoaHoc.js                     Hàm thuần của trang tạo khóa (kiểm, chèn, xóa bài...)
        soanKhoaHoc.test.js                Kiểm thử vitest cho soanKhoaHoc.js
        trangSauDangNhap.js                Chọn trang mở sau khi đăng nhập
        trangSauDangNhap.test.js           Kiểm thử vitest cho trangSauDangNhap.js
  thiet_ke/                                128 màn thiết kế, bấm đúp mở trong trình duyệt
    chung/                                 Đầu trang dùng chung (Phần 1)
      dau_trang_da_dang_nhap.html          Đầu trang khi đã đăng nhập
      dau_trang_admin_xem_cong_khai.html   Đầu trang khi admin xem trang công khai
    trang_chu/                             Trang chủ (Phần 9; chân trang chuẩn dùng ở Phần 1)
      trang_chu.html                       Trang chủ
      Banner_trang_chu_co_chu/             3 ảnh banner chính thức của trang chủ (Phần 9)
    chinh_sach_loi/                        Chính sách và trang lỗi (Phần 1)
      chinh_sach_dieu_khoan.html           Trang Chính sách và điều khoản
      loi_403.html                         Lỗi 403 Không có quyền truy cập
      loi_404.html                         Lỗi 404 Không tìm thấy trang
    dang_ky/                               Đăng ký (Phần 2)
      dang_ky.html                         Đăng ký
      dang_ky_de_trong.html                Đăng ký, để trống ô bắt buộc
      dang_ky_sai_dinh_dang.html           Đăng ký, sai định dạng
      dang_ky_da_ton_tai.html              Đăng ký, tên và Gmail đã tồn tại
    dang_nhap/                             Đăng nhập (Phần 3)
      dang_nhap.html                       Đăng nhập
      dang_nhap_de_trong.html              Đăng nhập, để trống ô
      dang_nhap_mat_khau_sai_dinh_dang.html    Đăng nhập, mật khẩu sai định dạng
      dang_nhap_sai_ten_hoac_mat_khau.html Đăng nhập, sai tên hoặc mật khẩu
      dang_nhap_sai_5_lan.html             Đăng nhập, sai 5 lần
      dang_nhap_tai_khoan_bi_khoa.html     Đăng nhập, tài khoản bị khóa
      tu_nut_mua.html                      Đăng nhập khi bấm nút Mua
      tu_nut_mua_de_trong.html             Từ nút Mua, để trống ô
      tu_nut_mua_mat_khau_sai_dinh_dang.html   Từ nút Mua, mật khẩu sai định dạng
      tu_nut_mua_sai_ten_hoac_mat_khau.html    Từ nút Mua, sai tên hoặc mật khẩu
      tu_nut_mua_sai_5_lan.html            Từ nút Mua, sai 5 lần
      tu_nut_mua_tai_khoan_bi_khoa.html    Từ nút Mua, tài khoản bị khóa
      xac_nhan_dang_nhap.html              Xác nhận đăng nhập từ địa chỉ mạng mới
    quen_mat_khau/                         Quên mật khẩu (Phần 4)
      quen_mat_khau.html                   Quên mật khẩu
      dat_lai_mat_khau.html                Đặt lại mật khẩu
    ho_so/                                 Hồ sơ (Phần 5; Phần 7, 8, 13, 14, 17 dùng thêm)
      ho_so_hoc_vien.html                  Hồ sơ học viên
      ho_so_hoc_vien_bao_loi.html          Hồ sơ học viên báo lỗi
      ho_so_hoc_vien_loi_mat_khau.html     Hồ sơ học viên lỗi mật khẩu
      ho_so_hoc_vien_da_luu.html           Hồ sơ học viên đã lưu
      ho_so_nguoi_cung_cap.html            Hồ sơ người cung cấp
      ho_so_admin.html                     Hồ sơ admin
    quan_tri_danh_muc/                     Quản trị danh mục (Phần 6)
      danh_muc.html                        Bảng danh mục
      danh_muc_gop.html                    Chế độ gộp danh mục
    tao_khoa_hoc/                          Tạo khóa học (Phần 7)
      buoc_1.html                          Bước 1
      buoc_1_bao_loi.html                  Bước 1 báo lỗi
      buoc_2_chua_du_3_bai.html            Bước 2 chưa đủ 3 bài
      buoc_2_hop_dang.html                 Bước 2 hộp Đăng
      them_bai_video.html                  Thêm bài video
      them_bai_tai_lieu_sai_loai_file.html Thêm bài tài liệu, sai loại file
      them_bai_video_qua_300mb.html        Thêm bài video quá 300MB
      them_bai_video_khong_phat_duoc.html  Thêm bài video không phát được
      them_bai_file_da_co.html             Thêm bài, file đã có trên AVA
      them_bai_trac_nghiem.html            Thêm bài trắc nghiệm
      them_bai_trac_nghiem_bao_loi.html    Thêm bài trắc nghiệm báo lỗi
    quan_ly_khoa_hoc/                      Quản lý khóa học (Phần 8)
      buoc_1_dang_ban.html                 Bước 1 khóa đang bán
      buoc_1_admin_an.html                 Bước 1 khóa bị admin ẩn
      buoc_1_tu_an.html                    Bước 1 khóa tự ẩn
      buoc_1_hop_xoa_khoa.html             Bước 1 hộp Xóa khóa
      buoc_1_bi_go_chi_xem.html            Bước 1 khóa bị gỡ, chỉ xem
      buoc_2_dang_ban.html                 Bước 2 khóa đang bán
      buoc_2_con_3_bai.html                Bước 2 còn 3 bài
      buoc_2_loi_bai_so_1.html             Bước 2 lỗi bài số 1
      buoc_2_bi_go_chi_xem.html            Bước 2 khóa bị gỡ, chỉ xem
      sua_bai_doi_bai_hoc_thu.html         Sửa bài, đổi bài học thử
    danh_sach_khoa_hoc/                    Danh sách khóa học (Phần 10)
      chua_dang_nhap.html                  Danh sách khi chưa đăng nhập
      da_dang_nhap.html                    Danh sách khi đã đăng nhập
      dang_loc.html                        Danh sách đang lọc
      khong_co_ket_qua.html                Không có kết quả
    chi_tiet_khoa_hoc/                     Chi tiết khóa học (Phần 11; Phần 16 dùng thêm)
      chua_dang_nhap.html                  Chi tiết khi chưa đăng nhập
      da_dang_nhap_chua_mua.html           Chi tiết khi đã đăng nhập, chưa mua
      da_co_trong_gio.html                 Chi tiết khi đã có trong giỏ
      da_mua.html                          Chi tiết khi đã mua
      da_mua_chua_hoc_xong_bai_nao.html    Đã mua, chưa học xong bài nào
      nguoi_cung_cap_khac_xem.html         Người cung cấp khác xem
      chu_khoa_hoac_admin_xem.html         Chủ khóa hoặc admin xem
      chu_khoa_xem_bai_trac_nghiem.html    Chủ khóa xem bài trắc nghiệm
    gio_hang/                              Giỏ hàng (Phần 12)
      gio_hang_da_dang_nhap.html           Giỏ hàng đã đăng nhập
      gio_hang_chua_dang_nhap.html         Giỏ hàng chưa đăng nhập
      gio_hang_trong.html                  Giỏ hàng trống
      gio_hang_chua_chon_khoa.html         Chưa chọn khóa nào
      gio_hang_co_khoa_khong_con_ban.html  Có khóa không còn bán
    dat_hang_thanh_toan/                   Đặt hàng, thanh toán (Phần 13)
      thong_tin_don_hang.html              Thông tin đơn hàng
      thong_tin_don_hang_thieu_ho_so.html  Thông tin đơn hàng, hồ sơ thiếu
      trang_vnpay_minh_hoa_khong_lam.html  Trang của VNPay (chỉ minh họa, AVA không làm)
      thanh_toan_thanh_cong.html           Kết quả thanh toán thành công
      thanh_toan_that_bai.html             Kết quả thanh toán thất bại
      don_hang_het_han.html                Đơn hàng đã hết hạn
      chi_tiet_don_hang.html               Chi tiết đơn hàng
      chi_tiet_don_hang_chua_thanh_toan.html   Chi tiết đơn chưa thanh toán
      kiem_tra_lai_dang_kiem_tra.html      Kiểm tra lại thanh toán, đang kiểm tra
      kiem_tra_lai_chua_ghi_nhan.html      Kiểm tra lại, VNPay chưa ghi nhận
      kiem_tra_lai_loi_ket_noi.html        Kiểm tra lại, lỗi kết nối VNPay
    trang_hoc/                             Trang học (Phần 14; Phần 11 dùng thêm)
      bai_video.html                       Bài video
      bai_video_an_danh_sach.html          Bài video, đã ẩn danh sách
      bai_tai_lieu.html                    Bài tài liệu
      bai_hoc_thu_chua_mua.html            Bài học thử khi chưa mua
      khoa_hoc_khong_kha_dung.html         Khóa học không khả dụng
    trac_nghiem/                           Làm bài trắc nghiệm (Phần 15)
      gioi_thieu_chua_lam.html             Giới thiệu, chưa làm
      gioi_thieu_da_lam.html               Giới thiệu, đã làm
      dang_lam.html                        Đang làm bài
      hoi_lai_khi_nop.html                 Hỏi lại khi nộp
      hoan_thanh.html                      Hoàn thành
      xem_dap_an.html                      Xem đáp án
    danh_gia_bao_cao/                      Đánh giá và báo cáo (Phần 16)
      da_mua_da_danh_gia.html              Đã mua, đã đánh giá
      bao_cao_thanh_cong.html              Báo cáo thành công
      bao_cao_loi.html                     Báo cáo lỗi
      bao_cao_danh_gia.html                Báo cáo một đánh giá
    vi_rut_tien/                           Ví và rút tiền (Phần 17)
      thieu_thong_tin_nhan_tien.html       Thiếu thông tin nhận tiền
      rut_qua_so_du.html                   Rút quá số dư
      dang_co_yeu_cau_cho.html             Đang có yêu cầu chờ
      da_gui_yeu_cau.html                  Đã gửi yêu cầu rút
    thong_bao/                             Thông báo của người cung cấp (Phần 18)
      co_thong_bao_moi.html                Có thông báo mới
      mo_bang_thong_bao.html               Mở bảng thông báo
      chua_co_thong_bao.html               Chưa có thông báo
      tat_ca_thong_bao.html                Trang tất cả thông báo
    quan_tri_khoa_hoc/                     Quản trị khóa học (Phần 19; khung quản trị lấy từ đây ở Phần 1)
      danh_sach_khoa_hoc.html              Danh sách khóa học
      khoa_dang_ban.html                   Khóa đang bán
      khoa_dang_ban_hop_go_vinh_vien.html  Khóa đang bán, hộp Gỡ vĩnh viễn
      xem_bai_hoc.html                     Xem bài học
      xem_bai_trac_nghiem.html             Xem bài trắc nghiệm
      lich_su_thay_doi.html                Lịch sử thay đổi
      khoa_tu_an.html                      Khóa tự ẩn
      khoa_admin_an.html                   Khóa admin ẩn
      khoa_an_do_khoa_tai_khoan.html       Khóa ẩn do khóa tài khoản
      khoa_bi_go_vinh_vien.html            Khóa bị gỡ vĩnh viễn
    quan_tri_bao_cao/                      Quản trị báo cáo (Phần 20)
      bao_cao_khoa_hoc.html                Báo cáo khóa học
      bao_cao_danh_gia.html                Báo cáo đánh giá
      bao_cao_danh_gia_hop_chi_tiet.html   Báo cáo đánh giá, hộp chi tiết
    quan_tri_nguoi_dung/                   Quản trị người dùng (Phần 21)
      nguoi_dung.html                      Danh sách người dùng
      nguoi_dung_mo_khoa.html              Mở khóa tài khoản
    quan_tri_don_hang/                     Quản trị đơn hàng (Phần 22)
      don_hang.html                        Danh sách đơn hàng
      don_hang_chi_tiet_don_moi.html       Chi tiết đơn mới
      don_hang_chi_tiet_qua_7_ngay.html    Chi tiết đơn quá 7 ngày
    quan_tri_rut_tien/                     Quản trị rút tiền (Phần 23)
      yeu_cau_rut_tien.html                Yêu cầu rút tiền
    quan_tri_chinh_sach/                   Quản trị chính sách (Phần 24)
      chinh_sach.html                      Danh sách các điều
      chinh_sach_sua_dieu.html             Sửa một điều
      chinh_sach_them_dieu_bao_loi.html    Thêm điều, báo lỗi
      chinh_sach_hop_xoa.html              Hộp Xóa điều
```

---

# PHẦN B. Giải thích chi tiết từng thư mục và từng file

## B1. Các file ở gốc Do_An

Thư mục gốc Do_An chứa cả đồ án. Nó được chia làm sáu nhóm lớn: backend (máy chủ), frontend (giao diện), database (file tạo cơ sở dữ liệu), docs (tài liệu đặc tả, kiểm thử, kế hoạch), thiet_ke (màn thiết kế) và .github (tự kiểm tra trên GitHub). Chia như vậy để mỗi nhóm có một việc rõ ràng: người chấm hỏi về giao diện thì mở frontend, hỏi về luật nghiệp vụ thì mở backend hoặc docs/dac_ta, hỏi về dữ liệu thì mở database.

### .gitattributes
- Làm gì: báo cho Git đổi kiểu xuống dòng về một kiểu chung (LF) khi lưu, để file viết trên Windows và file chạy trên máy Linux của GitHub giống nhau. File ảnh .png, .jpg được đánh dấu là file nhị phân (không đổi gì).
- Thuộc: khung dự án.

### .gitignore
- Làm gì: liệt kê những thứ Git không được đưa lên GitHub:
  - node_modules (thư viện, ai tải về thì tự cài lại).
  - .env và mọi file .env.* trừ .env.example (vì có mật khẩu).
  - dist (bản dựng frontend).
  - Mọi file trong backend/luu_tru, chỉ giữ 8 thư mục con rỗng (nhờ file .gitkeep bên trong).
  - File nhật ký .log, file rác của Windows, Mac và trình soạn thảo.
- Thuộc: khung dự án.

### .nvmrc
- Làm gì: chỉ có một dòng "24", tức dự án dùng Node.js bản 24. GitHub Actions đọc file này để cài đúng bản Node.
- Thuộc: khung dự án.

### CLAUDE.md
- Làm gì: nội quy cho Claude Code (công cụ lập trình bằng AI). Claude Code tự đọc file này mỗi lần làm việc. Gồm:
  - Danh sách tài liệu trong Do_An.
  - Cách làm việc với người dùng (trả lời tiếng Việt, nêu kế hoạch trước, chia câu hỏi 3 nhóm NGHIỆP VỤ, NGƯỜI DÙNG THẤY, KỸ THUẬT...).
  - Phần khung dự án đã có sẵn.
  - Phần nào làm phần hạ tầng nào.
  - Toàn bộ Phần chung C1 đến C18 (chép nguyên văn từ docs/dac_ta/phan_00_chung.md).
- Thuộc: dùng chung cho mọi phần.
- Khi bảo vệ: đây là nơi tóm gọn mọi luật chung (phân quyền C5, định dạng C10, lưu file C12, việc chạy định kỳ C13...).

### README.md
- Làm gì: hướng dẫn từng bước cho người mới: cài Node.js, Laragon (MySQL), Visual Studio Code; tạo database ava bằng phpMyAdmin; tạo file backend/.env; cài thư viện; tạo admin; chạy website; chạy kiểm thử; đẩy code lên GitHub; xem kết quả GitHub Actions; thử bằng điện thoại cùng wifi; các lỗi hay gặp.
- Thuộc: khung dự án. Lưu ý: vài câu trong file đã cũ (xem mục cuối file này).

## B2. Thư mục .github

Thư mục này chứa cấu hình riêng cho GitHub. Bên trong chỉ có workflows/ci.yml.

### .github/workflows/ci.yml
- Làm gì: GitHub Actions (dịch vụ tự chạy kiểm tra của GitHub). Mỗi lần đẩy code lên GitHub, GitHub bật một máy Linux tạm rồi làm lần lượt:
  1. Lấy code, cài Node theo file .nvmrc.
  2. Cài thư viện backend (npm ci), chạy oxlint backend.
  3. Cài thư viện frontend, chạy oxlint frontend, dựng thử frontend (npm run build), chạy kiểm thử vitest của frontend.
  4. Bật một MySQL 8.4 tạm, nạp file database/AVA_CSDL_18-11.sql.
  5. Chạy npm run seed để tạo admin giả.
  6. Chạy kiểm thử backend (npm test, tự tạo lại database ava_test).
- Các giá trị cấu hình trong file này là giá trị giả, chỉ dùng trên máy tạm của GitHub.
- Thuộc: khung dự án (Phần chung C2).

## B3. Thư mục backend

Thư mục backend là máy chủ của AVA, viết bằng Node.js với Express 5, chạy ở cổng 8000. Code được chia theo chức năng: mỗi chức năng một thư mục trong backend/chuc_nang, tên giống thư mục trang ở frontend/src/pages. Một yêu cầu luôn đi theo một đường cố định:

chuc_nang/tatCaDuongDan.js rồi file .duongDan.js của chức năng (kèm middleware và luật trong file .kiemTra.js) rồi file .nhanYeuCau.js (nhận yêu cầu) rồi file .xuLy.js (luật nghiệp vụ) rồi repositories (câu SQL) rồi MySQL.

Chia như vậy để khi bị hỏi "chức năng X xử lý ở đâu" thì mở đúng thư mục mang tên chức năng đó; muốn biết câu SQL thì mở repositories, mỗi bảng một file.

### Các file nằm thẳng trong backend

#### backend/.env
- Làm gì: cấu hình thật của máy chủ trên máy của bạn, có mật khẩu nên không bao giờ đưa lên GitHub. config.js đọc file này khi máy chủ bật.
- Tên các biến (không ghi giá trị):
  - NODE_ENV: chế độ chạy (development khi lập trình, test khi kiểm thử, production khi chạy thật).
  - PORT: cổng của backend (8000).
  - CLIENT_ORIGIN: địa chỉ của frontend, dùng để chống CSRF (C6).
  - TIN_MAY_TRUNG_GIAN: địa chỉ máy trung gian cần tin thêm khi đưa lên máy chủ thật (mặc định để trống).
  - DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD: thông tin kết nối MySQL.
  - JWT_SECRET: khóa ký phiên đăng nhập.
  - COOKIE_SECRET: khóa ký cookie tạm (cookie chờ xác nhận đăng nhập).
  - VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_API_URL: cấu hình VNPay (Phần 13, lib/vnpay.js đọc qua config.js; thiếu dòng nào thì báo rõ dòng đó). Khi chạy kiểm thử, scripts/kiemThu.js ghi đè bằng giá trị giả.
  - GMAIL_USER, GMAIL_APP_PASSWORD: Gmail của website và mật khẩu ứng dụng để gửi mã (Phần 3, 4).
  - ADMIN_TEN_DANG_NHAP, ADMIN_GMAIL, ADMIN_MAT_KHAU: thông tin admin cho lệnh npm run seed.

#### backend/.env.example
- Làm gì: bản mẫu của .env, có đủ tên biến như trên. Giá trị công khai điền sẵn (cổng 8000, CLIENT_ORIGIN, tên database ava, đường dẫn VNPay sandbox), giá trị bí mật để trống. File này được đưa lên GitHub để người khác biết cần điền những gì.

#### backend/.oxlintrc.json
- Làm gì: cấu hình oxlint (công cụ kiểm cách viết code) cho backend: bật bộ luật "oxc" và "node", bỏ qua thư mục node_modules và luu_tru.

#### backend/CLAUDE.md
- Làm gì: gom các quy tắc của Phần chung dành riêng cho backend: công nghệ và lệnh, cấu trúc thư mục, cách viết code (async/await, SQL có tham số, giờ so bằng NOW()), mẫu lỗi, phiên và quyền, cách viết kiểm thử, cấu hình .env. Claude Code đọc khi làm việc trong backend.

#### backend/package.json
- Làm gì: "lý lịch" của dự án backend.
  - "type": "module": dùng cú pháp import ... from.
  - Các lệnh:
    - npm run dev: chạy máy chủ, tự chạy lại khi sửa code (node --watch).
    - npm start: chạy máy chủ không tự chạy lại.
    - npm run seed: tạo admin (scripts/seed.js).
    - npm test: chạy kiểm thử (scripts/kiemThu.js).
    - npm run lint: chạy oxlint.
  - Thư viện dùng khi chạy: bcrypt (băm mật khẩu), cookie-parser (đọc cookie), cors (cho frontend gọi), dotenv (đọc .env), express (máy chủ), helmet (tiêu đề bảo mật), jsonwebtoken (phiên JWT), multer (nhận file tải lên), mysql2 (kết nối MySQL), nodemailer (gửi email), zod (kiểm dữ liệu).
  - Thư viện chỉ dùng khi lập trình: oxlint, supertest (gửi yêu cầu giả vào API khi kiểm thử).

#### backend/package-lock.json
- Làm gì: npm tự tạo, ghi chính xác bản của từng thư viện và thư viện con, để máy khác cài ra giống hệt. Không sửa tay.

#### backend/app.js
- Làm gì: tạo ứng dụng Express và gắn lần lượt:
  1. trust proxy: tin máy trung gian loopback (Vite) và các địa chỉ trong TIN_MAY_TRUNG_GIAN, để lấy đúng IP thật (C4).
  2. helmet: thêm tiêu đề bảo mật; cho phép trang ở cổng 5173 dùng ảnh, video của backend.
  3. cors: chỉ cho CLIENT_ORIGIN gọi, có gửi kèm cookie.
  4. Đọc dữ liệu JSON: riêng đường /api/nguoi-cung-cap/khoa-hoc nhận tới 20MB (Phần 7), các đường khác tối đa 1MB.
  5. cookieParser: đọc cookie, ký cookie bằng COOKIE_SECRET.
  6. checkOrigin (middleware/checkOrigin.js): chống CSRF.
  7. docPhien (middleware/auth.js): đọc phiên đăng nhập ở mọi đường.
  8. Gắn chuc_nang/tatCaDuongDan.js (mọi địa chỉ API) dưới /api.
  9. notFound và errorHandler (middleware/errorHandler.js) ở cuối: trả lỗi đúng mẫu.
- Không bật máy chủ ở file này để kiểm thử nạp được app.js mà không chiếm cổng.
- Thuộc: khung dự án; Phần 7 thêm giới hạn 20MB.

#### backend/server.js
- Làm gì: điểm khởi động khi gõ npm run dev.
  1. Tạo các thư mục con trong luu_tru (lib/khoiDong.js).
  2. Chép file chính sách mặc định nếu chưa có.
  3. Thử kết nối MySQL, báo rõ nếu không kết nối được.
  4. Bật máy chủ ở cổng 8000, báo rõ nếu cổng đang bị dùng.
  5. Việc chạy định kỳ: dọn file tạm quá 24 giờ (donFileTamQuaHan trong chuc_nang/tao_khoa_hoc/taoKhoaHoc.xuLy.js), chạy ngay một lần lúc khởi động rồi mỗi giờ một lần (Phần 7, C13).
- Việc chạy mỗi phút (Phần 13): chuyển mọi đơn "Chờ thanh toán" quá 30 phút sang "Hết hạn" (chuc_nang/don_hang/donHang.xuLy.js chuyenDonQuaHan), chạy luôn một lần lúc khởi động.
- Thuộc: khung dự án; Phần 7.

#### backend/config.js
- Làm gì: đọc file .env đúng một lần, kiểm bằng Zod. Thiếu biến bắt buộc hoặc sai (ví dụ JWT_SECRET dưới 16 ký tự) thì in dòng nào sai rồi dừng. Gom mọi cấu hình vào một đối tượng config để các file khác dùng. Còn tính sẵn đường dẫn thư mục luu_tru, file chinh_sach.json đang dùng và file mặc định.
- Có thêm hai biến chỉ dùng khi kiểm thử: DUONG_DAN_CHINH_SACH và THU_MUC_LUU_TRU (để kiểm thử không ghi đè file thật).
- Thuộc: khung dự án; Phần 1 và Phần 7 thêm hai biến kiểm thử.

### backend/chuc_nang (mỗi chức năng một thư mục)

Đây là nơi quan trọng nhất khi bị hỏi "chức năng này xử lý ở đâu". Mỗi chức năng một thư mục, tên giống tên thư mục trang ở frontend/src/pages và thư mục thiết kế. Mỗi thư mục có tối đa 4 file, tên <tênChứcNăng>.<việc>.js:
- .duongDan.js: các địa chỉ API của chức năng, viết đủ địa chỉ; cạnh mỗi địa chỉ có chú thích ai được gọi.
- .kiemTra.js: bộ luật Zod kiểm dữ liệu gửi lên. Câu báo lỗi chép đúng nguyên văn đặc tả. Trang frontend có bản kiểm trước giống hệt luật (trong frontend/src/utils), nhưng máy chủ luôn kiểm lại (C6).
- .nhanYeuCau.js: nhận yêu cầu, gọi phần luật, trả kết quả. Phần nhận file bằng multer cũng nằm ở đây. Không có câu SQL.
- .xuLy.js: luật nghiệp vụ theo đặc tả. Không dùng req, res.

Chức năng nào không cần file nào thì không có file đó. Trong file .nhanYeuCau.js và .xuLy.js, trước mỗi chức năng và mỗi bước lớn có khung tiêu đề "CHỨC NĂNG: ...", "BƯỚC <số>: ..." hoặc "DÙNG CHUNG: ..." kèm vài câu giải thích bằng lời thường.

#### chuc_nang/tatCaDuongDan.js
- Làm gì: gom file .duongDan.js của mọi chức năng (app.js gắn file này sau /api). Đặt sẵn việc chặn theo nhóm địa chỉ trước mọi chức năng: /quan-tri chỉ admin, /nguoi-cung-cap chỉ người cung cấp, /ho-so cần đăng nhập. Nhờ vậy cả địa chỉ gõ sai trong nhóm cũng bị chặn (chưa đăng nhập 401, sai vai trò 403).
- Thuộc: khung dự án; mỗi phần gắn thêm chức năng của mình.

#### chuc_nang/khung_trang
- Đường API:
  - GET /api/tai-khoan/toi: người đang xem trang là ai (khách trả { dang_nhap: false }; học viên kèm số khóa trong giỏ; người cung cấp kèm số thông báo chưa đọc).
  - GET /api/danh-muc/menu: menu "Danh mục" ở đầu trang và chân trang.
  - GET /api/cong-thanh-toan/mac-dinh: tên cổng thanh toán mặc định (ví dụ "VNPay") cho chân trang.
  - GET /api/quan-tri/so-cho-xu-ly (chỉ admin): ba con số tròn ở menu khu quản trị.
  - GET /api/kiem-tra-ket-noi: trả { "server": "ok", "database": "ok" } khi máy chủ chạy và kết nối được MySQL.
- File: khungTrang.duongDan.js, khungTrang.nhanYeuCau.js (menu, cổng thanh toán, số tròn và kiểm tra kết nối chỉ đọc database nên gọi thẳng repositories), khungTrang.xuLy.js (thongTinNguoiXem, Phần 3 dùng lại sau khi đăng nhập).
- Bảng: nguoi_dung, gio_hang, thong_bao, danh_muc, khoa_hoc, cong_thanh_toan, bao_cao_khoa_hoc, bao_cao_danh_gia, yeu_cau_rut_tien.
- Thuộc: Phần 1 (C9); khung dự án (kiểm tra kết nối, C6).

#### chuc_nang/chinh_sach
- Đường API: GET /api/chinh-sach, công khai.
- File: chinhSach.duongDan.js, chinhSach.nhanYeuCau.js, chinhSach.xuLy.js (docChinhSach đọc file chinh_sach.json, đánh số các điều 1, 2, 3 theo thứ tự vì file không lưu số).
- Bảng: không, đọc file luu_tru/noi_dung/chinh_sach.json.
- Thuộc: Phần 1. Chừa sẵn: Phần 24 (thêm, sửa, xóa điều) làm thư mục quan_tri_chinh_sach riêng.

#### chuc_nang/dang_ky
- Đường API: POST /api/tai-khoan/dang-ky (chỉ người chưa đăng nhập).
- File:
  - dangKy.kiemTra.js: oGmail, oMatKhau (Phần 3, 4, 5 dùng lại), schemaDangKy (tên 4 đến 30 chữ không dấu và số, Gmail đuôi @gmail.com, mật khẩu đúng 6 chữ số, nhập lại khớp, vai trò chỉ 2 hoặc 3, phải đồng ý).
  - dangKy.nhanYeuCau.js: tạo xong trả 201.
  - dangKy.xuLy.js: kiểm trùng tên, Gmail không phân biệt hoa thường; băm mật khẩu; tạo mã giới thiệu không trùng; thêm nguoi_dung và dòng hoc_vien hoặc nguoi_cung_cap trong một giao dịch.
- Bảng: nguoi_dung, hoc_vien, nguoi_cung_cap.
- Thuộc: Phần 2.

#### chuc_nang/dang_nhap
- Đường API (chỉ người chưa đăng nhập): POST /api/tai-khoan/dang-nhap, POST /api/tai-khoan/xac-nhan-dang-nhap, POST /api/tai-khoan/gui-lai-ma-dang-nhap.
- File:
  - dangNhap.kiemTra.js: schemaDangNhap, schemaXacNhanDangNhap (mã 6 chữ số).
  - dangNhap.nhanYeuCau.js: lấy địa chỉ IP, đặt cookie phiên ava_phien khi đăng nhập xong, đặt cookie tạm ava_cho_xac_nhan khi cần nhập mã.
  - dangNhap.xuLy.js: dangNhap làm đúng thứ tự mục 3.4 (các khung BƯỚC 2 đến BƯỚC 6: kiểm đang bị chặn, so mật khẩu, tài khoản bị khóa, học viên lần đầu thì lưu IP, học viên khác IP thì gửi mã qua Gmail, cuối cùng xóa số lần sai); xacNhanDangNhap (mã hết hạn, sai quá 5 lần, đúng thì lưu IP mới); guiLaiMaDangNhap (chưa đủ 60 giây thì 429); guiMaXacNhan.
- Bảng: nguoi_dung, hoc_vien, xac_minh_ip, gio_hang, thong_bao.
- Thuộc: Phần 3.

#### chuc_nang/dang_xuat
- Đường API: POST /api/tai-khoan/dang-xuat, ai cũng gọi được.
- File: dangXuat.duongDan.js, dangXuat.nhanYeuCau.js (luôn xóa cookie phiên và trả 200, kể cả khi phiên đã hết). Không có luật, không đụng database nên không có file xuLy.
- Thuộc: Phần 3.

#### chuc_nang/quen_mat_khau
- Đường API (chỉ người chưa đăng nhập): POST /api/tai-khoan/quen-mat-khau, POST /api/tai-khoan/gui-lai-ma-dat-lai, POST /api/tai-khoan/dat-lai-mat-khau.
- File:
  - quenMatKhau.kiemTra.js: schemaQuenMatKhau, schemaDatLaiMatKhau.
  - quenMatKhau.nhanYeuCau.js: trả câu báo cho trang.
  - quenMatKhau.xuLy.js: quenMatKhau (luôn trả cùng một câu dù Gmail có hay không, để người lạ không dò được), guiLaiMaDatLai, datLaiMatKhau (mã sai, hết hạn, sai 5 lần thì hủy mã; đúng thì đổi mật khẩu và gỡ tạm chặn đăng nhập).
- Bảng: ma_dat_lai_mat_khau, nguoi_dung.
- Thuộc: Phần 4.

#### chuc_nang/ho_so
- Đường API (cần đăng nhập, cả ba vai trò): GET /api/ho-so, PUT /api/ho-so, POST /api/ho-so/anh-dai-dien.
- File:
  - hoSo.kiemTra.js: schemaCapNhatHoSo (họ tên 2 đến 100 ký tự chỉ chữ và dấu cách, số điện thoại 10 số bắt đầu bằng 0, nghề nghiệp tối đa 100 ký tự, ngày sinh có thật từ 1900). Không có Gmail, gửi kèm thì bỏ qua.
  - hoSo.nhanYeuCau.js: nhanFileAnhDaiDien nhận ảnh bằng multer giữ trong bộ nhớ, ô gửi tên "anh", tối đa 2MB, lỗi đổi thành câu "Ảnh phải là jpg hoặc png, tối đa 2MB".
  - hoSo.xuLy.js: xemHoSo (học viên thêm nghề nghiệp, ngày sinh; người cung cấp thêm cờ "đã đăng khóa"; admin thêm thông tin hợp đồng); capNhatHoSo (học viên đã có đơn thì không được để trống họ tên, số điện thoại; ngày sinh phải trước hôm nay; người cung cấp đã đăng khóa thì không đổi họ tên, số điện thoại); doiAnhDaiDien (kiểm loại thật jpg hoặc png, ghi file mới, cập nhật cột, xóa file cũ).
- Bảng: nguoi_dung, hoc_vien, quan_tri_vien, don_hang, khoa_hoc.
- Thuộc: Phần 5.

#### chuc_nang/doi_mat_khau
- Đường API (cần đăng nhập, cả ba vai trò): POST /api/ho-so/doi-mat-khau/kiem-tra (bước 1), POST /api/ho-so/doi-mat-khau (bước 2).
- File:
  - doiMatKhau.kiemTra.js: schemaMatKhauHienTai, schemaMatKhauMoi.
  - doiMatKhau.xuLy.js: kiemTraMatKhauHienTai (sai 5 lần liên tiếp thì chặn 5 phút, đúng thì ghi nhớ đã qua bước 1 trong 10 phút), doiMatKhau (chưa qua bước 1 thì 409, trùng mật khẩu cũ thì báo dưới ô).
- Bảng: nguoi_dung. Dùng lib/boDem.js, lib/luotDoiTaiKhoan.js.
- Thuộc: Phần 5.

#### chuc_nang/doi_gmail
- Đường API (cần đăng nhập, cả ba vai trò): GET, POST, DELETE /api/ho-so/doi-gmail; POST /api/ho-so/doi-gmail/gui-ma-gmail-cu; POST /api/ho-so/doi-gmail/xac-nhan-gmail-cu.
- File:
  - doiGmail.kiemTra.js: schemaGmailMoi (dùng oGmail của dang_ky); ô mã dùng schemaXacNhanDangNhap của dang_nhap.
  - doiGmail.xuLy.js: xemLuot (đang ở bước nào), guiMaGmailCu (chờ 60 giây, tối đa 5 lần mỗi giờ), xacNhanGmailCu (mã 10 phút, sai 5 lần phải gửi lại), doiGmail (ghi Gmail mới và hủy mã đặt lại mật khẩu, mã xác nhận đăng nhập đang chờ trong một giao dịch), huyDoiGmail.
- Bảng: nguoi_dung, ma_dat_lai_mat_khau, xac_minh_ip. Dùng lib/boDem.js, lib/luotDoiTaiKhoan.js, lib/taoMa6So.js, lib/email.js.
- Thuộc: Phần 5.

#### chuc_nang/lay_anh
- Đường API: GET /api/anh/:thuMuc/:tenFile, công khai.
- File: layAnh.duongDan.js, layAnh.nhanYeuCau.js (trả file ảnh trong luu_tru/anh_bia hoặc luu_tru/anh_dai_dien; chỉ nhận hai thư mục đó và tên file đúng mẫu uuid kèm đuôi .jpg hoặc .png, sai thì 404, chặn luôn kiểu "../" để đọc trộm file khác).
- Bảng: không, chỉ đọc file.
- Thuộc: Phần 5 (C12); Phần 7 dùng lại cho ảnh bìa.

#### chuc_nang/quan_ly_khoa_hoc
- Đường API (chỉ người cung cấp chủ khóa; khóa của người khác hoặc đã xóa trả 404): GET /api/nguoi-cung-cap/khoa-hoc, GET /api/nguoi-cung-cap/khoa-hoc/:id, PUT /api/nguoi-cung-cap/khoa-hoc/:id (nhận dữ liệu tới 20MB, đặt ở app.js), POST /api/nguoi-cung-cap/khoa-hoc/:id/an, POST /api/nguoi-cung-cap/khoa-hoc/:id/dang-lai, DELETE /api/nguoi-cung-cap/khoa-hoc/:id. File tạm dùng lại đường của tao_khoa_hoc.
- File:
  - quanLyKhoaHoc.kiemTra.js: schemaIdKhoaHoc, schemaDangThayDoi (thông tin bước 1 như Phần 7 cộng xoa_anh_bia; bai_hoc là danh sách mong muốn sau khi sửa, bài cũ có id, bài mới không có id, doi_so_thu_tu khi chủ động đổi số; bai_xoa kèm ly_do_xoa tối đa 255 ký tự; trang_thai_luc_mo; cam_ket), schemaDangLai. Dùng lại các mảnh của taoKhoaHoc.kiemTra.js.
  - quanLyKhoaHoc.nhanYeuCau.js: danhSachKhoaCuaToi, chiTietKhoa, dangThayDoi, tuAnKhoa, dangLaiKhoa, xoaKhoa.
  - quanLyKhoaHoc.xuLy.js: danhSachKhoaCuaToi (khóa chưa xóa, mới tạo ở trên, link giới thiệu khi đang bán); chiTietKhoa (bài chưa xóa kèm câu hỏi, các cờ có người mua, có đơn chưa xong trong 24 giờ, có báo cáo chưa xử lý, đổi giá được chưa); tuAnKhoa, dangLaiKhoa (sai trạng thái trả 409); xoaKhoa (ba điều kiện xóa, xóa mềm khóa và bài, bỏ khỏi giỏ hàng, xong giao dịch mới xóa hẳn file); dangThayDoi (trong một giao dịch: kiểm khóa vừa bị admin ẩn hoặc gỡ, so danh sách bài, lý do xóa, giá 24 giờ, file trùng trừ bài chờ xóa; xóa bài, thay file, đổi tên, sửa trắc nghiệm có chấm lượt hết giờ, đổi số thứ tự, thêm bài, sửa thông tin, giá, danh mục, ảnh bìa, đưa khóa đang ẩn về "Đang bán"; ghi lịch sử từng thay đổi; file cũ vào luu_tru/kho_luu_tru).
- Bảng: khoa_hoc, bai_hoc, cau_hoi_bai_tap, danh_muc, lich_su_khoa_hoc, don_hang, chi_tiet_don_hang, bao_cao_khoa_hoc, gio_hang, tien_do_hoc, luot_lam_bai.
- Thuộc: Phần 8.

#### chuc_nang/quan_tri_danh_muc
- Đường API (chỉ admin): GET /api/quan-tri/danh-muc?trang=, POST /api/quan-tri/danh-muc, POST /api/quan-tri/danh-muc/gop, PUT /api/quan-tri/danh-muc/:id, DELETE /api/quan-tri/danh-muc/:id.
- File:
  - quanTriDanhMuc.kiemTra.js: chuanHoaTenDanhMuc (bỏ khoảng trắng thừa, viết hoa chữ đầu mỗi từ, ví dụ "  luyện   thi IELTS " thành "Luyện Thi IELTS"), luật tên 2 đến 50 ký tự gồm chữ, số, dấu cách và + # . / -, schemaTenDanhMuc, schemaGopDanhMuc (ít nhất 2 id không trùng), schemaIdDanhMuc, schemaTrang. Phần 7 dùng lại luật tên khi chọn "Khác".
  - quanTriDanhMuc.nhanYeuCau.js: danhSach, them, doiTen, xoa, gop.
  - quanTriDanhMuc.xuLy.js: layTrang (20 dòng kèm tổng số); them (trùng tên thì 409 "Tên danh mục đã tồn tại"); doiTen (trong giao dịch, được đổi hoa thường của chính nó, không ghi lịch sử khóa học); xoa (chỉ xóa khi không còn khóa nào kể cả khóa đã xóa, còn thì 409 "Danh mục đang có N khóa học"); gop (trong một giao dịch: giữ hoặc tạo danh mục đích, chuyển khóa sang, ghi lịch sử "Quản trị viên gộp danh mục" cho từng khóa, xóa các danh mục nguồn).
- Bảng: danh_muc, khoa_hoc, lich_su_khoa_hoc.
- Thuộc: Phần 6.

#### chuc_nang/tao_khoa_hoc
- Đường API:
  - GET /api/danh-muc (mọi người đã đăng nhập): mọi danh mục cho ô "Danh mục" ở bước 1 (Phần 6 mục 6.6).
  - Chỉ người cung cấp: POST /api/nguoi-cung-cap/file-tam, DELETE /api/nguoi-cung-cap/file-tam, DELETE /api/nguoi-cung-cap/file-tam/:ma_file_tam, POST /api/nguoi-cung-cap/khoa-hoc (nhận dữ liệu tới 20MB, đặt ở app.js).
- File:
  - taoKhoaHoc.kiemTra.js: các mảnh có export để Phần 8 dùng lại (cacOThongTin, kiemDanhMuc, kiemThuTuBai, oTenBai, oSoThuTu, oThoiGianLamBai, oCacCauHoi, oMaFileTam); schemaDangKhoaHoc (thông tin bước 1: tên, mô tả, đúng một danh mục, giá 10.000đ đến 50.000.000đ, ba ô dài không bắt buộc, mã ảnh bìa; 3 đến 50 bài, số thứ tự liền nhau từ 1, bài số 1 không được là trắc nghiệm; bài trắc nghiệm 5 đến 50 câu, 4 lựa chọn, đáp án A B C D, thời gian 1 đến 180 phút; phải tích cam kết), schemaFileTam (các ô gửi kèm file; Phần 8 thêm id_bai_hoc_dang_thay và id_bai_hoc_cho_xoa), schemaMaFileTam, LOAI_FILE_TAM.
  - taoKhoaHoc.nhanYeuCau.js: nhanFileGuiLen nhận file bằng multer ghi thẳng xuống luu_tru/tam/<id người cung cấp>/ (không giữ cả file trong bộ nhớ vì video tới 300MB), tên tạm "tai-<uuid>", lỗi đổi thành câu đúng loại file; xoaFileKhiLoi xóa file vừa nhận khi dữ liệu kèm file sai; luuFileTam, xoaMotFileTam, xoaTatCaFileTam, dangKhoaHoc, tatCaDanhMuc.
  - taoKhoaHoc.xuLy.js, khu "CHỨC NĂNG: TẢI FILE KHI TẠO KHÓA": file tạm nằm ở luu_tru/tam/<id người cung cấp>/<uuid>.<đuôi>, kèm file mô tả <uuid>.json, mã file tạm chính là uuid. nhanFileTam kiểm lần lượt loại thật theo byte đầu, dung lượng, thời lượng video (1 giây đến 6 giờ), hạn mức 5GB (bài đã đăng cộng file tạm đang dùng trên trang), đủ 50 bài chưa, dấu vân tay SHA-256 trùng với bài trên AVA hoặc file khác trên trang chưa (409 "File này đã có trên AVA"); sai bước nào xóa file ngay. Phần 8: thay file một bài thì không tính dung lượng file cũ, file giống hệt file hiện tại báo 409 "File giống hệt file hiện tại"; file của bài đang chờ xóa không tính là trùng, không tính dung lượng hai lần. Có thêm docFileTam, xoaFileTam, xoaTatCaFileTam, donFileTamQuaHan (việc chạy mỗi giờ, xóa file tạm quá 24 giờ theo giờ của file), LUAT_LOAI_FILE.
  - taoKhoaHoc.xuLy.js, khu "CHỨC NĂNG: ĐĂNG KHÓA HỌC": dangKhoaHoc (1. thiếu họ tên hoặc số điện thoại thì 400 THIEU_HO_SO; 2. đọc file tạm của từng bài và ảnh bìa, kiểm trùng dấu vân tay, trùng thì báo số thứ tự bài vi_tri_bai; 3. trong một giao dịch: lấy hoặc tạo danh mục, thêm khóa "Đang bán", thêm từng bài và câu trắc nghiệm, ghi một dòng lịch sử "Đăng khóa học", chuyển file từ chỗ tạm sang video, tai_lieu, anh_bia; lỗi giữa chừng thì trả file về chỗ tạm).
- Bảng: nguoi_dung, danh_muc, khoa_hoc, bai_hoc, cau_hoi_bai_tap, lich_su_khoa_hoc.
- Thuộc: Phần 7 (hạ tầng C13 dọn file tạm). Phần 8 (quan_ly_khoa_hoc) dùng lại khu file tạm, luật kiểm, layDanhMuc, duongDanChinhThuc, loiTrungFile, loiFileTam.

#### chuc_nang/trac_nghiem
- Đường API: GET /api/bai-hoc/:id/trac-nghiem, POST /api/bai-hoc/:id/lam-bai, PUT /api/bai-hoc/:id/lam-bai/cau-tra-loi, POST /api/bai-hoc/:id/lam-bai/nop (chỉ học viên có quyền học).
- File: tracNghiem.xuLy.js có chamLuot (chấm một lượt theo câu đã lưu, câu chưa làm tính sai, điểm làm tròn 2 chữ số bằng tinhDiem, lưu học xong và điểm cao nhất vào tien_do_hoc), layTracNghiem, batDauLamBai, luuCauTraLoi, nopBai; xét quyền bằng xetMoBai của trang học.
- Dùng ở: quanLyKhoaHoc.xuLy.js (chamLuot, khi người cung cấp sửa bài trắc nghiệm); trang học (KhungTracNghiem.jsx).
- Thuộc: Phần 15 (Phần 8 tạo sớm hàm chấm, kế hoạch Phần 8 câu K2).

#### chuc_nang/tao_admin
- Không có đường API; lệnh npm run seed (scripts/seed.js) và lệnh npm test (scripts/kiemThu.js) gọi tới.
- File: taoAdmin.kiemTra.js (schemaAdmin kiểm tên đăng nhập, Gmail, mật khẩu 6 chữ số theo luật của file SQL), taoAdmin.xuLy.js (taoAdmin: trùng thì bỏ qua; tìm số CCCD mẫu và số hợp đồng mẫu kế tiếp chưa dùng, tự tăng từ admin thứ hai; thêm nguoi_dung và quan_tri_vien trong một giao dịch).
- Bảng: nguoi_dung, quan_tri_vien.
- Thuộc: khung dự án (C2).

### backend/constants (hằng số)

Thư mục chứa các giá trị cố định dùng ở nhiều nơi. Đặt riêng để khi đặc tả đổi một con số chỉ cần sửa một chỗ, và để không gõ tay chuỗi trạng thái (gõ sai một dấu là lỗi).

#### constants/nghiepVu.js
- Làm gì: các con số nghiệp vụ chép đúng đặc tả:
  - Chia doanh thu 90% và 60%, hiệu lực link giới thiệu 24 giờ, tạm giữ tiền 7 ngày, hoàn tiền trong 7 ngày nếu tiến độ không quá 30%, đơn hết hạn sau 30 phút (chừa sẵn cho Phần 13, 17, 22).
  - Giá bán 10.000đ đến 50.000.000đ.
  - Số dòng mỗi trang (9 khóa, 20 dòng quản trị, 5, 10, 3, 10, 5 theo C16).
  - Bộ đếm sai mật khẩu: 5 lần chặn 5 phút; theo IP 20 lần trong 15 phút chặn 15 phút; gửi mã tối đa 5 lần một giờ (Phần 3).
  - Mã 6 số: hiệu lực 10 phút, sai tối đa 5 lần, chờ 60 giây mới gửi lại (Phần 3, 4).
  - Ảnh đại diện tối đa 2MB (Phần 5).
  - Tên danh mục 2 đến 50 ký tự (Phần 6).
  - Tạo khóa: video 300MB, tài liệu 20MB, ảnh bìa 2MB, hạn mức 5GB mỗi người cung cấp, 3 đến 50 bài, 5 đến 50 câu, 1 đến 180 phút, độ dài tên và nội dung, giới hạn 20MB cho đường đăng khóa (Phần 7).
  - Thời lượng video 1 giây đến 6 giờ, file tạm hết hạn sau 24 giờ.
- Dùng ở: hầu hết file .xuLy.js và .kiemTra.js trong chuc_nang, lib/boDem.js, repositories.

#### constants/trangThai.js
- Làm gì: các giá trị ENUM (danh sách giá trị cho phép của một cột) chép đúng từng chữ từ file SQL: trạng thái khóa học, bi_an_boi, loại bài học, đáp án A B C D, trạng thái đơn hàng, nguồn bán, nguồn đến của giao dịch, trạng thái rút tiền, loại thông báo, lý do và biện pháp của hai loại báo cáo, 19 hành động của lịch sử khóa học.
- Đang dùng ở Phần 1 đến 7: TRANG_THAI_KHOA_HOC, LOAI_BAI_HOC, DAP_AN, TRANG_THAI_RUT_TIEN, HANH_DONG_LICH_SU. Các nhóm còn lại chừa sẵn cho Phần 8 đến 23.

#### constants/tuDongNghia.js
- Làm gì: NHOM_TU_DONG_NGHIA là 10 nhóm từ đồng nghĩa của ô tìm khóa học (ví dụ nhiếp ảnh, chụp hình, chụp ảnh, photography), các cụm trong một nhóm được coi như nhau khi tìm; SO_BIEN_THE_TOI_DA = 20 là số cách viết tối đa của một từ khóa, kể cả từ khóa gốc. Viết cố định trong code, không có bảng, không có trang quản trị.
- Dùng ở: lib/mauTimKiem.js (moRongTuKhoa), tests/phan_10_danh_sach_khoa_hoc.test.js.
- Thuộc: Phần 10 mục 10.4 (việc riêng sửa ô tìm kiếm, 11/12/2026).

#### constants/vaiTro.js
- Làm gì: VAI_TRO = { ADMIN: 1, HOC_VIEN: 2, NGUOI_CUNG_CAP: 3 }, đúng cột nguoi_dung.vai_tro (C4).
- Dùng ở: middleware/auth.js, chuc_nang/tatCaDuongDan.js, các file .xuLy.js.

### backend/database

#### database/db.js
- Làm gì: tạo nhóm kết nối MySQL (pool, tức một nhóm kết nối mở sẵn dùng chung) bằng mysql2:
  - Bảng mã utf8mb4 để lưu đúng tiếng Việt.
  - Cột tiền trả về số, không trả về chuỗi.
  - Giờ +07:00, mỗi kết nối mới chạy SET time_zone = '+07:00' (C10).
  - Cột ngày (DATE) trả về chuỗi yyyy-mm-dd để không lệch ngày.
- Có hàm withTransaction: chạy nhiều câu SQL trong một giao dịch, lỗi thì hoàn tác hết.
- Thuộc: khung dự án. Mọi file trong repositories dùng file này.

### backend/du_lieu_mac_dinh

Thư mục chứa dữ liệu mặc định được đưa lên GitHub.

#### du_lieu_mac_dinh/chinh_sach.json
- Làm gì: nội dung mặc định của trang Chính sách: số phiên bản, ngày cập nhật và 12 điều (Giới thiệu và phạm vi áp dụng, Tài khoản, Bảo mật thông tin, Quyền của học viên, Thanh toán, Hoàn tiền, Quy định dành cho người cung cấp, Xử lý khóa học vi phạm, Hành vi nghiêm cấm, Xử lý tài khoản vi phạm, Liên hệ hỗ trợ, Cập nhật điều khoản).
- Khi máy chủ bật mà chưa có luu_tru/noi_dung/chinh_sach.json thì chép file này sang. Trang thật đọc bản trong luu_tru (để Phần 24 cho admin sửa mà không đụng bản mặc định).
- Thuộc: Phần 1 (mục 1.3); Phần 24 sẽ sửa bản trong luu_tru.

### backend/lib (thư viện nhỏ tự viết)

Các hàm tiện ích dùng ở nhiều nơi, không chứa luật nghiệp vụ của riêng phần nào.

#### lib/boDem.js
- Làm gì: các bộ đếm lưu trong bộ nhớ máy chủ (Map), khởi động lại máy chủ thì về 0 (C13, C17):
  - dangBiChan: tên đăng nhập hoặc IP có đang bị tạm chặn không.
  - ghiSaiDangNhap: ghi một lần sai, đủ 5 lần liên tiếp theo tên thì chặn tên 5 phút, đủ 20 lần trong 15 phút theo IP thì chặn IP 15 phút.
  - xoaSaiTheoTen: đăng nhập đúng hoặc đặt lại mật khẩu xong thì xóa số lần sai của tên.
  - conGuiDuocMa, ghiDaGuiMa: gửi mã tối đa 5 lần trong 1 giờ, đếm riêng mã xác nhận đăng nhập (theo học viên) và mã đổi Gmail (theo tài khoản).
  - dangBiChanMatKhauHienTai, ghiSaiMatKhauHienTai, xoaSaiMatKhauHienTai: sai mật khẩu hiện tại 5 lần liên tiếp ở trang đổi mật khẩu thì chặn 5 phút, không chặn đăng nhập.
- Dùng ở: dangNhap.xuLy.js, quenMatKhau.xuLy.js, doiMatKhau.xuLy.js, doiGmail.xuLy.js.
- Thuộc: Phần 3 (hạ tầng C13); Phần 4 dùng lại xoaSaiTheoTen; Phần 5 dùng thêm.

#### lib/luotDoiTaiKhoan.js
- Làm gì: nhớ lượt đổi mật khẩu và lượt đổi Gmail đang làm dở trong bộ nhớ máy chủ (C13): đã qua bước 1 chưa, mã 6 số đã băm, số lần nhập sai, lúc gửi mã. Mỗi lượt gắn với đúng phiên đăng nhập đã làm bước 1 (dauPhien băm cookie phiên).
- Dùng ở: doi_mat_khau, doi_gmail (file .nhanYeuCau.js và .xuLy.js).
- Thuộc: Phần 5.

#### lib/chuViet.js
- Làm gì: bảng chữ cái a-z và chữ tiếng Việt có dấu (kể cả đ), hoa và thường. Dùng để kiểm họ tên (ho_so/hoSo.kiemTra.js, Phần 5) và tên danh mục (quan_tri_danh_muc/quanTriDanhMuc.kiemTra.js, Phần 6). Có bản giống hệt ở frontend/src/utils/chuViet.js.
- Thuộc: Phần 5, 6.

#### lib/diaChiIp.js
- Làm gì: chuanHoaIp đổi "::1" và "::ffff:127.0.0.1" thành "127.0.0.1", bỏ "::ffff:" ở đầu IPv4; layIp lấy IP thật của yêu cầu (C4).
- Dùng ở: middleware/auth.js, dangNhap.nhanYeuCau.js, dangNhap.xuLy.js.
- Thuộc: khung dự án.

#### lib/email.js
- Làm gì: guiEmail gửi thư qua Gmail bằng nodemailer. Khi kiểm thử (NODE_ENV=test) không gửi thật mà bỏ thư vào mảng hopThuGia để kiểm thử đọc mã. Thiếu GMAIL_USER hoặc GMAIL_APP_PASSWORD thì báo rõ thiếu dòng nào (C14).
- Dùng ở: dangNhap.xuLy.js (mã xác nhận đăng nhập), quenMatKhau.xuLy.js (mã đặt lại mật khẩu), doiGmail.xuLy.js (mã xác nhận đổi Gmail).
- Thuộc: Phần 3 (hạ tầng C14); Phần 4, 5 dùng lại.

#### lib/httpError.js
- Làm gì: lớp HttpError (lỗi có mã HTTP, câu báo, mã lỗi, lỗi từng ô, trường thêm) và các hàm tắt loi400, loi401, loi403, loi404, loi409, loi413, loi429. File .xuLy.js gặp lỗi thì ném ra, middleware/errorHandler.js đổi thành JSON đúng mẫu { loi, ma, cac_o } (C6).
- Dùng ở: hầu hết file .nhanYeuCau.js, .xuLy.js và middleware.
- Thuộc: khung dự án.

#### lib/khoiDong.js
- Làm gì: taoThuMucLuuTru tạo 8 thư mục con của luu_tru (video, tai_lieu, anh_bia, anh_dai_dien, anh_banner, tam, kho_luu_tru, noi_dung); chepChinhSachMacDinh chép file chính sách mặc định nếu chưa có (không ghi đè bản admin đã sửa); chepBannerMacDinh (Phần 9) chép 3 ảnh banner và tạo banner.json nếu chưa có.
- Dùng ở: server.js, scripts/kiemThu.js.
- Thuộc: khung dự án; Phần 1 thêm việc chép chính sách.

#### lib/loaiFile.js
- Làm gì: nhận biết loại file thật bằng mấy byte đầu, không tin đuôi tên file (C12): JPG bắt đầu FF D8 FF, PNG bắt đầu 89 50 4E 47, PDF bắt đầu "%PDF-", MP4 có chữ "ftyp" ở byte thứ 4. loaiFileTrenDia chỉ đọc 8 byte đầu của file trên đĩa (video có thể tới 300MB).
- Dùng ở: hoSo.xuLy.js (ảnh đại diện), taoKhoaHoc.xuLy.js (video, tài liệu, ảnh bìa).
- Thuộc: Phần 5 (hạ tầng C12); Phần 7 dùng lại.

#### lib/logger.js
- Làm gì: ghi nhật ký ra màn hình kèm giờ và mức (INFO, WARN, ERROR). Quy ước không bao giờ ghi mật khẩu, mã phiên, mã 6 số, khóa VNPay, mật khẩu ứng dụng Gmail, số CCCD (C2).
- Dùng ở: server.js, lib/email.js, lib/khoiDong.js, middleware/errorHandler.js.
- Thuộc: khung dự án.

#### lib/maGioiThieu.js
- Làm gì: sinhMaGioiThieu tạo mã 8 ký tự gồm chữ in hoa và số (ví dụ K7P2QX9M). Nơi gọi tự kiểm trùng.
- Dùng ở: dangKy.xuLy.js (đăng ký), taoAdmin.xuLy.js (seed), tests/troGiup.js.
- Thuộc: khung dự án; Phần 2 dùng khi đăng ký. Mã này sẽ dùng cho link giới thiệu ở Phần 11.

#### lib/mauTimKiem.js
- Làm gì: dựng mẫu tìm "chứa chữ" cho câu LIKE, so sau khi bỏ mọi dấu cách ở cả cột và từ khóa (gõ "laptrinh" ra "Lập trình"):
  - sqlBoDauCach: đoạn SQL bỏ dấu cách của một cột (cột utf8mb4_0900_ai_ci đã tự coi "đ" bằng "d").
  - sqlBoDauCachDoiD: như trên, đổi thêm "đ", "Đ" thành "d", cho cột utf8mb4_unicode_ci (nguoi_dung.ho_ten) vì bảng mã này coi "đ" khác "d".
  - mauChua: mẫu %...% của từ khóa: bỏ mọi khoảng trắng, đổi "đ" thành "d", thoát %, _ và \ để tìm đúng như chữ.
  - moRongTuKhoa: các cách viết của từ khóa theo constants/tuDongNghia.js (từ khóa gốc đứng đầu; thay đúng chỗ chứa một cụm bằng từng cụm cùng nhóm, giữ phần còn lại; chọn cụm dài nhất; tối đa 20 cách).
- Dùng ở: repositories/khoaHocRepository.js (dieuKienLoc, ô tìm khóa học), repositories/nguoiDungRepository.js (layTrangQuanTri, ô tìm Người dùng của khu quản trị, không dùng từ đồng nghĩa).
- Thuộc: Phần 10 mục 10.4, Phần 21 mục 21.3 (việc riêng sửa ô tìm kiếm, 11/12/2026).

#### lib/taoMa6So.js
- Làm gì: taoMa6So tạo mã 6 chữ số ngẫu nhiên gửi qua Gmail.
- Dùng ở: dangNhap.xuLy.js (mã xác nhận đăng nhập), quenMatKhau.xuLy.js (mã đặt lại mật khẩu), doiGmail.xuLy.js (mã xác nhận đổi Gmail).
- Thuộc: Phần 3, 4, 5.

#### lib/token.js
- Làm gì:
  - taoMaPhien, datPhien: tạo mã JWT (có id, vai trò; học viên có thêm IP đã xác nhận) và cất vào cookie ava_phien: httpOnly, SameSite=Lax, hạn 7 ngày (C4).
  - docMaPhien: kiểm chữ ký, hết hạn thì trả null.
  - xoaPhien: xóa cookie khi đăng xuất hoặc bị đẩy ra.
  - datCookieChoXacNhan, docCookieChoXacNhan, xoaCookieChoXacNhan: cookie tạm ava_cho_xac_nhan có chữ ký, sống 10 phút, ghi id học viên và IP mới đang chờ nhập mã (Phần 3).
- Dùng ở: middleware/auth.js, dangNhap.nhanYeuCau.js, dangXuat.nhanYeuCau.js, tests.
- Thuộc: khung dự án; Phần 3 thêm cookie chờ xác nhận.

### backend/luu_tru

- Là gì: nơi lưu mọi file người dùng tải lên (video, tài liệu PDF, ảnh bìa, ảnh đại diện), file tạm lúc tạo khóa, file cũ giữ làm bằng chứng và file chinh_sach.json, banner.json đang dùng, ảnh banner trang chủ. Gồm 8 thư mục con do lib/khoiDong.js tạo. Thư mục này không công khai: file chỉ lấy được qua đường API có kiểm tra (C12). Không đưa file bên trong lên GitHub.
- Thuộc: hạ tầng C12; Phần 5 và Phần 7 ghi file vào đây.

### backend/middleware (lớp kiểm tra trung gian)

#### middleware/auth.js
- Làm gì:
  - docPhien: gắn cho mọi đường. Có cookie ava_phien thì đọc lại dòng nguoi_dung. Tài khoản bị khóa thì xóa cookie và trả 401 TAI_KHOAN_BI_KHOA kèm lý do. Học viên mà IP trong phiên khác hoc_vien.dia_chi_ip thì xóa cookie và trả 401 DANG_NHAP_NOI_KHAC. Đúng thì gắn req.nguoiDung (null là khách).
  - canDangNhap: bắt buộc đã đăng nhập (sai thì 401).
  - canChuaDangNhap: chỉ cho khách (đăng ký, đăng nhập, quên mật khẩu; sai thì 403).
  - canVaiTro(...): chỉ cho các vai trò liệt kê (sai vai trò thì 403).
- Bảng: đọc nguoi_dung, hoc_vien, nguoi_cung_cap, quan_tri_vien.
- Thuộc: khung dự án (C4, C5).

#### middleware/checkOrigin.js
- Làm gì: với mọi yêu cầu POST, PUT, PATCH, DELETE, chỉ nhận khi tiêu đề Origin đúng bằng CLIENT_ORIGIN, sai thì 403 "Yêu cầu không hợp lệ." (chống CSRF, C6).
- Thuộc: khung dự án.

#### middleware/errorHandler.js
- Làm gì: notFound trả 404 cho đường không tồn tại; errorHandler đổi mọi lỗi thành JSON đúng mẫu. File quá cỡ thành 413, JSON hỏng thành 400, lỗi không lường trước thành 500 "Hệ thống đang gặp sự cố, vui lòng thử lại sau." và ghi nhật ký.
- Thuộc: khung dự án.

#### middleware/validate.js
- Làm gì: validate({ body, query, params }) chạy bộ luật Zod. Sai thì trả 400 kèm cac_o (lỗi của từng ô) để trang hiện chữ đỏ dưới đúng ô. Đúng thì để dữ liệu đã làm sạch ở req.validated.
- Thuộc: khung dự án.

### backend/repositories (câu SQL)

Mỗi file chứa câu SQL của một bảng, tên file là <tên bảng>Repository.js; heThongRepository.js và quanTriRepository.js không thuộc riêng bảng nào. Mọi giá trị truyền qua dấu ? (chống chèn mã SQL, C6).

#### repositories/baiHocRepository.js
- Hàm: coMaBamDangDung (có bài nào đang dùng file cùng mã băm chưa, dựa vào cột ma_bam_dang_dung theo C3; bỏ qua các bài chờ xóa), dungLuongDaDung (tổng dung lượng bài đang tính vào hạn mức 5GB), them (thêm một bài), themCauHoi (thêm các câu trắc nghiệm của một bài). Phần 8: timBaiCuaNguoiCungCap, layBaiCuaNguoiCungCap, layTheoKhoa, layCauHoi, capNhat, xoaMem, xoaCauHoi.
- Bảng: bai_hoc, cau_hoi_bai_tap, khoa_hoc.
- Dùng ở: taoKhoaHoc.xuLy.js, quanLyKhoaHoc.xuLy.js.
- Thuộc: Phần 7, 8. Chừa sẵn cho Phần 14, 15.

#### repositories/baoCaoKhoaHocRepository.js
- Hàm: coPhieuChuaXuLy (khóa còn phiếu báo cáo chưa xử lý về phần giới thiệu hoặc về bài nào của khóa).
- Bảng: bao_cao_khoa_hoc, bai_hoc.
- Dùng ở: quanLyKhoaHoc.xuLy.js.
- Thuộc: Phần 8. Chừa sẵn cho Phần 16, 20.

#### repositories/congThanhToanRepository.js
- Hàm: layMacDinh (tên cổng có id = 1).
- Bảng: cong_thanh_toan.
- Thuộc: Phần 1.

#### repositories/danhMucRepository.js
- Hàm: layMenu (danh mục có khóa "Đang bán" chưa xóa, kèm số khóa), layTatCa, layTrangQuanTri (một trang của bảng quản trị, đếm mọi khóa), demTatCa, timTheoTen (so không phân biệt hoa thường và dấu nhờ cách so của cột), khoaTheoIds (khóa dòng trong giao dịch), them, doiTen, xoaTheoIds.
- Bảng: danh_muc, khoa_hoc.
- Dùng ở: khungTrang.nhanYeuCau.js (menu), taoKhoaHoc.nhanYeuCau.js (danh sách cho bước 1), quanTriDanhMuc.xuLy.js, taoKhoaHoc.xuLy.js.
- Thuộc: Phần 1 (menu), Phần 6, Phần 7.

#### repositories/donHangRepository.js
- Hàm: hocVienCoDonHang (học viên đã có đơn nào chưa, để chặn xóa trống họ tên, số điện thoại); khoaCoNguoiMua, khoaCoDonChuaXong (Phần 8); Phần 13: khoaDongHocVien, hetHanDonChoCuaHocVien, chuyenDonQuaHan (mọi đơn, một đơn hoặc đơn của một học viên), themDon, docDeGuiCong, docCoBan, khoaDongDon, doiTrangThai, hoanTat, layLichSu, docChiTiet.
- Bảng: don_hang, chi_tiet_don_hang.
- Thuộc: Phần 5, 8, 13. Chừa sẵn cho Phần 22.

#### repositories/gioHangRepository.js
- Hàm: demTheoHocVien (số khóa trong giỏ, hiện ở biểu tượng giỏ trên đầu trang), xoaTheoKhoaHoc (Phần 8, khi xóa khóa), coTrongGio (Phần 11), xoaKhoaDaXoa, them, xoaMot, xoaHet, gop (Phần 12). Câu lấy khóa trong giỏ kèm tình trạng nằm ở khoaHocRepository.js (layKhoaTrongGio, layKhoaGioTam, tinhTrangTrongGio).
- Bảng: gio_hang.
- Thuộc: Phần 1, 8, 11, 12.

#### repositories/heThongRepository.js
- Hàm: kiemTraKetNoiCsdl (chạy SELECT 1 để thử kết nối), truocHomNay (ngày sinh có trước hôm nay theo đồng hồ MySQL không).
- Dùng ở: server.js, khungTrang.nhanYeuCau.js (kiểm tra kết nối), hoSo.xuLy.js (ngày sinh).
- Thuộc: khung dự án; Phần 5 thêm truocHomNay.

#### repositories/khoaHocRepository.js
- Hàm: nguoiCungCapDaDangKhoa (đã đăng khóa nào chưa, để khóa ô họ tên, số điện thoại), demTheoDanhMuc, khoaTheoDanhMuc (khóa dòng khi gộp), them (thêm khóa mới "Đang bán"), chuyenDanhMuc (khi gộp); layCuaNguoiCungCap, timCuaNguoiCungCap, capNhat (Phần 8).
- Bảng: khoa_hoc, danh_muc, bai_hoc.
- Hàm thẻ khóa công khai (Phần 9, 10): layTheKhoaHoc (dữ liệu thẻ khóa, nhận bộ lọc từ khóa, danh mục, giá, cách sắp, phân trang, cờ "Đã sở hữu"), demKhoaCongKhai (đếm theo bộ lọc). Hai hàm dùng chung điều kiện dieuKienLoc: từ khóa so với tên khóa và tên danh mục qua lib/mauTimKiem.js (bỏ dấu cách, từ đồng nghĩa), nên số đếm luôn khớp danh sách.
- Thuộc: Phần 5, 6, 7, 8, 9, 10. Chừa sẵn cho Phần 11 trở đi.

#### repositories/lichSuKhoaHocRepository.js
- Hàm: ghiLichSu (thêm nhiều dòng lịch sử trong một câu; không bao giờ sửa hay xóa, C15), kiemDoiGia (giá đổi được chưa, tính 24 giờ từ dòng 'Đổi giá' gần nhất bằng NOW(), Phần 8).
- Bảng: lich_su_khoa_hoc.
- Dùng ở: quanTriDanhMuc.xuLy.js (gộp danh mục ghi "Quản trị viên gộp danh mục"), taoKhoaHoc.xuLy.js (đăng khóa ghi "Đăng khóa học"), quanLyKhoaHoc.xuLy.js (mọi thay đổi của Phần 8).
- Thuộc: Phần 6, 7, 8.

#### repositories/luotLamBaiRepository.js
- Hàm: layTheoBai (lượt đang làm của một bài kèm cờ hết giờ tính bằng NOW(), khóa dòng), xoaTheoBai; Phần 15 thêm taoNeuChuaCo, khoaLuot (kèm số giây đã qua), luuMotCau, xoa.
- Bảng: luot_lam_bai, bai_hoc.
- Dùng ở: quanLyKhoaHoc.xuLy.js (sửa hoặc xóa bài trắc nghiệm), trac_nghiem/tracNghiem.xuLy.js.
- Thuộc: Phần 8, 15.

#### repositories/maDatLaiMatKhauRepository.js
- Hàm: giayChoGuiLai (còn mấy giây mới gửi được mã mới), huyMaChuaDung, themMa, khoaMaMoiNhatChuaDung (khóa dòng để hai lần bấm cùng lúc không dùng một mã hai lần, kèm cờ đã quá 10 phút), ghiLanSai, danhDauDaDung. Mọi phép so thời gian dùng NOW() của MySQL (C10).
- Bảng: ma_dat_lai_mat_khau.
- Thuộc: Phần 4.

#### repositories/nguoiDungRepository.js
- Hàm:
  - Đọc: timTheoId (kèm id bảng con và IP đã xác nhận), timTheoTenDangNhapHoacGmail, timDeDangNhap (kèm mật khẩu đã băm), timTheoGmail, docHocVien, layMatKhauDaBam, maGioiThieuDaCo.
  - Ghi: themNguoiDung, themHocVien, themNguoiCungCap, capNhatMatKhau, capNhatThongTin, capNhatGmail, capNhatHocVien, capNhatAnhDaiDien, capNhatDiaChiIp.
- Bảng: nguoi_dung, hoc_vien, nguoi_cung_cap, quan_tri_vien.
- Thuộc: khung dự án, Phần 2, 3, 4, 5, 7.

#### repositories/quanTriRepository.js
- Hàm: demChoXuLy (ba con số cho menu quản trị).
- Bảng: bao_cao_khoa_hoc, bao_cao_danh_gia, yeu_cau_rut_tien.
- Thuộc: Phần 1. Hai bảng báo cáo hiện chưa có dữ liệu thật cho tới Phần 16, 17.

#### repositories/quanTriVienRepository.js
- Hàm: docHopDong (thông tin hợp đồng của chính admin đó), soCccdDaCo, soHopDongDaCo, themQuanTriVien.
- Bảng: quan_tri_vien.
- Thuộc: khung dự án (seed), Phần 5 (xem hợp đồng).

#### repositories/thongBaoRepository.js
- Hàm: demChuaDoc (số thông báo chưa đọc, hiện trên chuông).
- Bảng: thong_bao.
- Thuộc: Phần 1. Chừa sẵn cho Phần 18.

#### repositories/tienDoHocRepository.js
- Hàm: datLaiViTriVideo (thay video: học viên chưa xong bài xem lại từ đầu), luuKetQuaTracNghiem (học xong, giữ điểm cao nhất), layTheoKhoa (tiến độ các bài của một khóa, kèm vị trí xem cũ), ghiLanMo (mở bài; bài tài liệu xong ngay), baiMoGanNhat ("Vào học", "Học đến đây"), khoaDongViTri và capNhatViTri (ghi vị trí video trong giao dịch).
- Bảng: tien_do_hoc.
- Dùng ở: quanLyKhoaHoc.xuLy.js, trac_nghiem/tracNghiem.xuLy.js, chiTietKhoaHoc.xuLy.js, trangHoc.xuLy.js.
- Thuộc: Phần 8, 11, 14, 15 (layDiemCaoNhat).

#### repositories/xacMinhIpRepository.js
- Hàm: ghiMa (thêm hoặc ghi đè mã của học viên, mỗi học viên tối đa một dòng), timTheoHocVien (kèm Gmail, cờ quá 10 phút, số giây chờ gửi lại), tangLanSai, xoaTheoHocVien.
- Bảng: xac_minh_ip, hoc_vien, nguoi_dung.
- Thuộc: Phần 3.

### backend/scripts (lệnh chạy riêng)

#### scripts/kiemThu.js
- Làm gì: lệnh npm test.
  1. Đặt NODE_ENV=test, DB_NAME=ava_test, file chính sách và thư mục lưu file trỏ sang thư mục tạm của máy (ngoài dự án).
  2. Xóa và tạo lại database ava_test từ file SQL (chỉ đổi tên ava thành ava_test khi nạp; database ava không bị đụng).
  3. Tạo admin kiểm thử, tạo các thư mục lưu file tạm.
  4. Chạy lần lượt mọi file *.test.js trong tests.
  5. Xóa thư mục lưu file tạm.
- Thuộc: khung dự án; Phần 1 và Phần 7 thêm phần thư mục tạm.

#### scripts/seed.js
- Làm gì: lệnh npm run seed. Kiểm ba dòng ADMIN_ trong .env, gọi taoAdmin. Đã có tài khoản trùng tên hoặc Gmail thì bỏ qua. Không in mật khẩu hay số CCCD.
- Bảng: ghi nguoi_dung, quan_tri_vien.
- Thuộc: khung dự án (C2).

### backend/tests (kiểm thử backend)

Mỗi phần một file, tên trùng tên file danh sách trong docs/kiem_thu. Mỗi trường hợp tự động là một test, tên bắt đầu bằng mã trường hợp (ví dụ P02-01). Kiểm thử dùng supertest gửi yêu cầu vào app.js, chạy trên database ava_test.

#### tests/duLieuKiemThu.js
- Không phải file kiểm thử. Chứa thông tin admin kiểm thử (lệnh npm test tạo sẵn) và Origin hợp lệ để gửi yêu cầu ghi.

#### tests/troGiup.js
- Không phải file kiểm thử. Hàm tạo nhanh dữ liệu: taoNguoiDung (kèm cookie phiên), cookieAdmin, taoDanhMuc, taoKhoaHoc, taoDonHang (đơn hàng chèn thẳng, đủ ràng buộc của file SQL, Phần 8). Các phần sau dùng lại.

#### tests/khung_kiem_tra_ket_noi.test.js
- Kiểm: GET /api/kiem-tra-ket-noi trả đúng { server, database }; đường không tồn tại trả 404 đúng mẫu lỗi.
- Thuộc: khung dự án.

#### tests/khung_seed.test.js
- Kiểm: seed tạo đúng 1 dòng nguoi_dung vai trò 1 và 1 dòng quan_tri_vien với hợp đồng mẫu; chạy lại thì bỏ qua; admin thứ hai dùng số mẫu tự tăng và Gmail lưu chữ thường.
- Thuộc: khung dự án.

#### tests/phan_01_khung_trang_chinh_sach_loi.test.js
- Kiểm (theo docs/kiem_thu/phan_01): P01-01 đến P01-03 GET /api/tai-khoan/toi cho khách, học viên, người cung cấp; P01-04 tài khoản bị khóa bị đẩy ra ở đường công khai; P01-05 học viên đăng nhập nơi khác bị đẩy ra; P01-07 menu danh mục chỉ gồm danh mục có khóa đang bán; P01-08 tên cổng thanh toán; P01-09 số cho menu quản trị; P01-10 đọc chính sách; P01-11 chép file chính sách mặc định khi chưa có; P01-29 không có ký hiệu bị cấm (C18) trong code.

#### tests/phan_02_dang_ky.test.js
- Kiểm: P02-01 đến P02-14 và P02-16: đăng ký học viên và người cung cấp hợp lệ, mã giới thiệu không trùng, trùng tên và Gmail không phân biệt hoa thường, Gmail lưu chữ thường, để trống, sai định dạng tên, Gmail, mật khẩu, không tích đồng ý, không đăng ký được admin hay vai trò lạ, người đã đăng nhập không đăng ký được, gom nhiều lỗi cùng lúc, thiếu tiêu đề Origin.

#### tests/phan_03_dang_nhap.test.js
- Kiểm: P03-01 đến P03-21: đăng nhập lần đầu, tên không phân biệt hoa thường, để trống, sai tên hoặc mật khẩu cùng một câu, sai 5 lần chặn 5 phút, chặn theo IP, tài khoản bị khóa, học viên đăng nhập từ địa chỉ mới phải xác nhận, nhập đúng mã, phiên nơi cũ bị đẩy ra, mã sai 5 lần, mã hết hạn 10 phút, không có cookie tạm, gửi lại mã trước 60 giây, gửi mã tối đa 5 lần một giờ, người cung cấp và admin không bị hỏi mã, đăng xuất, phiên hết hạn sau 7 ngày. Giả IP bằng tiêu đề X-Forwarded-For.

#### tests/phan_04_quen_mat_khau.test.js
- Kiểm: P04-01 đến P04-12: Gmail có tài khoản, không có tài khoản, tài khoản bị khóa, sai định dạng, bấm gửi lần hai trong 60 giây, đặt lại thành công, mật khẩu mới sai, mã sai và sai đủ 5 lần, mã quá 10 phút, gửi lại mã, gửi lại với Gmail không có, đặt lại mật khẩu gỡ tạm chặn đăng nhập.

#### tests/phan_05_ho_so.test.js
- Kiểm: P05-01 đến P05-10 và P05-13: xem hồ sơ theo vai trò, cập nhật hợp lệ, họ tên, số điện thoại, ngày sinh, nghề nghiệp sai, sửa hồ sơ không đổi được Gmail, học viên có đơn không xóa trống họ tên, người cung cấp đã đăng khóa không đổi họ tên, đổi ảnh đại diện, ảnh sai loại hoặc quá 2MB, đường lấy ảnh chỉ cho hai thư mục, admin không sửa được hợp đồng.

#### tests/phan_05_doi_mat_khau_gmail.test.js
- Kiểm: P05-11, P05-12, P05-19 đến P05-28: đổi mật khẩu đúng và sai, không bỏ qua được bước 1, sai 5 lần thì chặn 5 phút, khách không gọi được, gửi mã tới Gmail hiện tại, đổi Gmail ở cả ba vai trò, mã sai và hết hạn, Gmail mới sai hoặc trùng, tối đa 5 lần gửi mỗi giờ, hủy giữa chừng, hủy các mã đã gửi tới Gmail cũ. Tua giờ bằng đồng hồ giả của node:test.

#### tests/phan_06_quan_tri_danh_muc.test.js
- Kiểm: P06-01 đến P06-11: thêm và chuẩn hóa tên, trùng không phân biệt hoa thường và dấu, tên sai luật, sửa tên, số khóa đếm cả bốn loại, xóa danh mục, gộp vào tên của một danh mục đang tích, gộp thành tên mới, gộp bị từ chối, chỉ admin dùng được, danh sách danh mục cho người đã đăng nhập.

#### tests/phan_07_tao_khoa_hoc.test.js
- Kiểm: P07-01 đến P07-22 và P07-30: tải file tạm hợp lệ, sai loại theo byte đầu, thời lượng ngoài khoảng, dung lượng tối đa, trùng file với bài trên AVA và với file tạm khác, bài đã xóa và khóa bị gỡ không còn chặn, hạn mức 5GB, đủ 50 bài, xóa file tạm, đăng khóa hợp lệ, thiếu họ tên hoặc số điện thoại, lỗi bước 1, số bài và bài số 1, bài trắc nghiệm sai, chưa tích cam kết, mã file tạm không hợp lệ, trùng file lúc đăng, danh mục "Khác", dữ liệu tới 20MB, phân quyền, họ tên bị khóa sau khi đăng khóa đầu, xóa file tạm quá 24 giờ. File mẫu tạo ngay trong bộ nhớ, không có file mẫu trong dự án.

#### tests/phan_08_quan_ly_khoa_hoc.test.js
- Kiểm: P08-01 đến P08-22 và P08-26 đến P08-30: danh sách khóa của mình, không xem hay sửa khóa người khác, chi tiết khóa, sửa thông tin mỗi ô một dòng lịch sử, đổi giá 24 giờ, đơn cũ giữ giá, đổi ảnh bìa và danh mục, thêm bài, đổi tên, đổi thứ tự, thay video (tiến độ), file giống hệt file hiện tại, xóa bài có và không có người mua, 3 đến 50 bài và bài số 1, sửa trắc nghiệm (chấm lượt hết giờ), đăng khi khóa vừa bị admin ẩn hoặc gỡ, đăng khi đang admin ẩn, tự ẩn và đăng lại, xóa khóa bị chặn và xóa được, khóa bị gỡ không thao tác được, dùng lại file của bài chờ xóa, hạn mức không tính hai lần, video của bài mới bị xóa dùng lại được. Đơn hàng, tiến độ, lượt làm bài, phiếu báo cáo và việc admin ẩn, gỡ chèn thẳng vào ava_test.

## B4. Thư mục frontend

Thư mục frontend là giao diện của AVA, viết bằng React 19, tạo bằng Vite, chạy ở cổng 5173. Code nằm trong src và chia theo công dụng:
- api: mọi lời gọi máy chủ, mỗi chức năng một file cùng tên thư mục chức năng ở backend (ví dụ api/dangNhap.js ứng với backend/chuc_nang/dang_nhap).
- components: thành phần giao diện dùng chung từ hai nơi trở lên, chia thư mục theo công dụng (khung_trang, bieu_mau, hop_thoai, nhan, anh, cho_tai, the_khoa_hoc, soan_khoa_hoc, khoi_bao, dieu_huong, noi_dung, he_thong). Mảnh nhiều vai trò cùng dùng (kể cả khách, kể cả phần sau sẽ dùng lại) để thẳng trong thư mục công dụng; mảnh chỉ một vai trò dùng nằm trong thư mục con hoc_vien, nguoi_cung_cap hoặc quan_tri.
- contexts và hooks: dữ liệu và cách xử lý dùng chung (người đang đăng nhập, ô thông báo nhỏ).
- pages: các trang, chia theo vai trò (chung, quan_tri là admin, nguoi_cung_cap là người cung cấp, hoc_vien là học viên), bên trong chia tiếp theo đúng tên thư mục thiết kế. Trong mỗi thư mục trang, ngay bên ngoài chỉ có file trang chính (tên bắt đầu bằng "Trang") và file .css của nó; các file là một phần của trang nằm trong thư mục con cac_phan (luật ở Phần chung C2). Trang dùng chung nhiều vai trò thì trong cac_phan chia tiếp: mảnh dùng chung để ngoài, mảnh của một vai trò vào thư mục hoc_vien, nguoi_cung_cap hoặc quan_tri; riêng trang hồ sơ có thêm một tầng theo tên mục (ví dụ cac_phan/nguoi_cung_cap/vi_rut_tien/).
- router: bảng địa chỉ trang.
- styles: CSS chung.
- utils: hàm thuần (chỉ tính toán, không có giao diện), kèm file kiểm thử vitest.

Chia như vậy để đầu trang, chân trang, khung hồ sơ, khung quản trị chỉ viết một lần (C2), và để tìm trang theo đúng tên thư mục thiết kế.

### Các file nằm thẳng trong frontend

#### frontend/.gitignore
- Làm gì: danh sách file không đưa lên GitHub do Vite tự tạo khi khởi tạo dự án (node_modules, dist, file log, file của trình soạn thảo). Phần lớn trùng với .gitignore ở gốc.

#### frontend/.oxlintrc.json
- Làm gì: cấu hình oxlint cho frontend: bật bộ luật "react" và "oxc", bỏ qua node_modules và dist; báo lỗi nếu dùng hook sai luật, nhắc khi một file .jsx xuất ra thứ khác ngoài component.

#### frontend/CLAUDE.md
- Làm gì: gom các quy tắc của Phần chung dành cho frontend: công nghệ, cấu trúc thư mục, cách chia components, khung dùng chung, giao diện, gọi máy chủ và lỗi, kiểm thử.

#### frontend/index.html
- Làm gì: trang HTML duy nhất của web. Đặt ngôn ngữ tiếng Việt, nạp phông Be Vietnam Pro từ Google Fonts (cỡ 400, 500, 600, 800), có ô div id="root" để React vẽ vào, nạp file src/main.jsx.

#### frontend/package.json
- Làm gì:
  - Các lệnh: npm run dev (chạy Vite), npm run build (dựng bản chạy thật), npm run preview (xem thử bản dựng), npm test (vitest, không có file kiểm thử vẫn tính đạt), npm run lint (oxlint).
  - Thư viện: axios (gọi máy chủ), pdfjs-dist (hiện PDF, chừa sẵn cho Phần 14), react, react-dom, react-router-dom (chuyển trang).
  - Công cụ: @vitejs/plugin-react, oxlint, vite, vitest.

#### frontend/package-lock.json
- npm tự tạo, ghi chính xác bản của từng thư viện. Không sửa tay.

#### frontend/vite.config.js
- Làm gì: cấu hình Vite:
  - Cổng 5173, cổng bận thì báo lỗi chứ không tự đổi (vì đổi cổng thì backend chặn yêu cầu ghi do khác CLIENT_ORIGIN).
  - host: true: mở cho điện thoại cùng wifi (C4).
  - proxy: mọi đường /api chuyển sang http://localhost:8000, kèm địa chỉ thật của máy gửi (xfwd).
  - test: vitest chỉ chạy các file src/**/*.test.js.

#### frontend/dist
- Là gì: bản dựng chạy thật do npm run build tạo ra. Xóa đi cũng được, lần dựng sau tạo lại. Không đưa lên GitHub.

#### frontend/node_modules
- Là gì: thư viện đã cài bằng npm install. Không đưa lên GitHub.

### frontend/src (file gốc)

#### src/main.jsx
- Làm gì: điểm khởi động. Nạp styles/variables.css và styles/base.css, vẽ App vào ô root, bật StrictMode (chế độ React kiểm lỗi kỹ hơn khi lập trình).
- Thuộc: khung dự án.

#### src/App.jsx
- Làm gì: tạo bộ chuyển trang dạng createBrowserRouter (để dùng được useBlocker, hỏi lại khi rời trang ở Phần 7), rồi bọc toàn web theo thứ tự: TuCuonTrang, ThongBaoProvider, AuthProvider, GioHangProvider, BatLoiTrang, AppRouter (ThongBaoProvider bọc ngoài để AuthProvider hiện được "Bạn đã đăng xuất.", Phần 15 sửa nhỏ).
- Thuộc: khung dự án; Phần 1 thêm ThongBaoProvider; Phần 7 đổi sang createBrowserRouter.

### frontend/src/api (gọi máy chủ)

Mọi lời gọi máy chủ đi qua đây. Trang không gọi axios trực tiếp.

#### api/ApiError.js
- Làm gì: lớp lỗi thống nhất: status (mã HTTP), message (câu loi), ma (mã lỗi), cacO (lỗi từng ô), them (các trường khác như ly_do_khoa, vi_tri_bai, giay_cho_gui_lai).
- Thuộc: khung dự án.

#### api/client.js
- Làm gì: tạo axios dùng chung với baseURL '/api' và withCredentials (gửi kèm cookie). Thành công thì trả thẳng dữ liệu. Lỗi thì đổi thành ApiError; lỗi 401 kèm TAI_KHOAN_BI_KHOA hoặc DANG_NHAP_NOI_KHAC thì gọi hàm xử lý "bị đẩy ra" do AuthProvider đăng ký (trừ khi lời gọi có boQuaBiDayRa). Không kết nối được thì câu "Không kết nối được máy chủ, vui lòng thử lại sau."
- Thuộc: khung dự án; Phần 1 thêm xử lý bị đẩy ra.

#### api/chinhSach.js
- Hàm và đường API: layChinhSach (GET /api/chinh-sach).
- Dùng ở: TrangChinhSach.jsx (Phần 1). Cùng tên thư mục backend/chuc_nang/chinh_sach.

#### api/dangKy.js
- Hàm và đường API: dangKy (POST /api/tai-khoan/dang-ky).
- Dùng ở: TrangDangKy.jsx (Phần 2). Cùng tên thư mục backend/chuc_nang/dang_ky.

#### api/dangNhap.js
- Hàm và đường API: dangNhap, xacNhanDangNhap, guiLaiMaDangNhap (POST dưới /api/tai-khoan). Đăng nhập tự xử lý lỗi bị khóa ngay trên trang (boQuaBiDayRa).
- Dùng ở: TrangDangNhap.jsx, TrangXacNhanDangNhap.jsx (Phần 3). Cùng tên thư mục backend/chuc_nang/dang_nhap.

#### api/dangXuat.js
- Hàm và đường API: dangXuat (POST /api/tai-khoan/dang-xuat), tự xử lý lỗi bị khóa (boQuaBiDayRa).
- Dùng ở: AuthProvider.jsx (Phần 3). Cùng tên thư mục backend/chuc_nang/dang_xuat.

#### api/doiMatKhau.js và api/doiGmail.js
- Hàm và đường API: kiemTraMatKhauHienTai, doiMatKhau (POST dưới /api/ho-so/doi-mat-khau); xemLuotDoiGmail, guiMaGmailCu, xacNhanGmailCu, doiGmail, huyDoiGmail (dưới /api/ho-so/doi-gmail).
- Dùng ở: TrangDoiMatKhau.jsx, TrangDoiGmail.jsx (Phần 5). Cùng tên thư mục backend/chuc_nang/doi_mat_khau, doi_gmail.

#### api/hoSo.js
- Hàm và đường API: layHoSo (GET /api/ho-so), capNhatHoSo (PUT /api/ho-so), doiAnhDaiDien (POST /api/ho-so/anh-dai-dien, gửi file trong ô "anh").
- Dùng ở: các file trong pages/chung/ho_so (Phần 5), TrangTaoKhoaHoc.jsx (Phần 7, kiểm thiếu họ tên). Cùng tên thư mục backend/chuc_nang/ho_so.

#### api/khungTrang.js
- Hàm và đường API: layNguoiXem (GET /api/tai-khoan/toi), layMenuDanhMuc (GET /api/danh-muc/menu), layCongThanhToan (GET /api/cong-thanh-toan/mac-dinh), laySoChoXuLy (GET /api/quan-tri/so-cho-xu-ly).
- Dùng ở: AuthProvider.jsx, KhungCongKhai.jsx, KhungQuanTri.jsx (Phần 1). Cùng tên thư mục backend/chuc_nang/khung_trang.

#### api/quanTriDanhMuc.js
- Hàm và đường API: layTrangDanhMuc (GET /api/quan-tri/danh-muc), themDanhMuc (POST), doiTenDanhMuc (PUT /:id), xoaDanhMuc (DELETE /:id), gopDanhMuc (POST /gop).
- Dùng ở: TrangQuanTriDanhMuc.jsx (Phần 6). Cùng tên thư mục backend/chuc_nang/quan_tri_danh_muc.

#### api/quanLyKhoaHoc.js
- Hàm và đường API: layKhoaCuaToi (GET /api/nguoi-cung-cap/khoa-hoc), layChiTietKhoa (GET /:id), dangThayDoi (PUT /:id), tuAnKhoa (POST /:id/an), dangLaiKhoa (POST /:id/dang-lai, gửi cam_ket), xoaKhoa (DELETE /:id).
- Dùng ở: MucQuanLyKhoaHoc.jsx (hồ sơ), TrangQuanLyKhoaHoc.jsx (Phần 8). Cùng tên thư mục backend/chuc_nang/quan_ly_khoa_hoc. File tạm vẫn gọi qua api/taoKhoaHoc.js.

#### api/quenMatKhau.js
- Hàm và đường API: quenMatKhau, guiLaiMaDatLai, datLaiMatKhau (POST dưới /api/tai-khoan).
- Dùng ở: TrangQuenMatKhau.jsx, TrangDatLaiMatKhau.jsx (Phần 4). Cùng tên thư mục backend/chuc_nang/quen_mat_khau.

#### api/taoKhoaHoc.js
- Hàm và đường API: layTatCaDanhMuc (GET /api/danh-muc), guiFileTam (POST /api/nguoi-cung-cap/file-tam, có báo tiến độ phần trăm và nút hủy), xoaFileTam (DELETE /:ma), xoaTatCaFileTam (DELETE), dangKhoaHoc (POST /api/nguoi-cung-cap/khoa-hoc).
- Dùng ở: TrangTaoKhoaHoc.jsx, TrangQuanLyKhoaHoc.jsx và các thành phần trong components/soan_khoa_hoc/nguoi_cung_cap (Phần 7, 8). Cùng tên thư mục backend/chuc_nang/tao_khoa_hoc.

### frontend/src/components (thành phần dùng chung)
Ngày 05/12/2026 các mảnh được xếp lại theo công dụng và vai trò (xem mục "Việc riêng sắp xếp lại thư mục" cuối file). Các mục dưới đây ghi đường dẫn mới; thứ tự các mục giữ như cũ.

#### components/bieu_mau/ONhapChung.jsx và ONhapChung.css
- Làm gì: một ô nhập gồm nhãn, ô, chữ gợi ý hoặc chữ lỗi đỏ bên dưới (lỗi thay chỗ gợi ý).
- Dùng ở: trang đăng ký, đăng nhập, xác nhận đăng nhập, quên mật khẩu, đặt lại mật khẩu, mục thông tin cá nhân và đổi mật khẩu ở hồ sơ, hộp tên danh mục.
- Thuộc: Phần 2 (tạo ra), Phần 3, 4, 5, 6 dùng lại.

#### components/he_thong/ChanTheoVaiTro.jsx
- Làm gì: bộ chặn theo vai trò (C5). Khách vào trang cần đăng nhập thì chuyển sang /dang-nhap?quay_lai=<đường đang mở>. Sai vai trò thì hiện trang 403 ngay tại đường đang mở. Có tùy chọn choKhach (khách vẫn xem được) và khungLoi (bọc trang 403 trong khung công khai, dùng cho khu quản trị).
- Dùng ở: AppRouter.jsx cho /gio-hang, /nguoi-cung-cap/tao-khoa-hoc, /ho-so, /quan-tri.
- Thuộc: Phần 1.

#### components/he_thong/TuCuonTrang.jsx
- Làm gì: khi chuyển trang, địa chỉ có #ten-muc thì cuộn tới phần có id đó (ví dụ /chinh-sach#dieu-1, /ho-so#thong-tin-ca-nhan), không có thì cuộn lên đầu. Phần chưa hiện ngay thì thử lại vài lần. Bấm Quay lại của trình duyệt thì giữ vị trí cũ. Cuộn trước khi trình duyệt vẽ trang mới; bấm neo ngay trong trang thì trượt mượt, đến từ trang khác thì nhảy thẳng; máy bật giảm chuyển động thì không trượt (việc riêng "Chuyển trang mượt").
- Dùng ở: App.jsx (một lần cho toàn web).
- Thuộc: khung dự án; Phần 1 thêm cuộn tới neo.

#### components/he_thong/BatLoiTrang.jsx
- Làm gì: bắt lỗi nặng khi vẽ trang, hiện "Có lỗi xảy ra" và nút "Tải lại trang" thay vì để cả web trắng.
- Dùng ở: App.jsx.
- Thuộc: khung dự án.

#### components/anh/AnhDaiDien.jsx
- Làm gì: ảnh đại diện tròn, có ảnh thì hiện ảnh (lấy qua /api/anh), chưa có thì hiện chữ cái đầu in hoa của họ tên (họ tên trống thì của tên đăng nhập) (C9).
- Dùng ở: DauTrang.jsx, DauTrangQuanTri.jsx, KhungHoSo.jsx, MucThongTinCaNhan.jsx.
- Thuộc: Phần 1; Phần 5 dùng thêm.

#### components/anh/AnhGiuCho.jsx
- Làm gì: thay cho thẻ img với ảnh lấy từ máy chủ. Lúc đang tải có nền màu nhạt (biến --mau-cho) đúng kích thước ảnh; tải xong thì hiện mờ dần; ảnh đã có sẵn trong bộ nhớ trình duyệt thì hiện ngay. Kiểu nằm trong styles/base.css (Phần chung C9, dòng "Chuyển trang").
- Dùng ở: AnhDaiDien.jsx, AnhBiaNho.jsx, TheKhoaHoc.jsx, KhoiBanner.jsx, KhoiThongTinKhoa.jsx, DongKhoaTrongGio.jsx, MucKhoaHocCuaToi.jsx, TheKhoaQuanLy.jsx.
- Thuộc: việc riêng "Chuyển trang mượt" (docs/ke_hoach/chuyen_trang_muot_ke_hoach.md).

#### components/noi_dung/NoiDungChinhSach.jsx và NoiDungChinhSach.css
- Làm gì: dựng nội dung một điều chính sách (chữ thường do admin gõ) thành tiêu đề nhỏ, đoạn văn, danh sách khoản đánh số, gạch đầu dòng. Không dùng dangerouslySetInnerHTML nên admin gõ thẻ HTML chỉ hiện thành chữ (chống XSS).
- Dùng ở: TrangChinhSach.jsx (Phần 1). Chừa sẵn: Phần 24 dùng lại cho khung "Xem trước".

#### components/dieu_huong/PhanTrang.jsx và PhanTrang.css
- Làm gì: dòng "Hiển thị a-b trên N <đơn vị> (20 dòng mỗi trang)" và các nút "Trước", số trang, "Sau" dưới bảng.
- Dùng ở: TrangQuanTriDanhMuc.jsx (Phần 6). Chừa sẵn: các bảng quản trị Phần 19 đến 23.

#### components/hop_thoai/HopThoai.jsx và HopThoai.css
- Làm gì: hộp thoại dùng chung có lớp tối phủ trang, tiêu đề, nội dung, hàng nút. Bấm "Hủy", phím Esc hoặc bấm ra ngoài đều đóng (trừ khi đang gửi). Có kiểu "gon" cho các hộp của trang tạo khóa, "rong" cho hộp xem bài trắc nghiệm; Phần 15 thêm nutX (nút ✕ góc phải) và chiDongBangNut (Esc và bấm ra ngoài không đóng).
- Dùng ở: TrangQuanTriDanhMuc.jsx, HopTenDanhMuc.jsx (Phần 6); TrangTaoKhoaHoc.jsx, Buoc2BaiHoc.jsx (Phần 7).

#### components/khung_trang/ChanTrang.jsx và ChanTrang.css
- Làm gì: chân trang chuẩn lấy từ màn Trang chủ (C9): logo, câu "Học từng bài, mỗi ngày tiến thêm một bước.", ba biểu tượng mạng xã hội; cột "Danh mục" (tối đa 5 danh mục nhiều khóa đang bán nhất); cột "Về chúng tôi" ("Về AVA" mở /chinh-sach#dieu-1, "Chính sách và điều khoản"); cột "Hỗ trợ" (avahotro@gmail.com); khối "Liên hệ hỗ trợ"; dòng cuối có năm hiện tại (không có dòng "Thanh toán an toàn qua ...", Phần chung C9).
- Dùng ở: KhungCongKhai.jsx, tức mọi trang có chân trang.
- Thuộc: Phần 1.

#### components/khung_trang/DauTrang.jsx và DauTrang.css
- Làm gì: đầu trang công khai bốn kiểu theo người xem (C9):
  - Khách: logo, nút "Danh mục" (menu xổ), "Khóa học nổi bật", "Chính sách", ô tìm kiếm, giỏ hàng, "Đăng nhập", "Đăng ký".
  - Học viên: thay "Đăng nhập", "Đăng ký" bằng ảnh đại diện; menu "Hồ sơ cá nhân", "Khóa học của tôi", "Lịch sử đơn hàng", "Đăng xuất"; giỏ có số khóa.
  - Người cung cấp: thêm "Tạo khóa học", chuông có số chưa đọc, không có giỏ; menu "Hồ sơ cá nhân", "Quản lý khóa học", "Rút tiền", "Đăng xuất".
  - Admin: không giỏ, không chuông; menu "Trang quản trị", "Hồ sơ", "Đăng xuất".
  - Ô tìm kiếm: gõ rồi Enter mở /khoa-hoc?tu_khoa=...; ô trống thì không làm gì.
  - Màn nhỏ dưới 1024px thì gom menu vào nút ba gạch.
- Dùng ở: KhungCongKhai.jsx.
- Thuộc: Phần 1. Chừa sẵn: bấm chuông mở bảng thông báo do Phần 18 làm.

#### components/khung_trang/quan_tri/DauTrangQuanTri.jsx và DauTrangQuanTri.css
- Làm gì: đầu trang gọn có logo, nhãn "Quản trị", ảnh đại diện với menu "Trang quản trị", "Hồ sơ", "Đăng xuất".
- Dùng ở: KhungQuanTri.jsx và TrangHoSo.jsx (khi admin xem hồ sơ).
- Thuộc: Phần 1; Phần 5 dùng thêm.

#### components/khung_trang/KhungCongKhai.jsx và KhungCongKhai.css
- Làm gì: khung đầu trang + nội dung + chân trang. Lúc mở thì gọi API lấy menu danh mục và tên cổng thanh toán (lỗi mạng thì để trống phần dữ liệu, trang vẫn dùng được). Nhớ danh mục của lần tải gần nhất để khi khung bị dựng lại (đi qua hồ sơ, trang học) menu và chân trang có chữ ngay (việc riêng "Chuyển trang mượt"). Dùng làm route cha (nội dung là Outlet) hoặc bọc trực tiếp.
- Dùng ở: AppRouter.jsx (bọc /, /chinh-sach, /gio-hang, /nguoi-cung-cap/tao-khoa-hoc, trang 404), ChanTheoVaiTro.jsx (trang 403 ở khu quản trị), TrangHoSo.jsx (học viên, người cung cấp).
- Thuộc: Phần 1.

#### components/khung_trang/KhungHoSo.jsx và KhungHoSo.css
- Làm gì: khung trang hồ sơ: tiêu đề "Hồ sơ cá nhân", menu trái có thẻ ảnh đại diện, tên, nhãn vai trò, các mục theo vai trò, nút "Đăng xuất". Mục được tô là mục ứng với neo đang mở. "Đổi mật khẩu", "Đổi Gmail" mở trang riêng.
  - Học viên: Thông tin cá nhân, Đổi mật khẩu, Đổi Gmail, Khóa học của tôi, Tiến độ học, Lịch sử đơn hàng.
  - Người cung cấp: Thông tin cá nhân, Đổi mật khẩu, Đổi Gmail, Quản lý khóa học, Ví, Rút tiền.
  - Admin: Thông tin cá nhân, Thông tin hợp đồng, Đổi mật khẩu, Đổi Gmail.
- Dùng ở: TrangHoSo.jsx.
- Thuộc: Phần 5.

#### components/khung_trang/quan_tri/KhungQuanTri.jsx và KhungQuanTri.css
- Làm gì: khung khu quản trị: đầu trang "Quản trị" và menu dọc 8 mục (Khóa học, Báo cáo khóa học, Báo cáo đánh giá, Người dùng, Danh mục, Đơn hàng, Yêu cầu rút tiền, Chính sách), không có chân trang. Ba mục có số tròn, đọc lại mỗi lần chuyển mục; số bằng 0 thì không hiện.
- Dùng ở: AppRouter.jsx cho mọi đường /quan-tri/...
- Thuộc: Phần 1.

#### components/khung_trang/KhungTaiKhoan.jsx và KhungTaiKhoan.css
- Làm gì: khung hai cột của các trang tài khoản: cột xanh bên trái (logo, câu lớn, câu nhỏ, năm), cột phải là thẻ trắng chứa form. Không có đầu trang, chân trang. Có thêm thành phần DongBao (dòng báo trong thẻ: đỏ cho lỗi, vàng để nhắc, xanh khi gửi lại mã thành công, xanh nhạt để thông tin).
- Dùng ở: TrangDangKy, TrangDangNhap, TrangXacNhanDangNhap, TrangQuenMatKhau, TrangDatLaiMatKhau, TrangDoiMatKhau, TrangDoiGmail.
- Thuộc: Phần 2; Phần 3, 4 dùng lại và thêm DongBao; Phần 5 dùng lại.

#### components/khung_trang/Logo.jsx
- Làm gì: logo AVA (hình vẽ và chữ), bấm về trang chủ ở mọi trang (C9).
- Dùng ở: DauTrang, DauTrangQuanTri, ChanTrang, KhungTaiKhoan.
- Thuộc: Phần 1.

#### components/soan_khoa_hoc/nguoi_cung_cap (thành phần dùng chung của trang tạo khóa và trang quản lý khóa)
Ngày 30/11/2026 (Phần 8 đợt 2) các file này chuyển từ pages/nguoi_cung_cap/tao_khoa_hoc/cac_phan sang đây vì trang quản lý khóa dùng lại; ONhapTaoKhoaHoc.jsx đổi tên thành ONhapKhoaHoc.jsx, TrangTaoKhoaHoc.css thành SoanKhoaHoc.css (kế hoạch Phần 8 câu K1).

##### components/soan_khoa_hoc/nguoi_cung_cap/ThanhBuoc.jsx
- Làm gì: thanh hai bước "1. Thông tin khóa học", "2. Bài học". Ở bước 1 thì bước 2 mờ kèm ổ khóa; ở bước 2 bấm bước 1 để quay lại. Trang quản lý truyền soBai thì hiện "2. Bài học (N)"; có onSangBuoc2 thì ở bước 1 bấm được bước 2.
- Thiết kế: thiet_ke/tao_khoa_hoc/buoc_1.html, buoc_2_chua_du_3_bai.html; thiet_ke/quan_ly_khoa_hoc/buoc_1_*.html. Thuộc: Phần 7, 8.

##### components/soan_khoa_hoc/nguoi_cung_cap/Buoc1ThongTinKhoaHoc.jsx
- Làm gì: bước 1: tên khóa, mô tả, danh mục (có "Khác" để gõ tên mới), giá bán (tự thêm dấu chấm ngăn nghìn), ảnh bìa, ba ô "Bạn sẽ học được gì", "Yêu cầu trước khi học", "Dành cho ai". Nút "Tiếp tục" kiểm bước 1 rồi sang bước 2; có lỗi thì cuộn tới ô lỗi đầu tiên. Phần 8 thêm chiXem (mọi ô mờ, không sửa được), tiepTucMo, huyMo.
- Thành phần: ONhapKhoaHoc, ChonAnhBia.
- Thiết kế: thiet_ke/tao_khoa_hoc/buoc_1.html, buoc_1_bao_loi.html; thiet_ke/quan_ly_khoa_hoc/buoc_1_bi_go_chi_xem.html. Thuộc: Phần 7, 8.

##### components/soan_khoa_hoc/nguoi_cung_cap/ChonAnhBia.jsx
- Làm gì: ô ảnh bìa: xem trước, tên file, dung lượng, "Chọn ảnh" hoặc "Đổi ảnh", "Xóa ảnh". Chọn ảnh là gửi lên máy chủ làm file tạm ngay (loại "Ảnh bìa"). Ảnh bìa đang có của khóa (Phần 8) chỉ hiện ảnh và dung lượng.
- Gọi: api/taoKhoaHoc.js (guiFileTam, xoaFileTam). Thành phần: ONhapKhoaHoc. Thuộc: Phần 7, 8.

##### components/soan_khoa_hoc/nguoi_cung_cap/Buoc2BaiHoc.jsx
- Làm gì: bước 2: danh sách bài theo số thứ tự (nhãn loại bài), nút thêm bài, sửa, xóa (hộp "Xóa bài học này?"), nút "Đăng" mở hộp cam kết (HopCamKet). Bài bị máy chủ báo lỗi thì viền đỏ. Bấm "Xóa" ở bài 1 khi bài 2 là trắc nghiệm thì hiện dải đỏ (bài số 1 phải là video hoặc tài liệu). Trang quản lý khóa (Phần 8) truyền thêm: chuNho "Quản lý khóa học", nhãn trạng thái cạnh tên khóa, giuToiThieu (còn đúng 3 bài thì nút "Xóa" mờ, rê chuột thấy "Khóa học cần ít nhất 3 bài. Hãy thêm bài mới trước khi xóa."), canLyDo (hộp xóa có ô "Lý do xóa" bắt buộc, tối đa 255 ký tự), chiXem (khóa bị gỡ, mọi nút mờ).
- Thành phần: HopThoai, HopCamKet, ONhapKhoaHoc.
- Thiết kế: thiet_ke/tao_khoa_hoc/buoc_2_chua_du_3_bai.html, buoc_2_hop_dang.html, thiet_ke/quan_ly_khoa_hoc/buoc_2_*.html. Thuộc: Phần 7, 8.

##### components/soan_khoa_hoc/nguoi_cung_cap/HopCamKet.jsx
- Làm gì: hộp không tiêu đề có ô tích cam kết bản quyền; tích rồi mới bấm được "Đăng". Đang gửi thì không đóng được.
- Dùng ở: Buoc2BaiHoc.jsx (đăng khóa, đăng thay đổi), KhoiAnXoaKhoaHoc.jsx (đăng lại khóa tự ẩn). Thuộc: Phần 7, 8.

##### components/soan_khoa_hoc/nguoi_cung_cap/ManSoanBai.jsx
- Làm gì: màn "Thêm bài học" và "Sửa bài học": tên bài, số thứ tự, loại bài (Video, Tài liệu, Trắc nghiệm; khi sửa thì ô loại bài mờ), file hoặc khu soạn trắc nghiệm. "Lưu bài học" chỉ giữ bài trong trang rồi về bước 2; "Hủy" và "Quay lại" về bước 2 không lưu (file vừa tải bị xóa). Trang quản lý khóa (Phần 8) truyền thêm: chữ "Khóa học" trên đường dẫn vị trí, nhãn trạng thái cạnh "Khóa: <tên khóa>", câu đổi bài học thử dưới ô "Số thứ tự" (chỉ khi sửa bài), id bài đang thay file và các bài chờ xóa (gửi kèm file tạm).
- Thành phần: ONhapKhoaHoc, ChonFileBai, SoanTracNghiem.
- Thiết kế: thiet_ke/tao_khoa_hoc/them_bai_*.html, thiet_ke/quan_ly_khoa_hoc/sua_bai_doi_bai_hoc_thu.html. Thuộc: Phần 7, 8.

##### components/soan_khoa_hoc/nguoi_cung_cap/ChonFileBai.jsx
- Làm gì: ô "File video" hoặc "File tài liệu": kiểm trước ở trình duyệt (đuôi, dung lượng), video còn được phát thử trong thẻ video ẩn để đọc thời lượng và biết có phát được không; rồi gửi lên ngay, có thanh tiến độ và nút hủy. Hiện lỗi đúng câu: sai loại file, quá 300MB, không phát được, file đã có trên AVA.
- Phần 8: nút ghi "Thay file" khi sửa bài; gửi kèm id bài đang thay file (máy chủ báo "File giống hệt file hiện tại") và id các bài chờ xóa.
- Gọi: api/taoKhoaHoc.js (guiFileTam, xoaFileTam). Thành phần: ONhapKhoaHoc.
- Thiết kế: them_bai_video.html, them_bai_video_qua_300mb.html, them_bai_video_khong_phat_duoc.html, them_bai_tai_lieu_sai_loai_file.html, them_bai_file_da_co.html. Thuộc: Phần 7.

##### components/soan_khoa_hoc/nguoi_cung_cap/SoanTracNghiem.jsx
- Làm gì: ô "Thời gian làm bài (phút)", các câu hỏi tự đánh số, mỗi câu bốn lựa chọn A, B, C, D và nút tròn chọn đáp án đúng, "+ Thêm câu hỏi" (tối đa 50), nút xóa một câu. Hiện lỗi dưới từng câu.
- Thành phần: ONhapKhoaHoc.
- Thiết kế: them_bai_trac_nghiem.html, them_bai_trac_nghiem_bao_loi.html. Thuộc: Phần 7 (đợt 3).

##### components/soan_khoa_hoc/nguoi_cung_cap/ONhapKhoaHoc.jsx
- Làm gì: một ô của form khóa học: nhãn (kèm dấu * nếu bắt buộc và chữ nhỏ bên cạnh), ô nhập, chữ lỗi đỏ rồi chữ gợi ý, cuối cùng là dòng cảnh báo (câu đổi bài học thử, Phần 8).
- Dùng ở: mọi file trong components/soan_khoa_hoc/nguoi_cung_cap. Thuộc: Phần 7.

##### components/nhan/NhanTrangThaiKhoa.jsx và NhanTrangThaiKhoa.css
- Làm gì: nhãn trạng thái khóa theo chữ của Phần chung C11 (hàm chuTrangThaiKhoaHoc): xanh khi đang bán, xám khi bị ẩn, đỏ nhạt khi bị gỡ; lon là cỡ to ở đầu trang quản lý.
- Dùng ở: TheKhoaQuanLy.jsx, TrangQuanLyKhoaHoc.jsx. Thuộc: Phần 8.

##### components/soan_khoa_hoc/nguoi_cung_cap/SoanKhoaHoc.css
- Làm gì: kiểu của mọi thành phần trong components/soan_khoa_hoc/nguoi_cung_cap và phần đầu trang (đường dẫn vị trí, tiêu đề) của trang tạo khóa, trang quản lý khóa. Hai trang đều nạp file này.
- Thuộc: Phần 7, 8.

### frontend/src/constants

#### constants/vaiTro.js
- Làm gì: VAI_TRO (1, 2, 3) khớp backend, và TEN_VAI_TRO là chữ hiện trên nhãn: "Quản trị viên", "Học viên", "Người cung cấp khóa học".
- Dùng ở: AppRouter, DauTrang, KhungHoSo, TrangHoSo, TrangDangKy, các hàm kiểm.
- Thuộc: khung dự án; Phần 1 thêm TEN_VAI_TRO.

### frontend/src/contexts (dữ liệu dùng chung)

#### contexts/authContext.js
- Làm gì: tạo AuthContext (hộp chứa người đang đăng nhập). Tách riêng file để oxlint không nhắc.

#### contexts/AuthProvider.jsx
- Làm gì: lúc mở web gọi GET /api/tai-khoan/toi để biết người xem là ai (nguoiDung = null là khách; dangTai = true khi chưa biết). Đăng ký với client.js hàm "bị đẩy ra": xóa người dùng và chuyển về /dang-nhap kèm câu báo qua state. Có hàm dangXuat (gọi API đăng xuất rồi về trang chủ) dùng ở mọi nút "Đăng xuất". Có taiLai và setNguoiDung để trang khác cập nhật.
- Dùng ở: App.jsx; mọi nơi gọi useAuth.
- Thuộc: khung dự án; Phần 1 và Phần 3 bổ sung.

#### contexts/thongBaoContext.js
- Làm gì: tạo ThongBaoContext (hộp chứa hàm hiện ô thông báo nhỏ).

#### contexts/ThongBaoProvider.jsx và ThongBaoProvider.css
- Làm gì: ô thông báo nhỏ ở giữa, phía trên, ngay dưới đầu trang, kiểu xanh khi thành công, kiểu đỏ khi lỗi, tự tắt sau 5 giây (C9). Vì nằm ngoài các trang nên gọi trước khi chuyển trang vẫn hiện ở trang mới.
- Dùng ở: App.jsx.
- Thuộc: Phần 1.

### frontend/src/hooks

#### hooks/useAuth.js
- Làm gì: lấy { nguoiDung, setNguoiDung, dangTai, taiLai, dangXuat } từ AuthContext.
- Dùng ở: gần như mọi trang và khung.

#### hooks/useDemNguoc.js
- Làm gì: đếm ngược số giây còn lại tới một mốc, cập nhật mỗi giây.
- Dùng ở: TrangXacNhanDangNhap.jsx (Phần 3), TrangDatLaiMatKhau.jsx (Phần 4), TrangDoiGmail.jsx (Phần 5) cho nút "Gửi lại mã".

#### hooks/useHoiKhiRoiTrang.js
- Làm gì: khi đang có dữ liệu chưa lưu: đóng tab hoặc tải lại thì trình duyệt tự hỏi; bấm liên kết trong web thì trả blocker để trang hiện hộp "Rời trang?". Chuyển trang có state.boQuaHoiRoiTrang (đăng xuất, bị đẩy ra, đăng xong) thì không hỏi.
- Dùng ở: TrangTaoKhoaHoc.jsx (Phần 7), TrangQuanLyKhoaHoc.jsx (Phần 8).

#### hooks/useThongBao.js
- Làm gì: lấy hàm hienThongBao(chu, loai).
- Dùng ở: các trang cần báo "Đã cập nhật thông tin", "Đã xóa danh mục", "Đã đăng khóa học"...

### frontend/src/pages (các trang)

#### pages/quan_tri
- Chứa trang của admin. Hiện mới có quan_tri_danh_muc (Phần 6). Chừa sẵn cho Phần 19 đến 24.
- pages/quan_tri/.gitkeep: file rỗng giữ thư mục, nay không cần nữa.

##### pages/quan_tri/quan_tri_danh_muc/TrangQuanTriDanhMuc.jsx và TrangQuanTriDanhMuc.css
- Trang: /quan-tri/danh-muc (trong khung quản trị).
- Làm gì: bảng danh mục sắp theo tên, 20 dòng mỗi trang, mỗi dòng có tên, số khóa, nút sửa, xóa; nút "Thêm danh mục"; chế độ gộp (tích nhiều danh mục, giữ dấu tích qua các trang, rồi đặt tên mới). Xóa có hộp hỏi lại. Lỗi hiện bằng ô thông báo đỏ.
- Gọi: api/quanTriDanhMuc.js.
- Thành phần: HopThoai, PhanTrang, HopTenDanhMuc.
- Thiết kế: thiet_ke/quan_tri_danh_muc/danh_muc.html, danh_muc_gop.html.
- Thuộc: Phần 6.

##### pages/quan_tri/quan_tri_danh_muc/cac_phan/HopTenDanhMuc.jsx
- Làm gì: hộp có một ô tên danh mục, dùng chung cho "Thêm danh mục", "Sửa tên danh mục" và "Gộp danh mục". Kiểm trước bằng utils/kiemTraDanhMuc.js; máy chủ báo trùng thì hiện chữ đỏ dưới ô.
- Thành phần: HopThoai, ONhapChung.
- Thuộc: Phần 6.

#### pages/chung
- Chứa trang dùng chung nhiều vai trò hoặc ai cũng vào được (trang lỗi, chính sách, tài khoản, hồ sơ).
- pages/chung/.gitkeep: file rỗng giữ thư mục, nay không cần nữa.

##### pages/chung/chinh_sach_loi/TrangChinhSach.jsx và TrangChinhSach.css
- Trang: /chinh-sach (có đầu trang, chân trang).
- Làm gì: gọi GET /api/chinh-sach, hiện tiêu đề, ngày "Cập nhật lần cuối", mục lục các điều và từng điều có neo #dieu-<số>. Có nút "Lên đầu trang".
- Gọi: api/chinhSach.js (layChinhSach).
- Thành phần: NoiDungChinhSach; định dạng ngày bằng utils/dinhDang.js.
- Thiết kế: thiet_ke/chinh_sach_loi/chinh_sach_dieu_khoan.html.
- Thuộc: Phần 1.

##### pages/chung/chinh_sach_loi/TrangLoi.jsx và TrangLoi.css
- Trang: hiện tại chỗ với mọi địa chỉ không tồn tại (404) hoặc khi sai vai trò (403).
- Làm gì: số lỗi lớn, tiêu đề ("Bạn không có quyền truy cập" hoặc "Không tìm thấy trang"), câu giải thích và nút "Về trang chủ".
- Dùng ở: AppRouter.jsx, ChanTheoVaiTro.jsx.
- Thiết kế: thiet_ke/chinh_sach_loi/loi_403.html, loi_404.html.
- Thuộc: Phần 1.

##### pages/chung/dang_ky/TrangDangKy.jsx và TrangDangKy.css
- Trang: /dang-ky (khung tài khoản, không có chân trang).
- Làm gì: form tên đăng nhập, Gmail, mật khẩu, nhập lại, chọn vai trò (Học viên hoặc Người cung cấp), ô đồng ý chính sách. Ô mật khẩu chỉ nhận chữ số, tối đa 6. Kiểm trước bằng utils/kiemTraDangKy.js, máy chủ báo lỗi thì hiện dưới đúng ô. Xong thì báo "Đăng ký thành công, vui lòng đăng nhập." và chuyển sang /dang-nhap. Người đã đăng nhập mở trang này thì về trang chủ.
- Khác thiết kế theo đặc tả 2.3: ô đồng ý mặc định không tích, vai trò mặc định chưa chọn.
- Gọi: api/dangKy.js (dangKy).
- Thành phần: KhungTaiKhoan, ONhapChung.
- Thiết kế: thiet_ke/dang_ky/ (4 màn).
- Thuộc: Phần 2.

##### pages/chung/dang_nhap/TrangDangNhap.jsx và TrangDangNhap.css
- Trang: /dang-nhap, nhận ?quay_lai=<đường nội bộ> và ?tu=mua (khung tài khoản).
- Làm gì: form tên đăng nhập và mật khẩu. Kiểm trước hai ô. Câu báo khi bị đẩy ra (tài khoản bị khóa, đăng nhập nơi khác) đến qua state.cauBao và hiện thành dòng đỏ phía trên nút. Có ?tu=mua thì hiện dòng vàng nhắc. Máy chủ trả can_xac_nhan thì chuyển sang /xac-nhan-dang-nhap; không thì chuyển sang trang theo utils/trangSauDangNhap.js. Có liên kết "Quên mật khẩu" và "Đăng ký".
- Gọi: api/dangNhap.js (dangNhap).
- Thành phần: KhungTaiKhoan, DongBao, ONhapChung; utils/thoiGianChoGuiLaiMa.js, utils/trangSauDangNhap.js.
- Thiết kế: thiet_ke/dang_nhap/ (12 màn đăng nhập và từ nút Mua).
- Thuộc: Phần 3.

##### pages/chung/dang_nhap/TrangXacNhanDangNhap.jsx và TrangXacNhanDangNhap.css
- Trang: /xac-nhan-dang-nhap.
- Làm gì: hiện Gmail đã che (ví dụ a***@gmail.com), ô nhập mã 6 số, nút xác nhận, nút "Gửi lại mã" có đếm ngược 60 giây. Gmail và mốc đếm ngược lấy từ state, không có thì lấy từ sessionStorage (tải lại trang vẫn còn), cả hai đều không có thì về /dang-nhap. Đúng mã thì vào trang như đăng nhập bình thường.
- Gọi: api/dangNhap.js (xacNhanDangNhap, guiLaiMaDangNhap).
- Thành phần: KhungTaiKhoan, DongBao, ONhapChung; hooks/useDemNguoc.js; utils/thoiGianChoGuiLaiMa.js.
- Thiết kế: thiet_ke/dang_nhap/xac_nhan_dang_nhap.html.
- Thuộc: Phần 3.

##### pages/chung/ho_so/TrangHoSo.jsx và TrangHoSo.css
- Trang: /ho-so (cần đăng nhập, cả ba vai trò).
- Làm gì: gọi GET /api/ho-so rồi ghép các mục theo vai trò trong KhungHoSo. Học viên và người cung cấp dùng khung công khai (có chân trang); admin dùng đầu trang "Quản trị" (không chân trang). TrangHoSo.css chứa kiểu chung của mọi mục hồ sơ.
- Tạm: các mục của phần sau (Khóa học của tôi, Tiến độ học; Ví, Rút tiền) mới có khung và tiêu đề, Phần 14, 17 sẽ thay bằng mục thật. Mục "Lịch sử đơn hàng" của học viên là cac_phan/hoc_vien/lich_su_don_hang/MucLichSuDonHang.jsx (Phần 13).
- Thành phần: KhungCongKhai, DauTrangQuanTri, KhungHoSo, MucThongTinCaNhan, MucHopDong, MucQuanLyKhoaHoc.
- Thiết kế: thiet_ke/ho_so/ (6 màn).
- Thuộc: Phần 5.

##### pages/chung/ho_so/cac_phan/MucThongTinCaNhan.jsx
- Mục: /ho-so#thong-tin-ca-nhan.
- Làm gì: thẻ ảnh đại diện có nút đổi ảnh (kiểm trước loại và cỡ 2MB, gửi lên ngay); các ô tên đăng nhập (chỉ xem), họ tên, Gmail (chỉ xem), số điện thoại; học viên thêm nghề nghiệp, ngày sinh dạng dd/mm/yyyy. Người cung cấp đã đăng khóa thì ô họ tên, số điện thoại bị khóa. Nút "Lưu" và "Hủy". Lưu xong báo "Đã cập nhật thông tin" và cập nhật tên ở đầu trang.
- Gọi: api/hoSo.js (capNhatHoSo, doiAnhDaiDien).
- Thành phần: AnhDaiDien, ONhapChung; utils/kiemTraHoSo.js.
- Thuộc: Phần 5.

##### pages/chung/doi_mat_khau/TrangDoiMatKhau.jsx
- Trang: /doi-mat-khau (cần đăng nhập, cả ba vai trò).
- Làm gì: bước 1 nhập mật khẩu hiện tại, bước 2 nhập mật khẩu mới hai lần; xong về trang chủ kèm "Đổi mật khẩu thành công". Tải lại trang thì về bước 1.
- Gọi: api/doiMatKhau.js.
- Thành phần: KhungTaiKhoan, DongBao, ONhapChung; utils/kiemTraHoSo.js (kiemTraMatKhauMoi).
- Thiết kế: không có màn riêng, theo khung trang đăng nhập. Thuộc: Phần 5.

##### pages/chung/doi_gmail/TrangDoiGmail.jsx
- Trang: /doi-gmail (cần đăng nhập, cả ba vai trò).
- Làm gì: bước 1 gửi mã tới Gmail hiện tại và nhập mã, bước 2 nhập Gmail mới; xong về trang chủ kèm "Đổi Gmail thành công". Tải lại trang vẫn ở đúng bước; "Quay lại hồ sơ" thì hủy lượt.
- Gọi: api/doiGmail.js.
- Thành phần: KhungTaiKhoan, DongBao, ONhapChung, KhoiCho; hooks/useDemNguoc.js; utils/kiemTraDangKy.js (kiemTraGmail).
- Thiết kế: không có màn riêng, theo khung trang đăng nhập và trang xác nhận đăng nhập. Thuộc: Phần 5.

##### pages/chung/ho_so/cac_phan/quan_tri/thong_tin_hop_dong/MucHopDong.jsx
- Mục: /ho-so#thong-tin-hop-dong (chỉ admin).
- Làm gì: hiện số CCCD, ngày cấp, nơi cấp, số hợp đồng, ngày bắt đầu làm; chỉ xem, không sửa.
- Dữ liệu từ GET /api/ho-so (bảng quan_tri_vien).
- Thuộc: Phần 5.

##### pages/chung/ho_so/cac_phan/nguoi_cung_cap/quan_ly_khoa_hoc/MucQuanLyKhoaHoc.jsx
- Mục: /ho-so#quan-ly-khoa-hoc (chỉ người cung cấp).
- Làm gì: nút "+ Tạo khóa học mới" mở /nguoi-cung-cap/tao-khoa-hoc; thiếu họ tên hoặc số điện thoại thì nút mờ kèm dòng nhắc. Bên dưới là thẻ các khóa chưa xóa của mình, mới tạo ở trên (Phần 8).
- Gọi: api/quanLyKhoaHoc.js (layKhoaCuaToi). Thành phần: TheKhoaQuanLy.
- Thuộc: Phần 7, 8.

##### pages/chung/ho_so/cac_phan/nguoi_cung_cap/quan_ly_khoa_hoc/TheKhoaQuanLy.jsx
- Làm gì: một thẻ khóa: ảnh bìa nhỏ (chưa có thì khối màu trang trí), tên, nhãn trạng thái, "N bài, giá", "Lý do: ..." khi khóa bị admin ẩn, hệ thống ẩn hoặc bị gỡ, nút "Quản lý khóa học" mở /nguoi-cung-cap/khoa-hoc/:id, nút "Sao chép link giới thiệu" (chỉ khóa đang bán, chép xong đổi thành "Đã sao chép" trong 2 giây; khóa khác thì nút mờ kèm "Chỉ khóa đang bán mới có link giới thiệu").
- Thành phần: NhanTrangThaiKhoa; utils/quanLyKhoaHoc.js, utils/saoChepChu.js. Kiểu ở TrangHoSo.css.
- Thiết kế: thiet_ke/ho_so/ho_so_nguoi_cung_cap.html. Thuộc: Phần 8.

##### pages/chung/quen_mat_khau/TrangQuenMatKhau.jsx và TrangQuenMatKhau.css
- Trang: /quen-mat-khau (khung tài khoản).
- Làm gì: ô Gmail, nút gửi mã. Gửi xong luôn chuyển sang /dat-lai-mat-khau kèm Gmail và đếm ngược (dù Gmail có tài khoản hay không).
- Gọi: api/quenMatKhau.js (quenMatKhau).
- Thành phần: KhungTaiKhoan, ONhapChung; utils/thoiGianChoGuiLaiMa.js.
- Thiết kế: thiet_ke/quen_mat_khau/quen_mat_khau.html.
- Thuộc: Phần 4.

##### pages/chung/quen_mat_khau/TrangDatLaiMatKhau.jsx và TrangDatLaiMatKhau.css
- Trang: /dat-lai-mat-khau.
- Làm gì: hiện dòng "Nếu Gmail này đã đăng ký, mã xác nhận đã được gửi", ô mã 6 số, mật khẩu mới, nhập lại, nút "Gửi lại mã" có đếm ngược, liên kết "Nhập lại Gmail". Xong báo "Đặt lại mật khẩu thành công, vui lòng đăng nhập" và về trang chủ. Không có Gmail trong state và sessionStorage thì về /quen-mat-khau.
- Gọi: api/quenMatKhau.js (datLaiMatKhau, guiLaiMaDatLai).
- Thành phần: KhungTaiKhoan, DongBao, ONhapChung; hooks/useDemNguoc.js; utils/thoiGianChoGuiLaiMa.js.
- Thiết kế: thiet_ke/quen_mat_khau/dat_lai_mat_khau.html.
- Thuộc: Phần 4.

#### pages/nguoi_cung_cap (trang của người cung cấp)
- Hiện có tao_khoa_hoc (Phần 7), quan_ly_khoa_hoc (Phần 8). Chừa sẵn cho Phần 18 (trang Thông báo).

##### pages/nguoi_cung_cap/quan_ly_khoa_hoc/TrangQuanLyKhoaHoc.jsx và TrangQuanLyKhoaHoc.css
- Trang: /nguoi-cung-cap/khoa-hoc/:id (chỉ người cung cấp chủ khóa, có đầu trang và chân trang). Khóa của người khác hoặc đã xóa: trang 404.
- Làm gì: trang "mẹ" giữ mọi thay đổi trong trình duyệt cho tới khi bấm "Đăng" ở bước 2; một đường dẫn có ba màn: bước 1, bước 2 và màn thêm hoặc sửa bài.
  - Mở trang thì xóa mọi file tạm cũ, đọc chi tiết khóa và hồ sơ; hiện đường dẫn vị trí "Hồ sơ / Quản lý khóa học / Khóa học", thanh bước có số bài (bấm "2. Bài học (N)" làm giống "Tiếp tục"), tiêu đề "Quản lý khóa học" kèm nhãn trạng thái, khung "Lý do: ...", bước 1 điền sẵn và khối Ẩn, Xóa.
  - "Tiếp tục" kiểm bước 1 như trang tạo khóa, thêm luật giá chỉ đổi 1 lần mỗi 24 giờ.
  - Bước 2: thêm, sửa (đổi tên, số thứ tự, thay file, sửa trắc nghiệm), xóa bài (bài cũ vào danh sách chờ xóa kèm lý do). "Đăng" gửi PUT /api/nguoi-cung-cap/khoa-hoc/:id; xong báo "Đã đăng thay đổi" và về /ho-so#quan-ly-khoa-hoc; khóa vừa bị admin ẩn hoặc gỡ thì báo lỗi rồi về hồ sơ; trùng file, file tạm không còn thì tô đỏ đúng bài; lỗi bước 1 thì về bước 1.
  - Có thay đổi chưa đăng mà rời trang thì hỏi "Rời trang?" ("Các thay đổi chưa đăng sẽ bị mất.").
  - Ẩn, đăng lại chỉ đổi trạng thái, các ô giữ nguyên; xóa xong về /ho-so#quan-ly-khoa-hoc kèm "Đã xóa khóa học".
  - Khóa bị gỡ, hoặc hồ sơ thiếu họ tên, số điện thoại (kèm dòng nhắc "Cập nhật hồ sơ"): chỉ xem.
- Gọi: api/quanLyKhoaHoc.js, api/taoKhoaHoc.js (layTatCaDanhMuc, xoaFileTam, xoaTatCaFileTam), api/hoSo.js (layHoSo).
- Thành phần: HopThoai, TrangLoi, và từ components/soan_khoa_hoc/nguoi_cung_cap: ThanhBuoc, Buoc1ThongTinKhoaHoc, Buoc2BaiHoc, ManSoanBai, NhanTrangThaiKhoa; KhoiAnXoaKhoaHoc; hooks/useHoiKhiRoiTrang.js; utils/quanLyKhoaHoc.js, utils/soanKhoaHoc.js.
- Thiết kế: thiet_ke/quan_ly_khoa_hoc/ (10 màn). Thuộc: Phần 8.

##### pages/nguoi_cung_cap/quan_ly_khoa_hoc/cac_phan/KhoiAnXoaKhoaHoc.jsx
- Làm gì: khối "Quản lý khóa học" dưới bước 1. Hàng "Ẩn khóa học": đang bán thì nút "Ẩn khóa học" (ẩn ngay), tự ẩn thì nút "Đăng" (hộp cam kết), admin ẩn, hệ thống ẩn, bị gỡ thì nút mờ. Hàng "Xóa khóa học": hộp "Xóa khóa học này?"; không xóa được thì nút mờ kèm một dòng lý do; bị gỡ thì mờ, không có dòng.
- Thành phần: HopThoai, HopCamKet; utils/quanLyKhoaHoc.js (lyDoKhongXoa).
- Thiết kế: buoc_1_dang_ban.html, buoc_1_tu_an.html, buoc_1_admin_an.html, buoc_1_hop_xoa_khoa.html, buoc_1_bi_go_chi_xem.html. Thuộc: Phần 8.
- pages/nguoi_cung_cap/.gitkeep: file rỗng giữ thư mục, nay không cần nữa.

##### pages/nguoi_cung_cap/tao_khoa_hoc/TrangTaoKhoaHoc.jsx
- Trang: /nguoi-cung-cap/tao-khoa-hoc (chỉ người cung cấp, có đầu trang và chân trang).
- Làm gì: trang "mẹ" giữ toàn bộ dữ liệu đang tạo trong trình duyệt cho tới khi bấm "Đăng". Một đường dẫn nhưng có ba màn: bước 1, bước 2 và màn thêm hoặc sửa bài.
  - Mở trang thì xóa mọi file tạm cũ của người này, đọc hồ sơ (thiếu họ tên hoặc số điện thoại thì không cho tạo), đọc danh sách danh mục.
  - Đang có dữ liệu mà rời trang thì hỏi lại.
  - Bấm "Đăng": gửi POST /api/nguoi-cung-cap/khoa-hoc; máy chủ báo trùng file hoặc file tạm không còn thì tô đỏ đúng bài; xong báo "Đã đăng khóa học" và về /ho-so#quan-ly-khoa-hoc.
  - Kiểu nằm ở components/soan_khoa_hoc/nguoi_cung_cap/SoanKhoaHoc.css (dùng chung với trang quản lý khóa).
- Gọi: api/hoSo.js, api/taoKhoaHoc.js.
- Thành phần: HopThoai, và từ components/soan_khoa_hoc/nguoi_cung_cap: ThanhBuoc, Buoc1ThongTinKhoaHoc, Buoc2BaiHoc, ManSoanBai; hooks/useHoiKhiRoiTrang.js, useThongBao; utils/soanKhoaHoc.js.
- Thiết kế: thiet_ke/tao_khoa_hoc/ (11 màn).
- Thuộc: Phần 7.

- Các phần của trang (ThanhBuoc, Buoc1ThongTinKhoaHoc, ChonAnhBia, Buoc2BaiHoc, ManSoanBai, ChonFileBai, SoanTracNghiem, ONhapKhoaHoc) nay nằm ở components/soan_khoa_hoc/nguoi_cung_cap, xem mục components.

#### pages/hoc_vien
- Có dat_hang_thanh_toan/ (Phần 13: TrangThongTinDonHang, TrangKetQuaThanhToan, TrangChiTietDonHang và cac_phan). Giỏ hàng (Phần 12) đặt ở pages/chung/gio_hang vì khách cũng dùng. Còn chừa cho trang học (Phần 14), trắc nghiệm (Phần 15), đánh giá (Phần 16).

### frontend/src/router

#### router/AppRouter.jsx
- Làm gì: bảng địa chỉ trang (C7). Xem bảng địa chỉ trang ở Phần C. Có ba nhóm:
  - Nhóm trong KhungCongKhai (có đầu trang, chân trang): / (trang chủ, Phần 9), /chinh-sach, /gio-hang (Phần 12: khách và học viên; người cung cấp và admin thấy 403), /thong-tin-don-hang, /don-hang/:id (Phần 13: chỉ học viên), /thanh-toan/ket-qua (Phần 13: trang tự xét người xem), /nguoi-cung-cap/tao-khoa-hoc, /nguoi-cung-cap/khoa-hoc/:id (Phần 8), và mọi địa chỉ lạ thì 404.
  - Nhóm trang học (Phần 14), KhungCongKhai có lựa chọn khongChanTrang (đầu trang công khai, không chân trang): /khoa-hoc/:id/hoc/:idBai.
  - Nhóm trang tài khoản (không đầu trang công khai, không chân trang): /dang-ky, /dang-nhap, /xac-nhan-dang-nhap, /quen-mat-khau, /dat-lai-mat-khau.
  - /ho-so (trang tự chọn khung theo vai trò).
  - Nhóm /quan-tri trong KhungQuanTri: /quan-tri tự chuyển sang /quan-tri/khoa-hoc; /quan-tri/danh-muc là trang thật; 7 mục còn lại tạm chỉ có tiêu đề (Phần 19 đến 24 thay).
- Thuộc: khung dự án; mỗi phần thêm đường của mình.

### frontend/src/styles

#### styles/variables.css
- Làm gì: biến màu và phông dùng chung cho toàn web (màu xanh chủ đạo, màu cam số tròn, màu lỗi, phông Be Vietnam Pro...). Muốn đổi màu cả web thì sửa ở đây.
- Thuộc: khung dự án; các phần thêm biến khi cần.

#### styles/base.css
- Làm gì: CSS chung cho toàn web: đặt lại kích thước hộp, phông, màu nền, kiểu nút chính, nút sáng, hộp trắng, nhãn, số tròn, khung nội dung, ảnh đại diện, logo...
- Thuộc: khung dự án; Phần 1 và các phần sau bổ sung.

### frontend/src/utils (hàm thuần và kiểm thử vitest)

Hàm thuần là hàm chỉ nhận vào và trả ra, không có giao diện, nên kiểm thử tự động được bằng vitest (C2).

#### utils/chuViet.js
- Bảng chữ tiếng Việt có dấu, giống hệt backend/lib/chuViet.js. Dùng ở kiemTraHoSo.js (Phần 5), kiemTraDanhMuc.js (Phần 6).

#### utils/dinhDang.js và dinhDang.test.js
- Hàm: dinhDangTien (1250000 thành "1.250.000đ"), dinhDangNgay ("12/10/2026"), dinhDangNgayGio ("21/11/2026 00:30"), dinhDangMaDon (AVA-yymmdd-nnnn), chuTrangThaiKhoaHoc, chuBienPhapBaoCaoKhoaHoc, chuBienPhapBaoCaoDanhGia, chuNguonDen (chữ hiển thị theo C11), layChuCaiDau, tenHienThi. Mọi ngày tính theo giờ Việt Nam.
- Đang dùng trên trang: dinhDangNgay, dinhDangNgayGio (Phần 13), layChuCaiDau, tenHienThi, dinhDangTien và chuTrangThaiKhoaHoc (Phần 8). Mã đơn ở Phần 13 do máy chủ dựng sẵn (backend/lib/maDon.js); dinhDangMaDon và các hàm còn lại mới có kiểm thử, chừa sẵn cho Phần 19, 20, 22.
- Kiểm thử: P01-24 tiền, P01-25 ngày và ngày giờ, P01-26 mã đơn, P01-27 chữ trạng thái.
- Thuộc: khung dự án và Phần 1.

#### utils/dungNoiDungChinhSach.js và dungNoiDungChinhSach.test.js
- Hàm: dungNoiDungChinhSach đổi chữ một điều thành các khối (tiêu đề nhỏ dòng "## ...", đoạn văn, khoản "1. ...", gạch đầu dòng "- ...", gạch con và đoạn thụt vào) theo luật gõ ở Phần 24 mục 24.4.
- Kiểm thử: khoản đánh số có gạch con và đoạn thụt vào; tiêu đề nhỏ, đoạn nối dòng, gạch đầu dòng và "1.000" không phải khoản.
- Dùng ở: NoiDungChinhSach.jsx. Thuộc: Phần 1 (Phần 24 dùng lại).

#### utils/kiemTraDangKy.js và kiemTraDangKy.test.js
- Hàm: kiemTraGmail (dùng lại ở hồ sơ), kiemTraDangKy (trả lỗi từng ô, cùng câu với máy chủ).
- Kiểm thử: dữ liệu hợp lệ, để trống mọi ô báo đủ 6 câu, sai định dạng như màn dang_ky_sai_dinh_dang.html.
- Thuộc: Phần 2.

#### utils/kiemTraDanhMuc.js và kiemTraDanhMuc.test.js
- Hàm: chuanHoaTenDanhMuc, kiemTraTenDanhMuc, câu TEN_DANH_MUC_SAI (cùng luật máy chủ; luật không trùng tên chỉ máy chủ kiểm).
- Kiểm thử: chuẩn hóa tên, tên đúng và sai luật.
- Dùng ở: HopTenDanhMuc.jsx, soanKhoaHoc.js. Thuộc: Phần 6.

#### utils/kiemTraHoSo.js và kiemTraHoSo.test.js
- Hàm: chuanHoaHoTen, ngayHienThiSangLuu ("15/03/2004" thành "2004-03-15"), ngayLuuSangHienThi, homQua, kiemTraThongTin, kiemTraMatKhauMoi.
- Kiểm thử: đổi ngày qua lại, để trống được nhận, báo đúng câu từng ô, họ tên chỉ nhận chữ tiếng Việt, mật khẩu mới.
- Thuộc: Phần 5.

#### utils/thoiGianChoGuiLaiMa.js
- Hàm: luuLuotCho, docLuotCho, xoaLuotCho. Nhớ Gmail và mốc hết đếm ngược "Gửi lại mã" trong sessionStorage (bộ nhớ của tab trình duyệt) để tải lại trang vẫn còn. Hai khóa riêng: ava_cho_xac_nhan (Phần 3) và ava_dat_lai_mat_khau (Phần 4).
- Không có file kiểm thử (vì dùng sessionStorage của trình duyệt).
- Thuộc: Phần 3, 4.

#### utils/phanTrang.js và phanTrang.test.js
- Hàm: cacSoTrang (từ 7 trang trở xuống hiện hết, nhiều hơn thì hiện trang đầu, trang cuối, các trang quanh trang đang xem, chỗ lược hiện "..."), moTaPhanTrang ("Hiển thị 1-13 trên 13 danh mục (20 dòng mỗi trang)").
- Dùng ở: PhanTrang.jsx. Thuộc: Phần 6.

#### utils/quanLyKhoaHoc.js và quanLyKhoaHoc.test.js
- Hàm: laDangBan, laTuAn, laBiGo, baiTuMayChu (bài đã có trên AVA sang dạng bài trên trang), kiemTraBuoc1Sua (thêm luật giá 24 giờ), canhBaoBaiHocThu (câu đổi bài học thử), taoDuLieuSua (dữ liệu gửi khi đăng thay đổi), lyDoKhongXoa (câu dưới nút xóa khóa), duongAnhBia (đường /api/anh của ảnh bìa), thongTinTuMayChu, anhBiaTuMayChu (đổi chi tiết khóa sang dữ liệu bước 1).
- Kiểm thử: bài đã có trên AVA, câu đổi bài học thử, giá 24 giờ, dữ liệu gửi khi đăng thay đổi, trạng thái, câu không xóa được, dữ liệu bước 1, ảnh bìa đang có.
- Dùng ở: TheKhoaQuanLy.jsx, TrangQuanLyKhoaHoc.jsx, KhoiAnXoaKhoaHoc.jsx. Thuộc: Phần 8.

#### utils/saoChepChu.js
- Hàm: saoChepChu chép chữ vào bộ nhớ tạm; không có navigator.clipboard (mở web qua wifi bằng http) thì dùng cách cũ. Không có kiểm thử vì cần trình duyệt.
- Dùng ở: TheKhoaQuanLy.jsx. Thuộc: Phần 8.

#### utils/soanKhoaHoc.js và soanKhoaHoc.test.js
- Hàm thuần của trang tạo khóa: các hằng số và câu báo (giống backend), kiểm bước 1, kiểm bài, kiểm từng câu trắc nghiệm, chèn bài vào số đã có thì các bài sau dời xuống, xóa bài thì dồn lên, đổi số thứ tự, định dạng giá khi gõ, thời lượng, dung lượng, so tên danh mục "Khác" với danh mục có sẵn, dựng dữ liệu gửi khi đăng.
- Kiểm thử: 22 trường hợp (chèn, xóa, sửa bài; bước 1 hợp lệ và lỗi; danh mục "Khác"; lỗi từ máy chủ; tên bài; ô giá; thời lượng; dung lượng; dữ liệu gửi; bài trắc nghiệm hợp lệ, biên, thời gian, dưới 5 câu, lỗi từng câu; bài số 1 không được là trắc nghiệm; nhãn loại bài).
- Thuộc: Phần 7.

#### utils/trangSauDangNhap.js và trangSauDangNhap.test.js
- Hàm: trangSauDangNhap(quay_lai, vai trò). quay_lai hợp lệ (đường nội bộ bắt đầu bằng đúng một "/") thì về đó; không thì admin về /quan-tri/khoa-hoc, người cung cấp về /ho-so#quan-ly-khoa-hoc, học viên về trang chủ. Loại "//trang-la.vn", "/\trang-la.vn" và ký tự điều khiển (chống chuyển hướng sang trang lạ, C5).
- Kiểm thử: quay_lai nội bộ hợp lệ, không có quay_lai, loại mọi đường không bắt đầu bằng đúng một "/".
- Thuộc: Phần 3.

## B5. Thư mục database

Thư mục chỉ có một file SQL, là nguồn chuẩn cho tên bảng, tên cột và các giá trị cho phép. Tách riêng để cả backend, kiểm thử và GitHub Actions cùng nạp một file.

### database/AVA_CSDL_18-11.sql
- Làm gì: tạo database ava (bảng mã utf8mb4) và 23 bảng kèm khóa ngoại, ràng buộc CHECK, ràng buộc không trùng. Có sẵn một dòng cong_thanh_toan (id 1, "VNPay"). File đã đúng, không sửa (C2). Kiểm thử nạp file này vào database ava_test.
- 23 bảng và phần dùng:

| Bảng | Lưu gì | Phần đang dùng (đã làm) | Phần sẽ dùng thêm |
| --- | --- | --- | --- |
| nguoi_dung | Tài khoản chung: tên đăng nhập, họ tên, Gmail, số điện thoại, mật khẩu đã băm, vai trò, mã giới thiệu, ảnh đại diện, cờ khóa và lý do khóa | Khung, Phần 1 đến 5, 7 | 11, 21 |
| quan_tri_vien | Thông tin hợp đồng của admin (CCCD, ngày cấp, nơi cấp, số hợp đồng, ngày bắt đầu) | Khung (seed), Phần 5 | 19 đến 24 (ghi admin xử lý) |
| hoc_vien | Phần riêng của học viên: nghề nghiệp, ngày sinh, địa chỉ IP đã xác nhận | Phần 2, 3, 5 | 12 đến 16 |
| nguoi_cung_cap | Phần riêng của người cung cấp: ngân hàng, số tài khoản, chủ tài khoản | Phần 2, 7 | 17 |
| ma_dat_lai_mat_khau | Mã 6 số đặt lại mật khẩu đã băm, lúc gửi, số lần sai, đã dùng | Phần 4 | |
| xac_minh_ip | Mã xác nhận đăng nhập từ IP mới, IP mới, lúc gửi, số lần sai | Phần 3 | |
| danh_muc | Tên danh mục khóa học | Phần 1, 6, 7 | 9, 10 |
| khoa_hoc | Khóa học: tên, mô tả, ảnh bìa, giá, ba ô dài, trạng thái, bị ẩn bởi ai, lý do ẩn, đã xóa, ngày tạo | Phần 1, 5, 6, 7 | 8 đến 22 |
| bai_hoc | Bài học: tên, số thứ tự, loại, file, dung lượng, thời lượng, mã băm, thời gian làm bài, đã xóa, không chặn mã băm | Phần 7 | 8, 11, 14, 15, 19 |
| cau_hoi_bai_tap | Câu hỏi trắc nghiệm: nội dung, 4 lựa chọn, đáp án đúng | Phần 7 | 8, 15, 19 |
| gio_hang | Khóa học trong giỏ của học viên | Phần 1 (đếm), 8 (xóa khi xóa khóa), 11 (cờ đã có trong giỏ), 12 | 12 |
| cong_thanh_toan | Tên cổng thanh toán | Phần 1 | 13 |
| don_hang | Đơn hàng: tổng tiền, trạng thái, lúc gửi cổng, ngày tạo | Phần 5 (kiểm có đơn), 8, 9, 10, 11, 12 (đọc), 13 | 13, 22 |
| chi_tiet_don_hang | Từng khóa trong đơn: giá, nguồn bán, tỷ lệ chia, đã hoàn tiền | 8 đến 12 (đọc), 13 | 13, 17, 22 |
| giao_dich_thanh_toan | Sổ kết quả thanh toán từ cổng: nguồn đến, mã kết quả, số tiền, chữ ký hợp lệ | 13 | 13 |
| tien_do_hoc | Tiến độ từng bài của học viên: vị trí xem, đã học xong, điểm cao nhất | Chưa | 14, 15 |
| luot_lam_bai | Lượt làm bài trắc nghiệm đang dở | Chưa | 15 |
| yeu_cau_rut_tien | Yêu cầu rút tiền của người cung cấp | Phần 1 (đếm "Chờ duyệt") | 17, 23 |
| thong_bao | Thông báo cho người cung cấp | Phần 1 (đếm chưa đọc) | 18, 19, 21, 23 |
| danh_gia | Đánh giá sao và nhận xét của học viên | Chưa | 11, 16, 20 |
| bao_cao_danh_gia | Phiếu báo cáo một đánh giá vi phạm | Phần 1 (đếm) | 16, 20 |
| bao_cao_khoa_hoc | Phiếu báo cáo khóa hoặc bài vi phạm | Phần 1 (đếm) | 16, 20 |
| lich_su_khoa_hoc | Lịch sử mọi thay đổi của khóa (chỉ thêm, không sửa, không xóa) | Phần 6, 7 | 8, 19, 21 |

## B6. Thư mục docs

Thư mục chứa toàn bộ tài liệu chữ. Chia ba nhóm: dac_ta (đặc tả, nguồn chuẩn về nghiệp vụ), kiem_thu (danh sách trường hợp kiểm thử), ke_hoach (kế hoạch đã duyệt). File đặc tả và file kiểm thử của cùng một phần có cùng tên, để dễ đối chiếu.

### docs/ban_do_du_an.md
- File bạn đang đọc.

### docs/tra_cuu_chuc_nang.md
- Làm gì: tra nhanh "chức năng X nằm ở đâu". Mỗi chức năng ghi thư mục trang ở frontend, file api, thư mục ở backend, và bảng 7 bước (trang, gọi máy chủ, địa chỉ API, kiểm dữ liệu, nhận yêu cầu, luật nghiệp vụ, đọc ghi database) kèm chữ để tìm bằng Ctrl+F.

### docs/dac_ta (đặc tả)

| File | Nội dung | Màn thiết kế phần đó ghi | Tình trạng |
| --- | --- | --- | --- |
| phan_00_chung.md | Phần chung C1 đến C18 (giống CLAUDE.md) và Phụ lục A: bảng đối chiếu 128 màn trên Claude Design với tên file | Tất cả | Dùng cho mọi phần |
| phan_01_khung_trang_chinh_sach_loi.md | Khung trang dùng chung, hàm định dạng, trang Chính sách, trang 403, 404 | chung/ (2), chinh_sach_loi/ (3), trang_chu/trang_chu.html (chân trang) | Đã làm |
| phan_02_dang_ky.md | Đăng ký tài khoản | dang_ky/ (4) | Đã làm |
| phan_03_dang_nhap.md | Đăng nhập, đăng xuất, xác nhận địa chỉ mạng | dang_nhap/ (13) | Đã làm |
| phan_04_quen_mat_khau.md | Quên và đặt lại mật khẩu | quen_mat_khau/ (2) | Đã làm |
| phan_05_ho_so.md | Hồ sơ cá nhân, đổi mật khẩu, đổi Gmail | ho_so/ (6) | Đã làm |
| phan_06_quan_tri_danh_muc.md | Quản trị danh mục | quan_tri_danh_muc/ (2) | Đã làm |
| phan_07_tao_khoa_hoc.md | Tạo khóa học | tao_khoa_hoc/ (11) | Đã làm |
| phan_08_quan_ly_khoa_hoc.md | Sửa, ẩn, đăng lại, xóa khóa | quan_ly_khoa_hoc/ (10), ho_so_nguoi_cung_cap.html | Đã làm |
| phan_09_trang_chu.md | Trang chủ | trang_chu/ (1 màn và 3 ảnh banner) | Đã làm |
| phan_10_danh_sach_khoa_hoc.md | Danh sách, tìm kiếm, lọc, sắp xếp | danh_sach_khoa_hoc/ (4) | Đã làm |
| phan_11_chi_tiet_khoa_hoc.md | Chi tiết khóa học, link giới thiệu | chi_tiet_khoa_hoc/ (8), trang_hoc/khoa_hoc_khong_kha_dung.html | Đã làm |
| phan_12_gio_hang.md | Giỏ hàng | gio_hang/ (5) | Đã làm |
| phan_13_dat_hang_thanh_toan.md | Đặt hàng, VNPay, lịch sử và chi tiết đơn | dat_hang_thanh_toan/ (11), ho_so_hoc_vien.html | Đã làm |
| phan_14_trang_hoc.md | Trang học, tiến độ, khóa học của tôi | trang_hoc/ (5), ho_so_hoc_vien.html | Đã làm |
| phan_15_trac_nghiem.md | Học viên làm bài trắc nghiệm | trac_nghiem/ (6) | Đã làm |
| phan_16_danh_gia_bao_cao.md | Đánh giá, báo cáo đánh giá, báo cáo khóa | danh_gia_bao_cao/ (4), chi_tiet_khoa_hoc/da_mua*.html | Đã làm |
| phan_17_vi_rut_tien.md | Ví và rút tiền | vi_rut_tien/ (4), ho_so_nguoi_cung_cap.html | Chưa làm |
| phan_18_thong_bao.md | Chuông thông báo của người cung cấp | thong_bao/ (4) | Chưa làm |
| phan_19_quan_tri_khoa_hoc.md | Quản trị khóa học: danh sách, chi tiết, ẩn, gỡ, lịch sử | quan_tri_khoa_hoc/ (10) | Chưa làm |
| phan_20_quan_tri_bao_cao.md | Quản trị báo cáo khóa học và đánh giá | quan_tri_bao_cao/ (3) | Chưa làm |
| phan_21_quan_tri_nguoi_dung.md | Khóa, mở khóa tài khoản | quan_tri_nguoi_dung/ (2) | Chưa làm |
| phan_22_quan_tri_don_hang.md | Đơn hàng và hoàn tiền | quan_tri_don_hang/ (3) | Chưa làm |
| phan_23_quan_tri_rut_tien.md | Duyệt yêu cầu rút tiền | quan_tri_rut_tien/ (1) | Chưa làm |
| phan_24_quan_tri_chinh_sach.md | Admin thêm, sửa, xóa, đổi thứ tự điều chính sách (chức năng thêm, không có trong luận văn) | quan_tri_chinh_sach/ (4) | Chưa làm |

### docs/kiem_thu (danh sách kiểm thử)

- Mỗi file liệt kê các trường hợp kiểm thử của một phần, mỗi trường hợp có mã (ví dụ P03-05), mục tiêu, dữ liệu, các bước, kết quả mong đợi, cách kiểm ("Tự động" là có code kiểm thử, "Bấm tay" là người dùng mở web bấm thử) và nguồn trong đặc tả.
- Các file phan_01 đến phan_07 đã có code kiểm thử tương ứng trong backend/tests (trường hợp tự động ở máy chủ) và frontend/src/utils/*.test.js (hàm thuần). Các file phan_08 đến phan_24 chừa sẵn cho các phần sau.
- Tên file giống hệt bảng đặc tả ở trên.

#### docs/kiem_thu/cho_bam_tay.md
- Làm gì: theo dõi các trường hợp "Bấm tay" chưa kiểm trọn được vì cần trang của phần làm sau. Hiện còn chờ:
  - Chờ Phần 8: P01-16 (menu "Danh mục" không hiện danh mục chỉ có khóa bị ẩn).
  - Chờ Phần 19: P06-12 (dòng lịch sử khi gộp danh mục, xem ở trang quản trị khóa).
  - Nhóm "Kiểm lại mỗi khi làm xong một phần có trang mới" (ví dụ P01-19 kiểm trang mới có hoặc không có chân trang đúng C9).
- Đầu file ghi cách cập nhật sau mỗi phần và lịch sử các lần soát.

### docs/ke_hoach

#### docs/ke_hoach/phan_07_ke_hoach.md
- Làm gì: kế hoạch Phần 7 người dùng đã duyệt: chia 3 đợt (đợt 1 máy chủ, đợt 2 trang video và tài liệu, đợt 3 soạn trắc nghiệm), tình trạng từng đợt (đã xong cả 3), các file tạo hoặc sửa và toàn bộ câu trả lời đã chốt (các mã như N4, T2, T4 được nhắc trong chú thích code). Chỉ có file kế hoạch của Phần 7 vì các phần trước nhỏ hơn, kế hoạch được duyệt ngay trong cuộc trao đổi.

## B7. Thư mục thiet_ke

- Là gì: 128 màn thiết kế xuất từ Claude Design, mỗi màn một file HTML, bấm đúp là mở trong trình duyệt. Đây là nguồn chuẩn về bố cục, màu, chữ trên giao diện (C8). Bản này giống ảnh chụp: menu xổ và nút bấm không chạy.
- Mỗi chức năng một thư mục con; tên thư mục con được dùng lại làm tên thư mục trang trong frontend/src/pages (ví dụ thiet_ke/dang_nhap ứng với pages/chung/dang_nhap).
- Một màn thường chỉ vẽ một trạng thái (ví dụ đang báo lỗi); trang thật là một trang duy nhất hiện trạng thái tùy dữ liệu.
- Thiết kế còn vài ký hiệu bị cấm ở C18 (mũi tên, dấu chấm giữa); không sửa file thiết kế, khi code thì làm theo C18.
- Tên màn gốc trên Claude Design tra ở Phụ lục A trong docs/dac_ta/phan_00_chung.md.

Các bảng dưới đây: cột "Trang thật" ghi file frontend đang làm theo màn đó; "chưa làm" là phần đó chưa có code.

### thiet_ke/chung (Phần 1)
| File | Màn | Trang thật |
| --- | --- | --- |
| dau_trang_da_dang_nhap.html | Thanh đầu trang khi đã đăng nhập (học viên, người cung cấp) | components/khung_trang/DauTrang.jsx |
| dau_trang_admin_xem_cong_khai.html | Thanh đầu trang khi admin xem trang công khai | components/khung_trang/DauTrang.jsx |

### thiet_ke/trang_chu (Phần 9; Phần 1 lấy chân trang)
| File | Màn | Trang thật |
| --- | --- | --- |
| trang_chu.html | Trang chủ. Chân trang của màn này là chân trang chuẩn | Chân trang: ChanTrang.jsx (Phần 1). Phần giữa trang chủ: TrangChu.jsx (Phần 9), khối mở đầu thay bằng KhoiBanner.jsx |

### thiet_ke/chinh_sach_loi (Phần 1)
| File | Màn | Trang thật |
| --- | --- | --- |
| chinh_sach_dieu_khoan.html | Chính sách và điều khoản | pages/chung/chinh_sach_loi/TrangChinhSach.jsx |
| loi_403.html | Lỗi 403 Không có quyền truy cập | pages/chung/chinh_sach_loi/TrangLoi.jsx |
| loi_404.html | Lỗi 404 Không tìm thấy trang | pages/chung/chinh_sach_loi/TrangLoi.jsx |

### thiet_ke/dang_ky (Phần 2)
| File | Màn | Trang thật |
| --- | --- | --- |
| dang_ky.html | Đăng ký | TrangDangKy.jsx |
| dang_ky_de_trong.html | Đăng ký, để trống ô bắt buộc | TrangDangKy.jsx (trạng thái lỗi) |
| dang_ky_sai_dinh_dang.html | Đăng ký, sai định dạng | TrangDangKy.jsx (trạng thái lỗi) |
| dang_ky_da_ton_tai.html | Đăng ký, tên và Gmail đã tồn tại | TrangDangKy.jsx (lỗi từ máy chủ) |

### thiet_ke/dang_nhap (Phần 3)
| File | Màn | Trang thật |
| --- | --- | --- |
| dang_nhap.html | Đăng nhập | TrangDangNhap.jsx |
| dang_nhap_de_trong.html | Đăng nhập, để trống ô | TrangDangNhap.jsx |
| dang_nhap_mat_khau_sai_dinh_dang.html | Đăng nhập, mật khẩu sai định dạng | TrangDangNhap.jsx |
| dang_nhap_sai_ten_hoac_mat_khau.html | Đăng nhập, sai tên hoặc mật khẩu | TrangDangNhap.jsx |
| dang_nhap_sai_5_lan.html | Đăng nhập, sai 5 lần | TrangDangNhap.jsx |
| dang_nhap_tai_khoan_bi_khoa.html | Đăng nhập, tài khoản bị khóa | TrangDangNhap.jsx |
| tu_nut_mua.html | Đăng nhập khi đến từ nút Mua (có dòng vàng nhắc) | TrangDangNhap.jsx với ?tu=mua |
| tu_nut_mua_de_trong.html | Từ nút Mua, để trống ô | TrangDangNhap.jsx |
| tu_nut_mua_mat_khau_sai_dinh_dang.html | Từ nút Mua, mật khẩu sai định dạng | TrangDangNhap.jsx |
| tu_nut_mua_sai_ten_hoac_mat_khau.html | Từ nút Mua, sai tên hoặc mật khẩu | TrangDangNhap.jsx |
| tu_nut_mua_sai_5_lan.html | Từ nút Mua, sai 5 lần | TrangDangNhap.jsx |
| tu_nut_mua_tai_khoan_bi_khoa.html | Từ nút Mua, tài khoản bị khóa | TrangDangNhap.jsx |
| xac_nhan_dang_nhap.html | Xác nhận đăng nhập từ địa chỉ mạng mới | TrangXacNhanDangNhap.jsx |

### thiet_ke/quen_mat_khau (Phần 4)
| File | Màn | Trang thật |
| --- | --- | --- |
| quen_mat_khau.html | Quên mật khẩu | TrangQuenMatKhau.jsx |
| dat_lai_mat_khau.html | Đặt lại mật khẩu | TrangDatLaiMatKhau.jsx |

### thiet_ke/ho_so (Phần 5; Phần 7, 8, 13, 14, 17 dùng thêm)
| File | Màn | Trang thật |
| --- | --- | --- |
| ho_so_hoc_vien.html | Hồ sơ học viên (có các mục Khóa học của tôi, Tiến độ, Lịch sử đơn) | TrangHoSo.jsx; mục Lịch sử đơn hàng là cac_phan/hoc_vien/lich_su_don_hang/MucLichSuDonHang.jsx (Phần 13); Khóa học của tôi, Tiến độ chưa làm (Phần 14) |
| ho_so_hoc_vien_bao_loi.html | Hồ sơ học viên báo lỗi ảnh, số điện thoại, để trống mật khẩu | MucThongTinCaNhan.jsx (đổi mật khẩu đã chuyển sang TrangDoiMatKhau.jsx) |
| ho_so_hoc_vien_loi_mat_khau.html | Lỗi mật khẩu sai định dạng, không khớp | TrangDoiMatKhau.jsx (chỉ lấy câu lỗi, bố cục là trang riêng) |
| ho_so_hoc_vien_da_luu.html | Đã lưu thông tin, mật khẩu mới trùng cũ | MucThongTinCaNhan.jsx (đổi mật khẩu đã chuyển sang TrangDoiMatKhau.jsx) |
| ho_so_nguoi_cung_cap.html | Hồ sơ người cung cấp (Quản lý khóa học, Ví, Rút tiền) | TrangHoSo.jsx, MucQuanLyKhoaHoc.jsx (Phần 7), TheKhoaQuanLy.jsx (Phần 8); ví (Phần 17) chưa làm |
| ho_so_admin.html | Hồ sơ admin (có Thông tin hợp đồng) | TrangHoSo.jsx, MucHopDong.jsx |

### thiet_ke/quan_tri_danh_muc (Phần 6)
| File | Màn | Trang thật |
| --- | --- | --- |
| danh_muc.html | Bảng danh mục | TrangQuanTriDanhMuc.jsx, HopTenDanhMuc.jsx |
| danh_muc_gop.html | Chế độ gộp danh mục | TrangQuanTriDanhMuc.jsx |

### thiet_ke/tao_khoa_hoc (Phần 7)
| File | Màn | Trang thật |
| --- | --- | --- |
| buoc_1.html | Tạo khóa bước 1 | Buoc1ThongTinKhoaHoc.jsx, ChonAnhBia.jsx, ThanhBuoc.jsx |
| buoc_1_bao_loi.html | Bước 1 báo lỗi | Buoc1ThongTinKhoaHoc.jsx |
| buoc_2_chua_du_3_bai.html | Bước 2 chưa đủ 3 bài | Buoc2BaiHoc.jsx |
| buoc_2_hop_dang.html | Bước 2 hộp cam kết khi Đăng | Buoc2BaiHoc.jsx |
| them_bai_video.html | Thêm bài video | ManSoanBai.jsx, ChonFileBai.jsx |
| them_bai_tai_lieu_sai_loai_file.html | Thêm bài tài liệu, sai loại file | ChonFileBai.jsx |
| them_bai_video_qua_300mb.html | Thêm bài video quá 300MB | ChonFileBai.jsx |
| them_bai_video_khong_phat_duoc.html | Video không phát được | ChonFileBai.jsx |
| them_bai_file_da_co.html | File đã có trên AVA | ChonFileBai.jsx |
| them_bai_trac_nghiem.html | Thêm bài trắc nghiệm | SoanTracNghiem.jsx |
| them_bai_trac_nghiem_bao_loi.html | Bài trắc nghiệm báo lỗi | SoanTracNghiem.jsx |

### thiet_ke/quan_ly_khoa_hoc (Phần 8)
| File | Màn | Trang thật |
| --- | --- | --- |
| buoc_1_dang_ban.html | Quản lý khóa bước 1, khóa đang bán | TrangQuanLyKhoaHoc.jsx, KhoiAnXoaKhoaHoc.jsx (sửa các ô ở đợt 3) |
| buoc_1_admin_an.html | Bước 1, khóa bị admin ẩn | TrangQuanLyKhoaHoc.jsx (khung lý do), KhoiAnXoaKhoaHoc.jsx |
| buoc_1_tu_an.html | Bước 1, khóa tự ẩn | KhoiAnXoaKhoaHoc.jsx (nút "Đăng", HopCamKet) |
| buoc_1_hop_xoa_khoa.html | Bước 1, hộp Xóa khóa | KhoiAnXoaKhoaHoc.jsx |
| buoc_1_bi_go_chi_xem.html | Bước 1, khóa bị gỡ, chỉ xem | TrangQuanLyKhoaHoc.jsx, Buoc1ThongTinKhoaHoc.jsx (chiXem) |
| buoc_2_dang_ban.html | Bước 2, khóa đang bán | TrangQuanLyKhoaHoc.jsx, Buoc2BaiHoc.jsx (hộp xóa bài có ô Lý do xóa) |
| buoc_2_con_3_bai.html | Bước 2, còn 3 bài | Buoc2BaiHoc.jsx (giuToiThieu) |
| buoc_2_loi_bai_so_1.html | Bước 2, lỗi bài số 1 | Kiểu dải đỏ đã dùng ở Buoc2BaiHoc.jsx (Phần 7) |
| buoc_2_bi_go_chi_xem.html | Bước 2, khóa bị gỡ, chỉ xem | Buoc2BaiHoc.jsx (chiXem) |
| sua_bai_doi_bai_hoc_thu.html | Sửa bài, đổi bài học thử | ManSoanBai.jsx (canhBaoSoThuTu), utils/quanLyKhoaHoc.js canhBaoBaiHocThu |

### thiet_ke/danh_sach_khoa_hoc (Phần 10)
| File | Màn | Trang thật |
| --- | --- | --- |
| chua_dang_nhap.html | Danh sách khóa học khi chưa đăng nhập | pages/chung/danh_sach_khoa_hoc/TrangDanhSachKhoaHoc.jsx (cac_phan: BangBoLoc, ChonSapXep, PhanTrangDanhSach) |
| da_dang_nhap.html | Danh sách khi đã đăng nhập | TrangDanhSachKhoaHoc.jsx; nhãn "Đã sở hữu" ở components/the_khoa_hoc/TheKhoaHoc.jsx |
| dang_loc.html | Danh sách đang lọc | TrangDanhSachKhoaHoc.jsx, cac_phan/NhanBoLoc.jsx |
| khong_co_ket_qua.html | Không có kết quả | TrangDanhSachKhoaHoc.jsx (khung "Không tìm thấy khóa học phù hợp") |

### thiet_ke/chi_tiet_khoa_hoc (Phần 11; Phần 16 dùng thêm)
| File | Màn | Trang thật |
| --- | --- | --- |
| chua_dang_nhap.html | Chi tiết khóa khi chưa đăng nhập | pages/chung/chi_tiet_khoa_hoc/TrangChiTietKhoaHoc.jsx (cac_phan: KhoiThongTinKhoa, DanhSachBaiHoc, KhungMuaHang, KhoiChiaSe, KhoiDanhGia, KhoiCungDanhMuc); dòng nhắc nằm ngay dưới dòng bài theo đặc tả |
| da_dang_nhap_chua_mua.html | Đã đăng nhập, chưa mua | TrangChiTietKhoaHoc.jsx (link chia sẻ có ?ref) |
| da_co_trong_gio.html | Đã có trong giỏ | cac_phan/KhungMuaHang.jsx (nút "Đã có trong giỏ - Xem giỏ hàng"; thêm vào giỏ, "Mua ngay" nối ở Phần 12) |
| da_mua.html | Đã mua | cac_phan/KhungMuaHang.jsx ("Đã sở hữu", tiến độ), DanhSachBaiHoc.jsx ("Đã học", ô tích báo cáo), KhoiBaoCaoViPham.jsx, MucDanhGiaCuaBan.jsx (viết đánh giá) |
| da_mua_chua_hoc_xong_bai_nao.html | Đã mua, chưa học xong bài nào | cac_phan/KhungMuaHang.jsx ("Đã học 0/y bài"), MucDanhGiaCuaBan.jsx (dòng nhắc, biểu mẫu mờ) |
| nguoi_cung_cap_khac_xem.html | Người cung cấp khác xem | cac_phan/KhungMuaHang.jsx (dòng "không thể mua"), DanhSachBaiHoc.jsx (dòng nhắc người cung cấp khác) |
| chu_khoa_hoac_admin_xem.html | Chủ khóa hoặc admin xem | TrangChiTietKhoaHoc.jsx (không có khối chia sẻ, không có nhãn học thử) |
| chu_khoa_xem_bai_trac_nghiem.html | Chủ khóa xem bài trắc nghiệm | cac_phan/HopXemTracNghiem.jsx (dùng components/hop_thoai/HopThoai.jsx kiểu rong) |

### thiet_ke/gio_hang (Phần 12)
| File | Màn | Trang thật |
| --- | --- | --- |
| gio_hang_da_dang_nhap.html | Giỏ hàng đã đăng nhập | pages/chung/gio_hang/TrangGioHang.jsx (học viên) |
| gio_hang_chua_dang_nhap.html | Giỏ hàng chưa đăng nhập | TrangGioHang.jsx (khách, giỏ tạm) |
| gio_hang_trong.html | Giỏ trống | cac_phan/GioHangTrong.jsx |
| gio_hang_chua_chon_khoa.html | Chưa chọn khóa nào | cac_phan/KhungTomTatDonHang.jsx (nút "Mua" mờ) |
| gio_hang_co_khoa_khong_con_ban.html | Có khóa không còn bán | cac_phan/DongKhoaTrongGio.jsx (nhãn "Không còn bán", "Bạn đã sở hữu khóa học này") |

### thiet_ke/dat_hang_thanh_toan (Phần 13)
| File | Màn | Trang thật |
| --- | --- | --- |
| thong_tin_don_hang.html | Thông tin đơn hàng | pages/hoc_vien/dat_hang_thanh_toan/TrangThongTinDonHang.jsx |
| thong_tin_don_hang_thieu_ho_so.html | Hồ sơ thiếu thông tin | TrangThongTinDonHang.jsx (dải đỏ, nút "Thanh toán" mờ) |
| trang_vnpay_minh_hoa_khong_lam.html | Trang của VNPay (minh họa) | AVA không làm trang này (C8) |
| thanh_toan_thanh_cong.html | Kết quả thanh toán thành công | TrangKetQuaThanhToan.jsx, cac_phan/ManKetQuaThanhToan.jsx, KhungThongTinDon.jsx |
| thanh_toan_that_bai.html | Kết quả thanh toán thất bại | cac_phan/ManKetQuaThanhToan.jsx (cả trường hợp "Không xác nhận được kết quả thanh toán") |
| don_hang_het_han.html | Đơn hàng đã hết hạn | cac_phan/ManKetQuaThanhToan.jsx (nút "Kiểm tra lại thanh toán" khi đơn tạo chưa quá 24 giờ) |
| chi_tiet_don_hang.html | Chi tiết đơn của học viên | pages/hoc_vien/dat_hang_thanh_toan/TrangChiTietDonHang.jsx |
| chi_tiet_don_hang_chua_thanh_toan.html | Chi tiết đơn chưa thanh toán | TrangChiTietDonHang.jsx ("Chưa thanh toán", "Chưa có") |
| kiem_tra_lai_dang_kiem_tra.html | Kiểm tra lại thanh toán, đang kiểm tra | components/khoi_bao/hoc_vien/DaiKiemTraLai.jsx (dùng ở MucLichSuDonHang.jsx và trang hết hạn) |
| kiem_tra_lai_chua_ghi_nhan.html | VNPay chưa ghi nhận thanh toán | components/khoi_bao/hoc_vien/DaiKiemTraLai.jsx (dải vàng) |
| kiem_tra_lai_loi_ket_noi.html | Lỗi kết nối VNPay | components/khoi_bao/hoc_vien/DaiKiemTraLai.jsx (dải đỏ) |

### thiet_ke/trang_hoc (Phần 14; Phần 11 dùng màn không khả dụng)
| File | Màn | Trang thật |
| --- | --- | --- |
| bai_video.html | Bài video (kiểu rạp) | Chưa làm |
| bai_video_an_danh_sach.html | Bài video, đã ẩn danh sách bài | Chưa làm |
| bai_tai_lieu.html | Bài tài liệu PDF | Chưa làm |
| bai_hoc_thu_chua_mua.html | Bài học thử khi chưa mua | Chưa làm |
| khoa_hoc_khong_kha_dung.html | Khóa học không khả dụng | components/khoi_bao/hoc_vien/KhoaHocKhongKhaDung.jsx (Phần 11 dùng ở /khoa-hoc/:id; Phần 14 dùng lại ở trang học) |

### thiet_ke/trac_nghiem (Phần 15)
| File | Màn | Trang thật |
| --- | --- | --- |
| gioi_thieu_chua_lam.html | Giới thiệu bài, chưa làm | cac_phan/hoc_vien/ManGioiThieuTracNghiem.jsx (trang học) |
| gioi_thieu_da_lam.html | Giới thiệu bài, đã làm | cac_phan/hoc_vien/ManGioiThieuTracNghiem.jsx |
| dang_lam.html | Đang làm bài | cac_phan/hoc_vien/ManLamBai.jsx |
| hoi_lai_khi_nop.html | Hỏi lại khi nộp | cac_phan/hoc_vien/ManLamBai.jsx (HopThoai) |
| hoan_thanh.html | Hoàn thành, hiện điểm | cac_phan/hoc_vien/HopKetQuaTracNghiem.jsx |
| xem_dap_an.html | Xem đáp án | cac_phan/DanhSachDapAn.jsx (chủ khóa và admin dùng lại) |

### thiet_ke/danh_gia_bao_cao (Phần 16)
| File | Màn | Trang thật |
| --- | --- | --- |
| da_mua_da_danh_gia.html | Chi tiết khóa, đã mua, đã đánh giá | chi_tiet_khoa_hoc/cac_phan/hoc_vien/MucDanhGiaCuaBan.jsx |
| bao_cao_thanh_cong.html | Báo cáo thành công (có ô thông báo xanh) | chi_tiet_khoa_hoc/cac_phan/hoc_vien/KhoiBaoCaoViPham.jsx (dòng xanh trong khối); kiểu ô thông báo nhỏ của ThongBaoProvider (Phần 1) lấy từ màn này |
| bao_cao_loi.html | Báo cáo lỗi | chi_tiet_khoa_hoc/cac_phan/hoc_vien/KhoiBaoCaoViPham.jsx, ChonLyDoBaoCao.jsx |
| bao_cao_danh_gia.html | Báo cáo một đánh giá | components/hop_thoai/hoc_vien/HopBaoCao.jsx (dùng chung với hộp "Báo cáo bài học này?" ở trang học) |

### thiet_ke/vi_rut_tien (Phần 17)
| File | Màn | Trang thật |
| --- | --- | --- |
| thieu_thong_tin_nhan_tien.html | Thiếu thông tin nhận tiền | Chưa làm |
| rut_qua_so_du.html | Rút quá số dư | Chưa làm |
| dang_co_yeu_cau_cho.html | Đang có yêu cầu chờ duyệt | Chưa làm |
| da_gui_yeu_cau.html | Đã gửi yêu cầu rút | Chưa làm |

### thiet_ke/thong_bao (Phần 18)
| File | Màn | Trang thật |
| --- | --- | --- |
| co_thong_bao_moi.html | Chuông có thông báo mới | Số trên chuông đã có ở DauTrang.jsx (Phần 1); bảng thông báo chưa làm |
| mo_bang_thong_bao.html | Mở bảng thông báo | Chưa làm |
| chua_co_thong_bao.html | Chưa có thông báo | Chưa làm |
| tat_ca_thong_bao.html | Trang Tất cả thông báo (/thong-bao) | Chưa làm |

### thiet_ke/quan_tri_khoa_hoc (Phần 19; Phần 1 lấy khung quản trị)
| File | Màn | Trang thật |
| --- | --- | --- |
| danh_sach_khoa_hoc.html | Danh sách khóa học ở khu quản trị | Khung (đầu trang, menu dọc): KhungQuanTri.jsx (Phần 1). Bảng khóa: chưa làm |
| khoa_dang_ban.html | Chi tiết khóa đang bán | Chưa làm |
| khoa_dang_ban_hop_go_vinh_vien.html | Hộp Gỡ vĩnh viễn | Chưa làm |
| xem_bai_hoc.html | Admin xem bài học | Chưa làm |
| xem_bai_trac_nghiem.html | Admin xem bài trắc nghiệm | Chưa làm |
| lich_su_thay_doi.html | Lịch sử thay đổi của khóa | Chưa làm |
| khoa_tu_an.html | Khóa tự ẩn | Chưa làm |
| khoa_admin_an.html | Khóa admin ẩn | Chưa làm |
| khoa_an_do_khoa_tai_khoan.html | Khóa ẩn do khóa tài khoản | Chưa làm |
| khoa_bi_go_vinh_vien.html | Khóa bị gỡ vĩnh viễn | Chưa làm |

### thiet_ke/quan_tri_bao_cao (Phần 20)
| File | Màn | Trang thật |
| --- | --- | --- |
| bao_cao_khoa_hoc.html | Báo cáo khóa học | Chưa làm |
| bao_cao_danh_gia.html | Báo cáo đánh giá | Chưa làm |
| bao_cao_danh_gia_hop_chi_tiet.html | Hộp chi tiết báo cáo đánh giá | Chưa làm |

### thiet_ke/quan_tri_nguoi_dung (Phần 21)
| File | Màn | Trang thật |
| --- | --- | --- |
| nguoi_dung.html | Danh sách người dùng | Chưa làm |
| nguoi_dung_mo_khoa.html | Mở khóa tài khoản | Chưa làm |

### thiet_ke/quan_tri_don_hang (Phần 22)
| File | Màn | Trang thật |
| --- | --- | --- |
| don_hang.html | Danh sách đơn hàng | Chưa làm; câu "Hiển thị 0 ..." của PhanTrang (Phần 6) lấy theo màn này |
| don_hang_chi_tiet_don_moi.html | Chi tiết đơn mới | Chưa làm |
| don_hang_chi_tiet_qua_7_ngay.html | Chi tiết đơn quá 7 ngày | Chưa làm |

### thiet_ke/quan_tri_rut_tien (Phần 23)
| File | Màn | Trang thật |
| --- | --- | --- |
| yeu_cau_rut_tien.html | Yêu cầu rút tiền | Chưa làm |

### thiet_ke/quan_tri_chinh_sach (Phần 24)
| File | Màn | Trang thật |
| --- | --- | --- |
| chinh_sach.html | Danh sách các điều chính sách | Chưa làm |
| chinh_sach_sua_dieu.html | Sửa một điều | Chưa làm |
| chinh_sach_them_dieu_bao_loi.html | Thêm điều, báo lỗi | Chưa làm |
| chinh_sach_hop_xoa.html | Hộp Xóa điều | Chưa làm |

---

# PHẦN C. Bảng tra ngược theo chức năng

## Bảng tất cả đường API đang có (74 đường)

Mọi đường bắt đầu bằng /api. Cột "Ai dùng": Công khai là ai cũng gọi được (kể cả khách); Khách là chỉ người chưa đăng nhập; Đã đăng nhập là cả ba vai trò.

| Đường | Ai dùng | Thư mục chức năng (backend/chuc_nang) | Nhận yêu cầu (nhanYeuCau) | Luật hoặc nơi xử lý (xuLy) | Phần |
| --- | --- | --- | --- | --- | --- |
| GET /api/kiem-tra-ket-noi | Công khai | khung_trang | khungTrang.nhanYeuCau.kiemTraKetNoi | repositories/heThongRepository.js | Khung |
| GET /api/tai-khoan/toi | Công khai | khung_trang | khungTrang.nhanYeuCau.nguoiDangXem | khungTrang.xuLy.thongTinNguoiXem | 1 |
| POST /api/tai-khoan/dang-ky | Khách | dang_ky | dangKy.nhanYeuCau.dangKy | dangKy.xuLy.dangKy | 2 |
| POST /api/tai-khoan/dang-nhap | Khách | dang_nhap | dangNhap.nhanYeuCau.dangNhap | dangNhap.xuLy.dangNhap | 3 |
| POST /api/tai-khoan/xac-nhan-dang-nhap | Khách | dang_nhap | dangNhap.nhanYeuCau.xacNhanDangNhap | dangNhap.xuLy.xacNhanDangNhap | 3 |
| POST /api/tai-khoan/gui-lai-ma-dang-nhap | Khách | dang_nhap | dangNhap.nhanYeuCau.guiLaiMaDangNhap | dangNhap.xuLy.guiLaiMaDangNhap | 3 |
| POST /api/tai-khoan/dang-xuat | Công khai | dang_xuat | dangXuat.nhanYeuCau.dangXuat | (chỉ xóa cookie) | 3 |
| POST /api/tai-khoan/quen-mat-khau | Khách | quen_mat_khau | quenMatKhau.nhanYeuCau.quenMatKhau | quenMatKhau.xuLy.quenMatKhau | 4 |
| POST /api/tai-khoan/gui-lai-ma-dat-lai | Khách | quen_mat_khau | quenMatKhau.nhanYeuCau.guiLaiMaDatLai | quenMatKhau.xuLy.guiLaiMaDatLai | 4 |
| POST /api/tai-khoan/dat-lai-mat-khau | Khách | quen_mat_khau | quenMatKhau.nhanYeuCau.datLaiMatKhau | quenMatKhau.xuLy.datLaiMatKhau | 4 |
| GET /api/danh-muc/menu | Công khai | khung_trang | khungTrang.nhanYeuCau.menuDanhMuc | repositories/danhMucRepository.js layMenu | 1 |
| GET /api/danh-muc | Đã đăng nhập | tao_khoa_hoc | taoKhoaHoc.nhanYeuCau.tatCaDanhMuc | repositories/danhMucRepository.js layTatCa | 6, 7 |
| GET /api/cong-thanh-toan/mac-dinh | Công khai | khung_trang | khungTrang.nhanYeuCau.congThanhToanMacDinh | repositories/congThanhToanRepository.js | 1 |
| GET /api/chinh-sach | Công khai | chinh_sach | chinhSach.nhanYeuCau.xem | chinhSach.xuLy.docChinhSach | 1 |
| GET /api/quan-tri/so-cho-xu-ly | Admin | khung_trang | khungTrang.nhanYeuCau.soChoXuLy | repositories/quanTriRepository.js demChoXuLy | 1 |
| GET /api/quan-tri/danh-muc | Admin | quan_tri_danh_muc | quanTriDanhMuc.nhanYeuCau.danhSach | quanTriDanhMuc.xuLy.layTrang | 6 |
| POST /api/quan-tri/danh-muc | Admin | quan_tri_danh_muc | quanTriDanhMuc.nhanYeuCau.them | quanTriDanhMuc.xuLy.them | 6 |
| PUT /api/quan-tri/danh-muc/:id | Admin | quan_tri_danh_muc | quanTriDanhMuc.nhanYeuCau.doiTen | quanTriDanhMuc.xuLy.doiTen | 6 |
| DELETE /api/quan-tri/danh-muc/:id | Admin | quan_tri_danh_muc | quanTriDanhMuc.nhanYeuCau.xoa | quanTriDanhMuc.xuLy.xoa | 6 |
| POST /api/quan-tri/danh-muc/gop | Admin | quan_tri_danh_muc | quanTriDanhMuc.nhanYeuCau.gop | quanTriDanhMuc.xuLy.gop | 6 |
| GET /api/ho-so | Đã đăng nhập | ho_so | hoSo.nhanYeuCau.xem | hoSo.xuLy.xemHoSo | 5 |
| PUT /api/ho-so | Đã đăng nhập | ho_so | hoSo.nhanYeuCau.capNhat | hoSo.xuLy.capNhatHoSo | 5 |
| POST /api/ho-so/anh-dai-dien | Đã đăng nhập | ho_so | hoSo.nhanYeuCau.doiAnhDaiDien (nhận file: nhanFileAnhDaiDien) | hoSo.xuLy.doiAnhDaiDien | 5 |
| POST /api/ho-so/doi-mat-khau/kiem-tra | Đã đăng nhập | doi_mat_khau | doiMatKhau.nhanYeuCau.kiemTraMatKhauHienTai | doiMatKhau.xuLy.kiemTraMatKhauHienTai | 5 |
| POST /api/ho-so/doi-mat-khau | Đã đăng nhập | doi_mat_khau | doiMatKhau.nhanYeuCau.doiMatKhau | doiMatKhau.xuLy.doiMatKhau | 5 |
| GET /api/ho-so/doi-gmail | Đã đăng nhập | doi_gmail | doiGmail.nhanYeuCau.xem | doiGmail.xuLy.xemLuot | 5 |
| POST /api/ho-so/doi-gmail/gui-ma-gmail-cu | Đã đăng nhập | doi_gmail | doiGmail.nhanYeuCau.guiMaGmailCu | doiGmail.xuLy.guiMaGmailCu | 5 |
| POST /api/ho-so/doi-gmail/xac-nhan-gmail-cu | Đã đăng nhập | doi_gmail | doiGmail.nhanYeuCau.xacNhanGmailCu | doiGmail.xuLy.xacNhanGmailCu | 5 |
| POST /api/ho-so/doi-gmail | Đã đăng nhập | doi_gmail | doiGmail.nhanYeuCau.doiGmail | doiGmail.xuLy.doiGmail | 5 |
| DELETE /api/ho-so/doi-gmail | Đã đăng nhập | doi_gmail | doiGmail.nhanYeuCau.huy | doiGmail.xuLy.huyDoiGmail | 5 |
| GET /api/anh/:thuMuc/:tenFile | Công khai | lay_anh | layAnh.nhanYeuCau.layAnh | (đọc file trong luu_tru) | 5 |
| POST /api/nguoi-cung-cap/file-tam | Người cung cấp | tao_khoa_hoc | taoKhoaHoc.nhanYeuCau.luuFileTam (nhận file: nhanFileGuiLen) | taoKhoaHoc.xuLy.nhanFileTam | 7, 8 |
| DELETE /api/nguoi-cung-cap/file-tam/:ma_file_tam | Người cung cấp | tao_khoa_hoc | taoKhoaHoc.nhanYeuCau.xoaMotFileTam | taoKhoaHoc.xuLy.xoaFileTam | 7 |
| DELETE /api/nguoi-cung-cap/file-tam | Người cung cấp | tao_khoa_hoc | taoKhoaHoc.nhanYeuCau.xoaTatCaFileTam | taoKhoaHoc.xuLy.xoaTatCaFileTam | 7 |
| POST /api/nguoi-cung-cap/khoa-hoc | Người cung cấp | tao_khoa_hoc | taoKhoaHoc.nhanYeuCau.dangKhoaHoc | taoKhoaHoc.xuLy.dangKhoaHoc | 7 |
| GET /api/nguoi-cung-cap/khoa-hoc | Người cung cấp | quan_ly_khoa_hoc | quanLyKhoaHoc.nhanYeuCau.danhSachKhoaCuaToi | quanLyKhoaHoc.xuLy.danhSachKhoaCuaToi | 8 |
| GET /api/nguoi-cung-cap/khoa-hoc/:id | Người cung cấp chủ khóa | quan_ly_khoa_hoc | quanLyKhoaHoc.nhanYeuCau.chiTietKhoa | quanLyKhoaHoc.xuLy.chiTietKhoa | 8 |
| PUT /api/nguoi-cung-cap/khoa-hoc/:id | Người cung cấp chủ khóa | quan_ly_khoa_hoc | quanLyKhoaHoc.nhanYeuCau.dangThayDoi | quanLyKhoaHoc.xuLy.dangThayDoi | 8 |
| POST /api/nguoi-cung-cap/khoa-hoc/:id/an | Người cung cấp chủ khóa | quan_ly_khoa_hoc | quanLyKhoaHoc.nhanYeuCau.tuAnKhoa | quanLyKhoaHoc.xuLy.tuAnKhoa | 8 |
| POST /api/nguoi-cung-cap/khoa-hoc/:id/dang-lai | Người cung cấp chủ khóa | quan_ly_khoa_hoc | quanLyKhoaHoc.nhanYeuCau.dangLaiKhoa | quanLyKhoaHoc.xuLy.dangLaiKhoa | 8 |
| DELETE /api/nguoi-cung-cap/khoa-hoc/:id | Người cung cấp chủ khóa | quan_ly_khoa_hoc | quanLyKhoaHoc.nhanYeuCau.xoaKhoa | quanLyKhoaHoc.xuLy.xoaKhoa | 8 |
| GET /api/trang-chu | Công khai | trang_chu | trangChu.nhanYeuCau.duLieuTrangChu | trangChu.xuLy.layDuLieuTrangChu | 9 |
| GET /api/trang-chu/banner | Công khai | trang_chu | trangChu.nhanYeuCau.danhSachBanner | trangChu.xuLy.layBanner | 9 |
| GET /api/khoa-hoc | Công khai | danh_sach_khoa_hoc | danhSachKhoaHoc.nhanYeuCau.danhSach | danhSachKhoaHoc.xuLy.layDanhSach | 10 |
| GET /api/khoa-hoc/:id | Công khai (máy chủ tự xét ai xem được khóa nào) | chi_tiet_khoa_hoc | chiTietKhoaHoc.nhanYeuCau.chiTiet | chiTietKhoaHoc.xuLy.layChiTiet | 11 |
| GET /api/khoa-hoc/:id/bai/:idBai/trac-nghiem-xem | Chủ khóa, admin | chi_tiet_khoa_hoc | chiTietKhoaHoc.nhanYeuCau.xemTracNghiem | chiTietKhoaHoc.xuLy.layTracNghiemXem | 11 |
| POST /api/gioi-thieu | Công khai | gioi_thieu | gioiThieu.nhanYeuCau.ghiNho | gioiThieu.xuLy.ghiNho; đọc, ghi cookie ở lib/ghiNhoGioiThieu.js | 11 |
| GET /api/gio-hang | Học viên | gio_hang | gioHang.nhanYeuCau.xemGio | gioHang.xuLy.xemGio | 12 |
| POST /api/gio-hang | Học viên | gio_hang | gioHang.nhanYeuCau.them | gioHang.xuLy.them | 12 |
| DELETE /api/gio-hang/:id_khoa_hoc | Học viên | gio_hang | gioHang.nhanYeuCau.xoaMot | gioHang.xuLy.xoaMot | 12 |
| DELETE /api/gio-hang | Học viên | gio_hang | gioHang.nhanYeuCau.xoaHet | gioHang.xuLy.xoaHet | 12 |
| POST /api/gio-hang/gop | Học viên | gio_hang | gioHang.nhanYeuCau.gop | gioHang.xuLy.gop | 12 |
| POST /api/gio-hang/xem-tam | Công khai | gio_hang | gioHang.nhanYeuCau.xemGioTam | gioHang.xuLy.xemGioTam | 12 |
| GET /api/dat-hang/xem-truoc | Học viên | dat_hang | datHang.nhanYeuCau.xemTruoc | datHang.xuLy.xemTruoc | 13 |
| POST /api/don-hang | Học viên | dat_hang | datHang.nhanYeuCau.taoDon | datHang.xuLy.taoDon | 13 |
| GET /api/thanh-toan/vnpay-tra-ve | Công khai (xử lý đơn trước; khách 401, người cung cấp và admin 403, học viên không phải chủ đơn 404) | thanh_toan | thanhToan.nhanYeuCau.traVe | thanhToan.xuLy.nhanKetQua, ketQuaChoNguoiXem | 13 |
| GET /api/thanh-toan/vnpay-ipn | Máy chủ VNPay | thanh_toan | thanhToan.nhanYeuCau.ipn | thanhToan.xuLy.nhanKetQua, traLoiIpn | 13 |
| GET /api/don-hang | Học viên | don_hang | donHang.nhanYeuCau.lichSu | donHang.xuLy.lichSu | 13 |
| GET /api/don-hang/:id | Học viên (đơn của mình) | don_hang | donHang.nhanYeuCau.chiTiet | donHang.xuLy.chiTiet | 13 |
| POST /api/don-hang/:id/kiem-tra-lai | Học viên (đơn của mình) | don_hang | donHang.nhanYeuCau.kiemTraLai | donHang.xuLy.kiemTraLai (lib/vnpay.js traCuuGiaoDich) | 13 |
| GET /api/khoa-hoc/:id/vao-hoc | Học viên (chưa mua 404) | trang_hoc | trangHoc.nhanYeuCau.vaoHoc | trangHoc.xuLy.vaoHoc | 14 |
| GET /api/khoa-hoc/:id/hoc/:idBai | Công khai (máy chủ xét chế độ; không được mở bài thì 404 mã CAN_MUA_KHOA_HOC) | trang_hoc | trangHoc.nhanYeuCau.moBai | trangHoc.xuLy.moBai | 14 |
| POST /api/bai-hoc/:id/vi-tri | Học viên có quyền học (người cung cấp, admin 403); trả { da_hoc_xong } | trang_hoc | trangHoc.nhanYeuCau.ghiViTri | trangHoc.xuLy.ghiViTri | 14 |
| GET /api/bai-hoc/:id/video | Công khai (không được mở bài thì 404; trả theo đoạn, mã 206) | trang_hoc | trangHoc.nhanYeuCau.phatVideo | trangHoc.xuLy.layFileBai | 14 |
| GET /api/bai-hoc/:id/tai-lieu | Công khai (như trên; ?tai_ve=1 tải về tên gốc) | trang_hoc | trangHoc.nhanYeuCau.phatTaiLieu | trangHoc.xuLy.layFileBai | 14 |
| GET /api/hoc-vien/khoa-hoc-cua-toi | Học viên | trang_hoc | trangHoc.nhanYeuCau.khoaHocCuaToi | trangHoc.xuLy.layKhoaHocCuaToi | 14 |
| GET /api/bai-hoc/:id/trac-nghiem | Học viên có quyền học (khách 401, người cung cấp và admin 403, khác 404) | trac_nghiem | tracNghiem.nhanYeuCau.layTracNghiem | tracNghiem.xuLy.layTracNghiem | 15 |
| POST /api/bai-hoc/:id/lam-bai | Như trên | trac_nghiem | tracNghiem.nhanYeuCau.batDauLamBai | tracNghiem.xuLy.batDauLamBai | 15 |
| PUT /api/bai-hoc/:id/lam-bai/cau-tra-loi | Như trên (409 HET_GIO, LUOT_DA_HUY) | trac_nghiem | tracNghiem.nhanYeuCau.luuCauTraLoi | tracNghiem.xuLy.luuCauTraLoi | 15 |
| POST /api/bai-hoc/:id/lam-bai/nop | Như trên (409 LUOT_DA_HUY) | trac_nghiem | tracNghiem.nhanYeuCau.nopBai | tracNghiem.xuLy.nopBai | 15 |
| GET /api/khoa-hoc/:id/danh-gia?tu=&so= | Ai xem được trang khóa; trả { danh_sach, so_danh_gia } | danh_gia_bao_cao | danhGiaBaoCao.nhanYeuCau.taiThem | danhGiaBaoCao.xuLy.taiThem | 16 |
| PUT /api/khoa-hoc/:id/danh-gia-cua-toi | Học viên có quyền học (409 CHUA_HOC_XONG_BAI, DANH_GIA_BI_AN) | danh_gia_bao_cao | danhGiaBaoCao.nhanYeuCau.luuDanhGia | danhGiaBaoCao.xuLy.luuDanhGia | 16 |
| POST /api/danh-gia/:id/bao-cao | Học viên có quyền học khóa đó (409 DA_BAO_CAO, 400 LA_DANH_GIA_CUA_MINH) | danh_gia_bao_cao | danhGiaBaoCao.nhanYeuCau.baoCaoDanhGia | danhGiaBaoCao.xuLy.baoCaoDanhGia | 16 |
| POST /api/khoa-hoc/:id/bao-cao | Học viên có quyền học (409 DANG_CHO_XU_LY, KHOA_BI_AN) | danh_gia_bao_cao | danhGiaBaoCao.nhanYeuCau.baoCaoKhoaHoc | danhGiaBaoCao.xuLy.baoCaoKhoaHoc | 16 |

## Bảng tất cả địa chỉ trang đang có

Khai báo trong frontend/src/router/AppRouter.jsx.

| Địa chỉ | Ai vào được | File trang | Khung | Tình trạng |
| --- | --- | --- | --- | --- |
| / | Mọi người | TrangChu.jsx (pages/chung/trang_chu) | KhungCongKhai | Phần 9 |
| /khoa-hoc | Mọi người | TrangDanhSachKhoaHoc.jsx (pages/chung/danh_sach_khoa_hoc) | KhungCongKhai | Phần 10 |
| /khoa-hoc/:id | Mọi người (máy chủ xét quyền xem) | TrangChiTietKhoaHoc.jsx (pages/chung/chi_tiet_khoa_hoc) | KhungCongKhai | Phần 11 |
| /khoa-hoc/:id/hoc/:idBai | Mọi người (máy chủ xét chế độ: đầy đủ, học thử, chủ khóa hoặc admin) | TrangHoc.jsx (pages/chung/trang_hoc) | KhungCongKhai không chân trang | Phần 14 |
| /chinh-sach | Mọi người | pages/chung/chinh_sach_loi/TrangChinhSach.jsx | KhungCongKhai | Đã làm (Phần 1) |
| /dang-ky | Khách | pages/chung/dang_ky/TrangDangKy.jsx | KhungTaiKhoan | Đã làm (Phần 2) |
| /dang-nhap | Khách | pages/chung/dang_nhap/TrangDangNhap.jsx | KhungTaiKhoan | Đã làm (Phần 3) |
| /xac-nhan-dang-nhap | Khách đang chờ mã | pages/chung/dang_nhap/TrangXacNhanDangNhap.jsx | KhungTaiKhoan | Đã làm (Phần 3) |
| /quen-mat-khau | Khách | pages/chung/quen_mat_khau/TrangQuenMatKhau.jsx | KhungTaiKhoan | Đã làm (Phần 4) |
| /dat-lai-mat-khau | Khách đang chờ mã | pages/chung/quen_mat_khau/TrangDatLaiMatKhau.jsx | KhungTaiKhoan | Đã làm (Phần 4) |
| /doi-mat-khau | Cả ba vai trò | pages/chung/doi_mat_khau/TrangDoiMatKhau.jsx | KhungTaiKhoan | Đã làm (Phần 5) |
| /doi-gmail | Cả ba vai trò | pages/chung/doi_gmail/TrangDoiGmail.jsx | KhungTaiKhoan | Đã làm (Phần 5) |
| /ho-so (và các neo #...) | Cả ba vai trò | pages/chung/ho_so/TrangHoSo.jsx | KhungCongKhai hoặc DauTrangQuanTri, bên trong KhungHoSo | Đã làm (Phần 5, 7, 8, 13, 14); hai mục Ví, Rút tiền tạm chờ Phần 17 |
| /nguoi-cung-cap/tao-khoa-hoc | Người cung cấp | pages/nguoi_cung_cap/tao_khoa_hoc/TrangTaoKhoaHoc.jsx | KhungCongKhai | Đã làm (Phần 7) |
| /nguoi-cung-cap/khoa-hoc/:id | Người cung cấp chủ khóa | pages/nguoi_cung_cap/quan_ly_khoa_hoc/TrangQuanLyKhoaHoc.jsx | KhungCongKhai | Đã làm (Phần 8) |
| /gio-hang | Khách, học viên (người cung cấp, admin thấy 403) | TrangGioHang.jsx (pages/chung/gio_hang) | KhungCongKhai | Phần 12 |
| /thong-tin-don-hang?khoa=... hoặc ?mua_ngay=... | Học viên (khách sang đăng nhập, người cung cấp, admin thấy 403) | TrangThongTinDonHang.jsx (pages/hoc_vien/dat_hang_thanh_toan) | KhungCongKhai | Phần 13 |
| /thanh-toan/ket-qua?vnp_... hoặc ?don=<id> | Học viên chủ đơn (trang tự xét người xem) | TrangKetQuaThanhToan.jsx (pages/hoc_vien/dat_hang_thanh_toan) | KhungCongKhai | Phần 13 |
| /don-hang/:id | Học viên (đơn của mình, đơn khác 404) | TrangChiTietDonHang.jsx (pages/hoc_vien/dat_hang_thanh_toan) | KhungCongKhai | Phần 13 |
| /quan-tri | Admin | (tự chuyển sang /quan-tri/khoa-hoc) | KhungQuanTri | |
| /quan-tri/danh-muc | Admin | pages/quan_tri/quan_tri_danh_muc/TrangQuanTriDanhMuc.jsx | KhungQuanTri | Đã làm (Phần 6) |
| /quan-tri/khoa-hoc, /bao-cao-khoa-hoc, /bao-cao-danh-gia, /nguoi-dung, /don-hang, /rut-tien, /chinh-sach | Admin | (tạm chỉ có tiêu đề) | KhungQuanTri | Tạm, chờ Phần 19 đến 24 |
| Mọi địa chỉ khác | Mọi người | pages/chung/chinh_sach_loi/TrangLoi.jsx (404) | KhungCongKhai | Đã làm (Phần 1) |

## Từng chức năng đã làm

### 1. Khung trang dùng chung: đầu trang, chân trang, menu danh mục, ô thông báo nhỏ (Phần 1)
- Trang người dùng thấy: mọi trang có đầu trang công khai (/, /chinh-sach, /ho-so của học viên và người cung cấp, /nguoi-cung-cap/tao-khoa-hoc, trang lỗi).
- Thành phần giao diện: components/khung_trang/KhungCongKhai.jsx, DauTrang.jsx, ChanTrang.jsx, Logo.jsx; components/anh/AnhDaiDien.jsx; contexts/ThongBaoProvider.jsx (ô thông báo nhỏ); components/he_thong/TuCuonTrang.jsx.
- File frontend gọi máy chủ: api/khungTrang.js (layMenuDanhMuc, layCongThanhToan, và layNguoiXem để biết đầu trang kiểu nào).
- Đường API và file backend: thư mục backend/chuc_nang/khung_trang. GET /api/danh-muc/menu (khungTrang.duongDan.js, khungTrang.nhanYeuCau.js menuDanhMuc, repositories/danhMucRepository.js layMenu); GET /api/cong-thanh-toan/mac-dinh (khungTrang.nhanYeuCau.js congThanhToanMacDinh, repositories/congThanhToanRepository.js); GET /api/tai-khoan/toi (xem mục 4 bên dưới).
- Bảng database: danh_muc, khoa_hoc, cong_thanh_toan, gio_hang (số trên giỏ), thong_bao (số trên chuông).
- Đặc tả: docs/dac_ta/phan_01_khung_trang_chinh_sach_loi.md, Phần chung C9.
- Kiểm thử: docs/kiem_thu/phan_01_khung_trang_chinh_sach_loi.md; backend/tests/phan_01_khung_trang_chinh_sach_loi.test.js (P01-07, P01-08); frontend/src/utils/dinhDang.test.js.
- Thiết kế: thiet_ke/chung/dau_trang_da_dang_nhap.html, dau_trang_admin_xem_cong_khai.html; thiet_ke/trang_chu/trang_chu.html (chân trang chuẩn); thiet_ke/danh_gia_bao_cao/bao_cao_thanh_cong.html (kiểu ô thông báo nhỏ).

### 2. Khung khu quản trị và ba số tròn (Phần 1)
- Trang người dùng thấy: mọi trang /quan-tri/... (admin).
- Thành phần giao diện: components/khung_trang/quan_tri/KhungQuanTri.jsx, DauTrangQuanTri.jsx; components/he_thong/ChanTheoVaiTro.jsx (chặn người không phải admin).
- File frontend gọi máy chủ: api/khungTrang.js (laySoChoXuLy).
- Đường API và file backend: GET /api/quan-tri/so-cho-xu-ly (thư mục backend/chuc_nang/khung_trang: khungTrang.duongDan.js, khungTrang.nhanYeuCau.js soChoXuLy; repositories/quanTriRepository.js; chặn admin ở chuc_nang/tatCaDuongDan.js).
- Bảng database: bao_cao_khoa_hoc, bao_cao_danh_gia, yeu_cau_rut_tien.
- Đặc tả: phan_01, Phần chung C9.
- Kiểm thử: P01-09 trong backend/tests/phan_01_khung_trang_chinh_sach_loi.test.js.
- Thiết kế: thiet_ke/quan_tri_khoa_hoc/danh_sach_khoa_hoc.html (phần khung).

### 3. Trang Chính sách và điều khoản (Phần 1)
- Trang người dùng thấy: /chinh-sach, file frontend/src/pages/chung/chinh_sach_loi/TrangChinhSach.jsx.
- Thành phần giao diện: KhungCongKhai, components/noi_dung/NoiDungChinhSach.jsx, TuCuonTrang (cuộn tới #dieu-N), utils/dungNoiDungChinhSach.js, utils/dinhDang.js.
- File frontend gọi máy chủ: api/chinhSach.js (layChinhSach).
- Đường API và file backend: GET /api/chinh-sach (thư mục backend/chuc_nang/chinh_sach: chinhSach.duongDan.js, chinhSach.nhanYeuCau.js, chinhSach.xuLy.js). File nội dung: luu_tru/noi_dung/chinh_sach.json, chép từ du_lieu_mac_dinh/chinh_sach.json bởi lib/khoiDong.js lúc khởi động.
- Bảng database: không dùng bảng nào.
- Đặc tả: phan_01 mục 1.3, 1.4.
- Kiểm thử: P01-10, P01-11 (backend); dungNoiDungChinhSach.test.js (frontend).
- Thiết kế: thiet_ke/chinh_sach_loi/chinh_sach_dieu_khoan.html.

### 4. Biết ai đang xem trang và tự đẩy ra khi bị khóa hoặc đăng nhập nơi khác (Phần 1, C4)
- Trang người dùng thấy: mọi trang. Khi bị đẩy ra thì về /dang-nhap với dòng đỏ "Tài khoản đã bị khóa. Lý do: ..." hoặc "Tài khoản của bạn vừa đăng nhập ở một địa chỉ mạng khác."
- Thành phần giao diện: contexts/AuthProvider.jsx, hooks/useAuth.js.
- File frontend gọi máy chủ: api/khungTrang.js (layNguoiXem), api/client.js (bắt lỗi 401 TAI_KHOAN_BI_KHOA, DANG_NHAP_NOI_KHAC).
- Đường API và file backend: GET /api/tai-khoan/toi (thư mục backend/chuc_nang/khung_trang: khungTrang.nhanYeuCau.js nguoiDangXem, khungTrang.xuLy.js thongTinNguoiXem); middleware/auth.js docPhien chạy ở mọi đường; lib/token.js đọc cookie.
- Bảng database: nguoi_dung, hoc_vien, nguoi_cung_cap, quan_tri_vien, gio_hang, thong_bao.
- Đặc tả: Phần chung C4; phan_01 mục 1.4.
- Kiểm thử: P01-01 đến P01-05 (backend).

### 5. Chặn trang theo vai trò, trang 403 và 404 (Phần 1, C5)
- Trang người dùng thấy: trang 403 hiện ngay tại địa chỉ đang mở khi sai vai trò; trang 404 với địa chỉ không có. File pages/chung/chinh_sach_loi/TrangLoi.jsx.
- Thành phần giao diện: components/he_thong/ChanTheoVaiTro.jsx, router/AppRouter.jsx, KhungCongKhai.
- Máy chủ: middleware/auth.js (canDangNhap, canChuaDangNhap, canVaiTro) chặn ở mọi đường; chặn theo nhóm địa chỉ ở chuc_nang/tatCaDuongDan.js; middleware/errorHandler.js (notFound).
- Đặc tả: Phần chung C5; phan_01.
- Kiểm thử: các test phân quyền của từng phần (ví dụ P02-13, P06-10, P07-21); khung_kiem_tra_ket_noi.test.js (404 của API).
- Thiết kế: thiet_ke/chinh_sach_loi/loi_403.html, loi_404.html.

### 6. Đăng ký (Phần 2)
- Trang người dùng thấy: /dang-ky, file frontend/src/pages/chung/dang_ky/TrangDangKy.jsx.
- Thành phần giao diện: components/khung_trang/KhungTaiKhoan.jsx, components/bieu_mau/ONhapChung.jsx, hooks/useThongBao.js; kiểm trước bằng utils/kiemTraDangKy.js.
- File frontend gọi máy chủ: api/dangKy.js (dangKy).
- Đường API và file backend: POST /api/tai-khoan/dang-ky (thư mục backend/chuc_nang/dang_ky: dangKy.duongDan.js với canChuaDangNhap và validate, dangKy.kiemTra.js schemaDangKy, dangKy.nhanYeuCau.js, dangKy.xuLy.js; repositories/nguoiDungRepository.js; lib/maGioiThieu.js).
- Bảng database: nguoi_dung, hoc_vien hoặc nguoi_cung_cap.
- Đặc tả: docs/dac_ta/phan_02_dang_ky.md.
- Kiểm thử: docs/kiem_thu/phan_02_dang_ky.md; backend/tests/phan_02_dang_ky.test.js; frontend/src/utils/kiemTraDangKy.test.js.
- Thiết kế: thiet_ke/dang_ky/dang_ky.html, dang_ky_de_trong.html, dang_ky_sai_dinh_dang.html, dang_ky_da_ton_tai.html.

### 7. Đăng nhập (Phần 3)
- Trang người dùng thấy: /dang-nhap (kèm ?quay_lai= và ?tu=mua), file frontend/src/pages/chung/dang_nhap/TrangDangNhap.jsx.
- Thành phần giao diện: KhungTaiKhoan, DongBao, ONhapChung; utils/trangSauDangNhap.js (chọn trang sau đăng nhập), utils/thoiGianChoGuiLaiMa.js (khi phải nhập mã).
- File frontend gọi máy chủ: api/dangNhap.js (dangNhap).
- Đường API và file backend: POST /api/tai-khoan/dang-nhap (thư mục backend/chuc_nang/dang_nhap: dangNhap.duongDan.js, dangNhap.kiemTra.js schemaDangNhap, dangNhap.nhanYeuCau.js, dangNhap.xuLy.js; lib/boDem.js, lib/token.js, lib/diaChiIp.js; repositories/nguoiDungRepository.js).
- Bảng database: nguoi_dung, hoc_vien (địa chỉ IP); gio_hang, thong_bao (đếm số cho đầu trang).
- Đặc tả: docs/dac_ta/phan_03_dang_nhap.md mục 3.4 (thứ tự 6 bước), Phần chung C4, C13.
- Kiểm thử: docs/kiem_thu/phan_03_dang_nhap.md; backend/tests/phan_03_dang_nhap.test.js (P03-01 đến P03-09, P03-19, P03-21); frontend/src/utils/trangSauDangNhap.test.js.
- Thiết kế: thiet_ke/dang_nhap/dang_nhap*.html (6 màn) và tu_nut_mua*.html (6 màn).

### 8. Xác nhận đăng nhập từ địa chỉ mạng mới (Phần 3)
- Trang người dùng thấy: /xac-nhan-dang-nhap, file frontend/src/pages/chung/dang_nhap/TrangXacNhanDangNhap.jsx.
- Thành phần giao diện: KhungTaiKhoan, DongBao, ONhapChung; hooks/useDemNguoc.js; utils/thoiGianChoGuiLaiMa.js; utils/trangSauDangNhap.js.
- File frontend gọi máy chủ: api/dangNhap.js (xacNhanDangNhap, guiLaiMaDangNhap).
- Đường API và file backend: POST /api/tai-khoan/xac-nhan-dang-nhap và POST /api/tai-khoan/gui-lai-ma-dang-nhap (thư mục backend/chuc_nang/dang_nhap: dangNhap.duongDan.js, dangNhap.nhanYeuCau.js, dangNhap.xuLy.js xacNhanDangNhap, guiLaiMaDangNhap, guiMaXacNhan; lib/token.js cookie ava_cho_xac_nhan; lib/email.js gửi mã; lib/taoMa6So.js; lib/boDem.js tối đa 5 lần một giờ; repositories/xacMinhIpRepository.js).
- Bảng database: xac_minh_ip, hoc_vien, nguoi_dung.
- Đặc tả: phan_03 mục 3.3 đến 3.5.
- Kiểm thử: P03-10 đến P03-18 (backend).
- Thiết kế: thiet_ke/dang_nhap/xac_nhan_dang_nhap.html.

### 9. Đăng xuất (Phần 3)
- Trang người dùng thấy: nút "Đăng xuất" ở menu ảnh đại diện (DauTrang.jsx, DauTrangQuanTri.jsx) và ở khung hồ sơ (KhungHoSo.jsx). Đăng xuất xong về trang chủ.
- Thành phần giao diện: contexts/AuthProvider.jsx (hàm dangXuat).
- File frontend gọi máy chủ: api/dangXuat.js (dangXuat).
- Đường API và file backend: POST /api/tai-khoan/dang-xuat (thư mục backend/chuc_nang/dang_xuat: dangXuat.duongDan.js, dangXuat.nhanYeuCau.js; lib/token.js xoaPhien). Luôn trả 200 kể cả khi phiên đã hết.
- Bảng database: không.
- Đặc tả: phan_03 mục 3.3, 3.5.
- Kiểm thử: P03-20.

### 10. Quên mật khẩu và đặt lại mật khẩu (Phần 4)
- Trang người dùng thấy: /quen-mat-khau (TrangQuenMatKhau.jsx) rồi /dat-lai-mat-khau (TrangDatLaiMatKhau.jsx), trong frontend/src/pages/chung/quen_mat_khau.
- Thành phần giao diện: KhungTaiKhoan, DongBao, ONhapChung; hooks/useDemNguoc.js; utils/thoiGianChoGuiLaiMa.js; hooks/useThongBao.js.
- File frontend gọi máy chủ: api/quenMatKhau.js (quenMatKhau, guiLaiMaDatLai, datLaiMatKhau).
- Đường API và file backend: POST /api/tai-khoan/quen-mat-khau, /gui-lai-ma-dat-lai, /dat-lai-mat-khau (thư mục backend/chuc_nang/quen_mat_khau: quenMatKhau.duongDan.js, quenMatKhau.kiemTra.js schemaQuenMatKhau và schemaDatLaiMatKhau, quenMatKhau.nhanYeuCau.js, quenMatKhau.xuLy.js guiMaDatLai, quenMatKhau, guiLaiMaDatLai, datLaiMatKhau; lib/email.js; lib/taoMa6So.js; lib/boDem.js gỡ tạm chặn; repositories/maDatLaiMatKhauRepository.js, nguoiDungRepository.js).
- Bảng database: ma_dat_lai_mat_khau, nguoi_dung.
- Đặc tả: docs/dac_ta/phan_04_quen_mat_khau.md.
- Kiểm thử: docs/kiem_thu/phan_04_quen_mat_khau.md; backend/tests/phan_04_quen_mat_khau.test.js.
- Thiết kế: thiet_ke/quen_mat_khau/quen_mat_khau.html, dat_lai_mat_khau.html.

### 11. Hồ sơ cá nhân: xem, sửa thông tin, đổi ảnh đại diện (Phần 5)
- Trang người dùng thấy: /ho-so và /ho-so#thong-tin-ca-nhan, file frontend/src/pages/chung/ho_so/TrangHoSo.jsx và cac_phan/MucThongTinCaNhan.jsx.
- Thành phần giao diện: KhungCongKhai (học viên, người cung cấp) hoặc DauTrangQuanTri (admin), KhungHoSo, AnhDaiDien, ONhapChung, ChanTheoVaiTro; utils/kiemTraHoSo.js.
- File frontend gọi máy chủ: api/hoSo.js (layHoSo, capNhatHoSo, doiAnhDaiDien).
- Đường API và file backend: GET /api/ho-so, PUT /api/ho-so, POST /api/ho-so/anh-dai-dien (thư mục backend/chuc_nang/ho_so: hoSo.duongDan.js, hoSo.kiemTra.js, hoSo.nhanYeuCau.js có nhanFileAnhDaiDien nhận ảnh bằng multer, hoSo.xuLy.js; lib/loaiFile.js); ảnh lấy lại qua GET /api/anh/anh_dai_dien/<tên file> (thư mục backend/chuc_nang/lay_anh).
- Bảng database: nguoi_dung, hoc_vien, don_hang (kiểm đã có đơn), khoa_hoc (kiểm đã đăng khóa), quan_tri_vien.
- Đặc tả: docs/dac_ta/phan_05_ho_so.md, Phần chung C12.
- Kiểm thử: docs/kiem_thu/phan_05_ho_so.md; backend/tests/phan_05_ho_so.test.js (P05-01 đến P05-10); frontend/src/utils/kiemTraHoSo.test.js.
- Thiết kế: thiet_ke/ho_so/ho_so_hoc_vien.html, ho_so_hoc_vien_bao_loi.html, ho_so_hoc_vien_da_luu.html, ho_so_nguoi_cung_cap.html, ho_so_admin.html.

### 12. Đổi mật khẩu và đổi Gmail (Phần 5)
- Trang người dùng thấy: /doi-mat-khau, file frontend/src/pages/chung/doi_mat_khau/TrangDoiMatKhau.jsx; /doi-gmail, file frontend/src/pages/chung/doi_gmail/TrangDoiGmail.jsx.
- Thành phần giao diện: KhungTaiKhoan, DongBao, ONhapChung, hooks/useThongBao.js, hooks/useDemNguoc.js; utils/kiemTraHoSo.js (kiemTraMatKhauMoi), utils/kiemTraDangKy.js (kiemTraGmail).
- File frontend gọi máy chủ: api/doiMatKhau.js, api/doiGmail.js.
- Đường API và file backend: hai đường dưới /api/ho-so/doi-mat-khau (thư mục backend/chuc_nang/doi_mat_khau), năm đường dưới /api/ho-so/doi-gmail (thư mục backend/chuc_nang/doi_gmail); lib/luotDoiTaiKhoan.js, lib/boDem.js, lib/email.js; repositories/nguoiDungRepository.js layMatKhauDaBam, capNhatMatKhau, capNhatGmail.
- Bảng database: nguoi_dung; đổi Gmail thêm ma_dat_lai_mat_khau, xac_minh_ip (hủy mã đang chờ).
- Đặc tả: phan_05 mục 5.3, 5.4.
- Kiểm thử: P05-11, P05-12, P05-19 đến P05-28 (backend/tests/phan_05_doi_mat_khau_gmail.test.js); kiemTraHoSo.test.js (test "Đổi mật khẩu, bước 2"); bấm tay P05-29 đến P05-31.
- Thiết kế: không có màn riêng, theo khung trang đăng nhập (thiet_ke/dang_nhap/).

### 13. Thông tin hợp đồng của admin (Phần 5)
- Trang người dùng thấy: /ho-so#thong-tin-hop-dong (chỉ admin), file frontend/src/pages/chung/ho_so/cac_phan/quan_tri/thong_tin_hop_dong/MucHopDong.jsx.
- File frontend gọi máy chủ: api/hoSo.js (layHoSo).
- Đường API và file backend: GET /api/ho-so (backend/chuc_nang/ho_so/hoSo.xuLy.js xemHoSo, repositories/quanTriVienRepository.js docHopDong).
- Bảng database: quan_tri_vien.
- Đặc tả: phan_05 mục 5.3.
- Kiểm thử: P05-01 (xem theo vai trò), P05-13 (admin không sửa được hợp đồng).
- Thiết kế: thiet_ke/ho_so/ho_so_admin.html.

### 14. Quản trị danh mục: xem, thêm, sửa tên, xóa, gộp (Phần 6)
- Trang người dùng thấy: /quan-tri/danh-muc, file frontend/src/pages/quan_tri/quan_tri_danh_muc/TrangQuanTriDanhMuc.jsx.
- Thành phần giao diện: KhungQuanTri, DauTrangQuanTri, ChanTheoVaiTro, HopThoai, PhanTrang, HopTenDanhMuc.jsx (dùng ONhapChung); utils/kiemTraDanhMuc.js, utils/phanTrang.js.
- File frontend gọi máy chủ: api/quanTriDanhMuc.js (layTrangDanhMuc, themDanhMuc, doiTenDanhMuc, xoaDanhMuc, gopDanhMuc).
- Đường API và file backend: GET, POST /api/quan-tri/danh-muc; PUT, DELETE /api/quan-tri/danh-muc/:id; POST /api/quan-tri/danh-muc/gop (chặn admin ở chuc_nang/tatCaDuongDan.js; thư mục backend/chuc_nang/quan_tri_danh_muc: quanTriDanhMuc.duongDan.js, quanTriDanhMuc.kiemTra.js, quanTriDanhMuc.nhanYeuCau.js, quanTriDanhMuc.xuLy.js; repositories/danhMucRepository.js, khoaHocRepository.js, lichSuKhoaHocRepository.js).
- Bảng database: danh_muc, khoa_hoc, lich_su_khoa_hoc (khi gộp).
- Đặc tả: docs/dac_ta/phan_06_quan_tri_danh_muc.md.
- Kiểm thử: docs/kiem_thu/phan_06_quan_tri_danh_muc.md; backend/tests/phan_06_quan_tri_danh_muc.test.js; frontend/src/utils/kiemTraDanhMuc.test.js, phanTrang.test.js.
- Thiết kế: thiet_ke/quan_tri_danh_muc/danh_muc.html, danh_muc_gop.html.

### 15. Danh sách danh mục cho người đã đăng nhập (Phần 6, dùng ở Phần 7)
- Trang người dùng thấy: ô "Danh mục" ở bước 1 trang tạo khóa (Buoc1ThongTinKhoaHoc.jsx).
- File frontend gọi máy chủ: api/taoKhoaHoc.js (layTatCaDanhMuc), gọi từ TrangTaoKhoaHoc.jsx.
- Đường API và file backend: GET /api/danh-muc (thư mục backend/chuc_nang/tao_khoa_hoc: taoKhoaHoc.duongDan.js với canDangNhap, taoKhoaHoc.nhanYeuCau.js tatCaDanhMuc, repositories/danhMucRepository.js layTatCa).
- Bảng database: danh_muc.
- Đặc tả: phan_06 mục 6.6.
- Kiểm thử: P06-11.

### 16. Tạo khóa học, bước 1: thông tin khóa và ảnh bìa (Phần 7)
- Trang người dùng thấy: /nguoi-cung-cap/tao-khoa-hoc, bước 1. File frontend/src/pages/nguoi_cung_cap/tao_khoa_hoc/TrangTaoKhoaHoc.jsx, cùng các file trong components/soan_khoa_hoc/nguoi_cung_cap: Buoc1ThongTinKhoaHoc.jsx, ChonAnhBia.jsx, ThanhBuoc.jsx, ONhapKhoaHoc.jsx.
- Thành phần giao diện: KhungCongKhai, ChanTheoVaiTro, HopThoai (hộp rời trang); hooks/useHoiKhiRoiTrang.js; utils/soanKhoaHoc.js, utils/kiemTraDanhMuc.js.
- Lối vào: nút "+ Tạo khóa học mới" ở /ho-so#quan-ly-khoa-hoc (MucQuanLyKhoaHoc.jsx) hoặc mục "Tạo khóa học" trên đầu trang (DauTrang.jsx).
- File frontend gọi máy chủ: api/hoSo.js (layHoSo, kiểm thiếu họ tên), api/taoKhoaHoc.js (layTatCaDanhMuc, guiFileTam loại "Ảnh bìa", xoaFileTam, xoaTatCaFileTam khi mở trang).
- Đường API và file backend: POST /api/nguoi-cung-cap/file-tam, DELETE /api/nguoi-cung-cap/file-tam/:ma_file_tam, DELETE /api/nguoi-cung-cap/file-tam (thư mục backend/chuc_nang/tao_khoa_hoc: taoKhoaHoc.duongDan.js, taoKhoaHoc.kiemTra.js schemaFileTam, taoKhoaHoc.nhanYeuCau.js, taoKhoaHoc.xuLy.js khu tải file; lib/loaiFile.js).
- Bảng database: không ghi bảng nào ở bước này (file tạm nằm trong luu_tru/tam).
- Đặc tả: docs/dac_ta/phan_07_tao_khoa_hoc.md mục 7.3, 7.4, 7.5.
- Kiểm thử: docs/kiem_thu/phan_07_tao_khoa_hoc.md; backend/tests/phan_07_tao_khoa_hoc.test.js (P07-01, P07-02, P07-10, P07-13); frontend/src/utils/soanKhoaHoc.test.js (bước 1, danh mục "Khác", ô giá).
- Thiết kế: thiet_ke/tao_khoa_hoc/buoc_1.html, buoc_1_bao_loi.html.
- Kế hoạch: docs/ke_hoach/phan_07_ke_hoach.md.

### 17. Tạo khóa học, bước 2 và thêm bài video, tài liệu (Phần 7)
- Trang người dùng thấy: bước 2 và màn "Thêm bài học", "Sửa bài học" (cùng địa chỉ /nguoi-cung-cap/tao-khoa-hoc). File Buoc2BaiHoc.jsx, ManSoanBai.jsx, ChonFileBai.jsx.
- Thành phần giao diện: HopThoai (hộp xóa bài), ONhapKhoaHoc; utils/soanKhoaHoc.js (chèn, xóa, đổi số thứ tự bài; định dạng dung lượng, thời lượng).
- File frontend gọi máy chủ: api/taoKhoaHoc.js (guiFileTam loại "Video" hoặc "Tài liệu", có tiến độ và hủy; xoaFileTam).
- Đường API và file backend: POST và DELETE /api/nguoi-cung-cap/file-tam (như mục 16); taoKhoaHoc.xuLy.js kiểm loại thật, 300MB hoặc 20MB, thời lượng 1 giây đến 6 giờ, hạn mức 5GB, đủ 50 bài, trùng dấu vân tay; repositories/baiHocRepository.js (coMaBamDangDung, dungLuongDaDung).
- Bảng database: đọc bai_hoc, khoa_hoc.
- Đặc tả: phan_07 mục 7.3 đến 7.5, Phần chung C3, C12.
- Kiểm thử: P07-01 đến P07-09 (backend); soanKhoaHoc.test.js (chèn, xóa, sửa bài, thời lượng, dung lượng).
- Thiết kế: thiet_ke/tao_khoa_hoc/buoc_2_chua_du_3_bai.html, them_bai_video.html, them_bai_tai_lieu_sai_loai_file.html, them_bai_video_qua_300mb.html, them_bai_video_khong_phat_duoc.html, them_bai_file_da_co.html; thiet_ke/quan_ly_khoa_hoc/buoc_2_loi_bai_so_1.html.

### 18. Soạn bài trắc nghiệm khi tạo khóa (Phần 7, đợt 3)
- Trang người dùng thấy: màn thêm hoặc sửa bài, chọn loại "Trắc nghiệm". File frontend/src/components/soan_khoa_hoc/nguoi_cung_cap/SoanTracNghiem.jsx (trong ManSoanBai.jsx).
- Thành phần giao diện: ONhapKhoaHoc; utils/soanKhoaHoc.js (kiemTraBai, taoCauMoi, CAC_LUA_CHON).
- File frontend gọi máy chủ: không gọi riêng; câu hỏi được gửi cùng lúc bấm "Đăng" (mục 19).
- Đường API và file backend: POST /api/nguoi-cung-cap/khoa-hoc; luật trắc nghiệm ở chuc_nang/tao_khoa_hoc/taoKhoaHoc.kiemTra.js (5 đến 50 câu, 4 lựa chọn, đáp án A B C D, 1 đến 180 phút, bài số 1 không được là trắc nghiệm); ghi câu bằng repositories/baiHocRepository.js themCauHoi.
- Bảng database: bai_hoc (thoi_gian_lam_bai), cau_hoi_bai_tap.
- Đặc tả: phan_07 mục 7.3, 7.4, 7.7.
- Kiểm thử: P07-14, P07-15 (backend); soanKhoaHoc.test.js (bài trắc nghiệm hợp lệ, biên, thời gian, dưới 5 câu, lỗi từng câu, bài số 1).
- Thiết kế: thiet_ke/tao_khoa_hoc/them_bai_trac_nghiem.html, them_bai_trac_nghiem_bao_loi.html.
- Lưu ý: học viên làm bài trắc nghiệm là Phần 15 (backend > chuc_nang > trac_nghiem, trang học KhungTracNghiem.jsx).

### 19. Đăng khóa học (Phần 7)
- Trang người dùng thấy: nút "Đăng" ở bước 2 mở hộp cam kết (Buoc2BaiHoc.jsx, HopCamKet.jsx trong components/soan_khoa_hoc/nguoi_cung_cap); xong báo "Đã đăng khóa học" và về /ho-so#quan-ly-khoa-hoc. Logic gửi ở TrangTaoKhoaHoc.jsx.
- Thành phần giao diện: HopThoai, hooks/useThongBao.js; utils/soanKhoaHoc.js (dựng dữ liệu gửi, đọc lỗi từ máy chủ).
- File frontend gọi máy chủ: api/taoKhoaHoc.js (dangKhoaHoc).
- Đường API và file backend: POST /api/nguoi-cung-cap/khoa-hoc (app.js đặt giới hạn 20MB cho đường này; thư mục backend/chuc_nang/tao_khoa_hoc: taoKhoaHoc.duongDan.js, taoKhoaHoc.kiemTra.js schemaDangKhoaHoc, taoKhoaHoc.nhanYeuCau.js dangKhoaHoc, taoKhoaHoc.xuLy.js dangKhoaHoc và docFileTam; repositories/nguoiDungRepository.js, danhMucRepository.js, khoaHocRepository.js, baiHocRepository.js, lichSuKhoaHocRepository.js; database/db.js withTransaction).
- Bảng database: nguoi_dung (kiểm họ tên, số điện thoại), danh_muc (có thể tạo mới khi chọn "Khác"), khoa_hoc, bai_hoc, cau_hoi_bai_tap, lich_su_khoa_hoc. File chuyển từ luu_tru/tam sang luu_tru/video, tai_lieu, anh_bia.
- Đặc tả: phan_07 mục 7.4 đến 7.7, Phần chung C3, C15.
- Kiểm thử: P07-11 đến P07-22 (backend); soanKhoaHoc.test.js ("Dữ liệu gửi khi đăng").
- Thiết kế: thiet_ke/tao_khoa_hoc/buoc_2_hop_dang.html.
- Sau khi đăng, người cung cấp không đổi được họ tên, số điện thoại nữa (P07-22, kiểm ở hoSo.xuLy.js).

### 20. Dọn file tạm quá 24 giờ (Phần 7, C13)
- Người dùng không thấy; chạy ngầm trong máy chủ.
- File backend: backend/server.js (hẹn giờ mỗi giờ, chạy luôn một lần lúc bật), chuc_nang/tao_khoa_hoc/taoKhoaHoc.xuLy.js donFileTamQuaHan.
- Bảng database: không, so theo giờ của file trên đĩa (ngoại lệ C10).
- Đặc tả: Phần chung C13; phan_07.
- Kiểm thử: P07-30.

### 21a. Danh sách khóa của tôi và sao chép link giới thiệu (Phần 8)
- Trang người dùng thấy: /ho-so#quan-ly-khoa-hoc. File pages/chung/ho_so/cac_phan/nguoi_cung_cap/quan_ly_khoa_hoc/MucQuanLyKhoaHoc.jsx, TheKhoaQuanLy.jsx.
- Thành phần giao diện: components/nhan/NhanTrangThaiKhoa.jsx; utils/quanLyKhoaHoc.js, utils/saoChepChu.js.
- File frontend gọi máy chủ: api/quanLyKhoaHoc.js (layKhoaCuaToi).
- Đường API và file backend: GET /api/nguoi-cung-cap/khoa-hoc (backend/chuc_nang/quan_ly_khoa_hoc: quanLyKhoaHoc.nhanYeuCau.js, quanLyKhoaHoc.xuLy.js danhSachKhoaCuaToi; repositories/khoaHocRepository.js layCuaNguoiCungCap).
- Bảng database: khoa_hoc, bai_hoc (đọc).
- Đặc tả: phan_08 mục 8.3, 8.5. Kiểm thử: P08-01 (backend); quanLyKhoaHoc.test.js; bấm tay P08-23.
- Thiết kế: thiet_ke/ho_so/ho_so_nguoi_cung_cap.html.

### 21b. Trang quản lý khóa: ẩn, đăng lại, xóa khóa (Phần 8)
- Trang người dùng thấy: /nguoi-cung-cap/khoa-hoc/:id. File pages/nguoi_cung_cap/quan_ly_khoa_hoc/TrangQuanLyKhoaHoc.jsx, cac_phan/KhoiAnXoaKhoaHoc.jsx.
- Thành phần giao diện: components/soan_khoa_hoc/nguoi_cung_cap (ThanhBuoc, Buoc1ThongTinKhoaHoc chế độ chỉ xem, NhanTrangThaiKhoa, HopCamKet), HopThoai; utils/quanLyKhoaHoc.js.
- File frontend gọi máy chủ: api/quanLyKhoaHoc.js (layChiTietKhoa, tuAnKhoa, dangLaiKhoa, xoaKhoa), api/taoKhoaHoc.js (layTatCaDanhMuc, xoaTatCaFileTam).
- Đường API và file backend: GET /api/nguoi-cung-cap/khoa-hoc/:id, POST .../an, POST .../dang-lai, DELETE /api/nguoi-cung-cap/khoa-hoc/:id (backend/chuc_nang/quan_ly_khoa_hoc; repositories khoaHoc, baiHoc, donHang, baoCaoKhoaHoc, gioHang, lichSuKhoaHoc).
- Bảng database: khoa_hoc, bai_hoc, lich_su_khoa_hoc, gio_hang; đọc chi_tiet_don_hang, don_hang, bao_cao_khoa_hoc.
- Đặc tả: phan_08 mục 8.3 đến 8.5. Kiểm thử: P08-02, P08-03, P08-17 đến P08-22 (backend); quanLyKhoaHoc.test.js; bấm tay P08-25.
- Thiết kế: thiet_ke/quan_ly_khoa_hoc/buoc_1_*.html.

### 21c. Sửa khóa, sửa bài và đăng thay đổi (Phần 8)
- Trang người dùng thấy: /nguoi-cung-cap/khoa-hoc/:id, bước 1 (sửa thông tin), bước 2 (danh sách bài), màn "Thêm bài học", "Sửa bài học". File TrangQuanLyKhoaHoc.jsx và components/soan_khoa_hoc/nguoi_cung_cap (Buoc1ThongTinKhoaHoc, ChonAnhBia, Buoc2BaiHoc, ManSoanBai, ChonFileBai, SoanTracNghiem, HopCamKet).
- Thành phần giao diện: hooks/useHoiKhiRoiTrang.js (hỏi "Rời trang?"); utils/quanLyKhoaHoc.js (kiemTraBuoc1Sua, canhBaoBaiHocThu, taoDuLieuSua, baiTuMayChu), utils/soanKhoaHoc.js.
- File frontend gọi máy chủ: api/quanLyKhoaHoc.js (dangThayDoi), api/taoKhoaHoc.js (guiFileTam kèm idBaiHocDangThay, idBaiHocChoXoa; xoaFileTam), api/hoSo.js.
- Đường API và file backend: PUT /api/nguoi-cung-cap/khoa-hoc/:id (quanLyKhoaHoc.kiemTra.js schemaDangThayDoi, quanLyKhoaHoc.xuLy.js dangThayDoi); POST /api/nguoi-cung-cap/file-tam (taoKhoaHoc.xuLy.js nhanFileTam: thay file, bài chờ xóa); trac_nghiem/tracNghiem.xuLy.js chamLuot.
- Bảng database: khoa_hoc, bai_hoc, cau_hoi_bai_tap, danh_muc, lich_su_khoa_hoc, tien_do_hoc, luot_lam_bai; đọc chi_tiet_don_hang, don_hang. File cũ vào luu_tru/kho_luu_tru.
- Đặc tả: phan_08 mục 8.3 đến 8.5. Kiểm thử: P08-04 đến P08-16, P08-26 đến P08-29 (backend); quanLyKhoaHoc.test.js; bấm tay P08-24.
- Thiết kế: thiet_ke/quan_ly_khoa_hoc/buoc_1_dang_ban.html, buoc_2_*.html, sua_bai_doi_bai_hoc_thu.html; thiet_ke/tao_khoa_hoc/them_bai_*.html.

### 21. Lấy ảnh bìa và ảnh đại diện (Phần 5, C12)
- Trang người dùng thấy: mọi chỗ hiện ảnh đại diện (AnhDaiDien.jsx) và ảnh bìa xem trước. Đường dẫn ảnh do máy chủ trả sẵn dạng /api/anh/<thư mục>/<tên file>.
- Đường API và file backend: GET /api/anh/:thuMuc/:tenFile (thư mục backend/chuc_nang/lay_anh: layAnh.duongDan.js, layAnh.nhanYeuCau.js).
- Bảng database: không.
- Kiểm thử: P05-10.

### 22. Tạo tài khoản admin bằng lệnh npm run seed (khung dự án, C2)
- Người dùng không thấy trang; chạy bằng lệnh trong thư mục backend.
- File backend: scripts/seed.js, chuc_nang/tao_admin (taoAdmin.kiemTra.js, taoAdmin.xuLy.js), repositories/nguoiDungRepository.js, quanTriVienRepository.js, lib/maGioiThieu.js, config.js (đọc ba dòng ADMIN_ trong .env).
- Bảng database: nguoi_dung, quan_tri_vien.
- Đặc tả: Phần chung C2.
- Kiểm thử: backend/tests/khung_seed.test.js.

### 23. Kiểm tra máy chủ còn chạy (khung dự án, C6)
- Mở http://localhost:8000/api/kiem-tra-ket-noi thấy {"server":"ok","database":"ok"}.
- File backend: chuc_nang/khung_trang (khungTrang.duongDan.js, khungTrang.nhanYeuCau.js kiemTraKetNoi), repositories/heThongRepository.js.
- Kiểm thử: backend/tests/khung_kiem_tra_ket_noi.test.js.

### 24. Chạy kiểm thử và tự kiểm tra trên GitHub (khung dự án, C2)
- Backend: lệnh npm test chạy backend/scripts/kiemThu.js, các file trong backend/tests.
- Frontend: lệnh npm test chạy vitest với các file frontend/src/utils/*.test.js (cấu hình trong vite.config.js).
- GitHub: .github/workflows/ci.yml.

## Một yêu cầu chạy như thế nào (ví dụ bấm nút Đăng nhập)

Giả sử một học viên mở http://localhost:5173/dang-nhap, gõ tên đăng nhập và mật khẩu rồi bấm nút "Đăng nhập". Đây là đường đi của yêu cầu, từng bước, kèm file chịu trách nhiệm.

### Phía trình duyệt (frontend)

1. Trang hiện ra. Trình duyệt mở index.html, chạy src/main.jsx, rồi src/App.jsx. App.jsx bọc toàn web bằng AuthProvider (biết ai đang xem), ThongBaoProvider (ô thông báo nhỏ) và AppRouter. src/router/AppRouter.jsx thấy địa chỉ /dang-nhap nên hiện src/pages/chung/dang_nhap/TrangDangNhap.jsx, bọc trong khung hai cột components/khung_trang/KhungTaiKhoan.jsx. Hai ô nhập là components/bieu_mau/ONhapChung.jsx.
2. Bấm nút. Hàm guiDangNhap trong TrangDangNhap.jsx chạy. Nó kiểm trước hai ô bằng hàm kiemTraHaiO (để trống thì báo "Vui lòng nhập tên đăng nhập"; mật khẩu không đủ 6 chữ số thì báo "Mật khẩu phải gồm đúng 6 chữ số"). Có lỗi thì hiện chữ đỏ dưới ô và dừng, không gửi gì lên máy chủ.
3. Gọi máy chủ. Hai ô đúng thì trang gọi hàm dangNhap trong src/api/dangNhap.js. Hàm này dùng axios trong src/api/client.js gửi yêu cầu POST /api/tai-khoan/dang-nhap với nội dung { ten_dang_nhap, mat_khau }, có gửi kèm cookie (withCredentials).
4. Qua máy trung gian Vite. Trình duyệt gửi tới cổng 5173. frontend/vite.config.js có cấu hình proxy nên Vite chuyển yêu cầu sang http://localhost:8000 (backend) và gắn thêm địa chỉ IP thật của máy gửi (tiêu đề X-Forwarded-For).

### Phía máy chủ (backend)

5. Vào ứng dụng Express. backend/server.js đã bật máy chủ ở cổng 8000 bằng ứng dụng tạo trong backend/app.js. Yêu cầu lần lượt đi qua các lớp gắn trong app.js:
   - helmet thêm tiêu đề bảo mật; cors cho phép địa chỉ frontend.
   - express.json đọc nội dung JSON (tối đa 1MB).
   - cookieParser đọc cookie.
   - middleware/checkOrigin.js: đây là POST nên kiểm tiêu đề Origin phải đúng bằng CLIENT_ORIGIN, sai thì trả 403.
   - middleware/auth.js docPhien: chưa có cookie ava_phien nên coi là khách (req.nguoiDung = null).
6. Tìm đường. backend/chuc_nang/tatCaDuongDan.js gom địa chỉ của mọi chức năng; địa chỉ POST /tai-khoan/dang-nhap nằm ở backend/chuc_nang/dang_nhap/dangNhap.duongDan.js. Ở đó yêu cầu đi qua:
   - canChuaDangNhap (middleware/auth.js): người đã đăng nhập thì trả 403.
   - validate({ body: schemaDangNhap }) (middleware/validate.js với dang_nhap/dangNhap.kiemTra.js): kiểm lại hai ô ở máy chủ, bỏ khoảng trắng thừa ở tên. Sai thì trả 400 kèm cac_o.
7. Nhận yêu cầu. backend/chuc_nang/dang_nhap/dangNhap.nhanYeuCau.js hàm dangNhap lấy IP bằng layIp (lib/diaChiIp.js, đổi "::1" thành "127.0.0.1") rồi gọi phần luật.
8. Luật nghiệp vụ. backend/chuc_nang/dang_nhap/dangNhap.xuLy.js hàm dangNhap làm đúng thứ tự mục 3.4 của đặc tả Phần 3 (mỗi bước có một khung tiêu đề BƯỚC trong file):
   - Bước 2: hỏi lib/boDem.js dangBiChan xem tên hoặc IP có đang bị tạm chặn không. Bị chặn thì trả 429 "Bạn đã nhập sai nhiều lần, vui lòng thử lại sau 5 phút".
   - Bước 3: gọi repositories/nguoiDungRepository.js timDeDangNhap. Hàm này chạy câu SQL SELECT trên bảng nguoi_dung nối bảng hoc_vien, tìm theo tên đăng nhập (không phân biệt hoa thường). Rồi so mật khẩu bằng bcrypt.compare với cột mat_khau_da_bam. Không có tài khoản thì vẫn so với một bản băm giả để thời gian trả lời như nhau. Sai thì boDem.ghiSaiDangNhap ghi một lần sai và trả 400 "Tên đăng nhập hoặc mật khẩu không đúng".
   - Bước 4: cột khoa = 1 thì trả 401 TAI_KHOAN_BI_KHOA kèm lý do.
   - Bước 5 (chỉ học viên): chưa có hoc_vien.dia_chi_ip (lần đầu) thì lưu IP hiện tại bằng capNhatDiaChiIp (câu UPDATE bảng hoc_vien). Có IP rồi mà khác IP hiện tại thì gọi guiMaXacNhan: tạo mã 6 số (lib/taoMa6So.js), băm, ghi vào bảng xac_minh_ip (repositories/xacMinhIpRepository.js) và gửi Gmail bằng lib/email.js trong cùng một giao dịch (database/db.js withTransaction), rồi trả về "cần xác nhận".
   - Bước 6: đăng nhập được thì boDem.xoaSaiTheoTen xóa số lần sai, rồi thongTinNguoiXem (chuc_nang/khung_trang/khungTrang.xuLy.js) đọc lại người dùng (timTheoId) và đếm số khóa trong giỏ (repositories/gioHangRepository.js, bảng gio_hang).
9. Kết nối database. Mọi câu SQL ở bước 8 đi qua nhóm kết nối trong backend/database/db.js tới MySQL database ava (giờ +07:00). Tên bảng, tên cột đúng file database/AVA_CSDL_18-11.sql.
10. Trả kết quả. Quay lại dangNhap.nhanYeuCau.js:
    - Trường hợp đăng nhập xong: datPhien trong lib/token.js tạo mã JWT (id, vai trò, IP đã xác nhận), cất vào cookie ava_phien (httpOnly, SameSite=Lax, hạn 7 ngày) rồi trả JSON thông tin người xem, ví dụ { dang_nhap: true, id, ten_dang_nhap, ho_ten, vai_tro: 2, anh_dai_dien, so_khoa_trong_gio }.
    - Trường hợp cần xác nhận: datCookieChoXacNhan đặt cookie tạm ava_cho_xac_nhan (có chữ ký, sống 10 phút) rồi trả { can_xac_nhan: true, gmail_che, giay_cho_gui_lai }.
    - Trường hợp lỗi ở bất kỳ bước nào: lỗi được ném ra, middleware/errorHandler.js (gắn cuối app.js) đổi thành JSON { loi, ma, cac_o } với đúng mã HTTP.

### Quay về trang

11. Đọc kết quả. Kết quả đi ngược qua Vite về trình duyệt. src/api/client.js: thành công thì trả thẳng dữ liệu; lỗi thì đổi thành ApiError (src/api/ApiError.js) có message, ma, cacO. Lời gọi đăng nhập có boQuaBiDayRa nên lỗi tài khoản bị khóa không làm chuyển trang mà để trang tự hiện.
12. Trang xử lý. Trở lại TrangDangNhap.jsx:
    - Lỗi có cacO thì hiện chữ đỏ dưới đúng ô; lỗi chung (sai mật khẩu, bị chặn, bị khóa) thì hiện dòng đỏ phía trên nút (DongBao trong KhungTaiKhoan.jsx).
    - Cần xác nhận thì lưu Gmail đã che và mốc đếm ngược bằng utils/thoiGianChoGuiLaiMa.js rồi chuyển sang /xac-nhan-dang-nhap (TrangXacNhanDangNhap.jsx).
    - Đăng nhập xong thì hooks/useHoanTatDangNhap.js xử lý giỏ tạm (Phần 12: học viên gộp lên máy chủ, người cung cấp và admin xóa giỏ tạm), chọn trang tiếp bằng utils/trangSauDangNhap.js (có ?quay_lai hợp lệ thì về đó, trừ người cung cấp và admin đến từ nút mua; học viên về trang chủ, người cung cấp về /ho-so#quan-ly-khoa-hoc, admin về /quan-tri/khoa-hoc) rồi gọi setNguoiDung của contexts/AuthProvider.jsx. Đầu trang (DauTrang.jsx) đọc người dùng mới qua useAuth nên đổi ngay từ "Đăng nhập, Đăng ký" sang ảnh đại diện và số khóa trong giỏ.
13. Các yêu cầu sau. Từ giờ mỗi yêu cầu trình duyệt tự gửi kèm cookie ava_phien. middleware/auth.js docPhien đọc cookie đó ở mọi đường, đọc lại dòng nguoi_dung để biết người dùng là ai, và đẩy ra ngay nếu tài khoản bị khóa hoặc đã đăng nhập nơi khác.

Tóm tắt đường đi: TrangDangNhap.jsx, api/dangNhap.js, api/client.js, vite.config.js (proxy), app.js, checkOrigin.js, auth.js, chuc_nang/tatCaDuongDan.js, dangNhap.duongDan.js, validate.js với dangNhap.kiemTra.js, dangNhap.nhanYeuCau.js, dangNhap.xuLy.js (dùng boDem.js, taoMa6So.js, email.js, token.js, khungTrang.xuLy.js), repositories/nguoiDungRepository.js (và xacMinhIpRepository.js, gioHangRepository.js), db.js, MySQL (bảng nguoi_dung, hoc_vien, xac_minh_ip, gio_hang), rồi ngược lại qua errorHandler.js nếu lỗi, client.js, TrangDangNhap.jsx, AuthProvider.jsx, DauTrang.jsx.

---

# Những file hoặc thư mục thấy thừa, trùng hoặc chưa dùng tới

Chỉ liệt kê để bạn biết, chưa xóa và chưa sửa gì. Muốn xử lý chỗ nào thì bảo, sẽ liệt kê lại và chờ bạn duyệt trước.

## 1. File .gitkeep không còn cần
File .gitkeep là file rỗng chỉ để Git giữ một thư mục khi thư mục đó chưa có file nào. Các thư mục sau nay đã có file thật nên .gitkeep trong đó thừa (để lại cũng không ảnh hưởng gì):
- frontend/src/pages/quan_tri/.gitkeep
- frontend/src/pages/chung/.gitkeep
- frontend/src/pages/nguoi_cung_cap/.gitkeep

Ba file .gitkeep của backend/controllers, services, validators đã mất cùng các thư mục đó khi sắp xếp lại code ngày 29/11/2026. Riêng frontend/src/pages/hoc_vien/.gitkeep vẫn cần vì thư mục hoc_vien còn trống. Các file .gitkeep trong backend/luu_tru cũng vẫn cần (để giữ 8 thư mục con trên GitHub).

## 2. Tài liệu có câu đã cũ
- README.md:
  - mục 1 ghi "Khung dự án mới có phần nền, chưa có trang nào";
  - mục 9 ghi vào http://localhost:5173 thấy "trang 404 tạm";
  - mục 10 ghi "Lúc đầu có 5 kiểm thử của khung" và frontend "có 1 kiểm thử của khung".
  Nay đã có Phần 1 đến 7 nên các câu này không còn đúng.
- frontend/CLAUDE.md mục 2: dòng dinhDang.js "Phần 1 thêm hàm định dạng ngày giờ, mã đơn..." đã cũ (Phần 1 đã làm xong).
- Chú thích đầu frontend/src/utils/dinhDang.js ghi "Phần 1 thêm các hàm còn lại", cũng đã cũ.
- Mục "Khung dự án đã có sẵn" trong CLAUDE.md gốc ghi "router/AppRouter.jsx (hiện chỉ có trang 404 tạm)". Đây là mô tả khung ban đầu nên có thể giữ, nhưng dễ gây hiểu nhầm khi đọc lúc này.

## 3. Trùng nhau (phần lớn là cố ý)
- frontend/.gitignore trùng ý với .gitignore ở gốc (đều chặn node_modules, dist, file log, thư mục .vscode). File ở frontend do Vite tự tạo; giữ cũng không sao.
- backend/lib/chuViet.js và frontend/src/utils/chuViet.js giống hệt nhau. Cố ý: máy chủ và trình duyệt không dùng chung file được, hai file có chú thích nhắc nhau.
- backend/constants/vaiTro.js và frontend/src/constants/vaiTro.js cùng các số vai trò. Cố ý, cùng lý do.
- Các con số và câu báo của trang tạo khóa nằm ở cả backend (constants/nghiepVu.js, chuc_nang/tao_khoa_hoc/taoKhoaHoc.kiemTra.js và taoKhoaHoc.xuLy.js) và frontend (utils/soanKhoaHoc.js). Cố ý để trang kiểm trước, máy chủ kiểm lại. Khi đặc tả đổi số thì phải sửa cả hai bên.
- Câu "Ảnh phải là jpg hoặc png, tối đa 2MB" được viết ở hai chỗ ngay trong frontend: hằng ANH_SAI trong pages/chung/ho_so/cac_phan/MucThongTinCaNhan.jsx và trong utils/soanKhoaHoc.js. Có thể gom về một chỗ.
- Câu "Hãy cập nhật họ tên và số điện thoại trong hồ sơ trước khi tạo khóa học." có ở backend/chuc_nang/tao_khoa_hoc/taoKhoaHoc.xuLy.js và frontend TrangTaoKhoaHoc.jsx (cố ý, hai bên).
- Ba câu không xóa được khóa ("Khóa đã có người mua chỉ được ẩn."...) có ở backend quanLyKhoaHoc.xuLy.js và frontend utils/quanLyKhoaHoc.js (cố ý: trang làm mờ nút trước, máy chủ kiểm lại).

## 4. Chừa sẵn, chưa dùng tới (sẽ dùng ở phần sau)
- Thư viện pdfjs-dist trong frontend/package.json: chưa dùng, dành cho trang học Phần 14.
- Bốn biến VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_API_URL: Phần 13 đã dùng (lib/vnpay.js).
- backend/constants/trangThai.js: các nhóm NGUON_BAN, NGUON_DEN, LY_DO_BAO_CAO_DANH_GIA, BIEN_PHAP_BAO_CAO_DANH_GIA, LY_DO_BAO_CAO_KHOA_HOC, BIEN_PHAP_BAO_CAO_KHOA_HOC chưa được code chính dùng; TRANG_THAI_DON_HANG, LOAI_THONG_BAO, BI_AN_BOI mới chỉ dùng trong kiểm thử. Dành cho Phần 8 đến 23.
- backend/constants/nghiepVu.js: các số MUC_CHIA_GIOI_THIEU, MUC_CHIA_MAC_DINH, HIEU_LUC_LINK_GIOI_THIEU_GIO, TAM_GIU_TIEN_NGAY, HAN_HOAN_TIEN_NGAY, TIEN_DO_HOAN_TIEN_TOI_DA, HAN_THANH_TOAN_PHUT và phần lớn các số phân trang chưa dùng.
- frontend/src/utils/dinhDang.js: dinhDangTien, dinhDangNgayGio, dinhDangMaDon, chuTrangThaiKhoaHoc, chuBienPhapBaoCaoKhoaHoc, chuBienPhapBaoCaoDanhGia, chuNguonDen mới có kiểm thử, chưa trang nào dùng.
- backend/luu_tru/kho_luu_tru: thư mục đã tạo nhưng chưa có code ghi vào (Phần 8 giữ file cũ khi thay file, xóa bài).
- backend/repositories/thongBaoRepository.js mới có ít hàm (chờ Phần 18).
- frontend/src/pages/hoc_vien: thư mục trống.
- Hộp "Rời trang?" (useHoiKhiRoiTrang.js), khu file tạm trong taoKhoaHoc.xuLy.js, luật trong taoKhoaHoc.kiemTra.js: Phần 8 sẽ dùng lại khi sửa khóa.

## 5. Chỗ "tạm" đang có trong code (ghi chữ "tạm:" trong chú thích)
- frontend/src/router/AppRouter.jsx: 7 mục khu quản trị tạm chỉ có tiêu đề (chờ Phần 19 đến 24).
- frontend/src/pages/chung/ho_so/TrangHoSo.jsx: các mục "Khóa học của tôi", "Tiến độ học", "Ví", "Rút tiền" mới có khung và tiêu đề (chờ Phần 14, 17).
- frontend/src/components/khung_trang/DauTrang.jsx: bấm chuông thông báo chưa mở gì (chờ Phần 18).
- frontend/src/pages/chung/chi_tiet_khoa_hoc/cac_phan/KhungMuaHang.jsx: "Vào học" tạm mở bài số 1 (Phần 14 đổi sang gọi GET /api/khoa-hoc/:id/vao-hoc).
- Trang chi tiết khóa học: tên bài, "Xem thử", "Vào học" mở /khoa-hoc/:id/hoc/:idBai, địa chỉ này hiện trang 404 cho tới Phần 14.
- backend/lib/boDem.js: chú thích "tạm" ghi các Map không tự dọn tên và địa chỉ cũ (đủ cho đồ án).

## 6. Chi tiết nhỏ
- backend/repositories/heThongRepository.js: dòng chú thích "Kiểm tra backend kết nối được MySQL" đang nằm phía trên hàm truocHomNay thay vì phía trên hàm kiemTraKetNoiCsdl, dễ đọc nhầm.
- frontend/dist: bản dựng cũ còn nằm trên máy. Không đưa lên GitHub, xóa đi lần dựng sau sẽ tạo lại.
- backend/luu_tru: đang có các file ảnh, PDF và file tạm còn lại từ những lần bấm thử. Không đưa lên GitHub; file tạm quá 24 giờ sẽ tự bị dọn khi máy chủ chạy.

## Phần 9 đã thêm những file nào (30/11/2026)
- Backend:
  - chuc_nang/trang_chu: trangChu.duongDan.js (GET /api/trang-chu, GET /api/trang-chu/banner, ai cũng gọi được), trangChu.nhanYeuCau.js, trangChu.xuLy.js (gom dữ liệu trang chủ, đọc banner.json).
  - repositories/nguoiCungCapRepository.js (chuyên gia, đếm người cung cấp), repositories/danhGiaRepository.js (điểm và số lượt đánh giá hợp lệ, Phần 16 dùng tiếp); khoaHocRepository.js thêm layTheKhoaHoc, demKhoaCongKhai; donHangRepository.js thêm SQL_SO_HOC_VIEN_MOI_KHOA, demHocVienDaMua.
  - du_lieu_mac_dinh/banner.json và du_lieu_mac_dinh/anh_banner (3 ảnh); luu_tru/anh_banner (thư mục con thứ 8); lib/khoiDong.js thêm chepBannerMacDinh; lay_anh nhận thêm thư mục anh_banner.
  - tests/phan_09_trang_chu.test.js; tests/troGiup.js thêm taoBaiHoc, taoDanhGia, khoaTaiKhoan.
- Frontend:
  - pages/chung/trang_chu: TrangChu.jsx, TrangChu.css; cac_phan/KhoiBanner.jsx, KhoiBanner.css, KhoiChuyenGia.jsx, KhoiChuyenGia.css (khối chuyên gia trượt được, hàm tính ở utils/khoiChuyenGia.js).
  - components/the_khoa_hoc/TheKhoaHoc.jsx, TheKhoaHoc.css: thẻ khóa học dùng chung (Phần 10, 11 dùng lại).
  - api/trangChu.js; utils/dinhDang.js thêm dinhDangSo, dinhDangDiemTrungBinh, tenCongKhai.

## Phần 10 đã thêm những file nào (30/11/2026)
- Backend:
  - chuc_nang/danh_sach_khoa_hoc: danhSachKhoaHoc.duongDan.js (GET /api/khoa-hoc, ai cũng gọi được), danhSachKhoaHoc.kiemTra.js (luật tham số tu_khoa, danh_muc, gia_tu, gia_den, sap_xep, trang), danhSachKhoaHoc.nhanYeuCau.js, danhSachKhoaHoc.xuLy.js (khoảng giá ngược thì bỏ lọc giá, lấy một trang 9 khóa và tổng số).
  - repositories/khoaHocRepository.js: layTheKhoaHoc nhận bộ lọc, cách sắp (5 cách), phân trang, học viên đang xem; demKhoaCongKhai nhận bộ lọc. repositories/donHangRepository.js thêm SQL_HOC_VIEN_DA_MUA_KHOA (cờ "Đã sở hữu").
  - chuc_nang/trang_chu: thẻ khóa ở trang chủ có thêm cờ "Đã sở hữu".
  - tests/phan_10_danh_sach_khoa_hoc.test.js.
- Frontend:
  - pages/chung/danh_sach_khoa_hoc: TrangDanhSachKhoaHoc.jsx, TrangDanhSachKhoaHoc.css; cac_phan/BangBoLoc.jsx (bảng "Bộ lọc"), ChonSapXep.jsx (ô "Sắp xếp"), NhanBoLoc.jsx (nhãn bộ lọc dưới tiêu đề), PhanTrangDanhSach.jsx (phân trang theo thiết kế trang này).
  - api/danhSachKhoaHoc.js; utils/danhSachKhoaHoc.js và danhSachKhoaHoc.test.js (đọc, ghi đường dẫn, khoảng giá, tiêu đề, nhãn).
  - components/the_khoa_hoc/TheKhoaHoc.jsx, TheKhoaHoc.css: nhãn "Đã sở hữu".
  - components/khung_trang/KhungCongKhai.jsx: đưa danh sách danh mục xuống trang con (useOutletContext). DauTrang.jsx: ô tìm kiếm hiện từ khóa đang tìm, gộp dấu cách, cắt 200 ký tự.
  - router/AppRouter.jsx: địa chỉ /khoa-hoc.

## Phần 11 đã thêm những file nào (01/12/2026)
- Backend:
  - chuc_nang/chi_tiet_khoa_hoc: chiTietKhoaHoc.duongDan.js (GET /api/khoa-hoc/:id ai cũng gọi được; GET /api/khoa-hoc/:id/bai/:idBai/trac-nghiem-xem chỉ chủ khóa và admin), chiTietKhoaHoc.kiemTra.js (id khóa, id bài trên địa chỉ), chiTietKhoaHoc.nhanYeuCau.js, chiTietKhoaHoc.xuLy.js (ai xem được khóa nào, vai trò người xem, tiến độ, link chia sẻ, câu hỏi kèm đáp án).
  - chuc_nang/gioi_thieu: gioiThieu.duongDan.js (POST /api/gioi-thieu, ai cũng gọi được), gioiThieu.kiemTra.js (dữ liệu sai dạng đổi thành null, luôn trả 200), gioiThieu.nhanYeuCau.js, gioiThieu.xuLy.js (khóa phải đang bán, mã phải thuộc một tài khoản, luật ghi đè, giữ tối đa 40 khóa).
  - lib/ghiNhoGioiThieu.js: đọc, ghi cookie ava_gioi_thieu (có chữ ký, httpOnly, 24 giờ); Phần 13 đọc lại để chốt nguồn bán. lib/token.js xuất tuyChonCookie để dùng chung.
  - repositories: khoaHocRepository.js thêm timChiTiet; danhGiaRepository.js tách điều kiện đánh giá hợp lệ, thêm thongKeKhoa, layDanhSachHopLe (Phần 16 dùng lại cho "Xem thêm đánh giá"); donHangRepository.js thêm hocVienDaMuaKhoa; baiHocRepository.js thêm demCauHoi; tienDoHocRepository.js thêm layTheoKhoa; gioHangRepository.js thêm coTrongGio; nguoiDungRepository.js thêm timTheoMaGioiThieu; heThongRepository.js thêm layGioVaMoc.
  - constants/nghiepVu.js thêm SO_KHOA_CUNG_DANH_MUC.
  - tests/phan_11_chi_tiet_khoa_hoc.test.js; tests/phan_08_quan_ly_khoa_hoc.test.js (P08-21 thêm bước trang chi tiết trả 404).
- Frontend:
  - pages/chung/chi_tiet_khoa_hoc: TrangChiTietKhoaHoc.jsx, TrangChiTietKhoaHoc.css; cac_phan/KhoiThongTinKhoa.jsx (khối đầu), DanhSachBaiHoc.jsx (danh sách bài, dòng nhắc), KhungMuaHang.jsx (khung mua 3 kiểu), KhoiChiaSe.jsx (chia sẻ, sao chép link), KhoiDanhGia.jsx (đánh giá chỉ xem), KhoiCungDanhMuc.jsx (thẻ khóa cùng danh mục), HopXemTracNghiem.jsx (hộp xem câu hỏi của chủ khóa, admin).
  - components/khoi_bao/hoc_vien/KhoaHocKhongKhaDung.jsx, .css: màn "Khóa học không khả dụng" (Phần 14 dùng lại). components/hop_thoai/HopThoai.jsx, .css: thêm kiểu rong (hộp rộng 780px, phần giữa tự cuộn).
  - api/chiTietKhoaHoc.js, api/gioiThieu.js; utils/chiTietKhoaHoc.js và chiTietKhoaHoc.test.js (tách ý, nhãn loại bài, cách bấm bài, câu dòng nhắc, phần trăm sao, xét ghi nhớ link); utils/dinhDang.js thêm dinhDangDiemTracNghiem ("8,00/10").
  - styles/variables.css thêm --mau-dung, --mau-dung-nen (đáp án đúng); router/AppRouter.jsx: địa chỉ /khoa-hoc/:id.

## Phần 12 đã thêm những file nào (01/12/2026)
- Backend:
  - chuc_nang/gio_hang: gioHang.duongDan.js (GET, POST, DELETE /api/gio-hang, DELETE /api/gio-hang/:id_khoa_hoc, POST /api/gio-hang/gop chỉ học viên; POST /api/gio-hang/xem-tam ai cũng gọi được), gioHang.kiemTra.js (id khóa, danh sách id tối đa 200), gioHang.nhanYeuCau.js, gioHang.xuLy.js (chỉ thêm khóa mua được, báo đã sở hữu, đã có trong giỏ, không còn bán; gộp giỏ tạm; mọi đường ghi trả số khóa trong giỏ).
  - repositories: khoaHocRepository.js thêm layKhoaTrongGio, layKhoaGioTam, tinhTrangTrongGio (tình trạng mua được, không còn bán, đã sở hữu); gioHangRepository.js thêm xoaKhoaDaXoa, them, xoaMot, xoaHet, gop.
  - constants/nghiepVu.js thêm SO_ID_GIO_TOI_DA (200 id mỗi lần gửi).
  - tests/phan_12_gio_hang.test.js.
- Frontend:
  - pages/chung/gio_hang: TrangGioHang.jsx, TrangGioHang.css; cac_phan/DongKhoaTrongGio.jsx (một dòng khóa), KhungTomTatDonHang.jsx (khung "Tóm tắt đơn hàng"), GioHangTrong.jsx (giỏ trống).
  - contexts/GioHangProvider.jsx, contexts/gioHangContext.js, hooks/useGioHang.js: giỏ tạm của khách và số trên biểu tượng giỏ (khách đếm giỏ tạm, học viên đếm theo máy chủ). App.jsx bọc GioHangProvider; DauTrang.jsx lấy số từ useGioHang.
  - hooks/useHoanTatDangNhap.js: sau khi đăng nhập (TrangDangNhap.jsx) hoặc xác nhận mã (TrangXacNhanDangNhap.jsx) thì gộp hoặc xóa giỏ tạm, báo "Tài khoản này không mua được khóa học" khi cần, chọn trang đi tiếp. utils/trangSauDangNhap.js thêm tham số tu=mua.
  - api/gioHang.js; utils/gioTam.js và gioTam.test.js (đọc, ghi localStorage "ava_gio_tam" có bọc try/catch); utils/gioHang.js và gioHang.test.js (khóa tích được, tổng tiền, thứ tự giỏ tạm, đường dẫn "Mua", "Mua ngay").
  - pages/chung/chi_tiet_khoa_hoc: KhungMuaHang.jsx nối "Thêm vào giỏ hàng", "Mua ngay"; TrangChiTietKhoaHoc.jsx thêm tải lại khi máy chủ báo đã sở hữu.
  - router/AppRouter.jsx: /gio-hang hiện trang thật.


## Phần 13 đã thêm những file nào (01/12/2026)
- Backend:
  - chuc_nang/dat_hang: datHang.duongDan.js (GET /api/dat-hang/xem-truoc, POST /api/don-hang), datHang.kiemTra.js (?khoa=, ?mua_ngay=, khóa kèm giá đang thấy, ghi chú tối đa 500 ký tự), datHang.nhanYeuCau.js, datHang.xuLy.js (xem trước đơn, kiểm lại từng khóa trong giao dịch có khóa dòng, 409 DON_THAY_DOI, chốt nguồn bán 90/60 theo cookie ava_gioi_thieu, dựng đường dẫn VNPay).
  - chuc_nang/thanh_toan: thanhToan.duongDan.js (GET /api/thanh-toan/vnpay-tra-ve, GET /api/thanh-toan/vnpay-ipn), thanhToan.kiemTra.js (chỉ giữ tham số vnp_), thanhToan.nhanYeuCau.js, thanhToan.xuLy.js (ghi sổ kết quả, kiểm 4 bước chữ ký, tìm đơn, số tiền, thành công; xử lý đơn trong giao dịch; chi tiết đơn dùng chung; câu trả lời IPN).
  - chuc_nang/don_hang: donHang.duongDan.js (GET /api/don-hang, GET /api/don-hang/:id, POST /api/don-hang/:id/kiem-tra-lai), donHang.kiemTra.js, donHang.nhanYeuCau.js, donHang.xuLy.js (chuyển đơn hết hạn cho việc chạy mỗi phút, lịch sử, chi tiết, kiểm tra lại bằng querydr).
  - lib/vnpay.js (kiểm thiếu cấu hình, mã hóa và ký tham số HMAC SHA512, dựng đường dẫn thanh toán, kiểm chữ ký kết quả, tra cứu querydr chờ tối đa 10 giây, VNPay giả vnpayGia khi kiểm thử); lib/maDon.js (mã đơn AVA-yymmdd-nnnn, mã gửi VNPay bỏ gạch nối AVAyymmddnnnn và cách đọc lại).
  - repositories: giaoDichThanhToanRepository.js (mới); donHangRepository.js thêm các hàm tạo đơn, hết hạn, xử lý kết quả, lịch sử, chi tiết; khoaHocRepository.js thêm layKhoaDeDat; gioHangRepository.js thêm xoaKhoaCuaDon; heThongRepository.js thêm layGioDangVnpay.
  - middleware/auth.js: riêng đường /api/thanh-toan/vnpay-tra-ve, phiên bị khóa hoặc đăng nhập nơi khác thì coi là khách (ngoại lệ C4).
  - server.js: việc chạy mỗi phút chuyển đơn hết hạn. constants/nghiepVu.js thêm GHI_CHU_DON_TOI_DA, HAN_KIEM_TRA_LAI_GIO, CHO_VNPAY_GIAY. scripts/kiemThu.js đặt 4 dòng VNP_ giả. tatCaDuongDan.js chặn nhóm /dat-hang, /don-hang chỉ cho học viên.
  - tests/phan_13_dat_hang_thanh_toan.test.js.
- Frontend:
  - pages/hoc_vien/dat_hang_thanh_toan: TrangThongTinDonHang.jsx, .css; TrangKetQuaThanhToan.jsx, .css; TrangChiTietDonHang.jsx, .css; cac_phan/ManKetQuaThanhToan.jsx (thân trang kết quả theo 4 trường hợp), KhungThongTinDon.jsx, .css (khung xám nhạt, danh sách khóa, tổng tiền), DongThongTin.jsx (dòng nhãn - giá trị).
  - pages/chung/ho_so/cac_phan/hoc_vien/lich_su_don_hang/MucLichSuDonHang.jsx, .css (mục Lịch sử đơn hàng, thẻ dưới 768px); TrangHoSo.jsx gọi mục này cho học viên.
  - components/nhan/NhanTrangThaiDon.jsx, .css (nhãn trạng thái đơn); components/anh/AnhBiaNho.jsx, .css (ảnh bìa nhỏ hoặc khối trang trí); components/khoi_bao/hoc_vien/DaiKiemTraLai.jsx, .css (dải "Đang kiểm tra", "chưa ghi nhận", lỗi kết nối).
  - hooks/useKiemTraLai.js (nút "Kiểm tra lại thanh toán" ở lịch sử và trang hết hạn). contexts/AuthProvider.jsx: bị đẩy về đăng nhập khi đang ở /thanh-toan/ket-qua thì giữ đường dẫn quay lại.
  - api/datHang.js, api/thanhToan.js, api/donHang.js; utils/donHang.js và donHang.test.js (đọc tham số đường dẫn, câu bỏ khóa, câu đổi giá, nơi quay về).
  - styles/variables.css thêm màu dải vàng, vòng ngoài biểu tượng, viền dải lỗi kết nối; router/AppRouter.jsx: /thong-tin-don-hang, /thanh-toan/ket-qua, /don-hang/:id.

## Phần 14 đã thêm những file nào (02/12/2026)
- Backend:
  - chuc_nang/trang_hoc: trangHoc.duongDan.js (6 đường của mục 14.8), trangHoc.kiemTra.js (id khóa, id bài, { giay } 0 đến 21600, ?tai_ve=1), trangHoc.nhanYeuCau.js (trả kết quả, gửi video và PDF bằng res.sendFile, tự trả 206 khi trình duyệt xin từng đoạn; tải về bằng res.download với tên file gốc), trangHoc.xuLy.js (xét quyền mở bài dùng chung, vào học, mở bài kèm ghi lần mở, ghi vị trí video với mốc xem liền mạch 15 giây và ngưỡng 90% rồi trả { da_hoc_xong }, file của bài, Khóa học của tôi).
  - chuc_nang/chi_tiet_khoa_hoc/chiTietKhoaHoc.xuLy.js: tách hàm xetXemKhoa (ai xem được khóa) và export tinhTienDo để trang học dùng lại.
  - repositories: tienDoHocRepository.js thêm ghiLanMo, baiMoGanNhat, khoaDongViTri, capNhatViTri (layTheoKhoa trả thêm vi_tri_xem_cu); baiHocRepository.js thêm timIdKhoa; baoCaoKhoaHocRepository.js thêm coPhieuChoBai; donHangRepository.js thêm layKhoaDaMua.
  - constants/nghiepVu.js thêm KHOANG_XEM_LIEN_MACH_GIAY = 15, NGUONG_HOC_XONG_VIDEO_PHAN_TRAM = 90. tatCaDuongDan.js gắn trang_hoc và chặn nhóm /hoc-vien chỉ cho học viên.
  - tests/phan_14_trang_hoc.test.js; tests/troGiup.js thêm taoBaiTheoLoai (bài kèm file video, PDF giả rất nhỏ trong thư mục lưu trữ tạm của npm test); tests/phan_08_quan_ly_khoa_hoc.test.js thêm bước P08-11 ở trang học.
- Frontend:
  - pages/chung/trang_hoc: TrangHoc.jsx, .css; cac_phan/KhungPhatVideo.jsx (khung phát có sẵn của trình duyệt, gửi vị trí, báo bài vừa học xong), KhungXemTaiLieu.jsx (pdfjs-dist, chỉ tải khi mở bài tài liệu), CotNoiDungKhoaHoc.jsx (cột bài, Ẩn và Hiện, dòng nhắc khi học thử, tự cuộn tới bài đang mở), DaiHocThu.jsx, PhanDuoiBaiHoc.jsx (tên bài, loại bài, liên kết báo cáo), KhoiBaiTiepTheo.jsx.
  - pages/chung/ho_so/cac_phan/hoc_vien/khoa_hoc_cua_toi/MucKhoaHocCuaToi.jsx, .css và MucTienDoHoc.jsx; TrangHoSo.jsx gọi hai mục này cho học viên (một lần gọi máy chủ).
  - hooks/useMuaKhoaHoc.js (tách từ KhungMuaHang, dải học thử dùng chung), hooks/useVaoHoc.js (nút "Vào học" ở trang chi tiết và hồ sơ). pages/chung/chi_tiet_khoa_hoc/cac_phan/KhungMuaHang.jsx dùng hai hook này.
  - api/trangHoc.js; utils/trangHoc.js và trangHoc.test.js (tiêu đề bài, nhãn loại bài, "Lần trước bạn dừng ở", dải học thử, "Đang xem", "Học đến đây", khi nào gửi vị trí, phóng to PDF, cập nhật tiến độ khi bài vừa xong, nhớ lựa chọn Ẩn).
  - components/khung_trang/KhungCongKhai.jsx thêm lựa chọn khongChanTrang; router/AppRouter.jsx thêm /khoa-hoc/:id/hoc/:idBai; styles/variables.css thêm màu khung tối kiểu rạp và khung xem PDF.

## Phần 15 đã thêm những file nào (02/12/2026)
- Backend:
  - chuc_nang/trac_nghiem: tracNghiem.duongDan.js (4 đường của mục 15.5, chỉ học viên), tracNghiem.kiemTra.js ({ id_luot, so_thu_tu 1 đến 50, lua_chon A B C D }, { id_luot }), tracNghiem.nhanYeuCau.js, tracNghiem.xuLy.js thêm tinhDiem, layTracNghiem, batDauLamBai, luuCauTraLoi, nopBai (giờ còn lại tính bằng NOW() của MySQL; chấm lượt hết giờ khi mở lại, khi bắt đầu, khi nộp; 409 HET_GIO, 409 LUOT_DA_HUY khi mã lượt không còn hoặc đã là lượt khác).
  - chuc_nang/trang_hoc/trangHoc.xuLy.js: export xetMoBai để trắc nghiệm xét quyền như trang học.
  - repositories: luotLamBaiRepository.js thêm taoNeuChuaCo, khoaLuot (kèm số giây đã qua), luuMotCau (JSON_SET), xoa; baiHocRepository.js thêm layCauHoiLamBai (không có cột đáp án đúng); tienDoHocRepository.js thêm layDiemCaoNhat.
  - tatCaDuongDan.js gắn trac_nghiem. tests/phan_15_trac_nghiem.test.js (P15-01 đến P15-12, P15-17).
- Frontend:
  - pages/chung/trang_hoc/cac_phan: KhungTracNghiem.jsx và .css (điều phối; chủ khóa và admin xem câu hỏi kèm đáp án), ManGioiThieuTracNghiem.jsx, ManLamBai.jsx (đồng hồ theo hạn chót, hàng đợi lưu, hộp hỏi lại khi nộp, tự nộp khi hết giờ), DanhSachDapAn.jsx, HopKetQuaTracNghiem.jsx. TrangHoc.jsx gọi KhungTracNghiem, cột bài đổi ngay sau khi chấm; PhanDuoiBaiHoc.jsx không lặp tên bài với bài trắc nghiệm.
  - api/tracNghiem.js; utils/tracNghiem.js và tracNghiem.test.js (chữ "N câu, M phút", đồng hồ, giây còn lại, màu đáp án, cập nhật tiến độ sau khi chấm).
  - components/hop_thoai/HopThoai.jsx, .css thêm lựa chọn nutX (nút ✕ góc phải) và chiDongBangNut; styles/variables.css thêm màu lựa chọn sai.
- Sửa nhỏ ngoài Phần 15 (cùng ngày): ô thông báo "Đăng nhập thành công." (hooks/useHoanTatDangNhap.js) và "Bạn đã đăng xuất." (contexts/AuthProvider.jsx); App.jsx đổi thứ tự cho ThongBaoProvider bọc ngoài AuthProvider. Lưới "Khóa học của tôi" cố định 3 cột, 2 cột dưới 1024px, 1 cột ở điện thoại (pages/chung/ho_so/cac_phan/hoc_vien/khoa_hoc_cua_toi/MucKhoaHocCuaToi.css).

## Phần 16 đã thêm những file nào (03/12/2026)
- Backend:
  - chuc_nang/danh_gia_bao_cao: danhGiaBaoCao.duongDan.js (4 đường của mục 16.8), danhGiaBaoCao.kiemTra.js, danhGiaBaoCao.nhanYeuCau.js, danhGiaBaoCao.xuLy.js (taiThem, luuDanhGia, baoCaoDanhGia, baoCaoKhoaHoc).
  - repositories: baoCaoDanhGiaRepository.js (mới, themPhieu chụp số sao và nhận xét); danhGiaRepository.js điểm trung bình tính bằng phép chia số nguyên, danh sách kèm cờ da_bao_cao, la_cua_toi, thêm timHopLe, layCuaHocVien, luu; baoCaoKhoaHocRepository.js thêm layMucDangCho, themNhieuPhieu; khoaHocRepository.js thêm khoaDocTrangThai và cờ la_khoa_cua_toi trên thẻ khóa; baiHocRepository.js thêm khoaDocBaiChuaXoa.
  - chi_tiet_khoa_hoc/chiTietKhoaHoc.xuLy.js trả thêm danh_gia.cua_toi, bao_cao_cho. constants/nghiepVu.js thêm NHAN_XET_DANH_GIA_TOI_DA, GHI_CHU_BAO_CAO_TOI_DA. tatCaDuongDan.js gắn danh_gia_bao_cao.
  - tests/phan_16_danh_gia_bao_cao.test.js (P16-01 đến P16-13, P16-17); tests/phan_10_danh_sach_khoa_hoc.test.js thêm P10-12.
- Frontend:
  - api/danhGiaBaoCao.js; utils/danhGiaBaoCao.js và danhGiaBaoCao.test.js.
  - components/hop_thoai/hoc_vien/HopBaoCao.jsx, .css (hộp báo cáo đánh giá và báo cáo bài học).
  - pages/chung/chi_tiet_khoa_hoc/cac_phan: HangSao.jsx (tách từ KhoiDanhGia), ChonSao.jsx, MucDanhGiaCuaBan.jsx, KhoiBaoCaoViPham.jsx, ChonLyDoBaoCao.jsx; sửa KhoiDanhGia.jsx, DanhSachBaiHoc.jsx (ô tích báo cáo), TrangChiTietKhoaHoc.jsx, .css.
  - pages/chung/trang_hoc/cac_phan/PhanDuoiBaiHoc.jsx mở hộp "Báo cáo bài học này?"; TrangHoc.jsx truyền id khóa và hàm tải lại.
- Sửa nhỏ ngoài Phần 16 (cùng ngày): nhãn "Khóa học của tôi" trên thẻ khóa của chính người cung cấp (components/the_khoa_hoc/TheKhoaHoc.jsx, backend trang_chu, danh_sach_khoa_hoc, chi_tiet_khoa_hoc); trang chủ và trang danh sách tải lại khi đăng nhập, đăng xuất ngay tại trang; bấm tên khóa hoặc ảnh bìa ở mục "Quản lý khóa học" của hồ sơ mở /khoa-hoc/:id (pages/chung/ho_so/cac_phan/nguoi_cung_cap/quan_ly_khoa_hoc/TheKhoaQuanLy.jsx, TrangHoSo.css).

## Việc riêng "Chuyển trang mượt" đã thêm những file nào (03/12/2026)
- Kế hoạch: docs/ke_hoach/chuyen_trang_muot_ke_hoach.md. Luật: dòng "Chuyển trang" cuối mục C9 của Phần chung. Chỉ sửa frontend.
- Đợt 1 (nền chung):
  - components/anh/AnhGiuCho.jsx (mới); thay thẻ img ở AnhDaiDien, AnhBiaNho, TheKhoaHoc, KhoiBanner, KhoiThongTinKhoa, DongKhoaTrongGio, MucKhoaHocCuaToi, TheKhoaQuanLy.
  - components/he_thong/TuCuonTrang.jsx cuộn trước khi vẽ trang mới, đến từ trang khác thì nhảy thẳng tới #mục; components/khung_trang/KhungCongKhai.jsx nhớ danh mục; KhoiBanner.jsx vẽ sẵn khung 3:1 lúc tải.
  - styles/base.css: .hien-dan, nền ảnh giữ chỗ, .vong-xoay (vòng xoay báo đang xử lý, DaiKiemTraLai.jsx dùng), luật giảm chuyển động (tắt hiệu ứng, vòng xoay vẫn quay chậm hơn); styles/variables.css thêm --mau-cho, --mau-cho-sang.
- Đợt 2 (khung chờ):
  - components/cho_tai/KhoiCho.jsx, KhoiCho.css; components/the_khoa_hoc/TheKhoaHocCho.jsx (mới).
  - Khung chờ cả trang: pages/chung/trang_chu/cac_phan/ManChoTrangChu.jsx, danh_sach_khoa_hoc/cac_phan/ManChoDanhSach.jsx, chi_tiet_khoa_hoc/cac_phan/ManChoChiTiet.jsx, ho_so/cac_phan/ManChoHoSo.jsx, trang_hoc/cac_phan/ManChoTrangHoc.jsx (mới); kiểu thêm ở TrangChu.css, TrangHoc.css, TrangHoSo.css, TrangDanhSachKhoaHoc.css.
  - Giữ nội dung cũ hơi mờ (lớp .dang-tai-moi, thuộc tính inert) khi đổi bộ lọc (TrangDanhSachKhoaHoc.jsx), sang khóa khác (TrangChiTietKhoaHoc.jsx), sang bài khác cùng khóa (TrangHoc.jsx: giữ cột bài, bài cũ hơi mờ; KhungPhatVideo.jsx dừng video và thôi gửi vị trí, ManLamBai.jsx dừng đồng hồ khi rời bài; utils/trangHoc.js thêm chonBaiDangHien, baiThuocKhoaDangHien).
  - Khối chờ trong mục hồ sơ: MucKhoaHocCuaToi.jsx, MucTienDoHoc.jsx, MucLichSuDonHang.jsx, MucQuanLyKhoaHoc.jsx.
  - Các trang còn lại giữ chiều cao lúc tải (lớp .cho-trang) và hiện mờ dần: TrangGioHang, TrangThongTinDonHang, TrangKetQuaThanhToan (và ManKetQuaThanhToan), TrangChiTietDonHang, TrangTaoKhoaHoc, TrangQuanLyKhoaHoc; TrangQuanTriDanhMuc chỉ mờ dần các dòng bảng.
- Đợt 3 (chia nhỏ code, hết cảnh báo 500KB):
  - vite.config.js: build.rolldownOptions.output.codeSplitting tách thư viện (trừ pdfjs-dist) thành gói "thu-vien"; preview chạy cổng 5173 cho khớp CLIENT_ORIGIN.
  - router/AppRouter.jsx: 14 trang tải khi cần qua hàm taiKhiCan (React lazy), tải trước lúc trình duyệt rảnh; Suspense ở AppRouter (trang ngoài khung), KhungCongKhai.jsx (đầu trang vẫn hiện), KhungQuanTri.jsx (menu vẫn hiện).
  - Trang học: độ bo góc khối chờ truyền thẳng (ManChoTrangHoc.jsx, TrangHoc.jsx) để không phụ thuộc thứ tự nạp CSS.


## Việc riêng sắp xếp lại thư mục frontend (05/12/2026)
- Mục đích: nhìn vào là biết mảnh giao diện nào của vai trò nào. Không đổi giao diện hay cách chạy của trang nào; chỉ dời file (git mv), sửa đường import và chú thích có ghi đường dẫn.
- Luật mới (ghi ở frontend/CLAUDE.md mục 2):
  - components chia theo công dụng: anh, bieu_mau, cho_tai, dieu_huong, he_thong, hop_thoai, khoi_bao, khung_trang, nhan, noi_dung, soan_khoa_hoc, the_khoa_hoc.
  - Trong mỗi thư mục công dụng: mảnh nhiều vai trò cùng dùng (kể cả khách, kể cả phần sau sẽ dùng lại) để thẳng bên trong; mảnh chỉ một vai trò dùng vào thư mục con hoc_vien, nguoi_cung_cap hoặc quan_tri, kể cả khi cả thư mục chỉ có một vai trò (soan_khoa_hoc/nguoi_cung_cap). Mảnh chỉ khách dùng (KhungTaiKhoan) để chung.
  - cac_phan của trang dùng chung nhiều vai trò chia theo cùng luật; trang hồ sơ có thêm tầng theo tên mục (hoc_vien/khoa_hoc_cua_toi, tien_do_hoc, lich_su_don_hang; nguoi_cung_cap/quan_ly_khoa_hoc, vi_rut_tien; quan_tri/thong_tin_hop_dong). cac_phan của trang đã nằm trong thư mục vai trò giữ nguyên.
- Dời trong components: hien_thi và khoa_hoc bỏ hẳn. AnhGiuCho, AnhDaiDien, AnhBiaNho sang anh/; KhoiCho sang cho_tai/; PhanTrang sang dieu_huong/; NoiDungChinhSach sang noi_dung/; bốn nhãn (NhanTrangThaiKhoa, NhanTrangThaiDon, NhanTrangThaiRutTien, NhanNguonBan) sang nhan/; DaiKiemTraLai, KhoaHocKhongKhaDung sang khoi_bao/hoc_vien/; TheKhoaHoc, TheKhoaHocCho sang the_khoa_hoc/; bộ soạn khóa (ThanhBuoc, Buoc1ThongTinKhoaHoc, Buoc2BaiHoc, ChonAnhBia, ChonFileBai, ManSoanBai, SoanTracNghiem, ONhapKhoaHoc, HopCamKet, SoanKhoaHoc.css) sang soan_khoa_hoc/nguoi_cung_cap/; ChuongThongBao, DongThongBao sang khung_trang/nguoi_cung_cap/; DauTrangQuanTri, KhungQuanTri sang khung_trang/quan_tri/; HopBaoCao sang hop_thoai/hoc_vien/.
- Dời trong cac_phan: hồ sơ như cây ở trên; trang chi tiết khóa học: MucDanhGiaCuaBan, ChonSao, KhoiBaoCaoViPham, ChonLyDoBaoCao sang cac_phan/hoc_vien/; trang học: ManGioiThieuTracNghiem, ManLamBai, HopKetQuaTracNghiem sang cac_phan/hoc_vien/.
- Đổi tên: TheKhoaHocCuaToi.jsx thành TheKhoaQuanLy.jsx (thẻ khóa ở mục Quản lý khóa học của người cung cấp, tránh nhầm với mục "Khóa học của tôi" của học viên). Tách đoạn "Tiến độ học" của MucKhoaHocCuaToi.css sang MucTienDoHoc.css (chỉ cắt dán).
- Thêm .vscode/settings.json (bật File Nesting: file .css cùng tên nằm dưới file .jsx, file .test.js nằm dưới file .js) và dòng !.vscode/settings.json trong .gitignore.
- Chưa dời (để Phần 19, 20 tự dời vào components khi thật sự dùng lại): HopXemTracNghiem, HangSao (chi tiết khóa học), KhungPhatVideo, KhungXemTaiLieu, DanhSachDapAn (trang học).
- Kế hoạch cũ trong docs/ke_hoach và danh sách trong docs/kiem_thu giữ nguyên đường dẫn lúc làm (bản ghi lịch sử).

## Việc riêng sửa ô tìm kiếm đã thêm những file nào (11/12/2026)
- Luật: Phần 10 mục 10.3, 10.4; Phần 21 mục 21.3. Không đổi database.
- Backend:
  - lib/mauTimKiem.js (mới): sqlBoDauCach, sqlBoDauCachDoiD, mauChua, moRongTuKhoa.
  - constants/tuDongNghia.js (mới): NHOM_TU_DONG_NGHIA (10 nhóm), SO_BIEN_THE_TOI_DA = 20.
  - repositories/khoaHocRepository.js: dieuKienLoc so tên khóa và tên danh mục sau khi bỏ dấu cách, kèm mọi cách viết bằng từ đồng nghĩa (moRongTuKhoa). repositories/nguoiDungRepository.js: layTrangQuanTri so họ tên sau khi bỏ dấu cách và đổi "đ" thành "d" (sqlBoDauCachDoiD), không dùng từ đồng nghĩa.
  - tests/phan_10_danh_sach_khoa_hoc.test.js thêm P10-14 (gõ liền), P10-17 (hàm moRongTuKhoa), P10-18 (tìm theo từ đồng nghĩa), P10-19 (kèm bộ lọc, sắp xếp, phân trang); tests/phan_21_quan_tri_nguoi_dung.test.js thêm P21-16 (họ tên viết liền, không dấu).
- Frontend:
  - utils/danhSachKhoaHoc.js thêm duongDanBoTuKhoa (bỏ từ khóa, giữ danh mục, giá, cách sắp, về trang 1), cacNhanBoLoc (hàng nhãn: "Từ khóa: ..." đứng đầu, rồi danh mục, rồi giá), coNutBoTuKhoa (có từ khóa và đang lọc danh mục hoặc giá hợp lệ); danhSachKhoaHoc.test.js thêm 3 ca (P10-15).
  - pages/chung/danh_sach_khoa_hoc/cac_phan/NhanBoLoc.jsx dùng cacNhanBoLoc, nhãn từ khóa nằm một dòng, dài thì cắt bằng dấu ba chấm; TrangDanhSachKhoaHoc.jsx thêm nút viền "Bỏ từ khóa, giữ bộ lọc" cạnh "Xóa bộ lọc" ở màn không có kết quả; TrangDanhSachKhoaHoc.css thêm .dsk-nhan.tu-khoa, .dsk-trong-nut.
- Tài liệu: docs/dac_ta/phan_10 (10.3, 10.4, 10.7), phan_21 (21.3); docs/kiem_thu/phan_10 (P10-14 đến P10-20), phan_21 (P21-16), cho_bam_tay.md; backend/CLAUDE.md (cây thư mục).

## Việc riêng hai trang Đổi mật khẩu, Đổi Gmail đã thêm những file nào (19/12/2026)
- Luật: Phần 5; Phần chung C5, C7, C9, C10, C13, C14, C17. Không đổi database.
- Backend:
  - chuc_nang/doi_mat_khau, chuc_nang/doi_gmail (mới, mỗi thư mục 4 file); lib/luotDoiTaiKhoan.js (mới); tests/phan_05_doi_mat_khau_gmail.test.js (mới).
  - chuc_nang/ho_so bỏ đổi mật khẩu và bỏ nhận Gmail; repositories/nguoiDungRepository.js thêm capNhatGmail; lib/boDem.js thêm bộ đếm sai mật khẩu hiện tại, hàm đếm gửi mã nhận khóa bất kỳ; dang_nhap, dang_ky xuất các câu báo để dùng lại; constants/nghiepVu.js thêm HAN_LAM_BUOC_2_PHUT.
- Frontend:
  - api/doiMatKhau.js, api/doiGmail.js, pages/chung/doi_mat_khau/TrangDoiMatKhau.jsx, pages/chung/doi_gmail/TrangDoiGmail.jsx (mới).
  - Xóa pages/chung/ho_so/cac_phan/MucDoiMatKhau.jsx. Menu trái hồ sơ (KhungHoSo.jsx) mở hai trang mới; ô Gmail ở MucThongTinCaNhan.jsx chỉ xem; AppRouter.jsx thêm hai địa chỉ.
