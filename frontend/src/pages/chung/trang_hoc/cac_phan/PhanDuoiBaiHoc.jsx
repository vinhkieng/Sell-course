// Phần của trang Trang học: tên bài, loại bài và liên kết "Báo cáo bài học này" ngay dưới nội dung bài
// Phần 14 mục 14.4. Liên kết báo cáo chỉ ở chế độ đầy đủ (học viên có quyền học); đang có phiếu chờ xử lý của chính học
// viên thì thành chữ mờ "Bạn đã báo cáo, đang chờ xử lý".
import { CHE_DO, nhanLoaiBaiHoc, tieuDeBai } from '../../../../utils/trangHoc.js'

function PhanDuoiBaiHoc({ bai, cheDo, diem, coPhieuCho }) {
  return (
    <div className="th-duoi">
      <div className="th-duoi-ten">
        <h1>{tieuDeBai(bai)}</h1>
        <span className="th-nhan-loai lon">{nhanLoaiBaiHoc(bai, diem)}</span>
      </div>
      {cheDo === CHE_DO.DAY_DU &&
        (coPhieuCho ? (
          <span className="th-bao-cao da-bao-cao">Bạn đã báo cáo, đang chờ xử lý</span>
        ) : (
          // tạm: Phần 16 mở hộp "Báo cáo bài học này?" khi bấm
          <button type="button" className="th-bao-cao">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
            Báo cáo bài học này
          </button>
        ))}
    </div>
  )
}

export default PhanDuoiBaiHoc
