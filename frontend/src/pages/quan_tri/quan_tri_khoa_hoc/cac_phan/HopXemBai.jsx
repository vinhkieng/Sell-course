// Phần của trang Chi tiết khóa học (quản trị): hộp xem một bài video hoặc tài liệu
// Mục 19.4, theo thiet_ke/quan_tri_khoa_hoc/xem_bai_hoc.html: tiêu đề "Bài 05 - <tên bài>", nút ✕, khung phát có sẵn của
// trình duyệt (video lấy theo từng đoạn nên tua được, không tự phát), dòng "Độ dài 12:00, 48 MB", nút "Đóng".
// Bài tài liệu: cùng kiểu hộp, khung xem PDF như trang học nhưng không có nút "Tải về" (kế hoạch câu U7).
// Admin xem được bài của khóa ở mọi trạng thái, kể cả khóa bị gỡ vĩnh viễn.
import { Suspense, lazy } from 'react'
import { duongTaiLieuQuanTri, duongVideoQuanTri } from '../../../../api/quanTriKhoaHoc.js'
import { chuDoDaiVideo, tieuDeHopBai } from '../../../../utils/quanTriKhoaHoc.js'
import { LOAI_BAI } from '../../../../utils/soanKhoaHoc.js'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

// Code xem PDF (pdfjs-dist) nặng nên chỉ tải khi mở bài tài liệu
const KhungXemTaiLieu = lazy(() => import('../../../../components/xem_bai/KhungXemTaiLieu.jsx'))

function HopXemBai({ bai, onDong }) {
  return (
    <HopThoai
      rong
      nutX
      tieuDe={tieuDeHopBai(bai)}
      onDong={onDong}
      cacNut={
        <button type="button" className="nut-vien" onClick={onDong}>
          Đóng
        </button>
      }
    >
      <div className="qtct-hop-than">
        {bai.loai === LOAI_BAI.VIDEO ? (
          <>
            <video className="qtct-video" src={duongVideoQuanTri(bai.id)} controls preload="metadata" />
            <div className="qtct-do-dai">{chuDoDaiVideo(bai)}</div>
          </>
        ) : (
          <Suspense fallback={<KhoiCho rong="100%" cao={420} bo={20} />}>
            <KhungXemTaiLieu duongDan={duongTaiLieuQuanTri(bai.id)} tenFile={bai.ten_file} dungLuong={bai.dung_luong} />
          </Suspense>
        )}
      </div>
    </HopThoai>
  )
}

export default HopXemBai
