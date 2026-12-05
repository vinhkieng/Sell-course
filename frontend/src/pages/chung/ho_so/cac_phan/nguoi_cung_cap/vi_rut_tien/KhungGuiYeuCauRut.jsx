// Phần của trang Hồ sơ cá nhân: khung "Rút tiền" (gửi yêu cầu rút) trong mục Rút tiền
// Phần 17 mục 17.5, theo thiet_ke/vi_rut_tien/ (thieu_thong_tin_nhan_tien, rut_qua_so_du, dang_co_yeu_cau_cho, da_gui_yeu_cau).
// Đang có yêu cầu chờ hoặc chưa đủ 100.000đ có thể rút: ô nhập, "Rút tối đa", "Gửi yêu cầu" mờ ngay khi mở trang, dòng xám
// dưới nút (câu U9). Các lỗi còn lại chữ đỏ dưới ô số tiền khi bấm "Gửi yêu cầu". Gửi xong: dòng xanh ở lại tới khi tải lại
// hoặc rời trang, ô số tiền xóa trắng (câu U8), mục Rút tiền và mục Ví tải lại.
import { useState } from 'react'
import { useThongBao } from '../../../../../../hooks/useThongBao.js'
import { guiYeuCauRut } from '../../../../../../api/viRutTien.js'
import { dinhDangTien } from '../../../../../../utils/dinhDang.js'
import { dinhDangSoTienNhap, docSoTienNhap, dongKhoaRut, kiemTraSoTienRut } from '../../../../../../utils/viRutTien.js'

function KhungGuiYeuCauRut({ coTheRut, coYeuCauCho, coThongTin, onCanTaiLai }) {
  const hienThongBao = useThongBao()
  const [soTienNhap, setSoTienNhap] = useState('')
  const [loi, setLoi] = useState('')
  const [daGui, setDaGui] = useState(false)
  const [dangGui, setDangGui] = useState(false)

  const dongKhoa = dongKhoaRut({ coYeuCauCho, coTheRut })
  const khoa = Boolean(dongKhoa)

  const nhap = (giaTri) => {
    setSoTienNhap(dinhDangSoTienNhap(giaTri))
    setLoi('')
  }

  async function gui(e) {
    e.preventDefault()
    const soTien = docSoTienNhap(soTienNhap)
    const loiTruoc = kiemTraSoTienRut({ coThongTin, coTheRut, soTien })
    setLoi(loiTruoc)
    if (loiTruoc) return

    setDangGui(true)
    try {
      await guiYeuCauRut(soTien)
      setSoTienNhap('')
      setDaGui(true)
      onCanTaiLai()
    } catch (loiGoi) {
      if (loiGoi.cacO.so_tien) {
        setLoi(loiGoi.cacO.so_tien)
      } else {
        // Ví đã đổi ở nơi khác (thẻ khác vừa gửi, tiền vừa đổi): báo rồi tải lại để hiện đúng trạng thái
        hienThongBao(loiGoi.message, 'loi')
        onCanTaiLai()
      }
    } finally {
      setDangGui(false)
    }
  }

  return (
    <form className="rt-khung" onSubmit={gui} noValidate>
      <b className="rt-tieu-de">Rút tiền</b>
      {daGui && (
        <div className="rt-da-gui" role="status">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
          Đã gửi yêu cầu rút tiền. Số tiền được giữ lại ở mục Đang chờ duyệt rút.
        </div>
      )}
      <div className="rt-co-the-rut">
        Số tiền có thể rút: <b>{dinhDangTien(coTheRut)}</b>
      </div>
      <div className={`tk-o${loi ? ' co-loi' : ''}`}>
        <label htmlFor="rt-so-tien">Số tiền muốn rút</label>
        <div className="rt-hang-so-tien">
          <input
            id="rt-so-tien"
            className="tk-o-nhap"
            placeholder="Tối thiểu 100.000đ"
            inputMode="numeric"
            autoComplete="off"
            value={soTienNhap}
            onChange={(e) => nhap(e.target.value)}
            disabled={khoa}
          />
          <button
            type="button"
            className="rt-rut-toi-da"
            disabled={khoa}
            onClick={() => nhap(String(Math.max(coTheRut, 0)))}
          >
            Rút tối đa
          </button>
        </div>
        {loi && <span className="tk-goi-y loi">{loi}</span>}
      </div>
      <div className="rt-o-nut">
        <button type="submit" className="hs-nut-chinh" disabled={khoa || dangGui}>
          Gửi yêu cầu
        </button>
        {dongKhoa && <span className="rt-dong-xam">{dongKhoa}</span>}
      </div>
    </form>
  )
}

export default KhungGuiYeuCauRut
