// Khai báo đường dẫn của web (Phần chung C7). Đường dẫn viết tiếng Việt không dấu, nối bằng gạch ngang.
// Không có đường /khong-co-quyen: sai vai trò thì hiện trang 403 ngay tại đường dẫn đang mở (Phần chung C5).
// Chia nhỏ code (việc riêng "Chuyển trang mượt", đợt 3): trang chủ, danh sách, chi tiết khóa học, Chính sách, trang lỗi nằm
// trong gói chính vì là trang hay mở đầu; các trang khác mỗi trang một gói, mở trang nào mới tải code trang đó. Trang đầu hiện
// xong thì lúc trình duyệt rảnh tải trước các gói còn lại, nên bấm sang trang khác không phải chờ tải code. Đang chờ code thì
// React Router giữ nguyên trang cũ (chuyển trang kiểu "chờ xong mới đổi"), chỉ lần mở thẳng địa chỉ mới hiện chỗ trống giữ
// chiều cao (lớp .cho-trang).
import { Suspense, lazy, useEffect } from 'react'// suspense hiện chỗ chờ trong lúc code trang đang vẽ , lazy tải code trang khi cần , useEffect chay một việc sau khi vẽ xong
import { Navigate, Route, Routes } from 'react-router-dom'
import { VAI_TRO } from '../constants/vaiTro.js'
import KhungCongKhai from '../components/khung_trang/KhungCongKhai.jsx'
import KhungQuanTri from '../components/khung_trang/quan_tri/KhungQuanTri.jsx'
import ChanTheoVaiTro from '../components/he_thong/ChanTheoVaiTro.jsx'
//5 trang tải ngay
import TrangLoi from '../pages/chung/chinh_sach_loi/TrangLoi.jsx'
import TrangChinhSach from '../pages/chung/chinh_sach_loi/TrangChinhSach.jsx'
import TrangChu from '../pages/chung/trang_chu/TrangChu.jsx'
import TrangDanhSachKhoaHoc from '../pages/chung/danh_sach_khoa_hoc/TrangDanhSachKhoaHoc.jsx'
import TrangChiTietKhoaHoc from '../pages/chung/chi_tiet_khoa_hoc/TrangChiTietKhoaHoc.jsx'

// Các hàm tải code của trang tải khi cần, giữ lại để tải trước khi trình duyệt rảnh
const cacViecTai = []
function taiKhiCan(viecTai) {
  cacViecTai.push(viecTai)
  return lazy(viecTai)
}

const TrangHoc = taiKhiCan(() => import('../pages/chung/trang_hoc/TrangHoc.jsx'))
const TrangDangKy = taiKhiCan(() => import('../pages/chung/dang_ky/TrangDangKy.jsx'))
const TrangDangNhap = taiKhiCan(() => import('../pages/chung/dang_nhap/TrangDangNhap.jsx'))
const TrangXacNhanDangNhap = taiKhiCan(() => import('../pages/chung/dang_nhap/TrangXacNhanDangNhap.jsx'))
const TrangQuenMatKhau = taiKhiCan(() => import('../pages/chung/quen_mat_khau/TrangQuenMatKhau.jsx'))
const TrangDatLaiMatKhau = taiKhiCan(() => import('../pages/chung/quen_mat_khau/TrangDatLaiMatKhau.jsx'))
const TrangHoSo = taiKhiCan(() => import('../pages/chung/ho_so/TrangHoSo.jsx'))
const TrangDoiMatKhau = taiKhiCan(() => import('../pages/chung/doi_mat_khau/TrangDoiMatKhau.jsx'))
const TrangDoiGmail = taiKhiCan(() => import('../pages/chung/doi_gmail/TrangDoiGmail.jsx'))
const TrangGioHang = taiKhiCan(() => import('../pages/chung/gio_hang/TrangGioHang.jsx'))
const TrangThongTinDonHang = taiKhiCan(() => import('../pages/hoc_vien/dat_hang_thanh_toan/TrangThongTinDonHang.jsx'))
const TrangKetQuaThanhToan = taiKhiCan(() => import('../pages/hoc_vien/dat_hang_thanh_toan/TrangKetQuaThanhToan.jsx'))
const TrangChiTietDonHang = taiKhiCan(() => import('../pages/hoc_vien/dat_hang_thanh_toan/TrangChiTietDonHang.jsx'))
const TrangQuanTriDanhMuc = taiKhiCan(() => import('../pages/quan_tri/quan_tri_danh_muc/TrangQuanTriDanhMuc.jsx'))
const TrangQuanTriKhoaHoc = taiKhiCan(() => import('../pages/quan_tri/quan_tri_khoa_hoc/TrangQuanTriKhoaHoc.jsx'))
const TrangQuanTriChiTietKhoaHoc = taiKhiCan(() =>
  import('../pages/quan_tri/quan_tri_khoa_hoc/TrangQuanTriChiTietKhoaHoc.jsx'),
)
const TrangBaoCaoKhoaHoc = taiKhiCan(() => import('../pages/quan_tri/quan_tri_bao_cao/TrangBaoCaoKhoaHoc.jsx'))
const TrangBaoCaoDanhGia = taiKhiCan(() => import('../pages/quan_tri/quan_tri_bao_cao/TrangBaoCaoDanhGia.jsx'))
const TrangQuanTriNguoiDung = taiKhiCan(() => import('../pages/quan_tri/quan_tri_nguoi_dung/TrangQuanTriNguoiDung.jsx'))
const TrangQuanTriDonHang = taiKhiCan(() => import('../pages/quan_tri/quan_tri_don_hang/TrangQuanTriDonHang.jsx'))
const TrangQuanTriRutTien = taiKhiCan(() => import('../pages/quan_tri/quan_tri_rut_tien/TrangQuanTriRutTien.jsx'))
const TrangQuanTriChinhSach = taiKhiCan(() => import('../pages/quan_tri/quan_tri_chinh_sach/TrangQuanTriChinhSach.jsx'))
const TrangQuanTriBanner = taiKhiCan(() => import('../pages/quan_tri/quan_tri_banner/TrangQuanTriBanner.jsx'))
const TrangTaoKhoaHoc = taiKhiCan(() => import('../pages/nguoi_cung_cap/tao_khoa_hoc/TrangTaoKhoaHoc.jsx'))
const TrangQuanLyKhoaHoc = taiKhiCan(() => import('../pages/nguoi_cung_cap/quan_ly_khoa_hoc/TrangQuanLyKhoaHoc.jsx'))
const TrangThongBao = taiKhiCan(() => import('../pages/nguoi_cung_cap/thong_bao/TrangThongBao.jsx'))

