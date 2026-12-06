// Phần của trang Báo cáo đánh giá: hộp "Chi tiết đánh giá bị báo cáo"
// Mục 20.5, theo thiet_ke/quan_tri_bao_cao/bao_cao_danh_gia_hop_chi_tiet.html: khóa học, người viết, "Đánh giá hiện tại"
// (sao, ngày viết, nhãn "Đã sửa sau khi bị báo cáo", nhận xét), "Các báo cáo (N)" kèm "Nội dung lúc báo cáo: ..." ở
// phiếu khác nội dung hiện tại, cột "Người xử lý", nút "Đóng" và "Ẩn đánh giá". Đánh giá đã bị ẩn thì thay nút ẩn bằng
// dòng "Đánh giá này đã bị ẩn. Người ẩn: ... Lý do: ..." đặt thành khối riêng trên hàng nút (lý do có thể dài 255 ký
// tự). chiTiet là dữ liệu máy chủ trả khi mở hộp (POST /api/quan-tri/danh-gia/:id/xem-chi-tiet).
import { dinhDangNgay } from '../../../../utils/dinhDang.js'
import { chuDaAn, chuNoiDungLucBaoCao } from '../../../../utils/quanTriBaoCao.js'
import KhungHopBaoCao from './KhungHopBaoCao.jsx'
import BangCacBaoCao from './BangCacBaoCao.jsx'

function HopChiTietDanhGia({ chiTiet, onDong, onAn }) {
  const { danh_gia: danhGia, cac_phieu: cacPhieu } = chiTiet

  return (
    <KhungHopBaoCao
      tieuDe="Chi tiết đánh giá bị báo cáo"
      thongTin={[
        ['Khóa học', chiTiet.ten_khoa_hoc],
        ['Người viết', chiTiet.nguoi_viet],
      ]}
      onDong={onDong}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong}>
            Đóng
          </button>
          {!danhGia.bi_an && (
            <button type="button" className="nut-dam nguy-hiem" onClick={onAn}>
              Ẩn đánh giá
            </button>
          )}
        </>
      }
    >
      <div className="qtbcdg-hien-tai">
        <div className="qtbc-nhan-muc">Đánh giá hiện tại</div>
        <div className="qtbcdg-dong-sao">
          <span className="qtbcdg-sao" role="img" aria-label={`${danhGia.so_sao} sao`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={i <= danhGia.so_sao ? 'sang' : undefined}>
                ★
              </span>
            ))}
          </span>
          <span className="qtbcdg-ngay-viet">{dinhDangNgay(danhGia.ngay_tao)}</span>
          {danhGia.da_sua && <span className="qtbcdg-da-sua">Đã sửa sau khi bị báo cáo</span>}
        </div>
        {danhGia.nhan_xet && <p>{danhGia.nhan_xet}</p>}
      </div>

      <div className="qtbc-nhan-muc">Các báo cáo ({cacPhieu.length})</div>
      <BangCacBaoCao
        cacPhieu={cacPhieu}
        dongPhu={(p) => (p.khac_hien_tai ? chuNoiDungLucBaoCao(p.so_sao_luc_bao_cao, p.nhan_xet_luc_bao_cao) : null)}
      />
      {danhGia.bi_an && <p className="qtbcdg-da-an">{chuDaAn(danhGia.nguoi_an, danhGia.ly_do_an)}</p>}
    </KhungHopBaoCao>
  )
}

export default HopChiTietDanhGia
