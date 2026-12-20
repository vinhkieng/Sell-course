// Trang Đổi mật khẩu, địa chỉ /doi-mat-khau
// Hai bước (Phần 5 mục 5.3, 5.4), cả ba vai trò. Khung và kiểu ô như trang đăng nhập, không có màn thiết kế riêng.
// Tải lại trang thì về bước 1; máy chủ tự kiểm đã qua bước 1 chưa, trang không tự quyết.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { doiMatKhau, kiemTraMatKhauHienTai } from '../../../api/doiMatKhau.js'
import { kiemTraMatKhauMoi } from '../../../utils/kiemTraHoSo.js'
import KhungTaiKhoan, { DongBao } from '../../../components/khung_trang/KhungTaiKhoan.jsx'
import ONhapChung from '../../../components/bieu_mau/ONhapChung.jsx'

const RONG = { mat_khau_hien_tai: '', mat_khau_moi: '', xac_nhan: '' }
const sauSo = (chu) => chu.replace(/\D/g, '').slice(0, 6)

function TrangDoiMatKhau() {
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const [buoc, setBuoc] = useState(1)
  const [form, setForm] = useState(RONG)
  const [loi, setLoi] = useState({})
  const [loiMayChu, setLoiMayChu] = useState('')
  const [dangGui, setDangGui] = useState(false)

  // Các thuộc tính chung của một ô mật khẩu
  const oMatKhau = (ten) => ({
    type: 'password',
    inputMode: 'numeric',
    loi: loi[ten],
    value: form[ten],
    onChange: (e) => setForm((cu) => ({ ...cu, [ten]: sauSo(e.target.value) })),
  })

  async function gui(e) {
    e.preventDefault()
    let loiTruoc = {}
    if (buoc === 2) loiTruoc = kiemTraMatKhauMoi(form)
    else if (!form.mat_khau_hien_tai) loiTruoc = { mat_khau_hien_tai: 'Vui lòng nhập mật khẩu' }
    setLoi(loiTruoc)
    setLoiMayChu('')
    if (Object.keys(loiTruoc).length > 0) return

    setDangGui(true)
    try {
      if (buoc === 1) {
        await kiemTraMatKhauHienTai(form.mat_khau_hien_tai)
        setForm(RONG)
        setBuoc(2)
      } else {
        await doiMatKhau({ mat_khau_moi: form.mat_khau_moi, xac_nhan: form.xac_nhan })
        hienThongBao('Đổi mật khẩu thành công')
        navigate('/', { replace: true })
      }
    } catch (loiGoi) {
      if (loiGoi.ma === 'HET_LUOT_DOI_MAT_KHAU') {
        setForm(RONG)
        setBuoc(1)
      }
      if (Object.keys(loiGoi.cacO).length > 0) setLoi(loiGoi.cacO)
      else setLoiMayChu(loiGoi.message)
    } finally {
      setDangGui(false)
    }
  }

  return (
    <KhungTaiKhoan cauLon="Giữ tài khoản an toàn." cauNho="Mật khẩu mới gồm đúng 6 chữ số.">
      {/* key: sang bước khác thì ô là ô mới, trình duyệt không điền lẫn mật khẩu cũ vào ô mật khẩu mới */}
      <form key={buoc} className="tk-bieu-mau" onSubmit={gui} noValidate>
        <div>
          <h1>Đổi mật khẩu</h1>
        </div>

        {buoc === 1 ? (
          <>
            <ONhapChung
              nhan="Mật khẩu hiện tại"
              placeholder="Mật khẩu hiện tại"
              autoComplete="current-password"
              {...oMatKhau('mat_khau_hien_tai')}
            />
            <p className="tk-goi-y tk-goi-y-dong">Quên mật khẩu hiện tại? Hãy đăng xuất rồi chọn Quên mật khẩu.</p>
          </>
        ) : (
          <>
            <ONhapChung
              nhan="Mật khẩu mới"
              goiY="Mật khẩu gồm 6 chữ số"
              placeholder="Mật khẩu mới"
              autoComplete="new-password"
              {...oMatKhau('mat_khau_moi')}
            />
            <ONhapChung
              nhan="Xác nhận mật khẩu mới"
              placeholder="Nhập lại mật khẩu mới"
              autoComplete="new-password"
              {...oMatKhau('xac_nhan')}
            />
          </>
        )}

        {loiMayChu && <DongBao loai="loi">{loiMayChu}</DongBao>}
        <button type="submit" className="tk-nut" disabled={dangGui}>
          {buoc === 1 ? 'Tiếp tục' : 'Đổi mật khẩu'}
        </button>
        <div className="tk-chuyen">
          <Link to="/ho-so">Quay lại hồ sơ</Link>
        </div>
      </form>
    </KhungTaiKhoan>
  )
}

export default TrangDoiMatKhau
