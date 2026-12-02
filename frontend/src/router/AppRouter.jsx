// Khai báo đường dẫn của web (Phần chung C7). Đường dẫn viết tiếng Việt không dấu, nối bằng gạch ngang.
// Không có đường /khong-co-quyen: sai vai trò thì hiện trang 403 ngay tại đường dẫn đang mở (Phần chung C5).
import { Navigate, Route, Routes } from 'react-router-dom'
import { VAI_TRO } from '../constants/vaiTro.js'
import KhungCongKhai from '../components/khung_trang/KhungCongKhai.jsx'
import KhungQuanTri from '../components/khung_trang/KhungQuanTri.jsx'
import ChanTheoVaiTro from '../components/he_thong/ChanTheoVaiTro.jsx'
import TrangLoi from '../pages/chung/chinh_sach_loi/TrangLoi.jsx'
import TrangChinhSach from '../pages/chung/chinh_sach_loi/TrangChinhSach.jsx'
import TrangChu from '../pages/chung/trang_chu/TrangChu.jsx'
import TrangDanhSachKhoaHoc from '../pages/chung/danh_sach_khoa_hoc/TrangDanhSachKhoaHoc.jsx'
import TrangChiTietKhoaHoc from '../pages/chung/chi_tiet_khoa_hoc/TrangChiTietKhoaHoc.jsx'
import TrangHoc from '../pages/chung/trang_hoc/TrangHoc.jsx'
import TrangDangKy from '../pages/chung/dang_ky/TrangDangKy.jsx'
import TrangDangNhap from '../pages/chung/dang_nhap/TrangDangNhap.jsx'
import TrangXacNhanDangNhap from '../pages/chung/dang_nhap/TrangXacNhanDangNhap.jsx'
import TrangQuenMatKhau from '../pages/chung/quen_mat_khau/TrangQuenMatKhau.jsx'
import TrangDatLaiMatKhau from '../pages/chung/quen_mat_khau/TrangDatLaiMatKhau.jsx'
import TrangHoSo from '../pages/chung/ho_so/TrangHoSo.jsx'
import TrangGioHang from '../pages/chung/gio_hang/TrangGioHang.jsx'
import TrangThongTinDonHang from '../pages/hoc_vien/dat_hang_thanh_toan/TrangThongTinDonHang.jsx'
import TrangKetQuaThanhToan from '../pages/hoc_vien/dat_hang_thanh_toan/TrangKetQuaThanhToan.jsx'
import TrangChiTietDonHang from '../pages/hoc_vien/dat_hang_thanh_toan/TrangChiTietDonHang.jsx'
import TrangQuanTriDanhMuc from '../pages/quan_tri/quan_tri_danh_muc/TrangQuanTriDanhMuc.jsx'
import TrangTaoKhoaHoc from '../pages/nguoi_cung_cap/tao_khoa_hoc/TrangTaoKhoaHoc.jsx'
import TrangQuanLyKhoaHoc from '../pages/nguoi_cung_cap/quan_ly_khoa_hoc/TrangQuanLyKhoaHoc.jsx'

// tạm: các trang khu quản trị chưa làm mới có tiêu đề như thiết kế; Phần 19-24 thay bằng trang thật
const TRANG_QUAN_TRI = [
  ['khoa-hoc', 'Khóa học'],
  ['bao-cao-khoa-hoc', 'Báo cáo khóa học'],
  ['bao-cao-danh-gia', 'Báo cáo đánh giá'],
  ['nguoi-dung', 'Người dùng'],
  ['don-hang', 'Đơn hàng'],
  ['rut-tien', 'Yêu cầu rút tiền'],
  ['chinh-sach', 'Chính sách và điều khoản'],
]