// Chỗ trống giữ chiều cao lúc mở thẳng một trang mà code của nó chưa tải xong
const CHO_CODE = <div className="cho-trang" aria-busy="true" />

function AppRouter() {
  // Trang đầu đã hiện: lúc trình duyệt rảnh (chậm nhất sau 3 giây) tải trước code các trang còn lại
  useEffect(() => {
    const taiTruoc = () => cacViecTai.forEach((tai) => tai().catch(() => {}))
    if (window.requestIdleCallback) {
      const so = window.requestIdleCallback(taiTruoc, { timeout: 3000 })
      return () => window.cancelIdleCallback(so)
    }
    const hen = setTimeout(taiTruoc, 1500)
    return () => clearTimeout(hen)
  }, [])

  return (
    <Suspense fallback={CHO_CODE}>
      <Routes>

        <Route element={<KhungCongKhai />}>
          <Route index element={<TrangChu />} />
          <Route path="khoa-hoc" element={<TrangDanhSachKhoaHoc />} /> {/* path là đường dẫn còn element là tran được tải */}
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
          {/* Chỉ người cung cấp; khách sang đăng nhập rồi quay lại, học viên, admin thấy 403 (Phần 18 mục 18.3) */}
          <Route
            path="thong-bao"
            element={
              <ChanTheoVaiTro vaiTro={[VAI_TRO.NGUOI_CUNG_CAP]}>
                <TrangThongBao />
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
        {/* Hai trang mở từ menu hồ sơ, khung như trang đăng nhập (Phần 5 mục 5.3) */}
        <Route
          path="doi-mat-khau"
          element={
            <ChanTheoVaiTro vaiTro={[VAI_TRO.HOC_VIEN, VAI_TRO.NGUOI_CUNG_CAP, VAI_TRO.ADMIN]}>
              <TrangDoiMatKhau />
            </ChanTheoVaiTro>
          }
        />
        <Route
          path="doi-gmail"
          element={
            <ChanTheoVaiTro vaiTro={[VAI_TRO.HOC_VIEN, VAI_TRO.NGUOI_CUNG_CAP, VAI_TRO.ADMIN]}>
              <TrangDoiGmail />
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
          <Route path="khoa-hoc" element={<TrangQuanTriKhoaHoc />} />
          <Route path="khoa-hoc/:id" element={<TrangQuanTriChiTietKhoaHoc />} />
          <Route path="bao-cao-khoa-hoc" element={<TrangBaoCaoKhoaHoc />} />
          <Route path="bao-cao-danh-gia" element={<TrangBaoCaoDanhGia />} />
          <Route path="nguoi-dung" element={<TrangQuanTriNguoiDung />} />
          <Route path="danh-muc" element={<TrangQuanTriDanhMuc />} />
          <Route path="don-hang" element={<TrangQuanTriDonHang />} />
          <Route path="rut-tien" element={<TrangQuanTriRutTien />} />
          <Route path="chinh-sach" element={<TrangQuanTriChinhSach />} />
          <Route path="banner" element={<TrangQuanTriBanner />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default AppRouter
