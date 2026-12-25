# Tra cứu chức năng: chức năng X nằm ở file nào

File này dùng để tra nhanh: khi được hỏi "chức năng X nằm ở đâu" thì mở đúng mục bên dưới, rồi mở đúng file.
Có 45 chức năng đã làm (Phần 1 đến Phần 16), xếp theo thứ tự người dùng gặp.

Mỗi chức năng có một thư mục mang tên chức năng ở cả hai bên:
- Frontend: thư mục trang trong frontend > src > pages (ví dụ frontend > src > pages > chung > dang_nhap) và một file gọi máy chủ cùng tên trong frontend > src > api (ví dụ dangNhap.js).
- Backend: một thư mục trong backend > chuc_nang (ví dụ backend > chuc_nang > dang_nhap), gồm tối đa 4 file: dangNhap.duongDan.js, dangNhap.kiemTra.js, dangNhap.nhanYeuCau.js, dangNhap.xuLy.js.

Đầu mỗi mục bên dưới có 3 dòng "Thư mục trang", "File api", "Thư mục backend" để mở thẳng đúng chỗ.

## 7 bước nghĩa là gì (so sánh với đi rút tiền ở ngân hàng)

Hãy hình dung website như một ngân hàng:
- Quầy giao dịch là frontend (thư mục frontend): nơi khách nhìn thấy và điền giấy tờ.
- Phòng phía sau là backend (thư mục backend): nơi nhân viên xử lý giấy tờ.
- Sổ sách là database (cơ sở dữ liệu MySQL): nơi ghi lại mọi thứ.

Một lần bấm nút trên trang đi qua 7 bước:

| Bước | Ở ngân hàng | Ở website |
|---|---|---|
| 1. Trang nhìn thấy | Quầy giao dịch, tờ giấy khách điền | Trang có ô nhập và nút bấm, trong frontend > src > pages |
| 2. Gửi lên máy chủ | Nhân viên quầy chuyển tờ giấy vào phòng trong | File trong frontend > src > api, cùng tên chức năng (ví dụ dangNhap.js) |
| 3. Địa chỉ API (duongDan) | Người gác cửa xem giấy gì thì đưa tới đúng bàn, ai không đủ quyền thì không cho vào | File .duongDan.js trong backend > chuc_nang > tên chức năng |
| 4. Kiểm dữ liệu (kiemTra) | Người soát giấy: điền đủ chưa, viết đúng mẫu chưa | File .kiemTra.js trong backend > chuc_nang > tên chức năng |
| 5. Nhận yêu cầu (nhanYeuCau) | Nhân viên nhận giấy, giao cho đúng người làm, rồi đưa kết quả ra quầy | File .nhanYeuCau.js trong backend > chuc_nang > tên chức năng |
| 6. Luật nghiệp vụ (xuLy) | Người quyết định theo quy định: được rút không, rút bao nhiêu | File .xuLy.js trong backend > chuc_nang > tên chức năng |
| 7. Đọc ghi database (repositories) | Người giữ sổ: chỉ đọc sổ và ghi sổ | File trong backend > repositories, mỗi bảng một file (ví dụ nguoiDungRepository.js) |

Mẹo trong Visual Studio Code:
- Bấm Ctrl+P rồi gõ tên file (ví dụ TrangDangNhap hoặc dangNhap.xuLy) để mở nhanh file đó.
- Mở file xong, bấm Ctrl+F rồi dán chữ ở cột "Tìm trong file bằng Ctrl+F" để nhảy tới đúng chỗ. Trong file .nhanYeuCau.js và .xuLy.js còn có thể gõ "CHỨC NĂNG:" để nhảy qua từng khung tiêu đề, mỗi khung có vài câu giải thích đoạn bên dưới làm gì.
- Bấm Ctrl+Shift+F rồi dán một câu ở dòng "Chữ trên trang" để tìm câu đó trong cả dự án.

Ngoài 7 bước, mọi lần gửi lên máy chủ còn đi qua hai chỗ dùng chung:
- tatCaDuongDan.js (backend > chuc_nang): gom địa chỉ của mọi chức năng, và chặn cả nhóm địa chỉ: /quan-tri chỉ admin, /nguoi-cung-cap chỉ người cung cấp, /ho-so cần đăng nhập.
- auth.js (backend > middleware): xem người gửi đã đăng nhập chưa, có bị khóa tài khoản không, có đúng vai trò không. Cùng thư mục còn validate.js (chạy luật ở bước 4), checkOrigin.js (chặn trang web lạ gửi thay người dùng) và errorHandler.js (trả câu báo lỗi về trang).

---

## Đăng ký
- Người dùng làm gì: Gõ tên đăng nhập, Gmail, mật khẩu, chọn vai trò, tích đồng ý chính sách rồi bấm nút Đăng ký.
- Địa chỉ trang: /dang-ky
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Tạo tài khoản", "Đăng ký thành công, vui lòng đăng nhập.", "Tên đăng nhập đã được sử dụng"
- Thư mục trang: frontend > src > pages > chung > dang_ky
- File api: frontend > src > api > dangKy.js
- Thư mục backend: backend > chuc_nang > dang_ky

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangDangKy.jsx | frontend > src > pages > chung > dang_ky | `async function guiDangKy` | Vẽ trang đăng ký và gửi các ô đã điền khi bấm nút Đăng ký. |
| 2. Gửi lên máy chủ | dangKy.js | frontend > src > api | `export const dangKy` | Gửi thông tin đăng ký lên máy chủ. |
| 3. Địa chỉ API (duongDan) | dangKy.duongDan.js | backend > chuc_nang > dang_ky | `router.post('/tai-khoan/dang-ky'` | Đưa yêu cầu đăng ký tới đúng chỗ xử lý, chỉ nhận người chưa đăng nhập. |
| 4. Kiểm dữ liệu (kiemTra) | dangKy.kiemTra.js | backend > chuc_nang > dang_ky | `export const schemaDangKy` | Kiểm tên đăng nhập, Gmail, mật khẩu 6 chữ số, nhập lại mật khẩu, vai trò và ô đồng ý. |
| 5. Nhận yêu cầu (nhanYeuCau) | dangKy.nhanYeuCau.js | backend > chuc_nang > dang_ky | `export async function dangKy` | Nhận yêu cầu, giao cho phần luật, xong thì báo tạo thành công. |
| 6. Luật nghiệp vụ (xuLy) | dangKy.xuLy.js | backend > chuc_nang > dang_ky | `export async function dangKy` | Chặn tên hoặc Gmail đã có người dùng, cất mật khẩu dạng đã mã hóa, tạo mã giới thiệu, tạo tài khoản. |
| 7. Đọc ghi database (repositories) | nguoiDungRepository.js | backend > repositories | `export async function themNguoiDung` | Ghi dòng người dùng mới, rồi ghi thêm dòng học viên hoặc người cung cấp. |

- File phụ: kiemTraDangKy.js (frontend > src > utils) kiểm các ô ngay trên trang trước khi gửi, tìm `export function kiemTraDangKy`.
- File phụ: maGioiThieu.js (backend > lib) tạo mã giới thiệu 8 ký tự, tìm `sinhMaGioiThieu`.
- Bảng database dùng:
  - nguoi_dung: lưu tài khoản (tên đăng nhập, Gmail, mật khẩu đã mã hóa, vai trò).
  - hoc_vien: lưu thông tin riêng của học viên.
  - nguoi_cung_cap: lưu thông tin riêng của người cung cấp.

## Đăng nhập
- Người dùng làm gì: Gõ tên đăng nhập, mật khẩu rồi bấm nút Đăng nhập.
- Địa chỉ trang: /dang-nhap
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Nhập tên đăng nhập và mật khẩu để vào học.", "Tên đăng nhập hoặc mật khẩu không đúng", "Quên mật khẩu?", "Đăng nhập thành công." (ô thông báo ở trang được chuyển tới, hiện trong frontend > src > hooks > useHoanTatDangNhap.js)
- Thư mục trang: frontend > src > pages > chung > dang_nhap
- File api: frontend > src > api > dangNhap.js
- Thư mục backend: backend > chuc_nang > dang_nhap

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangDangNhap.jsx | frontend > src > pages > chung > dang_nhap | `async function guiDangNhap` | Vẽ trang đăng nhập, gửi hai ô lên, rồi mở trang tiếp theo hoặc trang nhập mã. |
| 2. Gửi lên máy chủ | dangNhap.js | frontend > src > api | `export const dangNhap` | Gửi tên đăng nhập và mật khẩu lên máy chủ. |
| 3. Địa chỉ API (duongDan) | dangNhap.duongDan.js | backend > chuc_nang > dang_nhap | `router.post('/tai-khoan/dang-nhap'` | Đưa yêu cầu đăng nhập tới đúng chỗ xử lý, chỉ nhận người chưa đăng nhập. |
| 4. Kiểm dữ liệu (kiemTra) | dangNhap.kiemTra.js | backend > chuc_nang > dang_nhap | `export const schemaDangNhap` | Kiểm đã gõ tên đăng nhập chưa và mật khẩu có đúng 6 chữ số không. |
| 5. Nhận yêu cầu (nhanYeuCau) | dangNhap.nhanYeuCau.js | backend > chuc_nang > dang_nhap | `export async function dangNhap` | Nhận yêu cầu, giao cho phần luật, rồi cấp thẻ đăng nhập (cookie) hoặc báo cần nhập mã. |
| 6. Luật nghiệp vụ (xuLy) | dangNhap.xuLy.js | backend > chuc_nang > dang_nhap | `export async function dangNhap` (từng bước: `BƯỚC 2`, `BƯỚC 3`...) | Chặn khi sai quá nhiều lần, so mật khẩu, báo tài khoản bị khóa, gửi mã khi học viên dùng địa chỉ mạng mới. |
| 7. Đọc ghi database (repositories) | nguoiDungRepository.js | backend > repositories | `export async function timDeDangNhap` | Tìm tài khoản theo tên đăng nhập; lần đầu đăng nhập của học viên thì ghi địa chỉ mạng (`capNhatDiaChiIp`). |

- File phụ: boDem.js (backend > lib) đếm số lần nhập sai để tạm chặn, tìm `export function ghiSaiDangNhap`.
- File phụ: token.js (backend > lib) tạo thẻ đăng nhập cất trong trình duyệt, tìm `export function datPhien`.
- File phụ: khungTrang.xuLy.js (backend > chuc_nang > khung_trang) gom thông tin người vừa đăng nhập để trả về trang, tìm `export async function thongTinNguoiXem`.
- File phụ: useHoanTatDangNhap.js (frontend > src > hooks) sau khi đăng nhập xử lý giỏ tạm (Phần 12) rồi mở trang tiếp theo, tìm `export function useHoanTatDangNhap`; trang nhập mã xác nhận cũng dùng file này.
- File phụ: trangSauDangNhap.js (frontend > src > utils) chọn trang mở ra sau khi đăng nhập, tìm `export function trangSauDangNhap`.
- Bảng database dùng:
  - nguoi_dung: lưu tài khoản, mật khẩu đã mã hóa, tài khoản có bị khóa không.
  - hoc_vien: lưu địa chỉ mạng học viên đã xác nhận.

## Xác nhận đăng nhập bằng mã
- Người dùng làm gì: Học viên đăng nhập từ địa chỉ mạng mới thì mở Gmail lấy mã 6 chữ số, gõ vào ô rồi bấm nút Xác nhận (hoặc bấm Gửi lại mã).
- Địa chỉ trang: /xac-nhan-dang-nhap
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Bạn đang đăng nhập từ một địa chỉ mạng mới.", "Mã xác nhận không đúng.", "Mã đã hết hạn, vui lòng bấm Gửi lại mã."
- Thư mục trang: frontend > src > pages > chung > dang_nhap
- File api: frontend > src > api > dangNhap.js
- Thư mục backend: backend > chuc_nang > dang_nhap

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangXacNhanDangNhap.jsx | frontend > src > pages > chung > dang_nhap | `async function guiMa` (gửi lại mã: `async function guiLai`) | Vẽ trang nhập mã, đếm ngược thời gian chờ gửi lại, gửi mã đã gõ lên máy chủ. |
| 2. Gửi lên máy chủ | dangNhap.js | frontend > src > api | `export const xacNhanDangNhap` (gửi lại mã: `export const guiLaiMaDangNhap`) | Gửi mã 6 chữ số lên máy chủ. |
| 3. Địa chỉ API (duongDan) | dangNhap.duongDan.js | backend > chuc_nang > dang_nhap | `'/tai-khoan/xac-nhan-dang-nhap'` (gửi lại mã: `'/tai-khoan/gui-lai-ma-dang-nhap'`) | Đưa yêu cầu nhập mã tới đúng chỗ xử lý. |
| 4. Kiểm dữ liệu (kiemTra) | dangNhap.kiemTra.js | backend > chuc_nang > dang_nhap | `export const schemaXacNhanDangNhap` | Kiểm mã có đúng 6 chữ số không. |
| 5. Nhận yêu cầu (nhanYeuCau) | dangNhap.nhanYeuCau.js | backend > chuc_nang > dang_nhap | `export async function xacNhanDangNhap` | Nhận mã, giao cho phần luật, đúng thì cấp thẻ đăng nhập. |
| 6. Luật nghiệp vụ (xuLy) | dangNhap.xuLy.js | backend > chuc_nang > dang_nhap | `export async function xacNhanDangNhap` (tạo và gửi mã: `async function guiMaXacNhan`) | So mã, đếm số lần nhập sai, báo mã hết hạn, đúng thì ghi nhận địa chỉ mạng mới. |
| 7. Đọc ghi database (repositories) | xacMinhIpRepository.js | backend > repositories | `export async function timTheoHocVien` | Đọc mã đang chờ của học viên, ghi số lần nhập sai, xóa mã khi đã dùng xong. |

- File phụ: email.js (backend > lib) gửi thư có mã tới Gmail, tìm `export async function guiEmail`.
- File phụ: taoMa6So.js (backend > lib) tạo mã 6 chữ số ngẫu nhiên, tìm `export const taoMa6So`.
- File phụ: boDem.js (backend > lib) giới hạn số lần gửi mã trong 1 giờ, tìm `export function conGuiDuocMa`.
- File phụ: thoiGianChoGuiLaiMa.js (frontend > src > utils) nhớ Gmail đã che và thời gian chờ gửi lại khi tải lại trang, tìm `export function luuLuotCho`.
- Bảng database dùng:
  - xac_minh_ip: lưu mã xác nhận đã mã hóa, địa chỉ mạng mới, thời điểm gửi, số lần nhập sai.
  - hoc_vien: lưu địa chỉ mạng sau khi xác nhận xong.

## Đăng xuất
- Người dùng làm gì: Bấm ảnh đại diện trên đầu trang (hoặc menu bên trái trang hồ sơ) rồi bấm Đăng xuất.
- Địa chỉ trang: Không có trang riêng; nút nằm trên đầu trang của mọi trang và ở khung trang hồ sơ, bấm xong về trang chủ /.
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Đăng xuất", "Bạn đã đăng xuất." (ô thông báo ở trang chủ sau khi bấm; bị buộc đăng xuất theo C4 thì không có câu này).
- Thư mục trang: Không có (nút nằm ở frontend > src > components > khung_trang)
- File api: frontend > src > api > dangXuat.js
- Thư mục backend: backend > chuc_nang > dang_xuat

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | DauTrang.jsx | frontend > src > components > khung_trang | `onClick={dangXuat}` | Vẽ nút Đăng xuất trong menu ảnh đại diện trên đầu trang. |
| 2. Gửi lên máy chủ | dangXuat.js | frontend > src > api | `export const dangXuat` | Báo máy chủ hủy thẻ đăng nhập. |
| 3. Địa chỉ API (duongDan) | dangXuat.duongDan.js | backend > chuc_nang > dang_xuat | `router.post('/tai-khoan/dang-xuat'` | Đưa yêu cầu đăng xuất tới đúng chỗ xử lý. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Đăng xuất không gửi ô nào lên nên không có gì để kiểm. |
| 5. Nhận yêu cầu (nhanYeuCau) | dangXuat.nhanYeuCau.js | backend > chuc_nang > dang_xuat | `export async function dangXuat` | Xóa thẻ đăng nhập trong trình duyệt và báo xong. |
| 6. Luật nghiệp vụ (xuLy) | Không có | Không có | Không có | Đăng xuất không có luật gì, chỉ xóa thẻ đăng nhập nên làm luôn ở bước 5. |
| 7. Đọc ghi database (repositories) | Không có | Không có | Không có | Đăng xuất không đụng database, vì thẻ đăng nhập chỉ nằm trong trình duyệt. |

- File phụ: AuthProvider.jsx (frontend > src > contexts) là chỗ nút gọi tới: gửi yêu cầu đăng xuất, đưa về trang chủ và hiện "Bạn đã đăng xuất.", tìm `const dangXuat = useCallback`.
- File phụ: nút Đăng xuất còn nằm ở DauTrangQuanTri.jsx (đầu trang khu quản trị, thư mục frontend > src > components > khung_trang > quan_tri) và KhungHoSo.jsx (menu trái trang hồ sơ, thư mục frontend > src > components > khung_trang), tìm `onClick={dangXuat}`.
- File phụ: token.js (backend > lib) xóa thẻ đăng nhập, tìm `export function xoaPhien`.
- Bảng database dùng: Không có.

## Quên mật khẩu
- Người dùng làm gì: Gõ Gmail đã đăng ký rồi bấm Gửi mã; sang trang sau gõ mã 6 chữ số, mật khẩu mới, nhập lại mật khẩu mới rồi bấm Đặt lại mật khẩu.
- Địa chỉ trang: /quen-mat-khau (gõ Gmail) và /dat-lai-mat-khau (gõ mã và mật khẩu mới)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Nhập Gmail đã đăng ký, chúng tôi sẽ gửi mã xác nhận", "Mã xác nhận không đúng hoặc đã hết hạn", "Đặt lại mật khẩu thành công, vui lòng đăng nhập"
- Thư mục trang: frontend > src > pages > chung > quen_mat_khau
- File api: frontend > src > api > quenMatKhau.js
- Thư mục backend: backend > chuc_nang > quen_mat_khau

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangQuenMatKhau.jsx và TrangDatLaiMatKhau.jsx | frontend > src > pages > chung > quen_mat_khau | `async function guiMa` (trang gõ Gmail); `async function guiDatLai` và `async function guiLai` (trang đặt lại) | Trang thứ nhất gửi Gmail để nhận mã; trang thứ hai gửi mã kèm mật khẩu mới, hoặc xin gửi lại mã. |
| 2. Gửi lên máy chủ | quenMatKhau.js | frontend > src > api | `export const quenMatKhau`, `export const datLaiMatKhau`, `export const guiLaiMaDatLai` | Gửi Gmail, hoặc mã kèm mật khẩu mới, lên máy chủ. |
| 3. Địa chỉ API (duongDan) | quenMatKhau.duongDan.js | backend > chuc_nang > quen_mat_khau | `'/tai-khoan/quen-mat-khau'`, `'/tai-khoan/dat-lai-mat-khau'`, `'/tai-khoan/gui-lai-ma-dat-lai'` | Đưa từng yêu cầu tới đúng chỗ xử lý, chỉ nhận người chưa đăng nhập. |
| 4. Kiểm dữ liệu (kiemTra) | quenMatKhau.kiemTra.js | backend > chuc_nang > quen_mat_khau | `export const schemaQuenMatKhau` và `export const schemaDatLaiMatKhau` | Kiểm Gmail đúng mẫu, mã đủ 6 chữ số, mật khẩu mới 6 chữ số, nhập lại có khớp không. |
| 5. Nhận yêu cầu (nhanYeuCau) | quenMatKhau.nhanYeuCau.js | backend > chuc_nang > quen_mat_khau | `export async function quenMatKhau`, `export async function datLaiMatKhau` | Nhận yêu cầu, giao cho phần luật, rồi trả câu báo cho trang. |
| 6. Luật nghiệp vụ (xuLy) | quenMatKhau.xuLy.js | backend > chuc_nang > quen_mat_khau | `async function guiMaDatLai` và `export async function datLaiMatKhau` | Tạo mã và gửi thư (chờ 60 giây mới gửi lại được), so mã, đếm số lần sai, đổi mật khẩu, gỡ tạm chặn đăng nhập. |
| 7. Đọc ghi database (repositories) | maDatLaiMatKhauRepository.js | backend > repositories | `export async function themMa` và `export async function khoaMaMoiNhatChuaDung` | Ghi mã mới, đọc mã mới nhất, ghi số lần sai, đánh dấu mã đã dùng. |

