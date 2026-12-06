// Phần của trang Báo cáo khóa học và trang Báo cáo đánh giá: khung hộp rộng 680px có tiêu đề, nút ✕ và các dòng thông
// tin (nhãn bên trái, chữ đậm bên phải), dùng cho hộp "Các báo cáo (N)" và hộp "Chi tiết đánh giá bị báo cáo"
// Theo thiet_ke/quan_tri_bao_cao/bao_cao_danh_gia_hop_chi_tiet.html. thongTin: [[nhãn, giá trị], ...].
import { Fragment } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import './KhungHopBaoCao.css'

function KhungHopBaoCao({ tieuDe, thongTin, onDong, cacNut, children }) {
  return (
    <HopThoai tieuDe={tieuDe} nutX onDong={onDong} cacNut={cacNut}>
      <div className="qtbc-hop">
        <dl className="qtbc-thong-tin">
          {thongTin.map(([nhan, giaTri]) => (
            <Fragment key={nhan}>
              <dt>{nhan}</dt>
              <dd>{giaTri}</dd>
            </Fragment>
          ))}
        </dl>
        {children}
      </div>
    </HopThoai>
  )
}

export default KhungHopBaoCao
