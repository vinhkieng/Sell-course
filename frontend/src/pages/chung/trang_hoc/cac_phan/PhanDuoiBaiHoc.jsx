// Phần của trang Trang học: tên bài, loại bài và liên kết "Báo cáo bài học này" ngay dưới nội dung bài
// Phần 14 mục 14.4. Liên kết báo cáo chỉ ở chế độ đầy đủ (học viên có quyền học); đang có phiếu chờ xử lý của chính học
// viên thì thành chữ mờ "Bạn đã báo cáo, đang chờ xử lý".
// Bài trắc nghiệm: tên bài đã nằm trong khung trắng nên dưới khung chỉ có liên kết báo cáo (kế hoạch Phần 15 câu U1).
// Phần 16 mục 16.7: bấm liên kết mở hộp "Báo cáo bài học này?" (bốn lý do, ghi chú bắt buộc khi "Lý do khác"); gửi xong
// ô thông báo "Đã gửi báo cáo. Cảm ơn bạn." và liên kết thành chữ mờ. Máy chủ báo trạng thái vừa đổi thì báo lỗi rồi
// tải lại trang (kế hoạch Phần 16 câu U5).
import { useState } from 'react'
import { baoCaoKhoaHoc } from '../../../../api/danhGiaBaoCao.js'
import { useThongBao } from '../../../../hooks/useThongBao.js'
import { CHE_DO, nhanLoaiBaiHoc, tieuDeBai } from '../../../../utils/trangHoc.js'
import { LOAI_BAI } from '../../../../utils/soanKhoaHoc.js'
import { DA_GUI_BAO_CAO, LY_DO_BAO_CAO_KHOA_HOC } from '../../../../utils/danhGiaBaoCao.js'
import HopBaoCao from '../../../../components/hop_thoai/hoc_vien/HopBaoCao.jsx'

function PhanDuoiBaiHoc({ idKhoa, bai, cheDo, diem, coPhieuCho, onTaiLai }) {
  const hienThongBao = useThongBao()
  const [moHop, setMoHop] = useState(false)
  // Bài vừa báo cáo xong ở trang này (chưa tải lại dữ liệu); sang bài khác thì không còn đúng
  const [idBaiVuaBao, setIdBaiVuaBao] = useState(null)
  const dangCho = coPhieuCho || idBaiVuaBao === bai.id

  return (
    <div className="th-duoi">
      {bai.loai !== LOAI_BAI.TRAC_NGHIEM && (
        <div className="th-duoi-ten">
          <h1>{tieuDeBai(bai)}</h1>
          <span className="th-nhan-loai lon">{nhanLoaiBaiHoc(bai, diem)}</span>
        </div>
      )}
      {cheDo === CHE_DO.DAY_DU &&
        (dangCho ? (
          <span className="th-bao-cao da-bao-cao">Bạn đã báo cáo, đang chờ xử lý</span>
        ) : (
          <button type="button" className="th-bao-cao" onClick={() => setMoHop(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
            Báo cáo bài học này
          </button>
        ))}
      {moHop && (
        <HopBaoCao
          tieuDe="Báo cáo bài học này?"
          cacLyDo={LY_DO_BAO_CAO_KHOA_HOC}
          batBuocGhiChuKhiKhac
          guiBaoCao={(duLieu) => baoCaoKhoaHoc(idKhoa, { gioi_thieu: false, bai: [bai.id], ...duLieu })}
          onXong={() => {
            setMoHop(false)
            setIdBaiVuaBao(bai.id)
            hienThongBao(DA_GUI_BAO_CAO)
          }}
          onLoi={(loi) => {
            setMoHop(false)
            hienThongBao(loi.message, 'loi')
            onTaiLai()
          }}
          onDong={() => setMoHop(false)}
        />
      )}
    </div>
  )
}

export default PhanDuoiBaiHoc