- File phụ: nguoiDungRepository.js (backend > repositories) tìm tài khoản theo Gmail và ghi mật khẩu mới, tìm `export async function timTheoGmail` và `export async function capNhatMatKhau`.
- File phụ: email.js (backend > lib) gửi thư có mã, tìm `export async function guiEmail`.
- File phụ: thoiGianChoGuiLaiMa.js (frontend > src > utils) nhớ Gmail đã gõ để trang đặt lại dùng tiếp, tìm `export function luuLuotCho`.
- Bảng database dùng:
  - ma_dat_lai_mat_khau: lưu mã đặt lại đã mã hóa, thời điểm gửi, số lần nhập sai, mã đã dùng chưa.
  - nguoi_dung: lưu mật khẩu mới.

## Hồ sơ cá nhân
- Người dùng làm gì: Mở trang hồ sơ, sửa họ tên, số điện thoại (học viên có thêm nghề nghiệp, ngày sinh) rồi bấm nút Lưu thay đổi. Ô Gmail chỉ để xem, đổi ở trang Đổi Gmail.
- Địa chỉ trang: /ho-so (mục #thong-tin-ca-nhan)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Thông tin cá nhân", "Đã cập nhật thông tin", "Bạn đã có đơn hàng nên cần giữ họ tên và số điện thoại."
- Thư mục trang: frontend > src > pages > chung > ho_so
- File api: frontend > src > api > hoSo.js
- Thư mục backend: backend > chuc_nang > ho_so

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | MucThongTinCaNhan.jsx | frontend > src > pages > chung > ho_so > cac_phan | `async function luu` | Vẽ mục Thông tin cá nhân và gửi các ô đã sửa khi bấm Lưu thay đổi. |
| 2. Gửi lên máy chủ | hoSo.js | frontend > src > api | `export const capNhatHoSo` | Gửi thông tin đã sửa lên máy chủ. |
| 3. Địa chỉ API (duongDan) | hoSo.duongDan.js | backend > chuc_nang > ho_so | `router.put('/ho-so'` | Đưa yêu cầu sửa hồ sơ tới đúng chỗ xử lý, chỉ nhận người đã đăng nhập (chặn ở tatCaDuongDan.js). |
| 4. Kiểm dữ liệu (kiemTra) | hoSo.kiemTra.js | backend > chuc_nang > ho_so | `export const schemaCapNhatHoSo` | Kiểm họ tên, số điện thoại 10 chữ số, nghề nghiệp, ngày sinh có thật. |
| 5. Nhận yêu cầu (nhanYeuCau) | hoSo.nhanYeuCau.js | backend > chuc_nang > ho_so | `export async function capNhat` | Nhận yêu cầu, giao cho phần luật, trả lại hồ sơ mới. |
| 6. Luật nghiệp vụ (xuLy) | hoSo.xuLy.js | backend > chuc_nang > ho_so | `export async function capNhatHoSo` | Không cho xóa trống họ tên, số điện thoại khi đã có đơn hàng, không cho đổi hai ô đó khi đã đăng khóa. |
| 7. Đọc ghi database (repositories) | nguoiDungRepository.js | backend > repositories | `export async function capNhatThongTin` (học viên thêm `export async function capNhatHocVien`) | Ghi họ tên, số điện thoại; học viên ghi thêm nghề nghiệp, ngày sinh. |

- File phụ: TrangHoSo.jsx (frontend > src > pages > chung > ho_so) mở trang và đọc hồ sơ từ máy chủ, tìm `layHoSo().then`; phía máy chủ đi qua `router.get('/ho-so'` (hoSo.duongDan.js), `export async function xem` (hoSo.nhanYeuCau.js), `export async function xemHoSo` (hoSo.xuLy.js).
- File phụ: kiemTraHoSo.js (frontend > src > utils) kiểm các ô ngay trên trang trước khi gửi, tìm `export function kiemTraThongTin`.
- File phụ: donHangRepository.js (xem học viên có đơn chưa, tìm `hocVienCoDonHang`) và khoaHocRepository.js (xem người cung cấp đã đăng khóa chưa, tìm `nguoiCungCapDaDangKhoa`), cùng thư mục backend > repositories.
- Bảng database dùng:
  - nguoi_dung: lưu họ tên, số điện thoại.
  - hoc_vien: lưu nghề nghiệp, ngày sinh của học viên.
  - don_hang: chỉ đọc, để biết học viên đã có đơn hàng chưa.
  - khoa_hoc: chỉ đọc, để biết người cung cấp đã đăng khóa chưa.

## Đổi ảnh đại diện
- Người dùng làm gì: Ở mục Thông tin cá nhân, bấm nút Đổi ảnh rồi chọn một ảnh JPG hoặc PNG trong máy.
- Địa chỉ trang: /ho-so (mục #thong-tin-ca-nhan)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Đổi ảnh", "JPG hoặc PNG, tối đa 2 MB", "Ảnh phải là jpg hoặc png, tối đa 2MB"
- Thư mục trang: frontend > src > pages > chung > ho_so
- File api: frontend > src > api > hoSo.js
- Thư mục backend: backend > chuc_nang > ho_so (trả ảnh ra trang: backend > chuc_nang > lay_anh)

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | MucThongTinCaNhan.jsx | frontend > src > pages > chung > ho_so > cac_phan | `async function chonAnh` | Mở hộp chọn ảnh, kiểm sơ bộ rồi gửi ảnh lên, xong thì thay ảnh mới. |
| 2. Gửi lên máy chủ | hoSo.js | frontend > src > api | `export function doiAnhDaiDien` | Gửi file ảnh lên máy chủ. |
| 3. Địa chỉ API (duongDan) | hoSo.duongDan.js | backend > chuc_nang > ho_so | `router.post('/ho-so/anh-dai-dien'` | Đưa file ảnh tới chỗ nhận file rồi tới chỗ xử lý, chỉ nhận người đã đăng nhập. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Ảnh là file chứ không phải ô chữ, nên kiểm cỡ ảnh ở bước 5 (hàm `export function nhanFileAnhDaiDien`) và kiểm loại ảnh ở bước 6. |
| 5. Nhận yêu cầu (nhanYeuCau) | hoSo.nhanYeuCau.js | backend > chuc_nang > ho_so | `export async function doiAnhDaiDien` (nhận file: `export function nhanFileAnhDaiDien`) | Nhận ảnh, chặn ảnh quá 2MB, giao cho phần luật, trả lại đường dẫn ảnh mới. |
| 6. Luật nghiệp vụ (xuLy) | hoSo.xuLy.js | backend > chuc_nang > ho_so | `export async function doiAnhDaiDien` | Kiểm ảnh thật là JPG hoặc PNG, cất ảnh với tên ngẫu nhiên, xóa ảnh cũ. |
| 7. Đọc ghi database (repositories) | nguoiDungRepository.js | backend > repositories | `export async function capNhatAnhDaiDien` | Ghi đường dẫn ảnh mới vào tài khoản. |

- File phụ: loaiFile.js (backend > lib) đọc mấy byte đầu file để biết thật sự là ảnh gì, tìm `export function loaiFile`.
- File phụ: layAnh.nhanYeuCau.js (backend > chuc_nang > lay_anh) trả ảnh ra cho trình duyệt hiện, tìm `export function layAnh`; địa chỉ nằm ở layAnh.duongDan.js cùng thư mục, tìm `router.get('/anh/:thuMuc/:tenFile'`.
- File ảnh nằm ở thư mục backend > luu_tru > anh_dai_dien.
- Bảng database dùng:
  - nguoi_dung: lưu đường dẫn ảnh đại diện (cột anh_dai_dien).

## Đổi mật khẩu
- Người dùng làm gì: Ở trang hồ sơ bấm "Đổi mật khẩu" để mở trang riêng; bước 1 gõ mật khẩu hiện tại rồi bấm Tiếp tục; bước 2 gõ mật khẩu mới hai lần rồi bấm Đổi mật khẩu.
- Địa chỉ trang: /doi-mat-khau
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Xác nhận mật khẩu mới", "Đổi mật khẩu thành công", "Mật khẩu hiện tại không đúng"
- Thư mục trang: frontend > src > pages > chung > doi_mat_khau
- File api: frontend > src > api > doiMatKhau.js
- Thư mục backend: backend > chuc_nang > doi_mat_khau

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangDoiMatKhau.jsx | frontend > src > pages > chung > doi_mat_khau | `async function gui` | Vẽ cả hai bước và gửi ô của bước đang làm khi bấm nút. |
| 2. Gửi lên máy chủ | doiMatKhau.js | frontend > src > api | `export const kiemTraMatKhauHienTai` và `export const doiMatKhau` | Gửi mật khẩu hiện tại (bước 1) hoặc mật khẩu mới (bước 2) lên máy chủ. |
| 3. Địa chỉ API (duongDan) | doiMatKhau.duongDan.js | backend > chuc_nang > doi_mat_khau | `'/ho-so/doi-mat-khau/kiem-tra'` và `'/ho-so/doi-mat-khau'` | Đưa yêu cầu của từng bước tới đúng chỗ xử lý, chỉ nhận người đã đăng nhập (chặn ở tatCaDuongDan.js). |
| 4. Kiểm dữ liệu (kiemTra) | doiMatKhau.kiemTra.js | backend > chuc_nang > doi_mat_khau | `export const schemaMatKhauHienTai` và `export const schemaMatKhauMoi` | Kiểm đã gõ ô bước 1; mật khẩu mới 6 chữ số, nhập lại có khớp không. |
| 5. Nhận yêu cầu (nhanYeuCau) | doiMatKhau.nhanYeuCau.js | backend > chuc_nang > doi_mat_khau | `export async function kiemTraMatKhauHienTai` và `export async function doiMatKhau` | Nhận yêu cầu, giao cho phần luật, xong thì báo thành công. |
| 6. Luật nghiệp vụ (xuLy) | doiMatKhau.xuLy.js | backend > chuc_nang > doi_mat_khau | `export async function kiemTraMatKhauHienTai` và `export async function doiMatKhau` | So mật khẩu hiện tại, sai 5 lần thì chặn 5 phút; chỉ cho đổi khi đã qua bước 1 trong 10 phút; chặn mật khẩu mới trùng mật khẩu cũ. |
| 7. Đọc ghi database (repositories) | nguoiDungRepository.js | backend > repositories | `export async function layMatKhauDaBam` và `export async function capNhatMatKhau` | Đọc mật khẩu cũ đã mã hóa và ghi mật khẩu mới. |

- File phụ: luotDoiTaiKhoan.js (backend > lib) nhớ ai đã qua bước 1, tìm `export function daQuaBuoc1MatKhau`; boDem.js cùng thư mục đếm số lần sai, tìm `ghiSaiMatKhauHienTai`.
- File phụ: kiemTraHoSo.js (frontend > src > utils) kiểm hai ô của bước 2 ngay trên trang trước khi gửi, tìm `export function kiemTraMatKhauMoi`.
- Bảng database dùng:
  - nguoi_dung: lưu mật khẩu đã mã hóa.

## Đổi Gmail
- Người dùng làm gì: Ở trang hồ sơ bấm "Đổi Gmail" để mở trang riêng; bước 1 bấm Gửi mã, mở Gmail hiện tại lấy mã 6 chữ số, gõ mã rồi bấm Tiếp tục; bước 2 gõ Gmail mới rồi bấm Đổi Gmail.
- Địa chỉ trang: /doi-gmail
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Nhập Gmail mới cho tài khoản.", "Đổi Gmail thành công", "Gmail mới phải khác Gmail hiện tại"
- Thư mục trang: frontend > src > pages > chung > doi_gmail
- File api: frontend > src > api > doiGmail.js
- Thư mục backend: backend > chuc_nang > doi_gmail

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangDoiGmail.jsx | frontend > src > pages > chung > doi_gmail | `async function guiMa` và `async function gui` | Vẽ cả hai bước, gửi mã, gửi ô của bước đang làm, đếm ngược 60 giây. |
| 2. Gửi lên máy chủ | doiGmail.js | frontend > src > api | `export const guiMaGmailCu`, `export const xacNhanGmailCu`, `export const doiGmail` | Xin gửi mã, gửi mã đã gõ, gửi Gmail mới lên máy chủ. |
| 3. Địa chỉ API (duongDan) | doiGmail.duongDan.js | backend > chuc_nang > doi_gmail | `'/ho-so/doi-gmail'` | Đưa từng yêu cầu tới đúng chỗ xử lý, chỉ nhận người đã đăng nhập (chặn ở tatCaDuongDan.js). |
| 4. Kiểm dữ liệu (kiemTra) | doiGmail.kiemTra.js | backend > chuc_nang > doi_gmail | `export const schemaGmailMoi` | Kiểm Gmail mới đúng mẫu, cùng luật lúc đăng ký (ô mã dùng lại luật của trang xác nhận đăng nhập). |
| 5. Nhận yêu cầu (nhanYeuCau) | doiGmail.nhanYeuCau.js | backend > chuc_nang > doi_gmail | `export async function doiGmail` | Nhận yêu cầu, giao cho phần luật, trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | doiGmail.xuLy.js | backend > chuc_nang > doi_gmail | `export async function guiMaGmailCu`, `export async function xacNhanGmailCu`, `export async function doiGmail` | Tạo mã và gửi thư, so mã, chặn Gmail trùng, đổi Gmail và hủy các mã đã gửi tới Gmail cũ. |
| 7. Đọc ghi database (repositories) | nguoiDungRepository.js | backend > repositories | `export async function capNhatGmail` | Ghi Gmail mới vào tài khoản. |

- File phụ: luotDoiTaiKhoan.js (backend > lib) nhớ mã đã mã hóa, số lần nhập sai và ai đã qua bước 1, tìm `export function moLuotGmail`; boDem.js cùng thư mục đếm 5 lần gửi mỗi giờ, tìm `export function conGuiDuocMa`.
- File phụ: email.js (backend > lib) gửi thư có mã tới Gmail hiện tại, tìm `export async function guiEmail`.
- Bảng database dùng:
  - nguoi_dung: lưu Gmail mới.
  - ma_dat_lai_mat_khau, xac_minh_ip: hủy các mã đang chờ đã gửi tới Gmail cũ.

## Thông tin hợp đồng admin
- Người dùng làm gì: Admin mở trang hồ sơ để xem số CCCD, ngày cấp, nơi cấp, số hợp đồng, ngày bắt đầu làm (chỉ xem, không sửa).
- Địa chỉ trang: /ho-so (mục #thong-tin-hop-dong, chỉ admin thấy)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Thông tin hợp đồng", "Ngày bắt đầu làm", "Số hợp đồng"
- Thư mục trang: frontend > src > pages > chung > ho_so
- File api: frontend > src > api > hoSo.js
- Thư mục backend: backend > chuc_nang > ho_so

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | MucHopDong.jsx | frontend > src > pages > chung > ho_so > cac_phan > quan_tri > thong_tin_hop_dong | `Thông tin hợp đồng` | Vẽ bảng thông tin hợp đồng của admin. |
| 2. Gửi lên máy chủ | hoSo.js | frontend > src > api | `export const layHoSo` | Xin máy chủ hồ sơ của người đang đăng nhập (gọi từ TrangHoSo.jsx khi mở trang). |
| 3. Địa chỉ API (duongDan) | hoSo.duongDan.js | backend > chuc_nang > ho_so | `router.get('/ho-so'` | Đưa yêu cầu xem hồ sơ tới đúng chỗ xử lý, chỉ nhận người đã đăng nhập. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Chỉ xem, không gửi ô nào lên nên không có gì để kiểm. |
| 5. Nhận yêu cầu (nhanYeuCau) | hoSo.nhanYeuCau.js | backend > chuc_nang > ho_so | `export async function xem` | Nhận yêu cầu, giao cho phần luật, trả hồ sơ ra trang. |
| 6. Luật nghiệp vụ (xuLy) | hoSo.xuLy.js | backend > chuc_nang > ho_so | `export async function xemHoSo` | Gom hồ sơ theo vai trò; là admin thì lấy thêm thông tin hợp đồng của chính admin đó. |
| 7. Đọc ghi database (repositories) | quanTriVienRepository.js | backend > repositories | `export async function docHopDong` | Đọc thông tin hợp đồng của admin. |

- File phụ: TrangHoSo.jsx (frontend > src > pages > chung > ho_so) chỉ hiện mục này khi người xem là admin, tìm `{laAdmin && <MucHopDong`.
- File phụ: thông tin hợp đồng mẫu được tạo bằng lệnh npm run seed, ở taoAdmin.xuLy.js (backend > chuc_nang > tao_admin), tìm `export async function taoAdmin`.
- Bảng database dùng:
  - quan_tri_vien: lưu số CCCD, ngày cấp, nơi cấp, số hợp đồng, ngày bắt đầu làm của admin.

## Quản trị danh mục: thêm danh mục
- Người dùng làm gì: Admin bấm nút "+ Thêm danh mục", gõ tên rồi bấm Thêm.
- Địa chỉ trang: /quan-tri/danh-muc
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "+ Thêm danh mục", "Đã thêm danh mục", "Tên danh mục đã tồn tại"
- Thư mục trang: frontend > src > pages > quan_tri > quan_tri_danh_muc
- File api: frontend > src > api > quanTriDanhMuc.js
- Thư mục backend: backend > chuc_nang > quan_tri_danh_muc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangQuanTriDanhMuc.jsx | frontend > src > pages > quan_tri > quan_tri_danh_muc | `themDanhMuc(ten)` | Vẽ bảng danh mục, mở hộp Thêm danh mục và gửi tên đã gõ. |
| 2. Gửi lên máy chủ | quanTriDanhMuc.js | frontend > src > api | `export const themDanhMuc` | Gửi tên danh mục mới lên máy chủ. |
| 3. Địa chỉ API (duongDan) | quanTriDanhMuc.duongDan.js | backend > chuc_nang > quan_tri_danh_muc | `router.post('/quan-tri/danh-muc',` | Đưa yêu cầu thêm tới đúng chỗ xử lý (chỉ admin vào được, chặn ở tatCaDuongDan.js). |
| 4. Kiểm dữ liệu (kiemTra) | quanTriDanhMuc.kiemTra.js | backend > chuc_nang > quan_tri_danh_muc | `export const schemaTenDanhMuc` | Sửa tên cho gọn (bỏ khoảng trắng thừa, viết hoa chữ đầu mỗi từ) rồi kiểm tên dài 2 đến 50 ký tự, đúng các ký tự cho phép. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanTriDanhMuc.nhanYeuCau.js | backend > chuc_nang > quan_tri_danh_muc | `export async function them` | Nhận yêu cầu, giao cho phần luật, trả danh mục vừa tạo. |
| 6. Luật nghiệp vụ (xuLy) | quanTriDanhMuc.xuLy.js | backend > chuc_nang > quan_tri_danh_muc | `export async function them(` | Chặn tên trùng danh mục đã có (không phân biệt hoa thường, có dấu hay không), rồi thêm. |
| 7. Đọc ghi database (repositories) | danhMucRepository.js | backend > repositories | `export async function timTheoTen` và `export async function them(` | Tìm danh mục cùng tên và ghi danh mục mới. |

- File phụ: HopTenDanhMuc.jsx (thư mục cac_phan, cạnh file trang) là hộp có một ô tên, dùng chung cho thêm, sửa tên và gộp, tìm `async function gui`.
- File phụ: kiemTraDanhMuc.js (frontend > src > utils) kiểm tên ngay trên trang trước khi gửi, tìm `export const kiemTraTenDanhMuc`.
- Bảng danh mục khi mở trang lấy từ máy chủ qua `export const layTrangDanhMuc` (quanTriDanhMuc.js ở frontend), `router.get('/quan-tri/danh-muc'` (quanTriDanhMuc.duongDan.js), `export async function danhSach` (quanTriDanhMuc.nhanYeuCau.js), `export async function layTrang` (quanTriDanhMuc.xuLy.js), `export async function layTrangQuanTri` (danhMucRepository.js ở backend > repositories).
- Bảng database dùng:
  - danh_muc: lưu tên các danh mục khóa học.

## Quản trị danh mục: sửa tên danh mục
- Người dùng làm gì: Admin bấm nút "Sửa tên" ở một dòng, gõ tên mới rồi bấm Lưu.
- Địa chỉ trang: /quan-tri/danh-muc
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Sửa tên danh mục", "Đã đổi tên danh mục", "Danh mục không còn tồn tại."
- Thư mục trang: frontend > src > pages > quan_tri > quan_tri_danh_muc
- File api: frontend > src > api > quanTriDanhMuc.js
- Thư mục backend: backend > chuc_nang > quan_tri_danh_muc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangQuanTriDanhMuc.jsx | frontend > src > pages > quan_tri > quan_tri_danh_muc | `doiTenDanhMuc(hop.danhMuc.id` | Mở hộp Sửa tên danh mục có sẵn tên cũ và gửi tên mới. |
| 2. Gửi lên máy chủ | quanTriDanhMuc.js | frontend > src > api | `export const doiTenDanhMuc` | Gửi số thứ tự của danh mục và tên mới lên máy chủ. |
| 3. Địa chỉ API (duongDan) | quanTriDanhMuc.duongDan.js | backend > chuc_nang > quan_tri_danh_muc | `'/quan-tri/danh-muc/:id',` (trong `router.put(`) | Đưa yêu cầu sửa tên tới đúng chỗ xử lý (chỉ admin). |
| 4. Kiểm dữ liệu (kiemTra) | quanTriDanhMuc.kiemTra.js | backend > chuc_nang > quan_tri_danh_muc | `export const schemaTenDanhMuc` và `export const schemaIdDanhMuc` | Sửa tên cho gọn rồi kiểm luật đặt tên, kiểm số thứ tự danh mục là số hợp lệ. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanTriDanhMuc.nhanYeuCau.js | backend > chuc_nang > quan_tri_danh_muc | `export async function doiTen` | Nhận yêu cầu, giao cho phần luật, trả danh mục sau khi đổi tên. |
| 6. Luật nghiệp vụ (xuLy) | quanTriDanhMuc.xuLy.js | backend > chuc_nang > quan_tri_danh_muc | `export async function doiTen` | Báo khi danh mục đã bị xóa, chặn tên trùng danh mục khác, rồi đổi tên (không ghi lịch sử khóa học). |
| 7. Đọc ghi database (repositories) | danhMucRepository.js | backend > repositories | `export async function doiTen` | Ghi tên mới cho danh mục. |

- File phụ: HopTenDanhMuc.jsx và kiemTraDanhMuc.js, giống mục "thêm danh mục".
- Bảng database dùng:
  - danh_muc: lưu tên các danh mục khóa học.

## Quản trị danh mục: xóa danh mục
- Người dùng làm gì: Admin bấm nút "Xóa" ở dòng danh mục chưa có khóa nào, rồi bấm "Xóa danh mục" trong hộp hỏi lại.
- Địa chỉ trang: /quan-tri/danh-muc
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Xóa danh mục này?", "Đã xóa danh mục", "Danh mục đang có"
- Thư mục trang: frontend > src > pages > quan_tri > quan_tri_danh_muc
- File api: frontend > src > api > quanTriDanhMuc.js
- Thư mục backend: backend > chuc_nang > quan_tri_danh_muc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangQuanTriDanhMuc.jsx | frontend > src > pages > quan_tri > quan_tri_danh_muc | `async function xacNhanXoa` | Mở hộp "Xóa danh mục này?" và gửi yêu cầu xóa khi bấm nút đỏ; danh mục còn khóa thì nút Xóa mờ. |
| 2. Gửi lên máy chủ | quanTriDanhMuc.js | frontend > src > api | `export const xoaDanhMuc` | Gửi yêu cầu xóa một danh mục lên máy chủ. |
| 3. Địa chỉ API (duongDan) | quanTriDanhMuc.duongDan.js | backend > chuc_nang > quan_tri_danh_muc | `router.delete('/quan-tri/danh-muc/:id'` | Đưa yêu cầu xóa tới đúng chỗ xử lý (chỉ admin). |
| 4. Kiểm dữ liệu (kiemTra) | quanTriDanhMuc.kiemTra.js | backend > chuc_nang > quan_tri_danh_muc | `export const schemaIdDanhMuc` | Kiểm số thứ tự danh mục là số hợp lệ. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanTriDanhMuc.nhanYeuCau.js | backend > chuc_nang > quan_tri_danh_muc | `export async function xoa` | Nhận yêu cầu, giao cho phần luật, xong thì báo thành công. |
| 6. Luật nghiệp vụ (xuLy) | quanTriDanhMuc.xuLy.js | backend > chuc_nang > quan_tri_danh_muc | `export async function xoa(` | Chỉ cho xóa khi danh mục không còn khóa nào (kể cả khóa đã xóa), còn khóa thì báo số khóa. |
| 7. Đọc ghi database (repositories) | danhMucRepository.js | backend > repositories | `export async function xoaTheoIds` | Xóa dòng danh mục. |

- File phụ: khoaHocRepository.js (backend > repositories) đếm số khóa trong danh mục, tìm `export async function demTheoDanhMuc`.
- File phụ: HopThoai.jsx (frontend > src > components > hop_thoai) là khung hộp hỏi lại dùng chung.
- Bảng database dùng:
  - danh_muc: lưu tên các danh mục khóa học.
  - khoa_hoc: chỉ đọc, để đếm số khóa còn trong danh mục.

## Quản trị danh mục: gộp danh mục
- Người dùng làm gì: Admin bấm nút "Gộp", tích từ 2 danh mục trở lên, bấm "Gộp" lần nữa, gõ tên danh mục mới rồi bấm Gộp trong hộp.
- Địa chỉ trang: /quan-tri/danh-muc
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Gộp danh mục", "Tên danh mục mới", "Đã gộp danh mục"
- Thư mục trang: frontend > src > pages > quan_tri > quan_tri_danh_muc
- File api: frontend > src > api > quanTriDanhMuc.js
- Thư mục backend: backend > chuc_nang > quan_tri_danh_muc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangQuanTriDanhMuc.jsx | frontend > src > pages > quan_tri > quan_tri_danh_muc | `gopDanhMuc([...daChon]` | Hiện ô tích ở từng dòng, mở hộp Gộp danh mục và gửi các danh mục đã tích kèm tên mới. |
| 2. Gửi lên máy chủ | quanTriDanhMuc.js | frontend > src > api | `export const gopDanhMuc` | Gửi danh sách danh mục cần gộp và tên mới lên máy chủ. |
| 3. Địa chỉ API (duongDan) | quanTriDanhMuc.duongDan.js | backend > chuc_nang > quan_tri_danh_muc | `router.post('/quan-tri/danh-muc/gop'` | Đưa yêu cầu gộp tới đúng chỗ xử lý (chỉ admin). |
| 4. Kiểm dữ liệu (kiemTra) | quanTriDanhMuc.kiemTra.js | backend > chuc_nang > quan_tri_danh_muc | `export const schemaGopDanhMuc` | Kiểm có ít nhất 2 danh mục, không lặp, và tên mới đúng luật đặt tên. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanTriDanhMuc.nhanYeuCau.js | backend > chuc_nang > quan_tri_danh_muc | `export async function gop` | Nhận yêu cầu, giao cho phần luật kèm admin đang làm, trả danh mục sau khi gộp. |
| 6. Luật nghiệp vụ (xuLy) | quanTriDanhMuc.xuLy.js | backend > chuc_nang > quan_tri_danh_muc | `export async function gop` | Làm trọn một lượt: tạo hoặc giữ danh mục đích, chuyển các khóa sang, ghi lịch sử cho từng khóa bị chuyển, xóa các danh mục cũ. |
| 7. Đọc ghi database (repositories) | danhMucRepository.js | backend > repositories | `export async function khoaTheoIds` | Giữ chặt các danh mục đang gộp để người khác không sửa cùng lúc, rồi thêm, đổi tên, xóa danh mục. |

- File phụ: khoaHocRepository.js (backend > repositories) chuyển khóa sang danh mục mới, tìm `export async function chuyenDanhMuc`.
- File phụ: lichSuKhoaHocRepository.js (backend > repositories) ghi lịch sử thay đổi của khóa, tìm `export async function ghiLichSu`.
- Bảng database dùng:
  - danh_muc: lưu tên các danh mục khóa học.
  - khoa_hoc: đổi danh mục của các khóa bị gộp.
  - lich_su_khoa_hoc: ghi mỗi khóa đã đổi từ danh mục nào sang danh mục nào.

## Tạo khóa học bước 1
- Người dùng làm gì: Người cung cấp gõ tên khóa, mô tả, chọn danh mục, gõ giá bán, chọn ảnh bìa (không bắt buộc) rồi bấm Tiếp tục.
- Địa chỉ trang: /nguoi-cung-cap/tao-khoa-hoc
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "1. Thông tin khóa học", "Bạn nhận 60% giá bán, hoặc 90% khi học viên mua qua link giới thiệu của bạn.", "Giá bán phải từ 10.000đ đến 50.000.000đ"
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > tao_khoa_hoc
- File api: frontend > src > api > taoKhoaHoc.js
- Thư mục backend: backend > chuc_nang > tao_khoa_hoc

Lưu ý: bấm Tiếp tục chưa gửi gì lên máy chủ, các ô chữ chỉ được giữ trên trang tới lúc bấm Đăng (xem mục "Đăng khóa học"). Việc duy nhất ở bước 1 có gửi lên máy chủ là chọn ảnh bìa, nên bảng dưới đây đi theo đường của ảnh bìa.

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | Buoc1ThongTinKhoaHoc.jsx và ChonAnhBia.jsx | frontend > src > components > soan_khoa_hoc > nguoi_cung_cap | `Tiếp tục` (Buoc1ThongTinKhoaHoc.jsx); `await guiFileTam({ loai: LOAI_ANH_BIA` (ChonAnhBia.jsx) | Buoc1ThongTinKhoaHoc.jsx vẽ các ô của bước 1; ChonAnhBia.jsx vẽ ô ảnh bìa và gửi ảnh lên ngay khi chọn. |
| 2. Gửi lên máy chủ | taoKhoaHoc.js | frontend > src > api | `export function guiFileTam` | Gửi file ảnh bìa lên máy chủ, có báo phần trăm đã tải. |
| 3. Địa chỉ API (duongDan) | taoKhoaHoc.duongDan.js | backend > chuc_nang > tao_khoa_hoc | `'/nguoi-cung-cap/file-tam',` | Đưa file gửi lên tới chỗ nhận file rồi tới chỗ xử lý, chỉ người cung cấp dùng được (chặn ở tatCaDuongDan.js). |
| 4. Kiểm dữ liệu (kiemTra) | taoKhoaHoc.kiemTra.js | backend > chuc_nang > tao_khoa_hoc | `export const schemaFileTam` | Kiểm loại file gửi kèm (video, tài liệu hay ảnh bìa) và các ô đi cùng file. |
| 5. Nhận yêu cầu (nhanYeuCau) | taoKhoaHoc.nhanYeuCau.js | backend > chuc_nang > tao_khoa_hoc | `export async function luuFileTam` (nhận file: `export function nhanFileGuiLen`) | Nhận file cất vào thư mục tạm của người này, giao cho phần luật, trả mã file tạm cho trang. |
| 6. Luật nghiệp vụ (xuLy) | taoKhoaHoc.xuLy.js | backend > chuc_nang > tao_khoa_hoc | `export async function nhanFileTam` (khu `CHỨC NĂNG: TẢI FILE KHI TẠO KHÓA`) | Kiểm ảnh thật là JPG hoặc PNG và không quá 2MB, sai thì xóa ngay, đúng thì đặt tên và ghi file mô tả kèm theo. |
| 7. Đọc ghi database (repositories) | Không có | Không có | Không có | Ảnh bìa lúc này chỉ nằm trong thư mục tạm backend > luu_tru > tam, chưa ghi vào database. |

- File phụ: TrangTaoKhoaHoc.jsx (frontend > src > pages > nguoi_cung_cap > tao_khoa_hoc) là trang mẹ giữ mọi dữ liệu; bấm Tiếp tục chạy `function tiepTuc`.
- File phụ: soanKhoaHoc.js (frontend > src > utils) kiểm các ô của bước 1 ngay trên trang, tìm `export function kiemTraBuoc1`.
- File phụ: khi mở trang, danh sách danh mục trong ô chọn lấy qua `export const layTatCaDanhMuc` (frontend > src > api > taoKhoaHoc.js), `router.get('/danh-muc', canDangNhap` (taoKhoaHoc.duongDan.js), `export async function tatCaDanhMuc` (taoKhoaHoc.nhanYeuCau.js), `export async function layTatCa` (backend > repositories > danhMucRepository.js).
- File phụ: mở trang cũng xóa hết file tạm cũ của người này, tìm `export async function xoaTatCaFileTam` trong taoKhoaHoc.xuLy.js.
- Bảng database dùng: Không có ở lúc bấm Tiếp tục (chỉ đọc danh_muc để hiện ô chọn danh mục).

## Thêm bài video hoặc tài liệu
- Người dùng làm gì: Ở bước 2 bấm "+ Thêm bài học", gõ tên bài, chọn loại Video hoặc Tài liệu, chọn file trong máy rồi bấm Lưu bài học.
- Địa chỉ trang: /nguoi-cung-cap/tao-khoa-hoc (trang thêm bài nằm chung đường dẫn với trang tạo khóa)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "File phải là video .mp4 và không quá 300MB", "File này đã có trên AVA", "Hủy tải lên"
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > tao_khoa_hoc
- File api: frontend > src > api > taoKhoaHoc.js
- Thư mục backend: backend > chuc_nang > tao_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | ChonFileBai.jsx | frontend > src > components > soan_khoa_hoc > nguoi_cung_cap | `const kq = await guiFileTam({` | Vẽ ô chọn file, kiểm sơ bộ, phát thử video để đo thời lượng, rồi gửi file lên ngay. |
| 2. Gửi lên máy chủ | taoKhoaHoc.js | frontend > src > api | `export function guiFileTam` | Gửi file video hoặc PDF lên máy chủ, có báo phần trăm đã tải và cho hủy giữa chừng. |
| 3. Địa chỉ API (duongDan) | taoKhoaHoc.duongDan.js | backend > chuc_nang > tao_khoa_hoc | `'/nguoi-cung-cap/file-tam',` | Đưa file gửi lên tới chỗ nhận file rồi tới chỗ xử lý, chỉ người cung cấp dùng được. |
| 4. Kiểm dữ liệu (kiemTra) | taoKhoaHoc.kiemTra.js | backend > chuc_nang > tao_khoa_hoc | `export const schemaFileTam` | Kiểm loại bài, thời lượng, số bài đang có và danh sách file đang dùng trên trang. |
| 5. Nhận yêu cầu (nhanYeuCau) | taoKhoaHoc.nhanYeuCau.js | backend > chuc_nang > tao_khoa_hoc | `export async function luuFileTam` (nhận file: `export function nhanFileGuiLen`) | Nhận file cất vào thư mục tạm của người này, chặn file quá 300MB, giao cho phần luật, trả mã file tạm cho trang. |
| 6. Luật nghiệp vụ (xuLy) | taoKhoaHoc.xuLy.js | backend > chuc_nang > tao_khoa_hoc | `export async function nhanFileTam` | Kiểm đúng MP4 hoặc PDF, dung lượng, video dài 1 giây đến 6 giờ, tổng không quá 5GB, không quá 50 bài, file chưa có trên AVA. |
| 7. Đọc ghi database (repositories) | baiHocRepository.js | backend > repositories | `export async function coMaBamDangDung` và `export async function dungLuongDaDung` | Chỉ đọc: xem file đã có ở bài nào khác chưa, và người này đã dùng bao nhiêu dung lượng. |

- File phụ: ManSoanBai.jsx (frontend > src > components > soan_khoa_hoc > nguoi_cung_cap) là màn Thêm bài học; bấm Lưu bài học chạy `function luu`, chỉ giữ bài trên trang rồi về bước 2, chưa gửi lên máy chủ.
- File phụ: loaiFile.js (backend > lib) đọc mấy byte đầu file để biết thật sự là MP4 hay PDF, tìm `export async function loaiFileTrenDia`.
- File phụ: bấm "Hủy tải lên" hoặc xóa bài thì xóa file tạm qua `export const xoaFileTam` (taoKhoaHoc.js ở frontend), `'/nguoi-cung-cap/file-tam/:ma_file_tam'` (taoKhoaHoc.duongDan.js), `export async function xoaMotFileTam` (taoKhoaHoc.nhanYeuCau.js), `export async function xoaFileTam` (taoKhoaHoc.xuLy.js).
- File tạm nằm ở thư mục backend > luu_tru > tam; quá 24 giờ thì tự bị dọn (`export async function donFileTamQuaHan` trong taoKhoaHoc.xuLy.js, việc chạy mỗi giờ đặt ở backend > server.js).
- Bảng database dùng:
  - bai_hoc: chỉ đọc, để kiểm file trùng và tính dung lượng đã dùng.

## Soạn bài trắc nghiệm
- Người dùng làm gì: Ở trang thêm bài chọn loại Trắc nghiệm, gõ thời gian làm bài, gõ từng câu hỏi với 4 lựa chọn, chọn nút tròn ở đáp án đúng, bấm "+ Thêm câu hỏi" để thêm câu, rồi bấm Lưu bài học.
- Địa chỉ trang: /nguoi-cung-cap/tao-khoa-hoc (trang thêm bài nằm chung đường dẫn với trang tạo khóa)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "+ Thêm câu hỏi", "Chọn nút tròn ở lựa chọn đúng.", "Bài trắc nghiệm cần ít nhất 5 câu."
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > tao_khoa_hoc
- File api: frontend > src > api > taoKhoaHoc.js
- Thư mục backend: backend > chuc_nang > tao_khoa_hoc

Lưu ý: bấm Lưu bài học chưa gửi gì lên máy chủ. Câu hỏi được gửi cùng cả khóa khi bấm Đăng, nên từ bước 2 trở đi bảng dưới đây ghi chỗ máy chủ xử lý câu hỏi lúc Đăng.

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | SoanTracNghiem.jsx | frontend > src > components > soan_khoa_hoc > nguoi_cung_cap | `+ Thêm câu hỏi` | Vẽ ô thời gian làm bài, từng câu hỏi với 4 lựa chọn, nút tròn chọn đáp án và nút xóa câu. |
| 2. Gửi lên máy chủ | taoKhoaHoc.js | frontend > src > api | `export const dangKhoaHoc` | Gửi câu hỏi lên máy chủ cùng cả khóa, chỉ khi bấm Đăng. |
| 3. Địa chỉ API (duongDan) | taoKhoaHoc.duongDan.js | backend > chuc_nang > tao_khoa_hoc | `router.post('/nguoi-cung-cap/khoa-hoc'` | Đưa cả khóa (kèm câu hỏi) tới đúng chỗ xử lý, chỉ người cung cấp dùng được. |
| 4. Kiểm dữ liệu (kiemTra) | taoKhoaHoc.kiemTra.js | backend > chuc_nang > tao_khoa_hoc | `const schemaCauHoi` | Kiểm mỗi câu có nội dung, đủ 4 lựa chọn, có đáp án đúng; bài có 5 đến 50 câu, thời gian 1 đến 180 phút. |
| 5. Nhận yêu cầu (nhanYeuCau) | taoKhoaHoc.nhanYeuCau.js | backend > chuc_nang > tao_khoa_hoc | `export async function dangKhoaHoc` | Nhận cả khóa, giao cho phần luật, trả số thứ tự của khóa mới. |
| 6. Luật nghiệp vụ (xuLy) | taoKhoaHoc.xuLy.js | backend > chuc_nang > tao_khoa_hoc | `themCauHoi(idBai` | Ghi bài trắc nghiệm rồi ghi các câu hỏi của bài đó, cùng một lượt với cả khóa. |
| 7. Đọc ghi database (repositories) | baiHocRepository.js | backend > repositories | `export async function themCauHoi` | Ghi các câu hỏi của một bài trắc nghiệm. |

- File phụ: ManSoanBai.jsx (frontend > src > components > soan_khoa_hoc > nguoi_cung_cap) là màn Thêm bài học chứa phần soạn trắc nghiệm; bấm Lưu bài học chạy `function luu`.
- File phụ: soanKhoaHoc.js (frontend > src > utils) kiểm bài ngay trên trang trước khi lưu, tìm `export function kiemTraBai`.
- Bảng database dùng:
  - bai_hoc: lưu bài trắc nghiệm (tên bài, thời gian làm bài).
  - cau_hoi_bai_tap: lưu từng câu hỏi, 4 lựa chọn và đáp án đúng.

## Đăng khóa học
- Người dùng làm gì: Ở bước 2 (đã có ít nhất 3 bài) bấm nút Đăng, tích ô cam kết bản quyền rồi bấm Đăng trong hộp.
- Địa chỉ trang: /nguoi-cung-cap/tao-khoa-hoc (đăng xong chuyển sang /ho-so#quan-ly-khoa-hoc)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Tôi cam kết có quyền sử dụng toàn bộ video, tài liệu và hình ảnh trong khóa học này", "Đã đăng khóa học", "Hãy cập nhật họ tên và số điện thoại trong hồ sơ trước khi tạo khóa học."
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > tao_khoa_hoc
- File api: frontend > src > api > taoKhoaHoc.js
- Thư mục backend: backend > chuc_nang > tao_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangTaoKhoaHoc.jsx | frontend > src > pages > nguoi_cung_cap > tao_khoa_hoc | `async function dang` | Gom thông tin khóa, ảnh bìa và các bài rồi gửi lên; lỗi thì tô đỏ đúng bài hoặc đúng ô. |
| 2. Gửi lên máy chủ | taoKhoaHoc.js | frontend > src > api | `export const dangKhoaHoc` | Gửi cả khóa học lên máy chủ. |
| 3. Địa chỉ API (duongDan) | taoKhoaHoc.duongDan.js | backend > chuc_nang > tao_khoa_hoc | `router.post('/nguoi-cung-cap/khoa-hoc'` | Đưa yêu cầu đăng khóa tới đúng chỗ xử lý, chỉ người cung cấp dùng được. |
| 4. Kiểm dữ liệu (kiemTra) | taoKhoaHoc.kiemTra.js | backend > chuc_nang > tao_khoa_hoc | `export const schemaDangKhoaHoc` | Kiểm thông tin khóa, giá bán, danh mục, từ 3 đến 50 bài, số thứ tự liền nhau, bài 1 không phải trắc nghiệm, đã tích cam kết. |
| 5. Nhận yêu cầu (nhanYeuCau) | taoKhoaHoc.nhanYeuCau.js | backend > chuc_nang > tao_khoa_hoc | `export async function dangKhoaHoc` | Nhận yêu cầu, giao cho phần luật, trả số thứ tự của khóa mới. |
| 6. Luật nghiệp vụ (xuLy) | taoKhoaHoc.xuLy.js | backend > chuc_nang > tao_khoa_hoc | `export async function dangKhoaHoc` (khu `CHỨC NĂNG: ĐĂNG KHÓA HỌC`) | Bắt có họ tên và số điện thoại, kiểm file tạm còn và không trùng, ghi khóa và các bài trong một lượt, chuyển file sang chỗ chính thức, ghi lịch sử. |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js | backend > repositories | `export async function them(` | Ghi dòng khóa học mới. |

- File phụ: Buoc2BaiHoc.jsx (frontend > src > components > soan_khoa_hoc > nguoi_cung_cap) vẽ danh sách bài và nút Đăng, tìm `async function dang`; hộp cam kết là HopCamKet.jsx cùng thư mục.
- File phụ: soanKhoaHoc.js (frontend > src > utils) gom dữ liệu trên trang thành đúng mẫu gửi lên, tìm `export function taoDuLieuDang`.
- File phụ: baiHocRepository.js (backend > repositories) ghi từng bài, tìm `export async function them(`; câu hỏi trắc nghiệm xem mục "Soạn bài trắc nghiệm".
- File phụ: danhMucRepository.js (backend > repositories) giữ chặt danh mục đã chọn hoặc tạo danh mục mới khi chọn "Khác", tìm `export async function khoaTheoIds`; phần luật ở `export async function layDanhMuc` trong taoKhoaHoc.xuLy.js.
- File phụ: lichSuKhoaHocRepository.js (backend > repositories) ghi một dòng "Đăng khóa học", tìm `export async function ghiLichSu`.
- File video, tài liệu, ảnh bìa được chuyển từ backend > luu_tru > tam sang backend > luu_tru > video, tai_lieu, anh_bia.
- Bảng database dùng:
  - nguoi_dung: chỉ đọc, để kiểm đã có họ tên và số điện thoại chưa.
  - khoa_hoc: lưu thông tin khóa học (tên, mô tả, giá, ảnh bìa, danh mục, trạng thái).
  - bai_hoc: lưu từng bài (tên, số thứ tự, loại, đường dẫn file, dung lượng, thời lượng, dấu vân tay file).
  - cau_hoi_bai_tap: lưu câu hỏi của các bài trắc nghiệm.
  - danh_muc: thêm danh mục mới khi người cung cấp chọn "Khác".
  - lich_su_khoa_hoc: ghi lại lần đăng khóa.

## Danh sách khóa của tôi và sao chép link giới thiệu
- Người dùng làm gì: Người cung cấp mở Hồ sơ, xem mục "Quản lý khóa học" (mỗi khóa một thẻ), bấm "Sao chép link giới thiệu" ở khóa đang bán, hoặc bấm "Quản lý khóa học" để mở trang quản lý khóa đó.
- Địa chỉ trang: /ho-so#quan-ly-khoa-hoc
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Sao chép link giới thiệu", "Đã sao chép", "Chỉ khóa đang bán mới có link giới thiệu"
- Thư mục trang: frontend > src > pages > chung > ho_so
- File api: frontend > src > api > quanLyKhoaHoc.js
- Thư mục backend: backend > chuc_nang > quan_ly_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | MucQuanLyKhoaHoc.jsx và TheKhoaQuanLy.jsx | frontend > src > pages > chung > ho_so > cac_phan > nguoi_cung_cap > quan_ly_khoa_hoc | `layKhoaCuaToi()` (MucQuanLyKhoaHoc.jsx); `async function saoChep` (TheKhoaQuanLy.jsx) | MucQuanLyKhoaHoc.jsx lấy danh sách khóa và vẽ từng thẻ; TheKhoaQuanLy.jsx vẽ một thẻ và chép link giới thiệu khi bấm nút. |
| 2. Gửi lên máy chủ | quanLyKhoaHoc.js | frontend > src > api | `export const layKhoaCuaToi` | Xin danh sách khóa của chính mình. |
| 3. Địa chỉ API (duongDan) | quanLyKhoaHoc.duongDan.js | backend > chuc_nang > quan_ly_khoa_hoc | `router.get('/nguoi-cung-cap/khoa-hoc',` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ người cung cấp dùng được (chặn ở tatCaDuongDan.js). |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Yêu cầu này không gửi dữ liệu gì lên. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanLyKhoaHoc.nhanYeuCau.js | backend > chuc_nang > quan_ly_khoa_hoc | `export async function danhSachKhoaCuaToi` | Nhận yêu cầu, giao cho phần luật, trả danh sách. |
| 6. Luật nghiệp vụ (xuLy) | quanLyKhoaHoc.xuLy.js | backend > chuc_nang > quan_ly_khoa_hoc | `export async function danhSachKhoaCuaToi` | Lấy các khóa chưa xóa của chính mình, mới tạo ở trên; khóa đang bán thì ghép link giới thiệu kèm mã của mình. |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js | backend > repositories | `export async function layCuaNguoiCungCap` | Chỉ đọc: các khóa chưa xóa của người này kèm số bài chưa xóa. |

- File phụ: saoChepChu.js (frontend > src > utils) chép chữ vào bộ nhớ tạm, có cách dự phòng khi mở web qua wifi, tìm `export async function saoChepChu`.
- File phụ: dòng "3 bài" và giá ở thẻ khóa là hai phần cách nhau bằng khoảng trắng CSS (lớp hs-the-khoa-phu trong TrangHoSo.css); nhãn trạng thái là NhanTrangThaiKhoa.jsx (frontend > src > components > nhan).
- Bảng database dùng:
  - khoa_hoc, bai_hoc: chỉ đọc.
  - nguoi_dung: chỉ đọc mã giới thiệu của người đang đăng nhập.

## Ẩn khóa học và đăng lại
- Người dùng làm gì: Ở trang quản lý khóa, khối "Quản lý khóa học" dưới bước 1: khóa đang bán thì bấm "Ẩn khóa học" (ẩn ngay, không hỏi); khóa đang tự ẩn thì bấm "Đăng", tích ô cam kết rồi bấm "Đăng" trong hộp.
- Địa chỉ trang: /nguoi-cung-cap/khoa-hoc/:id
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Khóa sẽ không hiện trên trang bán. Học viên đã mua vẫn học bình thường.", "Đã ẩn khóa học", "Đã đăng lại khóa học"
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc
- File api: frontend > src > api > quanLyKhoaHoc.js
- Thư mục backend: backend > chuc_nang > quan_ly_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhoiAnXoaKhoaHoc.jsx | frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc > cac_phan | `Ẩn khóa học` | Vẽ hàng "Ẩn khóa học" với nút ẩn hoặc nút "Đăng" tùy trạng thái, mở hộp cam kết khi đăng lại. |
| 2. Gửi lên máy chủ | quanLyKhoaHoc.js | frontend > src > api | `export const tuAnKhoa` và `export const dangLaiKhoa` | Gửi yêu cầu ẩn hoặc đăng lại khóa. |
| 3. Địa chỉ API (duongDan) | quanLyKhoaHoc.duongDan.js | backend > chuc_nang > quan_ly_khoa_hoc | `'/nguoi-cung-cap/khoa-hoc/:id/an'` và `'/nguoi-cung-cap/khoa-hoc/:id/dang-lai'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ người cung cấp chủ khóa. |
| 4. Kiểm dữ liệu (kiemTra) | quanLyKhoaHoc.kiemTra.js | backend > chuc_nang > quan_ly_khoa_hoc | `export const schemaDangLai` | Đăng lại phải có tích cam kết; số id khóa trên địa chỉ phải là số. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanLyKhoaHoc.nhanYeuCau.js | backend > chuc_nang > quan_ly_khoa_hoc | `export async function tuAnKhoa` và `export async function dangLaiKhoa` | Nhận yêu cầu, giao cho phần luật. |
| 6. Luật nghiệp vụ (xuLy) | quanLyKhoaHoc.xuLy.js | backend > chuc_nang > quan_ly_khoa_hoc | `CHỨC NĂNG: TỰ ẨN KHÓA` và `CHỨC NĂNG: ĐĂNG LẠI KHÓA TỰ ẨN` | Chỉ ẩn khóa đang bán, chỉ đăng lại khóa đang tự ẩn, khác thì báo trạng thái vừa thay đổi; ghi một dòng lịch sử. |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js | backend > repositories | `export async function capNhat` | Đổi trạng thái của khóa. |

- File phụ: TrangQuanLyKhoaHoc.jsx (frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc) là trang mẹ, báo kết quả bằng ô nhỏ, tìm `async function doiTrangThai`.
- File phụ: HopCamKet.jsx (frontend > src > components > soan_khoa_hoc > nguoi_cung_cap) là hộp tích cam kết, dùng chung với nút Đăng ở bước 2.
- File phụ: lichSuKhoaHocRepository.js (backend > repositories) ghi dòng "Người cung cấp ẩn" hoặc "Người cung cấp đăng lại", tìm `export async function ghiLichSu`.
- Bảng database dùng:
  - khoa_hoc: đổi trang_thai, bi_an_boi.
  - lich_su_khoa_hoc: ghi lại lần ẩn hoặc đăng lại.

## Xóa khóa học
- Người dùng làm gì: Ở trang quản lý khóa, bấm "Xóa khóa học" rồi bấm "Xóa khóa học" trong hộp "Xóa khóa học này?". Khóa đã có người mua, có đơn chờ thanh toán hoặc có báo cáo chưa xử lý thì nút mờ kèm một dòng lý do.
- Địa chỉ trang: /nguoi-cung-cap/khoa-hoc/:id (xóa xong về /ho-so#quan-ly-khoa-hoc)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Xóa khóa học này?", "Khóa đã có người mua chỉ được ẩn.", "Đã xóa khóa học"
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc
- File api: frontend > src > api > quanLyKhoaHoc.js
- Thư mục backend: backend > chuc_nang > quan_ly_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhoiAnXoaKhoaHoc.jsx | frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc > cac_phan | `Xóa khóa học này?` | Vẽ hàng "Xóa khóa học", dòng lý do khi không xóa được, và hộp hỏi lại trước khi xóa. |
| 2. Gửi lên máy chủ | quanLyKhoaHoc.js | frontend > src > api | `export const xoaKhoa` | Gửi yêu cầu xóa khóa. |
| 3. Địa chỉ API (duongDan) | quanLyKhoaHoc.duongDan.js | backend > chuc_nang > quan_ly_khoa_hoc | `router.delete('/nguoi-cung-cap/khoa-hoc/:id'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ người cung cấp chủ khóa. |
| 4. Kiểm dữ liệu (kiemTra) | quanLyKhoaHoc.kiemTra.js | backend > chuc_nang > quan_ly_khoa_hoc | `export const schemaIdKhoaHoc` | Số id khóa trên địa chỉ phải là số. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanLyKhoaHoc.nhanYeuCau.js | backend > chuc_nang > quan_ly_khoa_hoc | `export async function xoaKhoa` | Nhận yêu cầu, giao cho phần luật. |
| 6. Luật nghiệp vụ (xuLy) | quanLyKhoaHoc.xuLy.js | backend > chuc_nang > quan_ly_khoa_hoc | `CHỨC NĂNG: XÓA KHÓA HỌC` | Kiểm lại ba điều kiện xóa; đủ thì đánh dấu khóa và các bài đã xóa, bỏ khóa khỏi giỏ hàng, ghi lịch sử, rồi xóa hẳn file video, PDF, ảnh bìa đang dùng. |
| 7. Đọc ghi database (repositories) | donHangRepository.js và baoCaoKhoaHocRepository.js | backend > repositories | `export async function khoaCoNguoiMua`, `export async function khoaCoDonChuaXong`, `export async function coPhieuChuaXuLy` | Chỉ đọc: khóa có người mua chưa, có đơn chưa xong trong 24 giờ không, còn phiếu báo cáo chưa xử lý không. |

- File phụ: quanLyKhoaHoc.js (frontend > src > utils) chọn dòng lý do hiện dưới nút xóa, tìm `export function lyDoKhongXoa`.
- File phụ: khoaHocRepository.js, baiHocRepository.js, gioHangRepository.js (backend > repositories) đánh dấu đã xóa và bỏ khỏi giỏ, tìm `export async function capNhat`, `export async function xoaMem`, `export async function xoaTheoKhoaHoc`.
- File trong backend > luu_tru > kho_luu_tru (file cũ đã thay hoặc đã xóa trước đó) giữ nguyên.
- Bảng database dùng:
  - chi_tiet_don_hang, don_hang, bao_cao_khoa_hoc: chỉ đọc, để xét điều kiện xóa.
  - khoa_hoc, bai_hoc: đặt da_xoa = 1.
  - gio_hang: xóa khóa khỏi giỏ của mọi học viên.
  - lich_su_khoa_hoc: ghi dòng "Người cung cấp xóa khóa học".

## Sửa khóa học và đăng thay đổi
- Người dùng làm gì: Ở trang quản lý khóa, sửa các ô ở bước 1 (tên, mô tả, danh mục, giá, ảnh bìa...), bấm "Tiếp tục", sửa bài ở bước 2 nếu cần, rồi bấm "Đăng", tích ô cam kết và bấm "Đăng" trong hộp.
- Địa chỉ trang: /nguoi-cung-cap/khoa-hoc/:id (đăng xong về /ho-so#quan-ly-khoa-hoc)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Đã đăng thay đổi", "Giá chỉ được đổi 1 lần mỗi 24 giờ.", "Các thay đổi chưa đăng sẽ bị mất."
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc
- File api: frontend > src > api > quanLyKhoaHoc.js
- Thư mục backend: backend > chuc_nang > quan_ly_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangQuanLyKhoaHoc.jsx | frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc | `async function dang` | Gom mọi thay đổi trên trang (thông tin khóa, các bài, bài đã xóa) rồi gửi lên; lỗi thì tô đỏ đúng bài, đúng ô hoặc về hồ sơ. |
| 2. Gửi lên máy chủ | quanLyKhoaHoc.js | frontend > src > api | `export const dangThayDoi` | Gửi danh sách bài mong muốn sau khi sửa và các bài bị xóa. |
| 3. Địa chỉ API (duongDan) | quanLyKhoaHoc.duongDan.js | backend > chuc_nang > quan_ly_khoa_hoc | `router.put(` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ người cung cấp chủ khóa, nhận dữ liệu tới 20MB. |
| 4. Kiểm dữ liệu (kiemTra) | quanLyKhoaHoc.kiemTra.js | backend > chuc_nang > quan_ly_khoa_hoc | `export const schemaDangThayDoi` | Kiểm thông tin khóa như lúc tạo, từ 3 đến 50 bài, số thứ tự liền nhau, bài 1 không phải trắc nghiệm, lý do xóa tối đa 255 ký tự, đã tích cam kết. |
| 5. Nhận yêu cầu (nhanYeuCau) | quanLyKhoaHoc.nhanYeuCau.js | backend > chuc_nang > quan_ly_khoa_hoc | `export async function dangThayDoi` | Nhận yêu cầu, giao cho phần luật. |
| 6. Luật nghiệp vụ (xuLy) | quanLyKhoaHoc.xuLy.js | backend > chuc_nang > quan_ly_khoa_hoc | `CHỨC NĂNG: ĐĂNG THAY ĐỔI` | So với khóa hiện tại để biết đổi gì, áp dụng tất cả trong một lượt, ghi lịch sử từng thay đổi, chuyển file cũ vào kho lưu trữ; khóa đang ẩn thì về "Đang bán". |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js, baiHocRepository.js, lichSuKhoaHocRepository.js | backend > repositories | `export async function capNhat`, `export async function kiemDoiGia` | Ghi thông tin khóa, các bài, xét giá đã đổi trong 24 giờ chưa, ghi các dòng lịch sử. |

- File phụ: quanLyKhoaHoc.js (frontend > src > utils) kiểm bước 1 kèm luật giá 24 giờ (`export function kiemTraBuoc1Sua`) và gom dữ liệu gửi lên (`export function taoDuLieuSua`).
- File phụ: useHoiKhiRoiTrang.js (frontend > src > hooks) hỏi lại khi rời trang có thay đổi chưa đăng.
- Bảng database dùng:
  - khoa_hoc, bai_hoc, cau_hoi_bai_tap, danh_muc: lưu thay đổi.
  - lich_su_khoa_hoc: mỗi thay đổi một dòng ("Sửa thông tin khóa - Mô tả", "Đổi giá", "Thêm bài - Bài 05 ...").

## Sửa bài, thay file, xóa bài khi quản lý khóa
- Người dùng làm gì: Ở bước 2 của trang quản lý khóa bấm "Sửa" một bài (đổi tên, số thứ tự, bấm "Thay file" hoặc sửa câu trắc nghiệm) rồi "Lưu bài học"; hoặc bấm "Xóa" (khóa đã có người mua thì phải gõ lý do). Mọi thay đổi chỉ có hiệu lực khi bấm "Đăng".
- Địa chỉ trang: /nguoi-cung-cap/khoa-hoc/:id (màn sửa bài nằm chung đường dẫn)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Đổi số thứ tự này sẽ làm bài học thử đổi từ", "File giống hệt file hiện tại", "Khóa học cần ít nhất 3 bài. Hãy thêm bài mới trước khi xóa."
- Thư mục trang: frontend > src > pages > nguoi_cung_cap > quan_ly_khoa_hoc
- File api: frontend > src > api > taoKhoaHoc.js (file tạm) và quanLyKhoaHoc.js
- Thư mục backend: backend > chuc_nang > tao_khoa_hoc (file tạm) và quan_ly_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | ManSoanBai.jsx, ChonFileBai.jsx, Buoc2BaiHoc.jsx | frontend > src > components > soan_khoa_hoc > nguoi_cung_cap | `canhBaoSoThuTu` (ManSoanBai.jsx); `idBaiHocDangThay` (ChonFileBai.jsx); `function xacNhanXoa` (Buoc2BaiHoc.jsx) | Màn sửa bài hiện câu đổi bài học thử; ô file gửi kèm bài đang thay; hộp xóa bài hỏi lý do khi khóa đã có người mua. |
| 2. Gửi lên máy chủ | taoKhoaHoc.js | frontend > src > api | `export function guiFileTam` | Gửi file thay thế lên làm file tạm, kèm id bài đang thay và các bài chờ xóa. |
| 3. Địa chỉ API (duongDan) | taoKhoaHoc.duongDan.js | backend > chuc_nang > tao_khoa_hoc | `'/nguoi-cung-cap/file-tam',` | Đưa file gửi lên tới chỗ nhận file. |
| 4. Kiểm dữ liệu (kiemTra) | taoKhoaHoc.kiemTra.js | backend > chuc_nang > tao_khoa_hoc | `id_bai_hoc_dang_thay` | Kiểm id bài đang thay và danh sách bài chờ xóa gửi kèm file. |
| 5. Nhận yêu cầu (nhanYeuCau) | taoKhoaHoc.nhanYeuCau.js | backend > chuc_nang > tao_khoa_hoc | `export async function luuFileTam` | Nhận file, giao cho phần luật. |
| 6. Luật nghiệp vụ (xuLy) | taoKhoaHoc.xuLy.js | backend > chuc_nang > tao_khoa_hoc | `File giống hệt file hiện tại` | Báo khi chọn lại đúng file đang dùng; file của bài chờ xóa không tính là trùng, không tính dung lượng hai lần. Lúc "Đăng", quanLyKhoaHoc.xuLy.js thay file, chuyển file cũ vào kho, đặt lại vị trí xem video của học viên chưa xong, chấm lượt trắc nghiệm hết giờ trước khi thay câu hỏi. |
| 7. Đọc ghi database (repositories) | baiHocRepository.js, tienDoHocRepository.js, luotLamBaiRepository.js | backend > repositories | `export async function timBaiCuaNguoiCungCap`, `export async function datLaiViTriVideo`, `export async function layTheoBai` | Đọc bài đang thay, đặt lại vị trí xem video, đọc các lượt làm bài dở. |

- File phụ: quanLyKhoaHoc.js (frontend > src > utils) dựng câu đổi bài học thử, tìm `export function canhBaoBaiHocThu`.
- File phụ: tracNghiem.xuLy.js (backend > chuc_nang > trac_nghiem) chấm lượt hết giờ theo đề cũ, tìm `export async function chamLuot`.
- Bảng database dùng:
  - bai_hoc: đổi file, tên, số thứ tự; bài xóa thì da_xoa = 1.
  - cau_hoi_bai_tap: thay toàn bộ câu khi sửa trắc nghiệm.
  - tien_do_hoc, luot_lam_bai: đặt lại vị trí video, chấm và xóa lượt dở.
  - lich_su_khoa_hoc: dòng "Thay file", "Sửa bài", "Đổi thứ tự bài", "Xóa bài" (kèm lý do, file cũ).

## Trang chính sách
- Người dùng làm gì: Bấm "Chính sách" trên đầu trang (hoặc "Chính sách và điều khoản" ở chân trang) để đọc các điều của chính sách.
- Địa chỉ trang: /chinh-sach (mỗi điều có neo riêng, ví dụ #dieu-1 là Điều 1)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Điều khoản sử dụng, thanh toán, hoàn tiền, quy định dành cho người cung cấp và xử lý vi phạm trên AVA.", "Cập nhật lần cuối", "Lên đầu trang"
- Thư mục trang: frontend > src > pages > chung > chinh_sach_loi
- File api: frontend > src > api > chinhSach.js
- Thư mục backend: backend > chuc_nang > chinh_sach

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangChinhSach.jsx | frontend > src > pages > chung > chinh_sach_loi | `layChinhSach().then` | Vẽ trang Chính sách, hiện từng điều và ngày cập nhật lần cuối. |
| 2. Gửi lên máy chủ | chinhSach.js | frontend > src > api | `export const layChinhSach` | Xin máy chủ nội dung chính sách. |
| 3. Địa chỉ API (duongDan) | chinhSach.duongDan.js | backend > chuc_nang > chinh_sach | `router.get('/chinh-sach'` | Đưa yêu cầu xem chính sách tới đúng chỗ xử lý, ai cũng xem được. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Chỉ xem, không gửi ô nào lên nên không có gì để kiểm. |
| 5. Nhận yêu cầu (nhanYeuCau) | chinhSach.nhanYeuCau.js | backend > chuc_nang > chinh_sach | `export async function xem` | Nhận yêu cầu, giao cho phần luật, trả nội dung ra trang. |
| 6. Luật nghiệp vụ (xuLy) | chinhSach.xuLy.js | backend > chuc_nang > chinh_sach | `export async function docChinhSach` | Đọc file chính sách và đánh số các điều theo thứ tự. |
| 7. Đọc ghi database (repositories) | Không có | Không có | Không có | Nội dung chính sách nằm trong file chinh_sach.json ở backend > luu_tru > noi_dung, không nằm trong database. |

- File phụ: NoiDungChinhSach.jsx (frontend > src > components > noi_dung) vẽ nội dung một điều thành các đoạn và gạch đầu dòng, dùng hàm `dungNoiDungChinhSach` trong dungNoiDungChinhSach.js (frontend > src > utils).
- File phụ: khoiDong.js (backend > lib) lúc máy chủ chạy, nếu chưa có file chính sách thì chép file mặc định từ backend > du_lieu_mac_dinh > chinh_sach.json sang.
- Bảng database dùng: Không có.

## Menu danh mục trên đầu trang
- Người dùng làm gì: Bấm nút "Danh mục" trên đầu trang để xổ danh sách danh mục, rồi bấm một danh mục hoặc "Xem tất cả khóa học".
- Địa chỉ trang: Không có trang riêng; menu nằm trên đầu trang của mọi trang công khai. Bấm một danh mục mở /khoa-hoc?danh_muc=<số>.
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Danh mục khóa học", "Xem tất cả khóa học"
- Thư mục trang: Không có (menu nằm ở frontend > src > components > khung_trang)
- File api: frontend > src > api > khungTrang.js
- Thư mục backend: backend > chuc_nang > khung_trang

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | DauTrang.jsx | frontend > src > components > khung_trang | `Danh mục khóa học` | Vẽ nút Danh mục và menu xổ liệt kê các danh mục. |
| 2. Gửi lên máy chủ | khungTrang.js | frontend > src > api | `export const layMenuDanhMuc` | Xin máy chủ danh sách danh mục cho menu (gọi từ KhungCongKhai.jsx). |
| 3. Địa chỉ API (duongDan) | khungTrang.duongDan.js | backend > chuc_nang > khung_trang | `router.get('/danh-muc/menu'` | Đưa yêu cầu lấy menu tới đúng chỗ xử lý, ai cũng xem được. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Chỉ xem, không gửi ô nào lên nên không có gì để kiểm. |
| 5. Nhận yêu cầu (nhanYeuCau) | khungTrang.nhanYeuCau.js | backend > chuc_nang > khung_trang | `export async function menuDanhMuc` | Nhận yêu cầu và trả danh sách danh mục ra trang. |
| 6. Luật nghiệp vụ (xuLy) | Không có | Không có | Không có | Chỉ lấy danh sách, không có luật gì nên bước 5 gọi thẳng bước 7; điều kiện lọc nằm luôn trong câu đọc database. |
| 7. Đọc ghi database (repositories) | danhMucRepository.js | backend > repositories | `export async function layMenu` | Đọc các danh mục đang có ít nhất một khóa "Đang bán" chưa xóa, kèm số khóa, sắp theo tên. |

- File phụ: KhungCongKhai.jsx (frontend > src > components > khung_trang) là khung bao các trang công khai, lấy danh sách danh mục một lần rồi đưa cho đầu trang và chân trang, tìm `layMenuDanhMuc().then`.
- File phụ: ChanTrang.jsx (cùng thư mục) dùng lại danh sách này cho cột "Danh mục" ở chân trang.
- File phụ: cùng thư mục backend > chuc_nang > khung_trang còn có các việc khác của khung trang: người đang xem (`router.get('/tai-khoan/toi'`), tên cổng thanh toán ở chân trang (`router.get('/cong-thanh-toan/mac-dinh'`), số tròn ở menu khu quản trị (`router.get('/quan-tri/so-cho-xu-ly'`) và kiểm tra kết nối (`router.get('/kiem-tra-ket-noi'`).
- Bảng database dùng:
  - danh_muc: lưu tên các danh mục khóa học.
  - khoa_hoc: chỉ đọc, để biết danh mục nào đang có khóa "Đang bán".

## Trang chủ
- Người dùng làm gì: Mở trang chủ để xem ba con số, các danh mục, khóa học nổi bật, khóa học mới nhất và các chuyên gia; bấm một thẻ khóa, một danh mục hoặc "Xem tất cả".
- Địa chỉ trang: /
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Khóa học mới nhất"
- Thư mục trang: frontend > src > pages > chung > trang_chu
- File api: frontend > src > api > trangChu.js
- Thư mục backend: backend > chuc_nang > trang_chu

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangChu.jsx | frontend > src > pages > chung > trang_chu | `function TrangChu` | Vẽ ba con số, ô danh mục, hai hàng thẻ khóa và các chuyên gia; khối nào không có dữ liệu thì ẩn. |
| 2. Gửi lên máy chủ | trangChu.js | frontend > src > api | `export const layTrangChu` | Xin máy chủ toàn bộ dữ liệu của trang chủ. |
| 3. Địa chỉ API (duongDan) | trangChu.duongDan.js | backend > chuc_nang > trang_chu | `router.get('/trang-chu'` | Đưa yêu cầu tới đúng chỗ xử lý, ai cũng gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Trang chủ không gửi ô nào lên nên không có gì để kiểm. |
| 5. Nhận yêu cầu (nhanYeuCau) | trangChu.nhanYeuCau.js | backend > chuc_nang > trang_chu | `export async function duLieuTrangChu` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | trangChu.xuLy.js | backend > chuc_nang > trang_chu | `export async function layDuLieuTrangChu` | Gom ba con số, danh mục, 4 khóa nổi bật, 4 khóa mới nhất và mọi chuyên gia đủ điều kiện. |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js | backend > repositories | `export async function layTheKhoaHoc` | Đọc dữ liệu thẻ khóa: số bài, số học viên, điểm, giá, khóa đăng trong 7 ngày qua. |

- File phụ: TheKhoaHoc.jsx (frontend > src > components > the_khoa_hoc) vẽ một thẻ khóa học, Phần 10, 11 dùng lại, tìm `function TheKhoaHoc`.
- File phụ: KhoiChuyenGia.jsx (frontend > src > pages > chung > trang_chu > cac_phan) vẽ khối chuyên gia, tự trượt sau 5 giây, hai nút trước và sau, tìm `function KhoiChuyenGia`; phần tính ai đứng ở đâu nằm ở khoiChuyenGia.js (frontend > src > utils).
- File phụ: nguoiCungCapRepository.js (backend > repositories) đọc danh sách chuyên gia và đếm người cung cấp, tìm `export async function layChuyenGia`.
- File phụ: donHangRepository.js (backend > repositories) đếm học viên đã mua và số học viên của từng khóa, tìm `export async function demHocVienDaMua`.
- File phụ: danhGiaRepository.js (backend > repositories) tính điểm và số lượt đánh giá hợp lệ của từng khóa, tìm `export const SQL_DIEM_MOI_KHOA`.
- File phụ: dinhDang.js (frontend > src > utils) viết số có dấu chấm, điểm có dấu phẩy, tên "Học viên AVA", tìm `export function dinhDangSo`.
- Bảng database dùng:
  - khoa_hoc, bai_hoc, danh_muc: thông tin khóa, số bài chưa xóa, tên danh mục.
  - nguoi_dung, nguoi_cung_cap, hoc_vien: họ tên, ảnh đại diện, tài khoản có bị khóa không.
  - don_hang, chi_tiet_don_hang: số học viên.
  - danh_gia: điểm trung bình và số lượt đánh giá.

## Danh sách khóa học, tìm kiếm, lọc, sắp xếp
- Người dùng làm gì: Mở /khoa-hoc (hoặc tìm ở ô tìm kiếm trên đầu trang, bấm một danh mục) để xem các khóa đang bán; tích danh mục, chọn giá rồi bấm "Áp dụng bộ lọc"; đổi ô "Sắp xếp"; sang trang khác.
- Địa chỉ trang: /khoa-hoc (nhận ?tu_khoa=&danh_muc=&gia=&sap_xep=&trang=)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Áp dụng bộ lọc"
- Thư mục trang: frontend > src > pages > chung > danh_sach_khoa_hoc
- File api: frontend > src > api > danhSachKhoaHoc.js
- Thư mục backend: backend > chuc_nang > danh_sach_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangDanhSachKhoaHoc.jsx | frontend > src > pages > chung > danh_sach_khoa_hoc | `function TrangDanhSachKhoaHoc` | Đọc bộ lọc trên đường dẫn, xin danh sách, vẽ tiêu đề, nhãn bộ lọc, lưới thẻ khóa, phân trang hoặc khung "Không tìm thấy khóa học phù hợp". |
| 2. Gửi lên máy chủ | danhSachKhoaHoc.js | frontend > src > api | `export const layDanhSachKhoaHoc` | Gửi từ khóa, danh mục, khoảng giá, cách sắp và số trang lên máy chủ. |
| 3. Địa chỉ API (duongDan) | danhSachKhoaHoc.duongDan.js | backend > chuc_nang > danh_sach_khoa_hoc | `router.get('/khoa-hoc'` | Đưa yêu cầu tới đúng chỗ xử lý, ai cũng gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | danhSachKhoaHoc.kiemTra.js | backend > chuc_nang > danh_sach_khoa_hoc | `export const schemaDanhSach` | Kiểm các tham số gửi lên đúng mẫu, gộp dấu cách trong từ khóa, đặt cách sắp và số trang mặc định. |
| 5. Nhận yêu cầu (nhanYeuCau) | danhSachKhoaHoc.nhanYeuCau.js | backend > chuc_nang > danh_sach_khoa_hoc | `export async function danhSach` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | danhSachKhoaHoc.xuLy.js | backend > chuc_nang > danh_sach_khoa_hoc | `export async function layDanhSach` | Bỏ lọc giá khi "Từ" lớn hơn "Đến", lấy 9 khóa của trang đang xem và đếm tổng số. |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js | backend > repositories | `function dieuKienLoc` | Ghép điều kiện tìm theo từ khóa (bỏ dấu cách, kèm từ đồng nghĩa), danh mục, giá rồi đọc thẻ khóa theo cách sắp đã chọn. |

- File phụ: BangBoLoc.jsx, ChonSapXep.jsx, NhanBoLoc.jsx, PhanTrangDanhSach.jsx (frontend > src > pages > chung > danh_sach_khoa_hoc > cac_phan) vẽ bảng "Bộ lọc", ô "Sắp xếp", nhãn bộ lọc (kể cả nhãn "Từ khóa: ...") và phân trang, tìm `function BangBoLoc`.
- File phụ: danhSachKhoaHoc.js (frontend > src > utils) đọc và ghi bộ lọc trên đường dẫn, đổi khoảng giá thành số, chọn tiêu đề, tìm `export function docBoLoc`.
- File phụ: danhSachKhoaHoc.js (frontend > src > utils) dựng hàng nhãn bộ lọc, tìm `export function cacNhanBoLoc`; xét có hiện nút "Bỏ từ khóa, giữ bộ lọc" ở màn không có kết quả không, tìm `export const coNutBoTuKhoa`; đường dẫn khi bỏ từ khóa (giữ danh mục, giá, cách sắp), tìm `export const duongDanBoTuKhoa`.
- File phụ: mauTimKiem.js (backend > lib) bỏ dấu cách ở tên và từ khóa trước khi so (gõ "laptrinh" ra "Lập trình"), tìm `export const mauChua`; mở rộng từ khóa theo từ đồng nghĩa (gõ "chụp hình" ra cả "Nhiếp ảnh"), tìm `export function moRongTuKhoa`.
- File phụ: tuDongNghia.js (backend > constants) chứa các nhóm từ đồng nghĩa, muốn thêm hay bớt từ thì sửa ở đây, tìm `export const NHOM_TU_DONG_NGHIA`.
- File phụ: TheKhoaHoc.jsx (frontend > src > components > the_khoa_hoc) vẽ một thẻ khóa học kèm nhãn "Đã sở hữu", tìm `the-khoa-so-huu`.
- File phụ: donHangRepository.js (backend > repositories) có câu xét học viên đã mua khóa cho nhãn "Đã sở hữu", tìm `SQL_HOC_VIEN_DA_MUA_KHOA`.
- Bảng database dùng:
  - khoa_hoc, bai_hoc, danh_muc: thông tin khóa, số bài chưa xóa, tên danh mục (tìm kiếm so cả tên danh mục).
  - nguoi_dung, nguoi_cung_cap: họ tên người cung cấp, tài khoản có bị khóa không.
  - don_hang, chi_tiet_don_hang: số học viên, nhãn "Đã sở hữu".
  - danh_gia: điểm trung bình và số lượt đánh giá.

## Chi tiết khóa học
- Người dùng làm gì: Bấm một thẻ khóa (hoặc mở link chia sẻ) để xem trang chi tiết: thông tin khóa, danh sách bài, khung mua, khối chia sẻ, đánh giá, khóa cùng danh mục; bấm một bài; chủ khóa, admin bấm bài trắc nghiệm để xem câu hỏi kèm đáp án.
- Địa chỉ trang: /khoa-hoc/:id
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Chia sẻ khóa học"
- Thư mục trang: frontend > src > pages > chung > chi_tiet_khoa_hoc
- File api: frontend > src > api > chiTietKhoaHoc.js
- Thư mục backend: backend > chuc_nang > chi_tiet_khoa_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangChiTietKhoaHoc.jsx | frontend > src > pages > chung > chi_tiet_khoa_hoc | `function TrangChiTietKhoaHoc` | Xin dữ liệu khóa, hiện trang 404 hoặc màn "Khóa học không khả dụng" khi cần, ghép các khối của trang và đặt tên thẻ trình duyệt là tên khóa. |
| 2. Gửi lên máy chủ | chiTietKhoaHoc.js | frontend > src > api | `export const layChiTietKhoaHoc` | Xin máy chủ dữ liệu một khóa theo người đang xem; có thêm lời xin câu hỏi trắc nghiệm `layTracNghiemXem`. |
| 3. Địa chỉ API (duongDan) | chiTietKhoaHoc.duongDan.js | backend > chuc_nang > chi_tiet_khoa_hoc | `router.get('/khoa-hoc/:id'` | Đưa yêu cầu tới đúng chỗ xử lý; đường xem câu hỏi chỉ cho người cung cấp và admin. |
| 4. Kiểm dữ liệu (kiemTra) | chiTietKhoaHoc.kiemTra.js | backend > chuc_nang > chi_tiet_khoa_hoc | `export const schemaIdBai` | Kiểm id khóa và id bài trên địa chỉ là số. |
| 5. Nhận yêu cầu (nhanYeuCau) | chiTietKhoaHoc.nhanYeuCau.js | backend > chuc_nang > chi_tiet_khoa_hoc | `export async function chiTiet` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | chiTietKhoaHoc.xuLy.js | backend > chuc_nang > chi_tiet_khoa_hoc | `export async function layChiTiet` | Xét người đang xem là ai, có được xem khóa không, rồi gom bài, tiến độ, giỏ, link chia sẻ, đánh giá và khóa cùng danh mục. |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js | backend > repositories | `export async function timChiTiet` | Đọc một khóa kèm danh mục, người cung cấp, số bài, số học viên. |

- File phụ: KhoiThongTinKhoa.jsx, DanhSachBaiHoc.jsx, KhungMuaHang.jsx, KhoiChiaSe.jsx, KhoiDanhGia.jsx, KhoiCungDanhMuc.jsx, HopXemTracNghiem.jsx (frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan) vẽ từng khối của trang, tìm `function DanhSachBaiHoc`.
- File phụ: chiTietKhoaHoc.js (frontend > src > utils) chọn nhãn bài, ai bấm bài được, câu dòng nhắc, phần trăm sao, tìm `export function cachBamBai`.
- File phụ: KhoaHocKhongKhaDung.jsx (frontend > src > components > khoi_bao > hoc_vien) vẽ màn "Khóa học không khả dụng", Phần 14 dùng lại, tìm `function KhoaHocKhongKhaDung`.
- File phụ: danhGiaRepository.js (backend > repositories) tính điểm, số lượt từng mức sao và lấy 3 đánh giá đầu, tìm `export async function thongKeKhoa`.
- File phụ: donHangRepository.js (backend > repositories) xét học viên đã mua khóa, tìm `export async function hocVienDaMuaKhoa`.
- Bảng database dùng:
  - khoa_hoc, bai_hoc, cau_hoi_bai_tap, danh_muc: thông tin khóa, danh sách bài, số câu và câu hỏi trắc nghiệm.
  - nguoi_dung, nguoi_cung_cap: họ tên người cung cấp, tài khoản có bị khóa không, mã giới thiệu của người xem.
  - don_hang, chi_tiet_don_hang: học viên đã mua chưa, số học viên.
  - gio_hang: khóa đã có trong giỏ chưa.
  - tien_do_hoc: bài đã học xong, điểm cao nhất bài trắc nghiệm.
  - danh_gia: điểm trung bình, phân bố sao, 3 đánh giá đầu.

## Ghi nhớ link giới thiệu
- Người dùng làm gì: Mở link khóa học có ?ref=<mã> mà người khác gửi (dán vào thanh địa chỉ, bấm từ trang web khác); trình duyệt tự ghi nhớ mã đó cho khóa trong 24 giờ để Phần 13 chia tiền đúng.
- Địa chỉ trang: /khoa-hoc/:id?ref=<mã>
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "ava_gioi_thieu"
- Thư mục trang: frontend > src > pages > chung > chi_tiet_khoa_hoc
- File api: frontend > src > api > gioiThieu.js
- Thư mục backend: backend > chuc_nang > gioi_thieu

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangChiTietKhoaHoc.jsx | frontend > src > pages > chung > chi_tiet_khoa_hoc | `daXetLanMoDau` | Lần đầu hiện trang sau khi trình duyệt tải trang, nếu mở từ ngoài vào và có ?ref thì gửi mã lên máy chủ. |
| 2. Gửi lên máy chủ | gioiThieu.js | frontend > src > api | `export const ghiNhoGioiThieu` | Gửi id khóa và mã giới thiệu lên máy chủ. |
| 3. Địa chỉ API (duongDan) | gioiThieu.duongDan.js | backend > chuc_nang > gioi_thieu | `router.post('/gioi-thieu'` | Đưa yêu cầu tới đúng chỗ xử lý, ai cũng gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | gioiThieu.kiemTra.js | backend > chuc_nang > gioi_thieu | `export const schemaGhiNho` | Dữ liệu sai dạng thì đổi thành trống để bỏ qua, vẫn trả thành công. |
| 5. Nhận yêu cầu (nhanYeuCau) | gioiThieu.nhanYeuCau.js | backend > chuc_nang > gioi_thieu | `export async function ghiNho` | Đọc cookie ghi nhớ cũ, giao cho phần luật, có thay đổi thì ghi lại cookie. |
| 6. Luật nghiệp vụ (xuLy) | gioiThieu.xuLy.js | backend > chuc_nang > gioi_thieu | `export async function ghiNho` | Chỉ ghi khi khóa đang bán và mã thuộc một tài khoản; link chủ khóa luôn ghi đè, link người khác chỉ ghi đè khi được phép; bỏ mục quá 24 giờ, giữ tối đa 40 khóa. |
| 7. Đọc ghi database (repositories) | nguoiDungRepository.js | backend > repositories | `export async function timTheoMaGioiThieu` | Tìm tài khoản có mã giới thiệu đó; giờ ghi nhớ lấy từ MySQL ở heThongRepository.js `layGioVaMoc`. |

- File phụ: ghiNhoGioiThieu.js (backend > lib) đọc và ghi cookie ava_gioi_thieu có chữ ký, Phần 13 dùng lại, tìm `export function docGhiNho`.
- File phụ: chiTietKhoaHoc.js (frontend > src > utils) xét có cần ghi nhớ không (mở từ ngoài vào, có ?ref), tìm `export function maCanGhiNho`.
- Bảng database dùng:
  - nguoi_dung: mã giới thiệu thuộc tài khoản nào.
  - khoa_hoc, nguoi_cung_cap: khóa có đang bán không, mã của chủ khóa.

## Thêm vào giỏ hàng và Mua ngay
- Người dùng làm gì: Ở trang chi tiết khóa học, bấm "Thêm vào giỏ hàng" (học viên lưu vào giỏ của tài khoản, khách lưu vào giỏ tạm trong trình duyệt) hoặc "Mua ngay" (học viên sang trang Thông tin đơn hàng, khách sang trang đăng nhập).
- Địa chỉ trang: /khoa-hoc/:id
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Đã thêm vào giỏ hàng", "Đã có trong giỏ - Xem giỏ hàng"
- Thư mục trang: frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan (KhungMuaHang.jsx)
- File api: frontend > src > api > gioHang.js
- Thư mục backend: backend > chuc_nang > gio_hang

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhungMuaHang.jsx | frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan | `async function themVaoGioHang` | Khách thì thêm vào giỏ tạm, học viên thì gửi lên máy chủ; hiện ô thông báo và đổi nút; "Mua ngay" mở trang đơn hàng hoặc trang đăng nhập. |
| 2. Gửi lên máy chủ | gioHang.js | frontend > src > api | `export const themVaoGio` | Gửi id khóa cần thêm lên máy chủ. |
| 3. Địa chỉ API (duongDan) | gioHang.duongDan.js | backend > chuc_nang > gio_hang | `router.post('/gio-hang'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | gioHang.kiemTra.js | backend > chuc_nang > gio_hang | `export const schemaThem` | Kiểm id khóa là số nguyên dương. |
| 5. Nhận yêu cầu (nhanYeuCau) | gioHang.nhanYeuCau.js | backend > chuc_nang > gio_hang | `export async function them` | Nhận yêu cầu, giao cho phần luật rồi trả số khóa trong giỏ. |
| 6. Luật nghiệp vụ (xuLy) | gioHang.xuLy.js | backend > chuc_nang > gio_hang | `export async function them` | Chỉ thêm khóa đang bán; báo "Bạn đã sở hữu khóa học này", "Không còn bán", "Khóa học đã có trong giỏ hàng" khi không thêm được. |
| 7. Đọc ghi database (repositories) | gioHangRepository.js | backend > repositories | `export async function them` | Thêm một dòng giỏ; tình trạng khóa đọc ở khoaHocRepository.js `tinhTrangTrongGio`. |

- File phụ: GioHangProvider.jsx (frontend > src > contexts) giữ giỏ tạm của khách và số trên biểu tượng giỏ ở đầu trang, tìm `export function GioHangProvider`.
- File phụ: gioTam.js (frontend > src > utils) đọc, ghi giỏ tạm trong trình duyệt (localStorage "ava_gio_tam"), tìm `export function docGioTam`.
- File phụ: gioHang.js (frontend > src > utils) đường dẫn khi bấm "Mua ngay", tìm `export const duongMuaNgay`.
- Bảng database dùng:
  - gio_hang: khóa trong giỏ của học viên.
  - khoa_hoc, nguoi_dung: khóa có đang bán không, người cung cấp có bị khóa không.
  - don_hang, chi_tiet_don_hang: học viên đã sở hữu khóa chưa.

## Trang giỏ hàng
- Người dùng làm gì: Mở giỏ hàng, tích các khóa muốn mua, xem tổng tiền, xóa một khóa hoặc xóa tất cả, bấm "Mua".
- Địa chỉ trang: /gio-hang
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Tóm tắt đơn hàng", "Hãy chọn ít nhất một khóa học", "Giỏ hàng của bạn đang trống"
- Thư mục trang: frontend > src > pages > chung > gio_hang
- File api: frontend > src > api > gioHang.js
- Thư mục backend: backend > chuc_nang > gio_hang

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangGioHang.jsx | frontend > src > pages > chung > gio_hang | `function TrangGioHang` | Xin giỏ (học viên) hoặc thông tin các khóa trong giỏ tạm (khách), giữ các khóa đã tích, xóa, bấm "Mua". |
| 2. Gửi lên máy chủ | gioHang.js | frontend > src > api | `export const layGioHang` | Xin giỏ của học viên; khách dùng `xemGioTam`; xóa dùng `xoaKhoiGio`, `xoaTatCaGio`. |
| 3. Địa chỉ API (duongDan) | gioHang.duongDan.js | backend > chuc_nang > gio_hang | `router.get('/gio-hang'` | Đưa yêu cầu tới đúng chỗ xử lý; đường xem giỏ tạm ai cũng gọi được, các đường khác chỉ học viên. |
| 4. Kiểm dữ liệu (kiemTra) | gioHang.kiemTra.js | backend > chuc_nang > gio_hang | `export const schemaDanhSachId` | Kiểm danh sách id khóa (tối đa 200 id mỗi lần) và id trên địa chỉ khi xóa. |
| 5. Nhận yêu cầu (nhanYeuCau) | gioHang.nhanYeuCau.js | backend > chuc_nang > gio_hang | `export async function xemGio` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | gioHang.xuLy.js | backend > chuc_nang > gio_hang | `export async function xemGio` | Bỏ khóa đã xóa khỏi giỏ rồi trả các khóa kèm tình trạng mua được, không còn bán, đã sở hữu. |
| 7. Đọc ghi database (repositories) | khoaHocRepository.js | backend > repositories | `export async function layKhoaTrongGio` | Đọc các khóa trong giỏ kèm giá hiện tại, số bài, họ tên người cung cấp và tình trạng; khách dùng `layKhoaGioTam`. |

- File phụ: DongKhoaTrongGio.jsx, KhungTomTatDonHang.jsx, GioHangTrong.jsx (frontend > src > pages > chung > gio_hang > cac_phan) vẽ một dòng khóa, khung tóm tắt và giỏ trống, tìm `function DongKhoaTrongGio`.
- File phụ: gioHang.js (frontend > src > utils) chọn khóa tích được, tính tổng tiền, xếp giỏ tạm, tìm `export const tongTien`.
- File phụ: gioHangRepository.js (backend > repositories) xóa một khóa, xóa hết, bỏ khóa đã xóa, tìm `export async function xoaKhoaDaXoa`.
- Bảng database dùng:
  - gio_hang: các khóa trong giỏ của học viên.
  - khoa_hoc, bai_hoc, nguoi_dung: giá hiện tại, số bài, họ tên người cung cấp, khóa còn bán không.
  - don_hang, chi_tiet_don_hang: học viên đã sở hữu khóa chưa.

## Gộp giỏ tạm sau khi đăng nhập
- Người dùng làm gì: Khách thêm khóa vào giỏ rồi đăng nhập (cả khi phải nhập mã xác nhận). Học viên: các khóa được gộp vào giỏ tài khoản; đến từ "Mua" thì về /gio-hang, từ "Mua ngay" thì về trang Thông tin đơn hàng. Người cung cấp, admin: giỏ tạm bị xóa, hiện "Tài khoản này không mua được khóa học".
- Địa chỉ trang: /dang-nhap, /xac-nhan-dang-nhap (có ?tu=mua&quay_lai=... khi đến từ nút mua)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Tài khoản này không mua được khóa học"
- Thư mục trang: frontend > src > pages > chung > dang_nhap
- File api: frontend > src > api > gioHang.js
- Thư mục backend: backend > chuc_nang > gio_hang

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | useHoanTatDangNhap.js | frontend > src > hooks | `export function useHoanTatDangNhap` | Sau khi đăng nhập xong: gộp hoặc xóa giỏ tạm, báo câu khi cần, rồi mở trang tiếp theo; TrangDangNhap.jsx và TrangXacNhanDangNhap.jsx cùng gọi. |
| 2. Gửi lên máy chủ | gioHang.js | frontend > src > api | `export const gopGioTam` | Gửi danh sách id khóa trong giỏ tạm lên máy chủ. |
| 3. Địa chỉ API (duongDan) | gioHang.duongDan.js | backend > chuc_nang > gio_hang | `router.post('/gio-hang/gop'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | gioHang.kiemTra.js | backend > chuc_nang > gio_hang | `export const schemaDanhSachId` | Kiểm danh sách id khóa, bỏ id trùng, tối đa 200 id. |
| 5. Nhận yêu cầu (nhanYeuCau) | gioHang.nhanYeuCau.js | backend > chuc_nang > gio_hang | `export async function gop` | Nhận yêu cầu, giao cho phần luật rồi trả số khóa trong giỏ. |
| 6. Luật nghiệp vụ (xuLy) | gioHang.xuLy.js | backend > chuc_nang > gio_hang | `export async function gop` | Thêm các khóa của giỏ tạm vào giỏ, không trùng khóa đã có. |
| 7. Đọc ghi database (repositories) | gioHangRepository.js | backend > repositories | `export async function gop` | Thêm các khóa chưa xóa theo đúng thứ tự; id không có, khóa đã xóa, khóa đã có trong giỏ thì bỏ qua. |

- File phụ: trangSauDangNhap.js (frontend > src > utils) chọn trang mở ra sau khi đăng nhập; người cung cấp, admin đến từ nút mua thì về trang của vai trò, tìm `export function trangSauDangNhap`.
- Bảng database dùng:
  - gio_hang: giỏ của học viên sau khi gộp.
  - khoa_hoc: bỏ khóa đã xóa.

## Trang Thông tin đơn hàng và bấm "Thanh toán"
- Người dùng làm gì: Học viên bấm "Mua" ở giỏ hoặc "Mua ngay" ở trang khóa, xem thông tin người đặt và các khóa, gõ ghi chú, bấm "Thanh toán" để sang trang VNPay. Có khóa đổi giá hoặc không còn bán thì trang báo dải vàng và chưa tạo đơn.
- Địa chỉ trang: /thong-tin-don-hang?khoa=3,8 hoặc /thong-tin-don-hang?mua_ngay=12
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Thông tin người đặt", "Đơn hàng của bạn", "Bạn có 30 phút để hoàn tất thanh toán", "Đơn hàng có thay đổi"
- Thư mục trang: frontend > src > pages > hoc_vien > dat_hang_thanh_toan
- File api: frontend > src > api > datHang.js
- Thư mục backend: backend > chuc_nang > dat_hang

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangThongTinDonHang.jsx | frontend > src > pages > hoc_vien > dat_hang_thanh_toan | `function TrangThongTinDonHang` | Đọc các khóa trên địa chỉ, xin máy chủ xem trước đơn, hiện dải báo, bấm "Thanh toán" thì chuyển sang VNPay. |
| 2. Gửi lên máy chủ | datHang.js | frontend > src > api | `export const taoDon` | Xem trước đơn dùng `xemTruocDon`; bấm "Thanh toán" gửi các khóa kèm giá đang thấy, ghi chú. |
| 3. Địa chỉ API (duongDan) | datHang.duongDan.js | backend > chuc_nang > dat_hang | `router.post('/don-hang'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | datHang.kiemTra.js | backend > chuc_nang > dat_hang | `export const schemaTaoDon` | Kiểm danh sách khóa, giá, ghi chú tối đa 500 ký tự, nơi đi tới (giỏ hay mua ngay). |
| 5. Nhận yêu cầu (nhanYeuCau) | datHang.nhanYeuCau.js | backend > chuc_nang > dat_hang | `export async function taoDon` | Đọc ghi nhớ link giới thiệu và địa chỉ IP rồi giao cho phần luật. |
| 6. Luật nghiệp vụ (xuLy) | datHang.xuLy.js | backend > chuc_nang > dat_hang | `export async function taoDon` | Kiểm hồ sơ, kiểm lại từng khóa và giá, đơn chờ cũ thành hết hạn, ghi đơn, chốt nguồn bán 90 hoặc 60, dựng đường dẫn VNPay. |
| 7. Đọc ghi database (repositories) | donHangRepository.js | backend > repositories | `export async function themDon` | Ghi đơn và từng khóa trong đơn; các khóa để đặt đọc ở khoaHocRepository.js (`layKhoaDeDat`). |

- File phụ: vnpay.js (backend > lib) ký tham số và dựng đường dẫn thanh toán VNPay, tìm `export function dungDuongDanThanhToan`.
- File phụ: maDon.js (backend > lib) dựng mã đơn AVA-yymmdd-nnnn và mã gửi VNPay bỏ gạch nối, tìm `export function maGuiVnpay`.
- File phụ: donHang.js (frontend > src > utils) đọc ?khoa=, ?mua_ngay=, câu báo bỏ khóa và đổi giá, tìm `export function docThamSoDatHang`.
- Bảng database dùng:
  - don_hang, chi_tiet_don_hang: đơn mới và từng khóa trong đơn (tên, giá, nguồn bán, mức chia).
  - khoa_hoc, nguoi_dung: khóa còn bán không, giá hiện tại, mã giới thiệu của chủ khóa, hồ sơ người đặt.
  - cong_thanh_toan: tên cổng "VNPay".

## Kết quả thanh toán (trình duyệt quay về từ VNPay và IPN)
- Người dùng làm gì: Trả tiền xong (hoặc bấm hủy) trên trang VNPay thì được đưa về AVA, thấy "Thanh toán thành công", "Thanh toán không thành công" hoặc "Đơn hàng đã hết hạn". Máy chủ VNPay cũng tự gọi báo kết quả (IPN).
- Địa chỉ trang: /thanh-toan/ket-qua?vnp_... (hoặc ?don=<id> sau khi kiểm tra lại thành công)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Thanh toán thành công", "Thanh toán không thành công", "Không xác nhận được kết quả thanh toán", "Đơn hàng đã hết hạn"
- Thư mục trang: frontend > src > pages > hoc_vien > dat_hang_thanh_toan
- File api: frontend > src > api > thanhToan.js
- Thư mục backend: backend > chuc_nang > thanh_toan

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangKetQuaThanhToan.jsx | frontend > src > pages > hoc_vien > dat_hang_thanh_toan | `function TrangKetQuaThanhToan` | Gửi nguyên các tham số VNPay lên máy chủ đúng một lần rồi hiện trang theo kết quả; khách sang đăng nhập rồi quay lại. |
| 2. Gửi lên máy chủ | thanhToan.js | frontend > src > api | `export const guiKetQuaVnpay` | Gửi chuỗi tham số VNPay đưa về. |
| 3. Địa chỉ API (duongDan) | thanhToan.duongDan.js | backend > chuc_nang > thanh_toan | `router.get('/thanh-toan/vnpay-tra-ve'` | Đường trình duyệt quay về và đường IPN, ai cũng gọi được, được bảo vệ bằng chữ ký VNPay. |
| 4. Kiểm dữ liệu (kiemTra) | thanhToan.kiemTra.js | backend > chuc_nang > thanh_toan | `export const schemaKetQuaVnpay` | Chỉ giữ các tham số bắt đầu bằng vnp_. |
| 5. Nhận yêu cầu (nhanYeuCau) | thanhToan.nhanYeuCau.js | backend > chuc_nang > thanh_toan | `export async function traVe` | Xử lý kết quả trước, rồi xét người xem; IPN thì luôn trả RspCode, Message. |
| 6. Luật nghiệp vụ (xuLy) | thanhToan.xuLy.js | backend > chuc_nang > thanh_toan | `export async function nhanKetQua` | Ghi sổ, kiểm chữ ký, tìm đơn, kiểm số tiền, rồi hoàn tất đơn (xóa khóa khỏi giỏ) hoặc chuyển thất bại. |
| 7. Đọc ghi database (repositories) | giaoDichThanhToanRepository.js | backend > repositories | `export async function them` | Thêm một dòng vào sổ kết quả thanh toán; đổi trạng thái đơn ở donHangRepository.js (`hoanTat`). |

- File phụ: vnpay.js (backend > lib) kiểm chữ ký kết quả, tìm `export function kiemChuKyKetQua`.
- File phụ: auth.js (backend > middleware): riêng đường trình duyệt quay về, phiên hỏng thì coi là khách, tìm `DUONG_PHIEN_HONG_LA_KHACH`.
- File phụ: ManKetQuaThanhToan.jsx, KhungThongTinDon.jsx, DongThongTin.jsx (frontend > src > pages > hoc_vien > dat_hang_thanh_toan > cac_phan) vẽ thân trang, khung thông tin đơn, từng dòng, tìm `function ManKetQuaThanhToan`.
- Bảng database dùng:
  - giao_dich_thanh_toan: sổ kết quả, mọi kết quả đều ghi.
  - don_hang, chi_tiet_don_hang, gio_hang: trạng thái đơn, các khóa trong đơn, xóa khóa đã mua khỏi giỏ.

## Lịch sử đơn hàng và kiểm tra lại thanh toán
- Người dùng làm gì: Học viên xem các đơn đã đặt ở hồ sơ, bấm "Kiểm tra lại thanh toán" với đơn chờ hoặc đơn hết hạn trong 24 giờ để hỏi lại VNPay (cũng có ở trang "Đơn hàng đã hết hạn").
- Địa chỉ trang: /ho-so#lich-su-don-hang
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Lịch sử đơn hàng", "Kiểm tra lại thanh toán", "Đang kiểm tra với", "chưa ghi nhận thanh toán", "Bạn chưa có đơn hàng nào"
- Thư mục trang: frontend > src > pages > chung > ho_so > cac_phan > hoc_vien > lich_su_don_hang (MucLichSuDonHang.jsx)
- File api: frontend > src > api > donHang.js
- Thư mục backend: backend > chuc_nang > don_hang

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | MucLichSuDonHang.jsx | frontend > src > pages > chung > ho_so > cac_phan > hoc_vien > lich_su_don_hang | `function MucLichSuDonHang` | Vẽ bảng đơn (thẻ trên điện thoại), phân trang, nút kiểm tra lại và dải báo kết quả. |
| 2. Gửi lên máy chủ | donHang.js | frontend > src > api | `export const kiemTraLaiThanhToan` | Xin lịch sử dùng `layLichSuDon`; bấm kiểm tra lại gửi id đơn. |
| 3. Địa chỉ API (duongDan) | donHang.duongDan.js | backend > chuc_nang > don_hang | `router.post('/don-hang/:id/kiem-tra-lai'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | donHang.kiemTra.js | backend > chuc_nang > don_hang | `export const schemaIdDon` | Kiểm số trang và id đơn trên địa chỉ. |
| 5. Nhận yêu cầu (nhanYeuCau) | donHang.nhanYeuCau.js | backend > chuc_nang > don_hang | `export async function kiemTraLai` | Nhận yêu cầu kèm địa chỉ IP rồi giao cho phần luật. |
| 6. Luật nghiệp vụ (xuLy) | donHang.xuLy.js | backend > chuc_nang > don_hang | `export async function kiemTraLai` | Kiểm đơn của mình và điều kiện nút, hỏi VNPay (chờ tối đa 10 giây), ghi sổ, hoàn tất đơn hoặc báo chưa ghi nhận, lỗi kết nối. |
| 7. Đọc ghi database (repositories) | donHangRepository.js | backend > repositories | `export async function layLichSu` | Đọc 10 đơn mỗi trang kèm tên khóa lúc mua; đơn quá 30 phút được chuyển hết hạn trước. |

- File phụ: vnpay.js (backend > lib) gửi yêu cầu tra cứu querydr và kiểm chữ ký câu trả lời, tìm `export async function traCuuGiaoDich`.
- File phụ: useKiemTraLai.js (frontend > src > hooks) và DaiKiemTraLai.jsx (frontend > src > components > khoi_bao > hoc_vien) dùng chung cho lịch sử và trang hết hạn, tìm `export function useKiemTraLai`.
- Bảng database dùng:
  - don_hang, chi_tiet_don_hang: các đơn và tên khóa lúc mua.
  - giao_dich_thanh_toan: ghi câu trả lời của VNPay khi kiểm tra lại.

## Chi tiết đơn hàng
- Người dùng làm gì: Bấm "Xem chi tiết" ở lịch sử đơn để xem mã đơn, trạng thái, ngày đặt, ngày thanh toán, mã giao dịch VNPay, thông tin người đặt, các khóa kèm giá lúc mua.
- Địa chỉ trang: /don-hang/:id
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Chi tiết đơn hàng", "Quay lại lịch sử đơn hàng", "Chưa thanh toán"
- Thư mục trang: frontend > src > pages > hoc_vien > dat_hang_thanh_toan
- File api: frontend > src > api > donHang.js
- Thư mục backend: backend > chuc_nang > don_hang

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangChiTietDonHang.jsx | frontend > src > pages > hoc_vien > dat_hang_thanh_toan | `function TrangChiTietDonHang` | Xin chi tiết đơn rồi vẽ; đơn của người khác hiện trang 404. |
| 2. Gửi lên máy chủ | donHang.js | frontend > src > api | `export const layChiTietDon` | Xin chi tiết một đơn theo id. |
| 3. Địa chỉ API (duongDan) | donHang.duongDan.js | backend > chuc_nang > don_hang | `router.get('/don-hang/:id'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | donHang.kiemTra.js | backend > chuc_nang > don_hang | `export const schemaIdDon` | Kiểm id đơn trên địa chỉ. |
| 5. Nhận yêu cầu (nhanYeuCau) | donHang.nhanYeuCau.js | backend > chuc_nang > don_hang | `export async function chiTiet` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | thanhToan.xuLy.js | backend > chuc_nang > thanh_toan | `export async function chiTietDon` | Chuyển đơn hết hạn nếu quá 30 phút, đọc đơn của đúng học viên, ghép mã đơn; trang kết quả dùng chung. |
| 7. Đọc ghi database (repositories) | donHangRepository.js | backend > repositories | `export async function docChiTiet` | Đọc đơn kèm ngày thanh toán, mã giao dịch, tên cổng, hồ sơ hiện tại và các khóa (không lấy nguồn bán, mức chia). |

- Bảng database dùng:
  - don_hang, chi_tiet_don_hang, giao_dich_thanh_toan, cong_thanh_toan: thông tin đơn, khóa, thời điểm thanh toán, tên cổng.
  - nguoi_dung, khoa_hoc: thông tin người đặt hiện tại, ảnh bìa hiện tại.

## Vào học và mở một bài (trang học)
- Người dùng làm gì: Học viên đã mua bấm "Vào học" (trang chi tiết hoặc hồ sơ) để mở bài học gần nhất, hoặc bấm thẳng tên bài; khách, học viên chưa mua, người cung cấp khác chỉ xem thử bài 1; chủ khóa và admin mở mọi bài.
- Địa chỉ trang: /khoa-hoc/:id/hoc/:idBai
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Quay lại khóa học", "Nội dung khóa học", "Đang xem", "Học đến đây", "Bạn đang xem thử miễn phí bài đầu tiên", "Bài tiếp theo", "Học bài tiếp theo"
- Thư mục trang: frontend > src > pages > chung > trang_hoc
- File api: frontend > src > api > trangHoc.js
- Thư mục backend: backend > chuc_nang > trang_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | TrangHoc.jsx | frontend > src > pages > chung > trang_hoc | `function TrangHoc` | Xin dữ liệu bài, vẽ khung tối, cột bài, tên bài; bị từ chối thì hiện ô đỏ và về trang chi tiết. |
| 2. Gửi lên máy chủ | trangHoc.js | frontend > src > api | `export const layBaiHoc` | Xin dữ liệu một bài; nút "Vào học" dùng `vaoHoc`. |
| 3. Địa chỉ API (duongDan) | trangHoc.duongDan.js | backend > chuc_nang > trang_hoc | `router.get('/khoa-hoc/:id/hoc/:idBai'` | Đưa yêu cầu tới đúng chỗ xử lý, ai cũng gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | trangHoc.kiemTra.js | backend > chuc_nang > trang_hoc | `export { schemaIdKhoaHoc, schemaIdBai }` | Kiểm id khóa và id bài trên địa chỉ. |
| 5. Nhận yêu cầu (nhanYeuCau) | trangHoc.nhanYeuCau.js | backend > chuc_nang > trang_hoc | `export async function moBai` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | trangHoc.xuLy.js | backend > chuc_nang > trang_hoc | `async function xetMoBai` | Xét ai mở được bài nào (đầy đủ, học thử, chủ khóa hoặc admin, không khả dụng), ghi lần mở, bài tài liệu xong ngay. |
| 7. Đọc ghi database (repositories) | tienDoHocRepository.js | backend > repositories | `export async function ghiLanMo` | Ghi lần mở bài và tìm bài mở gần nhất. |

- File phụ: chiTietKhoaHoc.xuLy.js (backend > chuc_nang > chi_tiet_khoa_hoc) chứa luật ai xem được khóa dùng chung, tìm `export async function xetXemKhoa`.
- File phụ: CotNoiDungKhoaHoc.jsx, DaiHocThu.jsx, PhanDuoiBaiHoc.jsx, KhoiBaiTiepTheo.jsx (frontend > src > pages > chung > trang_hoc > cac_phan); useVaoHoc.js và useMuaKhoaHoc.js (frontend > src > hooks).
- Bảng database dùng:
  - bai_hoc, khoa_hoc, nguoi_dung, don_hang, chi_tiet_don_hang: bài của khóa, ai xem được, quyền học.
  - tien_do_hoc: lần mở gần nhất, bài đã học xong.
  - bao_cao_khoa_hoc: học viên đã có phiếu báo cáo chờ ở bài này chưa.

## Xem video và ghi tiến độ
- Người dùng làm gì: Học viên xem video; trang tự gửi vị trí đang xem, xem liền mạch tới 90% thì bài thành đã học xong ngay trên cột bài; mở lại thì phát tiếp từ chỗ dừng.
- Địa chỉ trang: /khoa-hoc/:id/hoc/:idBai (bài video)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Lần trước bạn dừng ở"
- Thư mục trang: frontend > src > pages > chung > trang_hoc > cac_phan (KhungPhatVideo.jsx)
- File api: frontend > src > api > trangHoc.js
- Thư mục backend: backend > chuc_nang > trang_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhungPhatVideo.jsx | frontend > src > pages > chung > trang_hoc > cac_phan | `function KhungPhatVideo` | Phát video, đặt sẵn vị trí cũ, gửi vị trí mỗi 10 giây video, khi tua, tạm dừng, rời bài, ẩn thẻ. |
| 2. Gửi lên máy chủ | trangHoc.js | frontend > src > api | `export const guiViTri` | Gửi số giây đang xem; video tự tải từ `duongVideo`. |
| 3. Địa chỉ API (duongDan) | trangHoc.duongDan.js | backend > chuc_nang > trang_hoc | `'/bai-hoc/:id/vi-tri'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | trangHoc.kiemTra.js | backend > chuc_nang > trang_hoc | `export const schemaViTri` | Kiểm số giây là số nguyên từ 0 đến 21600. |
| 5. Nhận yêu cầu (nhanYeuCau) | trangHoc.nhanYeuCau.js | backend > chuc_nang > trang_hoc | `export async function ghiViTri` | Nhận yêu cầu, trả bài đã học xong chưa; đường video gửi file theo từng đoạn ở `export async function phatVideo`. |
| 6. Luật nghiệp vụ (xuLy) | trangHoc.xuLy.js | backend > chuc_nang > trang_hoc | `export async function ghiViTri` | Nâng mốc xem liền mạch khi cách không quá 15 giây, mốc tới 90% thời lượng thì học xong. |
| 7. Đọc ghi database (repositories) | tienDoHocRepository.js | backend > repositories | `export async function khoaDongViTri` | Khóa dòng tiến độ rồi ghi vị trí, mốc, đã học xong. |

- File phụ: trangHoc.js (frontend > src > utils), tìm `export const canGuiViTri` (khi nào gửi vị trí) và `export function themBaiDaXong` (cột bài đổi ngay khi bài vừa xong).
- Bảng database dùng:
  - tien_do_hoc: vi_tri_xem_cu, moc_luu_video, da_hoc_xong.
  - bai_hoc: thời lượng video, đường dẫn file (không gửi về trang).

## Xem tài liệu PDF và tải về
- Người dùng làm gì: Mở bài tài liệu để đọc PDF ngay trong trang (phóng to, thu nhỏ, chuyển trang), bấm "Tải về" để lấy file đúng tên gốc; mở bài là bài học xong ngay.
- Địa chỉ trang: /khoa-hoc/:id/hoc/:idBai (bài tài liệu)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Tải về", "Trang ", "Phóng to"
- Thư mục trang: frontend > src > pages > chung > trang_hoc > cac_phan (KhungXemTaiLieu.jsx)
- File api: frontend > src > api > trangHoc.js
- Thư mục backend: backend > chuc_nang > trang_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhungXemTaiLieu.jsx | frontend > src > pages > chung > trang_hoc > cac_phan | `function KhungXemTaiLieu` | Dùng thư viện pdfjs-dist vẽ từng trang, thanh công cụ, hàng chấm, nút "Tải về". |
| 2. Gửi lên máy chủ | trangHoc.js | frontend > src > api | `export const duongTaiLieu` | Đường dẫn file để xem và để tải về (?tai_ve=1). |
| 3. Địa chỉ API (duongDan) | trangHoc.duongDan.js | backend > chuc_nang > trang_hoc | `'/bai-hoc/:id/tai-lieu'` | Đưa yêu cầu tới đúng chỗ xử lý, ai cũng gọi được (máy chủ tự xét quyền). |
| 4. Kiểm dữ liệu (kiemTra) | trangHoc.kiemTra.js | backend > chuc_nang > trang_hoc | `export const schemaTaiLieu` | Chỉ nhận ?tai_ve=1. |
| 5. Nhận yêu cầu (nhanYeuCau) | trangHoc.nhanYeuCau.js | backend > chuc_nang > trang_hoc | `function guiFile` | Gửi file PDF để xem, hoặc kèm tên gốc để tải về. |
| 6. Luật nghiệp vụ (xuLy) | trangHoc.xuLy.js | backend > chuc_nang > trang_hoc | `export async function layFileBai` | Không được mở bài thì 404, không lộ đường dẫn file. |
| 7. Đọc ghi database (repositories) | baiHocRepository.js | backend > repositories | `export async function timIdKhoa` | Tìm khóa của bài để xét quyền. |

- Bảng database dùng:
  - bai_hoc: đường dẫn file, tên file gốc, dung lượng.

## Khóa học của tôi và Tiến độ học
- Người dùng làm gì: Học viên xem các khóa đã mua (mua gần nhất ở trên, khóa không khả dụng có nhãn), bấm "Vào học"; xem số bài đã học và phần trăm từng khóa.
- Địa chỉ trang: /ho-so#khoa-hoc-cua-toi, /ho-so#tien-do-hoc
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Khóa học của tôi", "Tiến độ học", "Không khả dụng", "Bạn chưa mua khóa học nào", "Khám phá khóa học"
- Thư mục trang: frontend > src > pages > chung > ho_so > cac_phan > hoc_vien (khoa_hoc_cua_toi > MucKhoaHocCuaToi.jsx, tien_do_hoc > MucTienDoHoc.jsx)
- File api: frontend > src > api > trangHoc.js
- Thư mục backend: backend > chuc_nang > trang_hoc

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | MucKhoaHocCuaToi.jsx | frontend > src > pages > chung > ho_so > cac_phan > hoc_vien > khoa_hoc_cua_toi | `function MucKhoaHocCuaToi` | Vẽ thẻ từng khóa (ảnh bìa, tên, nhãn, "Vào học"); MucTienDoHoc.jsx vẽ dòng tiến độ. |
| 2. Gửi lên máy chủ | trangHoc.js | frontend > src > api | `export const layKhoaHocCuaToi` | Xin hai danh sách một lần cho cả hai mục (gọi ở TrangHoSo.jsx). |
| 3. Địa chỉ API (duongDan) | trangHoc.duongDan.js | backend > chuc_nang > trang_hoc | `router.get('/hoc-vien/khoa-hoc-cua-toi'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Không gửi ô nào lên nên không có gì để kiểm. |
| 5. Nhận yêu cầu (nhanYeuCau) | trangHoc.nhanYeuCau.js | backend > chuc_nang > trang_hoc | `export async function khoaHocCuaToi` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | trangHoc.xuLy.js | backend > chuc_nang > trang_hoc | `export async function layKhoaHocCuaToi` | Tách khóa không khả dụng khỏi Tiến độ học, tính phần trăm làm tròn xuống. |
| 7. Đọc ghi database (repositories) | donHangRepository.js | backend > repositories | `export async function layKhoaDaMua` | Đọc khóa đã mua chưa hoàn tiền, xếp theo lúc thanh toán, kèm số bài và số bài đã học xong. |

- Bảng database dùng:
  - don_hang, chi_tiet_don_hang, giao_dich_thanh_toan: khóa đã mua, đã hoàn tiền chưa, lúc thanh toán.
  - khoa_hoc, nguoi_dung: trạng thái khóa, tài khoản người cung cấp có bị khóa không.
  - bai_hoc, tien_do_hoc: số bài và số bài đã học xong.

## Làm bài trắc nghiệm
- Người dùng làm gì: Học viên đã mua mở bài trắc nghiệm, bấm "Bắt đầu làm bài" (hoặc "Làm lại"), chọn đáp án từng câu (lưu ngay mỗi lần chọn), bấm "Nộp bài" hoặc để hết giờ tự nộp, xem điểm và đáp án; chủ khóa và admin mở bài chỉ thấy câu hỏi kèm đáp án đúng.
- Địa chỉ trang: /khoa-hoc/:id/hoc/:idBai (bài trắc nghiệm)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Bắt đầu làm bài", "Đồng hồ bắt đầu chạy khi bạn bấm nút bên dưới", "Còn lại", "Đã làm", "Nộp bài", "Làm tiếp", "Hoàn thành bài tập", "Điểm lần này", "Xem đáp án", "Đáp án đúng", "Bạn chưa chọn", "Đã hết giờ, bài được tự nộp."
- Thư mục trang: frontend > src > pages > chung > trang_hoc > cac_phan (KhungTracNghiem.jsx và các phần nó gọi; các màn chỉ học viên dùng nằm trong cac_phan > hoc_vien)
- File api: frontend > src > api > tracNghiem.js
- Thư mục backend: backend > chuc_nang > trac_nghiem

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhungTracNghiem.jsx | frontend > src > pages > chung > trang_hoc > cac_phan | `function LamBaiTracNghiem` | Chọn màn giới thiệu, làm bài hay đáp án, mở hộp kết quả; chủ khóa và admin xem câu hỏi ở `function XemCauHoiChuKhoa`. |
| 2. Gửi lên máy chủ | tracNghiem.js | frontend > src > api | `export const luuCauTraLoi` | Xin thông tin bài, bắt đầu, lưu một câu, nộp bài. |
| 3. Địa chỉ API (duongDan) | tracNghiem.duongDan.js | backend > chuc_nang > trac_nghiem | `router.put(` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | tracNghiem.kiemTra.js | backend > chuc_nang > trac_nghiem | `export const schemaCauTraLoi` | Kiểm mã lượt, số thứ tự câu (1 đến 50), lựa chọn chỉ A, B, C, D. |
| 5. Nhận yêu cầu (nhanYeuCau) | tracNghiem.nhanYeuCau.js | backend > chuc_nang > trac_nghiem | `export async function nopBai` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | tracNghiem.xuLy.js | backend > chuc_nang > trac_nghiem | `export async function nopBai` | Tính giờ còn lại bằng giờ của máy chủ, chấm theo câu đã lưu, giữ điểm cao nhất, tự chấm lượt hết giờ, báo lượt đã hủy. |
| 7. Đọc ghi database (repositories) | luotLamBaiRepository.js | backend > repositories | `export async function khoaLuot` | Tạo, khóa, lưu từng câu và xóa lượt làm bài. |

- File phụ: ManGioiThieuTracNghiem.jsx, ManLamBai.jsx (đồng hồ, hàng đợi lưu, hộp "Bạn còn N câu chưa làm"), HopKetQuaTracNghiem.jsx (frontend > src > pages > chung > trang_hoc > cac_phan > hoc_vien); DanhSachDapAn.jsx, KhungTracNghiem.css (frontend > src > pages > chung > trang_hoc > cac_phan); tracNghiem.js (frontend > src > utils) chứa các hàm tính đồng hồ, chữ, màu đáp án.
- File phụ: baiHocRepository.js (backend > repositories), tìm `export async function layCauHoiLamBai` (câu hỏi gửi học viên, cố ý không lấy cột đáp án đúng).
- Bảng database dùng:
  - luot_lam_bai: lượt đang làm, giờ bắt đầu, các câu đã chọn.
  - cau_hoi_bai_tap, bai_hoc: câu hỏi, đáp án đúng, thời gian làm bài.
  - tien_do_hoc: đã học xong, điểm cao nhất.

## Viết và sửa đánh giá
- Người dùng làm gì: Mọi người xem điểm trung bình, phân bố sao, danh sách đánh giá và bấm "Xem thêm đánh giá"; học viên đã mua và đã học xong ít nhất 1 bài chọn sao, gõ nhận xét, bấm "Gửi đánh giá"; đã có đánh giá thì bấm "Sửa đánh giá" (chỉ cần còn quyền học).
- Địa chỉ trang: /khoa-hoc/:id (khối "Đánh giá khóa học")
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Đánh giá của bạn", "Gửi đánh giá", "Hãy chọn số sao trước khi gửi", "Sửa đánh giá", "Cập nhật đánh giá", "Hãy học xong ít nhất 1 bài để viết đánh giá.", "Xem thêm đánh giá", "Đánh giá này đã bị ẩn khỏi trang khóa học."
- Thư mục trang: frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan (KhoiDanhGia.jsx) và cac_phan > hoc_vien (MucDanhGiaCuaBan.jsx)
- File api: frontend > src > api > danhGiaBaoCao.js
- Thư mục backend: backend > chuc_nang > danh_gia_bao_cao

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | MucDanhGiaCuaBan.jsx | frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan > hoc_vien | `function BieuMauDanhGia` | Hiện dòng nhắc, biểu mẫu viết hoặc sửa, hay đánh giá của mình tùy người xem. |
| 2. Gửi lên máy chủ | danhGiaBaoCao.js | frontend > src > api | `export const luuDanhGiaCuaToi` | Gửi số sao và nhận xét; tải thêm đánh giá ở `export const taiThemDanhGia`. |
| 3. Địa chỉ API (duongDan) | danhGiaBaoCao.duongDan.js | backend > chuc_nang > danh_gia_bao_cao | `'/khoa-hoc/:id/danh-gia-cua-toi'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | danhGiaBaoCao.kiemTra.js | backend > chuc_nang > danh_gia_bao_cao | `export const schemaDanhGia` | Số sao từ 1 đến 5, nhận xét tối đa 1000 chữ, để trống thì lưu trống. |
| 5. Nhận yêu cầu (nhanYeuCau) | danhGiaBaoCao.nhanYeuCau.js | backend > chuc_nang > danh_gia_bao_cao | `export async function luuDanhGia` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | danhGiaBaoCao.xuLy.js | backend > chuc_nang > danh_gia_bao_cao | `export async function luuDanhGia` | Kiểm quyền học, viết lần đầu thì phải học xong ít nhất 1 bài, đánh giá bị ẩn thì không sửa được. |
| 7. Đọc ghi database (repositories) | danhGiaRepository.js | backend > repositories | `export async function luu` | Thêm hoặc sửa trong một câu, giữ ngày viết; câu "đánh giá hợp lệ" `const TU_DANH_GIA_HOP_LE` dùng chung cho mọi chỗ hiện điểm. |

- File phụ: ChonSao.jsx (frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan > hoc_vien), HangSao.jsx (frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan); danhGiaBaoCao.js (frontend > src > utils) chọn trạng thái mục "Đánh giá của bạn", ghép danh sách khi tải thêm.
- File phụ: chiTietKhoaHoc.xuLy.js (backend > chuc_nang > chi_tiet_khoa_hoc) trả kèm đánh giá của tôi, tìm `cua_toi: cuaToi`.
- Bảng database dùng:
  - danh_gia: số sao, nhận xét, bị ẩn hay không, ngày viết.
  - don_hang, chi_tiet_don_hang, nguoi_dung, khoa_hoc: lọc đánh giá hợp lệ (còn lượt mua chưa hoàn tiền, người viết không bị khóa, khóa không bị gỡ).
  - tien_do_hoc, bai_hoc: đã học xong bài nào chưa xóa.

## Báo cáo đánh giá
- Người dùng làm gì: Học viên có quyền học bấm "Báo cáo" dưới đánh giá của người khác, chọn lý do, ghi chú nếu muốn, bấm "Gửi báo cáo"; nút đổi thành "Đã báo cáo".
- Địa chỉ trang: /khoa-hoc/:id (khối "Đánh giá khóa học")
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Báo cáo đánh giá này?", "Chọn lý do để quản trị viên xem xét đánh giá này.", "Gửi báo cáo", "Đã báo cáo", "Đã gửi báo cáo. Cảm ơn bạn."
- Thư mục trang: frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan (KhoiDanhGia.jsx) và frontend > src > components > hop_thoai > hoc_vien (HopBaoCao.jsx)
- File api: frontend > src > api > danhGiaBaoCao.js
- Thư mục backend: backend > chuc_nang > danh_gia_bao_cao

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | HopBaoCao.jsx | frontend > src > components > hop_thoai > hoc_vien | `function HopBaoCao` | Hộp chọn lý do và ghi chú, dùng chung với hộp báo cáo bài học. |
| 2. Gửi lên máy chủ | danhGiaBaoCao.js | frontend > src > api | `export const baoCaoDanhGia` | Gửi lý do và ghi chú của một đánh giá. |
| 3. Địa chỉ API (duongDan) | danhGiaBaoCao.duongDan.js | backend > chuc_nang > danh_gia_bao_cao | `'/danh-gia/:id/bao-cao'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | danhGiaBaoCao.kiemTra.js | backend > chuc_nang > danh_gia_bao_cao | `export const schemaBaoCaoDanhGia` | Lý do phải chọn trong danh sách, ghi chú tối đa 500 chữ. |
| 5. Nhận yêu cầu (nhanYeuCau) | danhGiaBaoCao.nhanYeuCau.js | backend > chuc_nang > danh_gia_bao_cao | `export async function baoCaoDanhGia` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | danhGiaBaoCao.xuLy.js | backend > chuc_nang > danh_gia_bao_cao | `export async function baoCaoDanhGia` | Đánh giá phải đang hiện, người báo có quyền học, không phải đánh giá của mình, chưa từng báo cáo. |
| 7. Đọc ghi database (repositories) | baoCaoDanhGiaRepository.js | backend > repositories | `export async function themPhieu` | Lưu phiếu và chụp lại số sao, nhận xét lúc báo cáo. |

- Bảng database dùng:
  - bao_cao_danh_gia: phiếu báo cáo, không trùng học viên và đánh giá (kể cả phiếu đã xử lý).
  - danh_gia: nội dung chụp lại lúc báo cáo.

## Báo cáo khóa học vi phạm
- Người dùng làm gì: Học viên có quyền học tích phần giới thiệu khóa hoặc các bài ở "Nội dung khóa học", chọn lý do, ghi chú (bắt buộc khi "Lý do khác"), bấm "Báo cáo vi phạm"; ở trang học bấm "Báo cáo bài học này" dưới một bài.
- Địa chỉ trang: /khoa-hoc/:id (khối "Thấy nội dung vi phạm?") và /khoa-hoc/:id/hoc/:idBai (liên kết "Báo cáo bài học này")
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "Thấy nội dung vi phạm?", "Phần giới thiệu khóa học (tên, mô tả, ảnh bìa)", "Chọn lý do báo cáo", "Báo cáo vi phạm", "Bạn đã báo cáo, đang chờ xử lý", "Hãy chọn ít nhất một mục để báo cáo", "Vui lòng ghi chú khi chọn Lý do khác", "Báo cáo bài học này?"
- Thư mục trang: frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan (DanhSachBaiHoc.jsx) và cac_phan > hoc_vien (KhoiBaoCaoViPham.jsx) và frontend > src > pages > chung > trang_hoc > cac_phan (PhanDuoiBaiHoc.jsx)
- File api: frontend > src > api > danhGiaBaoCao.js
- Thư mục backend: backend > chuc_nang > danh_gia_bao_cao

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhoiBaoCaoViPham.jsx | frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan > hoc_vien | `async function gui` | Kiểm đã tích mục, đã chọn lý do, có ghi chú khi "Lý do khác" rồi gửi; ô tích nằm ở DanhSachBaiHoc.jsx. |
| 2. Gửi lên máy chủ | danhGiaBaoCao.js | frontend > src > api | `export const baoCaoKhoaHoc` | Gửi phần giới thiệu có tích không, danh sách bài, lý do, ghi chú. |
| 3. Địa chỉ API (duongDan) | danhGiaBaoCao.duongDan.js | backend > chuc_nang > danh_gia_bao_cao | `'/khoa-hoc/:id/bao-cao'` | Đưa yêu cầu tới đúng chỗ xử lý, chỉ học viên gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | danhGiaBaoCao.kiemTra.js | backend > chuc_nang > danh_gia_bao_cao | `export const schemaBaoCaoKhoaHoc` | Phải có ít nhất một mục, lý do trong danh sách, ghi chú bắt buộc khi "Lý do khác". |
| 5. Nhận yêu cầu (nhanYeuCau) | danhGiaBaoCao.nhanYeuCau.js | backend > chuc_nang > danh_gia_bao_cao | `export async function baoCaoKhoaHoc` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | danhGiaBaoCao.xuLy.js | backend > chuc_nang > danh_gia_bao_cao | `export async function baoCaoKhoaHoc` | Kiểm quyền học, bài thuộc khóa và chưa xóa, khóa bị ẩn thì không báo phần giới thiệu, mục đang chờ thì từ chối; thêm mọi phiếu cùng lúc. |
| 7. Đọc ghi database (repositories) | baoCaoKhoaHocRepository.js | backend > repositories | `export async function themNhieuPhieu` | Thêm nhiều phiếu một câu; `export async function layMucDangCho` đọc các mục đang chờ. |

- File phụ: ChonLyDoBaoCao.jsx (frontend > src > pages > chung > chi_tiet_khoa_hoc > cac_phan > hoc_vien) là ô chọn xổ lý do; HopBaoCao.jsx (frontend > src > components > hop_thoai > hoc_vien) là hộp "Báo cáo bài học này?" ở trang học.
- File phụ: khoaHocRepository.js tìm `export async function khoaDocTrangThai`, baiHocRepository.js tìm `export async function khoaDocBaiChuaXoa` (backend > repositories): khóa đọc khóa và các bài trong lúc gửi.
- Bảng database dùng:
  - bao_cao_khoa_hoc: phiếu, mỗi học viên mỗi mục chỉ một phiếu đang chờ (hai cột tự tính).
  - khoa_hoc, bai_hoc: khóa có đang bị ẩn không, bài có thuộc khóa và chưa xóa không.

## Banner trang chủ
- Người dùng làm gì: Xem các banner tự chuyển ở đầu trang chủ, bấm chấm tròn để nhảy tới một banner, bấm banner để mở trang khóa học.
- Địa chỉ trang: / (khối đầu trang chủ)
- Chữ trên trang để tìm bằng Ctrl+Shift+F: "chu_thay_the" (banner là ảnh, chữ nằm trong ảnh)
- Thư mục trang: frontend > src > pages > chung > trang_chu > cac_phan (KhoiBanner.jsx)
- File api: frontend > src > api > trangChu.js
- Thư mục backend: backend > chuc_nang > trang_chu

| Bước | Tên file | Nằm ở thư mục (ghi từng cấp, ví dụ: frontend > src > pages > chung > dang_nhap) | Tìm trong file bằng Ctrl+F | File này làm gì (một câu bằng lời thường, không thuật ngữ) |
|---|---|---|---|---|
| 1. Trang nhìn thấy | KhoiBanner.jsx | frontend > src > pages > chung > trang_chu > cac_phan | `function KhoiBanner` | Vẽ banner, tự chuyển sau 5 giây, dừng khi rê chuột, vẽ các chấm tròn. |
| 2. Gửi lên máy chủ | trangChu.js | frontend > src > api | `export const layBanner` | Xin máy chủ danh sách banner. |
| 3. Địa chỉ API (duongDan) | trangChu.duongDan.js | backend > chuc_nang > trang_chu | `router.get('/trang-chu/banner'` | Đưa yêu cầu tới đúng chỗ xử lý, ai cũng gọi được. |
| 4. Kiểm dữ liệu (kiemTra) | Không có | Không có | Không có | Không gửi ô nào lên nên không có gì để kiểm. |
| 5. Nhận yêu cầu (nhanYeuCau) | trangChu.nhanYeuCau.js | backend > chuc_nang > trang_chu | `export async function danhSachBanner` | Nhận yêu cầu, giao cho phần luật rồi trả kết quả. |
| 6. Luật nghiệp vụ (xuLy) | trangChu.xuLy.js | backend > chuc_nang > trang_chu | `export async function layBanner` | Đọc file banner.json, bỏ banner sai, sắp theo thứ tự. |
| 7. Đọc ghi database (repositories) | Không có | Không có | Không có | Banner không nằm trong database mà nằm trong file backend > luu_tru > noi_dung > banner.json. |

- File phụ: khoiDong.js (backend > lib) lúc bật máy chủ chép banner mặc định nếu chưa có, tìm `export async function chepBannerMacDinh`.
- File phụ: banner.json và thư mục anh_banner (backend > du_lieu_mac_dinh) là danh sách và 3 ảnh banner mặc định.
- File phụ: layAnh.nhanYeuCau.js (backend > chuc_nang > lay_anh) trả ảnh banner, tìm `const THU_MUC_ANH`.
- Bảng database dùng: Không có.
