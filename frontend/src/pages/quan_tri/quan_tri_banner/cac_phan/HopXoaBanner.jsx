// Phần của trang Banner trang chủ (khu quản trị): hộp hỏi lại "Xóa Banner N?"
// Mục 25.3: ảnh thu nhỏ của banner đó, dòng "Banner sẽ không còn hiện trên trang chủ.", nút "Hủy" và "Xóa".
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import AnhGiuCho from '../../../../components/anh/AnhGiuCho.jsx'

function HopXoaBanner({ soThuTu, banner, dangGui, onXoa, onDong }) {
  return (
    <HopThoai
      tieuDe={`Xóa Banner ${soThuTu}?`}
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="button" className="nut-dam nguy-hiem" onClick={onXoa} disabled={dangGui}>
            Xóa
          </button>
        </>
      }
    >
      <div className="qtbn-khung-anh qtbn-anh-hop">
        <AnhGiuCho src={banner.anh} alt={banner.chu_thay_the} />
      </div>
      <p>Banner sẽ không còn hiện trên trang chủ.</p>
    </HopThoai>
  )
}

export default HopXoaBanner