function AppRouter() {
  return (
    <Routes>
      <Route element={<KhungCongKhai />}>
        <Route index element={<TrangChu />} />
        <Route path="khoa-hoc" element={<TrangDanhSachKhoaHoc />} />
        <Route path="khoa-hoc/:id" element={<TrangChiTietKhoaHoc />} />
        <Route path="chinh-sach" element={<TrangChinhSach />} />
        {/* Khách và học viên có giỏ; người cung cấp, admin thấy 403 (Phần 12 mục 12.1) */}
        <Route
          path="gio-hang"
          element={
            <ChanTheoVaiTro vaiTro={[VAI_TRO.HOC_VIEN]} choKhach>
              <TrangGioHang />
            </ChanTheoVaiTro>
          }
        />
        {/* Chỉ học viên; khách sang đăng nhập rồi quay lại, người cung cấp, admin thấy 403 (Phần 13 mục 13.1) */}
        <Route
          path="thong-tin-don-hang"
          element={
            <ChanTheoVaiTro vaiTro={[VAI_TRO.HOC_VIEN]}>
              <TrangThongTinDonHang />
            </ChanTheoVaiTro>
          }
        />
        {/* Trang tự xét người xem: với ?vnp_... phải gửi máy chủ xử lý đơn trước rồi mới chặn (Phần 13 mục 13.7) */}
        <Route path="thanh-toan/ket-qua" element={<TrangKetQuaThanhToan />} />
        {/* Chi tiết đơn của học viên (Phần 13 mục 13.10); đơn người khác thì trang tự hiện 404 */}
        <Route
          path="don-hang/:id"
          element={
            <ChanTheoVaiTro vaiTro={[VAI_TRO.HOC_VIEN]}>
              <TrangChiTietDonHang />
            </ChanTheoVaiTro>
          }
        />
        <Route
          path="nguoi-cung-cap/tao-khoa-hoc"
          element={
            <ChanTheoVaiTro vaiTro={[VAI_TRO.NGUOI_CUNG_CAP]}>
              <TrangTaoKhoaHoc />
            </ChanTheoVaiTro>
          }
        />
        <Route
          path="nguoi-cung-cap/khoa-hoc/:id"
          element={
            <ChanTheoVaiTro vaiTro={[VAI_TRO.NGUOI_CUNG_CAP]}>
              <TrangQuanLyKhoaHoc />
            </ChanTheoVaiTro>
          }
        />
        <Route path="*" element={<TrangLoi ma={404} />} />
      </Route>

      {/* Trang học: đầu trang công khai, không có chân trang (Phần chung C9, Phần 14 mục 14.4). Ai cũng mở được; máy chủ
          tự xét chế độ (đầy đủ, học thử, chủ khóa hoặc admin) hoặc từ chối */}
      <Route element={<KhungCongKhai khongChanTrang />}>
        <Route path="khoa-hoc/:id/hoc/:idBai" element={<TrangHoc />} />
      </Route>

      {/* Trang tài khoản: không có đầu trang công khai, không có chân trang (Phần chung C9) */}
      <Route path="dang-ky" element={<TrangDangKy />} />
      <Route path="dang-nhap" element={<TrangDangNhap />} />
      <Route path="xac-nhan-dang-nhap" element={<TrangXacNhanDangNhap />} />
      <Route path="quen-mat-khau" element={<TrangQuenMatKhau />} />
      <Route path="dat-lai-mat-khau" element={<TrangDatLaiMatKhau />} />

      {/* Hồ sơ: trang tự chọn khung theo vai trò (admin không có chân trang). Khách thì sang đăng nhập rồi quay lại. */}
      <Route
        path="ho-so"
        element={
          <ChanTheoVaiTro vaiTro={[VAI_TRO.HOC_VIEN, VAI_TRO.NGUOI_CUNG_CAP, VAI_TRO.ADMIN]}>
            <TrangHoSo />
          </ChanTheoVaiTro>
        }
      />

      <Route
        path="quan-tri"
        element={
          <ChanTheoVaiTro vaiTro={[VAI_TRO.ADMIN]} khungLoi>
            <KhungQuanTri />
          </ChanTheoVaiTro>
        }
      >
        <Route index element={<Navigate to="khoa-hoc" replace />} />
        <Route path="danh-muc" element={<TrangQuanTriDanhMuc />} />
        {TRANG_QUAN_TRI.map(([duong, tieuDe]) => (
          <Route key={duong} path={duong} element={<h1 className="kqt-tieu-de">{tieuDe}</h1>} />
        ))}
      </Route>
    </Routes>
  )
}

export default AppRouter
