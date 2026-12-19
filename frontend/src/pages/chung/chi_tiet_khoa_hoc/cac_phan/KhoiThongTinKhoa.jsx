// Phần của trang chi tiết khóa học: khối đầu (đường dẫn vị trí, danh mục, tên khóa, mô tả ngắn, số liệu, ảnh bìa)
// Phần 11 mục 11.3; chưa có ảnh bìa thì khối màu trang trí như thiết kế (kế hoạch câu U7).
// Đường dẫn vị trí: tên danh mục mở /khoa-hoc?danh_muc=<id>, tên khóa là chữ thường (kế hoạch câu U12).
import { Link } from 'react-router-dom'
import { dinhDangDiemTrungBinh, dinhDangSo, tenCongKhai } from '../../../../utils/dinhDang.js'
import { duongAnhBia } from '../../../../utils/quanLyKhoaHoc.js'
import { doanDau } from '../../../../utils/chiTietKhoaHoc.js'
import AnhGiuCho from '../../../../components/anh/AnhGiuCho.jsx'

function KhoiThongTinKhoa({ khoa, danhGia }) {
  return (
    <section className="ctk-dau">
      <div className="ctk-vi-tri">
        <Link to="/">Trang chủ</Link> / <Link to={`/khoa-hoc?danh_muc=${khoa.id_danh_muc}`}>{khoa.ten_danh_muc}</Link>{' '}
        / <b>{khoa.ten_khoa_hoc}</b>
      </div>
      <div className="ctk-dau-luoi">
        <div className="ctk-dau-chu">
          <span className="ctk-chip-danh-muc">{khoa.ten_danh_muc}</span>
          <h1>{khoa.ten_khoa_hoc}</h1>
          <p className="ctk-mo-ta-ngan">{doanDau(khoa.mo_ta)}</p>
          <div className="ctk-so-lieu">
            <span>{dinhDangSo(khoa.so_bai)} bài học</span>
            <span>Người cung cấp: {tenCongKhai(khoa.ho_ten_nguoi_cung_cap)}</span>
            <span>{dinhDangSo(khoa.so_hoc_vien)} học viên</span>
            
            {danhGia.so_danh_gia > 0 ? (
              <span>
                <span className="ctk-sao">★</span>{' '}
                {`${dinhDangDiemTrungBinh(danhGia.diem_trung_binh)} (${dinhDangSo(danhGia.so_danh_gia)} đánh giá)`}
              </span>
            ) : (
              <span>Chưa có đánh giá</span>
            )}
          </div>
        </div>
        {khoa.anh_bia ? (
          <AnhGiuCho className="ctk-bia" src={duongAnhBia(khoa.anh_bia)} alt="" />
        ) : (
          <div className="ctk-bia trang-tri" aria-hidden="true">
            <span className="ctk-bia-tron-lon" />
            <span className="ctk-bia-vuong" />
            <span className="ctk-bia-tron-nho" />
          </div>
        )}
      </div>
    </section>
  )
}

export default KhoiThongTinKhoa
