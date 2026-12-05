// Phần của trang Chi tiết khóa học (quản trị): hộp xem file cũ trong kho lưu trữ của một dòng lịch sử
// Mục 19.7: video phát được, PDF xem được, ảnh bìa cũ xem được; mọi file lấy qua GET /api/quan-tri/lich-su/:idDong/file-cu
// (không qua /api/anh). Tiêu đề là chữ cột Hành động của dòng đó; PDF không có tên file, dung lượng vì database không lưu
// cho file cũ (kế hoạch câu U8). Cùng kiểu hộp xem bài: nút ✕ và nút "Đóng".
import { Suspense, lazy } from 'react'
import { duongFileCu } from '../../../../api/quanTriKhoaHoc.js'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import AnhGiuCho from '../../../../components/anh/AnhGiuCho.jsx'
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

const KhungXemTaiLieu = lazy(() => import('../../../../components/xem_bai/KhungXemTaiLieu.jsx'))

function HopFileCu({ dong, onDong }) {
  const duongDan = duongFileCu(dong.id)
  return (
    <HopThoai
      rong
      nutX
      tieuDe={dong.hanh_dong}
      onDong={onDong}
      cacNut={
        <button type="button" className="nut-vien" onClick={onDong}>
          Đóng
        </button>
      }
    >
      <div className="qtct-hop-than">
        {dong.loai_file_cu === 'video' && <video className="qtct-video" src={duongDan} controls preload="metadata" />}
        {dong.loai_file_cu === 'anh' && <AnhGiuCho className="qtct-anh-cu" src={duongDan} alt="" />}
        {dong.loai_file_cu === 'tai_lieu' && (
          <Suspense fallback={<KhoiCho rong="100%" cao={420} bo={20} />}>
            <KhungXemTaiLieu duongDan={duongDan} />
          </Suspense>
        )}
      </div>
    </HopThoai>
  )
}

export default HopFileCu
