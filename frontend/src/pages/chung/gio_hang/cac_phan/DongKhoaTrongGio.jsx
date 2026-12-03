// Phần của trang Giỏ hàng: một dòng khóa học trong danh sách
// Phần 12 mục 12.3, theo thiet_ke/gio_hang/gio_hang_co_khoa_khong_con_ban.html: ô tích, ảnh, tên khóa,
// "Người cung cấp: họ tên", "N bài học", giá bán hiện tại, nút "Xóa".
// Khóa không còn bán, đã sở hữu: dòng mờ, không tích được, có nhãn; giá khóa không còn bán bị gạch.
// Tên và ảnh mở trang chi tiết với khóa mua được và đã sở hữu; khóa không còn bán không bấm được (kế hoạch câu U6).
// Chưa có ảnh bìa thì khối trang trí 4 kiểu theo id khóa (câu U10).
import { Link } from 'react-router-dom'
import { dinhDangSo, dinhDangTien, tenCongKhai } from '../../../../utils/dinhDang.js'
import { duongAnhBia } from '../../../../utils/quanLyKhoaHoc.js'
import { TINH_TRANG } from '../../../../utils/gioHang.js'
import AnhGiuCho from '../../../../components/hien_thi/AnhGiuCho.jsx'

const NHAN = {
  [TINH_TRANG.KHONG_CON_BAN]: ['Không còn bán', 'khong-ban'],
  [TINH_TRANG.DA_SO_HUU]: ['Bạn đã sở hữu khóa học này', 'so-huu'],
}

function DongKhoaTrongGio({ khoa, daChon, onChon, onXoa, dangGui }) {
  const muaDuoc = khoa.tinh_trang === TINH_TRANG.MUA_DUOC
  const nhan = NHAN[khoa.tinh_trang]
  const coLienKet = khoa.tinh_trang !== TINH_TRANG.KHONG_CON_BAN
  const duongKhoa = `/khoa-hoc/${khoa.id}`

  const anh = khoa.anh_bia ? (
    <AnhGiuCho className="gh-bia" src={duongAnhBia(khoa.anh_bia)} alt="" />
  ) : (
    <div className={`gh-bia mac-dinh kieu-${khoa.id % 4}`} aria-hidden="true" />
  )

  return (
    <div className={`gh-dong${muaDuoc ? '' : ' mo'}`}>
      <input
        type="checkbox"
        aria-label="Chọn khóa học"
        checked={muaDuoc && daChon}
        disabled={!muaDuoc}
        onChange={() => onChon(khoa.id)}
      />
      {coLienKet ? (
        <Link to={duongKhoa} className="gh-o-bia" tabIndex={-1}>
          {anh}
        </Link>
      ) : (
        <div className="gh-o-bia">{anh}</div>
      )}
      <div className="gh-thong-tin">
        <div className="gh-chu">
          {coLienKet ? (
            <Link to={duongKhoa} className="gh-ten">
              {khoa.ten_khoa_hoc}
            </Link>
          ) : (
            <b className="gh-ten">{khoa.ten_khoa_hoc}</b>
          )}
          <span>Người cung cấp: {tenCongKhai(khoa.ho_ten_nguoi_cung_cap)}</span>
          <span>{dinhDangSo(khoa.so_bai)} bài học</span>
        </div>
        {nhan && <span className={`nhan gh-nhan ${nhan[1]}`}>{nhan[0]}</span>}
      </div>
      <div className="gh-gia-xoa">
        <b className={`gh-gia${nhan ? ` ${nhan[1]}` : ''}`}>{dinhDangTien(khoa.gia_ban)}</b>
        <button type="button" className="gh-nut-xoa" disabled={dangGui} onClick={() => onXoa(khoa.id)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" /></svg>
          Xóa
        </button>
      </div>
    </div>
  )
}

export default DongKhoaTrongGio
