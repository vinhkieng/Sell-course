// Trang Đổi Gmail, địa chỉ /doi-gmail
// Hai bước (Phần 5 mục 5.3, 5.4), cả ba vai trò. Khung và kiểu ô như trang đăng nhập, không có màn thiết kế riêng.
// Đang ở bước nào do máy chủ nhớ, nên tải lại trang vẫn ở đúng bước; "Quay lại hồ sơ" thì hủy, lần sau làm từ đầu.
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { useDemNguoc } from '../../../hooks/useDemNguoc.js'
import { doiGmail, guiMaGmailCu, huyDoiGmail, xacNhanGmailCu, xemLuotDoiGmail } from '../../../api/doiGmail.js'
import { kiemTraGmail } from '../../../utils/kiemTraDangKy.js'
import KhungTaiKhoan, { DongBao } from '../../../components/khung_trang/KhungTaiKhoan.jsx'
import ONhapChung from '../../../components/bieu_mau/ONhapChung.jsx'
import KhoiCho from '../../../components/cho_tai/KhoiCho.jsx'

const hetDemLuc = (giay) => Date.now() + giay * 1000

function TrangDoiGmail() {
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  // { buoc, da_gui_ma, gmail_che, het_dem_luc }; null: đang tải hoặc tải lỗi (khi đó có loiMayChu)
  const [luot, setLuot] = useState(null)
  const [ma, setMa] = useState('')
  const [gmail, setGmail] = useState('')
  const [loiO, setLoiO] = useState('') // chữ đỏ dưới ô đang hiện (ô mã hoặc ô Gmail mới)
  const [loiMayChu, setLoiMayChu] = useState('')
  const [daGui, setDaGui] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const conLai = useDemNguoc(luot?.het_dem_luc ?? 0)

  const nhanLuot = (kq) => setLuot({ ...kq, het_dem_luc: hetDemLuc(kq.giay_cho_gui_lai) })

  useEffect(() => {
    xemLuotDoiGmail().then(nhanLuot, (loi) => setLoiMayChu(loi.message))
  }, [])

  function xoaDongBao() {
    setLoiO('')
    setLoiMayChu('')
    setDaGui('')
  }

  async function guiMa() {
    xoaDongBao()
    setDangGui(true)
    try {
      const kq = await guiMaGmailCu()
      nhanLuot(kq)
      setMa('')
      setDaGui(`Đã gửi mã mới tới Gmail ${kq.gmail_che}.`)
    } catch (loi) {
      // Bấm sớm: máy chủ trả số giây còn lại, đếm ngược theo số đó
      const giay = loi.them.giay_cho_gui_lai
      if (giay) setLuot((cu) => ({ ...cu, het_dem_luc: hetDemLuc(giay) }))
      setLoiMayChu(loi.message)
    } finally {
      setDangGui(false)
    }
  }

  async function gui(e) {
    e.preventDefault()
    if (luot.buoc === 1 && !luot.da_gui_ma) return guiMa()

    xoaDongBao()
    const loiTruoc = luot.buoc === 2 && kiemTraGmail(gmail)
    if (loiTruoc) return setLoiO(loiTruoc)

    setDangGui(true)
    try {
      if (luot.buoc === 1) {
        await xacNhanGmailCu(ma)
        setLuot((cu) => ({ ...cu, buoc: 2 }))
      } else {
        await doiGmail(gmail)
        hienThongBao('Đổi Gmail thành công')
        navigate('/', { replace: true })
      }
    } catch (loi) {
      if (loi.ma === 'HET_LUOT_DOI_GMAIL') {
        setLuot((cu) => ({ ...cu, buoc: 1, da_gui_ma: false }))
        setMa('')
      }
      const loiDuoiO = loi.cacO.ma ?? loi.cacO.gmail
      if (loiDuoiO) setLoiO(loiDuoiO)
      else setLoiMayChu(loi.message)
    } finally {
      setDangGui(false)
    }
  }

  const dongBao = loiMayChu && <DongBao loai="loi">{loiMayChu}</DongBao>
  // Hủy lỗi thì lượt tự hết hạn sau 10 phút nên không cần báo
  const quayLai = (
    <div className="tk-chuyen">
      <Link to="/ho-so" onClick={() => huyDoiGmail().catch(() => {})}>Quay lại hồ sơ</Link>
    </div>
  )

  let noiDung
  if (!luot) {
    noiDung = (
      <div className="tk-bieu-mau" aria-busy={!loiMayChu}>
        <h1>Đổi Gmail</h1>
        {dongBao || (
          <>
            <KhoiCho rong="90%" cao={40} />
            <KhoiCho cao={54} bo={999} />
          </>
        )}
        {quayLai}
      </div>
    )
  } else if (luot.buoc === 2) {
    noiDung = (
      <form key="buoc-2" className="tk-bieu-mau" onSubmit={gui} noValidate>
        <div>
          <h1>Đổi Gmail</h1>
          <p className="tk-the-mo-ta">Nhập Gmail mới cho tài khoản.</p>
        </div>
        <ONhapChung
          nhan="Gmail mới"
          loi={loiO}
          type="email"
          autoComplete="email"
          placeholder="ten@gmail.com"
          value={gmail}
          onChange={(e) => setGmail(e.target.value)}
        />
        {dongBao}
        <button type="submit" className="tk-nut" disabled={dangGui}>Đổi Gmail</button>
        {quayLai}
      </form>
    )
  } else {
    noiDung = (
      <form key="buoc-1" className="tk-bieu-mau" onSubmit={gui} noValidate>
        <div>
          <h1>Đổi Gmail</h1>
          <p className="tk-the-mo-ta">
            Chúng tôi sẽ gửi mã gồm 6 chữ số tới Gmail hiện tại {luot.gmail_che}.
          </p>
        </div>
        {luot.da_gui_ma && (
          <ONhapChung
            nhan="Mã xác nhận"
            loi={loiO}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Nhập mã gồm 6 chữ số"
            value={ma}
            onChange={(e) => setMa(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
        )}
        {daGui && <DongBao loai="xanh">{daGui}</DongBao>}
        {dongBao}
        {luot.da_gui_ma ? (
          <>
            <button type="submit" className="tk-nut" disabled={ma.length < 6 || dangGui}>Tiếp tục</button>
            <div className="tk-chuyen">
              Chưa nhận được mã?{' '}
              {conLai > 0 ? (
                <span className="tk-cho" aria-disabled="true">
                  Gửi lại mã (<b>{conLai}s</b>)
                </span>
              ) : (
                <button type="button" onClick={guiMa} disabled={dangGui}>Gửi lại mã</button>
              )}
            </div>
          </>
        ) : (
          // Vừa hủy rồi mở lại thì vẫn phải chờ đủ 60 giây từ lần gửi trước
          <button type="submit" className="tk-nut" disabled={conLai > 0 || dangGui}>
            {conLai > 0 ? `Gửi mã (${conLai}s)` : 'Gửi mã'}
          </button>
        )}
        {quayLai}
      </form>
    )
  }

  return (
    <KhungTaiKhoan
      cauLon="Cập nhật Gmail của bạn."
      cauNho="Chúng tôi gửi mã tới Gmail hiện tại để bảo vệ tài khoản."
    >
      {noiDung}
    </KhungTaiKhoan>
  )
}

export default TrangDoiGmail
