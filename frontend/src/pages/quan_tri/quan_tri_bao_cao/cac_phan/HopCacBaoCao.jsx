// Phần của trang Báo cáo khóa học: hộp "Các báo cáo (N)" mở khi bấm chữ "N báo cáo" của một dòng
// Mục 20.4 (đề xuất người dùng đồng ý, kế hoạch Phần 20): khóa học, nội dung bị báo cáo và mọi phiếu của dòng lúc tải
// bảng. Mở hộp không đổi kết quả phiếu nào.
import { chuNoiDungBiBaoCao } from '../../../../utils/quanTriBaoCao.js'
import KhungHopBaoCao from './KhungHopBaoCao.jsx'
import BangCacBaoCao from './BangCacBaoCao.jsx'

function HopCacBaoCao({ dong, onDong }) {
  return (
    <KhungHopBaoCao
      tieuDe={`Các báo cáo (${dong.so_bao_cao})`}
      thongTin={[
        ['Khóa học', dong.ten_khoa_hoc],
        ['Nội dung bị báo cáo', chuNoiDungBiBaoCao(dong)],
      ]}
      onDong={onDong}
      cacNut={
        <button type="button" className="nut-vien" onClick={onDong}>
          Đóng
        </button>
      }
    >
      <BangCacBaoCao cacPhieu={dong.cac_phieu} />
    </KhungHopBaoCao>
  )
}

export default HopCacBaoCao
