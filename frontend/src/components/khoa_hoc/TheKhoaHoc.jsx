// Thẻ khóa học dùng chung ở trang chủ, danh sách khóa học, khối "Khóa học cùng danh mục" (Phần 9 mục 9.3; Phần 10, 11).
// kieu "doc" (mặc định, thẻ dọc) hoặc "ngang" (khối "Khóa học mới nhất": có nhãn "MỚI" và phần "đăng dd/mm/yyyy").
// Dòng nhỏ: các phần cách nhau bằng khoảng trắng CSS, không dấu phẩy (ngoại lệ C18 ở Phần 9 mục 9.3).
// Chưa có ảnh bìa thì khối màu trang trí, 4 kiểu theo thiết kế, chọn theo id khóa.
// Học viên có quyền học khóa (máy chủ trả da_so_huu) thì góc trên ảnh bìa có nhãn "Đã sở hữu" (Phần 9 mục 9.3,
// theo thiet_ke/danh_sach_khoa_hoc/da_dang_nhap.html); người cung cấp xem khóa của chính mình (la_khoa_cua_toi) thì
// cùng chỗ, cùng kiểu là nhãn "Khóa học của tôi".
import { Link } from 'react-router-dom'
import { dinhDangTien, dinhDangNgay, dinhDangSo, dinhDangDiemTrungBinh, tenCongKhai } from '../../utils/dinhDang.js'
import { duongAnhBia } from '../../utils/quanLyKhoaHoc.js'
import AnhGiuCho from '../hien_thi/AnhGiuCho.jsx'
import './TheKhoaHoc.css'

function TheKhoaHoc({ khoa, kieu = 'doc' }) {
  const ngang = kieu === 'ngang'
  return (
    <Link to={`/khoa-hoc/${khoa.id}`} className={`the-khoa ${kieu}`}>
      {khoa.da_so_huu && <span className="the-khoa-so-huu">Đã sở hữu</span>}
      {khoa.la_khoa_cua_toi && <span className="the-khoa-so-huu">Khóa học của tôi</span>}
      {khoa.anh_bia ? (
        <AnhGiuCho className="the-khoa-bia" src={duongAnhBia(khoa.anh_bia)} alt="" />
      ) : (
        <div className={`the-khoa-bia mac-dinh kieu-${khoa.id % 4}`} aria-hidden="true" />
      )}
      <div className="the-khoa-than">
        <div className="the-khoa-dau">
          {ngang && khoa.la_moi && <span className="the-khoa-moi">MỚI</span>}
          <span className="the-khoa-danh-muc">{khoa.ten_danh_muc}</span>
        </div>
        <b className="the-khoa-ten">{khoa.ten_khoa_hoc}</b>
        <div className="the-khoa-phu">
          <span>{tenCongKhai(khoa.ho_ten_nguoi_cung_cap)}</span>
          <span>{dinhDangSo(khoa.so_bai)} bài</span>
          <span>{dinhDangSo(khoa.so_hoc_vien)} học viên</span>
          {ngang && <span>đăng {dinhDangNgay(khoa.ngay_tao)}</span>}
        </div>
        <div className="the-khoa-diem">
          {khoa.so_danh_gia > 0 ? (
            <>
              <span className="the-khoa-sao">★</span>
              <b>{dinhDangDiemTrungBinh(khoa.diem_trung_binh)}</b>
              <span>({dinhDangSo(khoa.so_danh_gia)})</span>
            </>
          ) : (
            <span>Chưa có đánh giá</span>
          )}
        </div>
        <b className="the-khoa-gia">{dinhDangTien(khoa.gia_ban)}</b>
      </div>
    </Link>
  )
}

export default TheKhoaHoc
