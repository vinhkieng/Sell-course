// Phần của trang Hồ sơ cá nhân: mục Khóa học của tôi (chỉ học viên thấy)
// Phần 14 mục 14.7, theo thiet_ke/ho_so/ho_so_hoc_vien.html. Mỗi khóa đã mua chưa hoàn tiền một thẻ, khóa mua gần nhất ở
// trên (máy chủ đã xếp): ảnh bìa (chưa có thì khối màu trang trí như thẻ khóa ở Phần 8), tên khóa (bấm mở trang chi tiết),
// nhãn "Không khả dụng" khi khóa bị gỡ hoặc người cung cấp bị khóa, nút "Vào học" (khóa không khả dụng thì mở trang chi
// tiết, nơi hiện màn "Khóa học không khả dụng", kế hoạch câu U9). Chưa mua khóa nào: "Bạn chưa mua khóa học nào." và nút
// "Khám phá khóa học".
import { Link } from 'react-router-dom'
import { useVaoHoc } from '../../../../../../hooks/useVaoHoc.js'
import { duongAnhBia } from '../../../../../../utils/quanLyKhoaHoc.js'
import AnhGiuCho from '../../../../../../components/anh/AnhGiuCho.jsx'
import KhoiCho from '../../../../../../components/cho_tai/KhoiCho.jsx'
import './MucKhoaHocCuaToi.css'

// cacKhoa: null khi đang tải hoặc tải lỗi; dangTai: đang tải thì hiện thẻ chờ, có dữ liệu thì hiện mờ dần (Phần chung C9)
function MucKhoaHocCuaToi({ cacKhoa, dangTai }) {
  const { vaoHocKhoa, dangMo } = useVaoHoc()

  return (
    <section id="khoa-hoc-cua-toi" className="hop ho-so-muc">
      <h2>Khóa học của tôi</h2>
      {dangTai && (
        <div className="khct-luoi">
          {[0, 1, 2].map((i) => (
            <KhoiCho key={i} cao={240} bo={20} />
          ))}
        </div>
      )}
      {cacKhoa?.length === 0 && (
        <div className="khct-trong hien-dan">
          <p>Bạn chưa mua khóa học nào.</p>
          <Link to="/khoa-hoc" className="nut-dam">
            Khám phá khóa học
          </Link>
        </div>
      )}
      {cacKhoa?.length > 0 && (
        <div className="khct-luoi hien-dan">
          {cacKhoa.map((khoa) => (
            <div key={khoa.id} className="khct-the">
              {khoa.anh_bia ? (
                <AnhGiuCho className="hs-the-khoa-bia khct-bia" src={duongAnhBia(khoa.anh_bia)} alt="" />
              ) : (
                <div className="hs-the-khoa-bia trong khct-bia" aria-hidden="true" />
              )}
              <div className="khct-giua">
                <Link className="khct-ten" to={`/khoa-hoc/${khoa.id}`}>
                  {khoa.ten_khoa_hoc}
                </Link>
                {khoa.khong_kha_dung && <span className="khct-nhan">Không khả dụng</span>}
                <button type="button" className="khct-vao-hoc" onClick={() => vaoHocKhoa(khoa.id)} disabled={dangMo}>
                  Vào học
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default MucKhoaHocCuaToi
