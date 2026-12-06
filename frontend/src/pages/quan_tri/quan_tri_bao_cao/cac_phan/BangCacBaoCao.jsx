// Phần của trang Báo cáo khóa học và trang Báo cáo đánh giá: bảng phiếu "Người báo cáo, Lý do, Ghi chú, Ngày gửi, Người xử lý" trong
// hộp "Các báo cáo (N)" và hộp chi tiết đánh giá, mới nhất ở trên
// Theo bảng "Các báo cáo" của thiet_ke/quan_tri_bao_cao/bao_cao_danh_gia_hop_chi_tiet.html. dongPhu(phiếu) trả dòng chữ
// nhỏ dưới phiếu ("Nội dung lúc báo cáo: ...") hoặc null.
import { Fragment } from 'react'
import { dinhDangNgay } from '../../../../utils/dinhDang.js'
import { oTrong } from '../../../../utils/quanTriBaoCao.js'
import './BangCacBaoCao.css'

function BangCacBaoCao({ cacPhieu, dongPhu = () => null }) {
  return (
    <div className="qtbc-khung-phieu">
      <table className="qtbc-bang-phieu">
        <thead>
          <tr>
            <th>Người báo cáo</th>
            <th>Lý do</th>
            <th>Ghi chú</th>
            <th>Ngày gửi</th>
            <th>Người xử lý</th>
          </tr>
        </thead>
        <tbody>
          {cacPhieu.map((p) => {
            const phu = dongPhu(p)
            return (
              <Fragment key={p.id}>
                <tr>
                  <td className="qtbc-nguoi-bao-cao">{p.nguoi_bao_cao}</td>
                  <td>{p.ly_do}</td>
                  <td>{oTrong(p.ghi_chu)}</td>
                  <td className="qtbc-ngay">{dinhDangNgay(p.ngay_gui)}</td>
                  <td>{oTrong(p.nguoi_xu_ly)}</td>
                </tr>
                {phu && (
                  <tr className="qtbc-dong-phu">
                    <td colSpan={5}>{phu}</td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default BangCacBaoCao
