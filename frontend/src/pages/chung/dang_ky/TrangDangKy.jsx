// Trang Tạo tài khoản, địa chỉ /dang-ky
// Trang đăng ký /dang-ky (Phần 2), theo thiet_ke/dang_ky/.
// Khác thiết kế theo đặc tả 2.3: ô đồng ý mặc định không tích, vai trò mặc định chưa chọn, ô vai trò bấm thì mở
// (thiết kế mở khi rê chuột; kế hoạch Phần 18, dùng hook useDongKhiBamNgoai như ô chọn ngân hàng).
import { useCallback, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { useDongKhiBamNgoai } from '../../../hooks/useDongKhiBamNgoai.js'
import { dangKy } from '../../../api/dangKy.js'
import { kiemTraDangKy } from '../../../utils/kiemTraDangKy.js'
import { VAI_TRO } from '../../../constants/vaiTro.js'
import KhungTaiKhoan from '../../../components/khung_trang/KhungTaiKhoan.jsx'
import ONhapChung from '../../../components/bieu_mau/ONhapChung.jsx'
import './TrangDangKy.css'

const CHON_VAI_TRO = [
  [VAI_TRO.HOC_VIEN, 'Học viên', 'Tôi muốn mua và học khóa học'],
  [VAI_TRO.NGUOI_CUNG_CAP, 'Người cung cấp khóa học', 'Tôi muốn đăng khóa học và nhận doanh thu'],
]

// Chỉ giữ chữ số, tối đa 6 (Phần 2 mục 2.3)
const chiChuSo = (chu) => chu.replace(/\D/g, '').slice(0, 6)

function TrangDangKy() {
  const { nguoiDung, dangTai } = useAuth()
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const [form, setForm] = useState({
    ten_dang_nhap: '',
    gmail: '',
    mat_khau: '',
    xac_nhan_mat_khau: '',
    vai_tro: null,
    dong_y: false,
  })
  const [loi, setLoi] = useState({})
  const [dangGui, setDangGui] = useState(false)
  const [moVaiTro, setMoVaiTro] = useState(false)
  const oVaiTro = useRef(null)
  const dongVaiTro = useCallback(() => setMoVaiTro(false), [])
  useDongKhiBamNgoai(moVaiTro, dongVaiTro, oVaiTro)

  if (dangTai) return null
  // Người đã đăng nhập mở trang đăng ký thì về trang chủ (Phần 2 mục 2.1)
  if (nguoiDung) return <Navigate to="/" replace />

  const doi = (ten, giaTri) => setForm((cu) => ({ ...cu, [ten]: giaTri }))

  async function guiDangKy(e) {
    e.preventDefault()
    const loiTruoc = kiemTraDangKy(form)
    setLoi(loiTruoc)
    if (Object.keys(loiTruoc).length > 0) return

    setDangGui(true)
    try {
      await dangKy(form)
      hienThongBao('Đăng ký thành công, vui lòng đăng nhập.')
      navigate('/dang-nhap')
    } catch (loiMayChu) {
      if (Object.keys(loiMayChu.cacO).length > 0) setLoi(loiMayChu.cacO)
      else hienThongBao(loiMayChu.message, 'loi')
      setDangGui(false)
    }
  }

  const vaiTroDaChon = CHON_VAI_TRO.find(([so]) => so === form.vai_tro)

  return (
    <KhungTaiKhoan
      cauLon="Bắt đầu hành trình học của bạn."
      cauNho="Tạo tài khoản miễn phí và chọn khóa học đầu tiên của bạn."
    >
      
      <form className="trang-dang-ky" onSubmit={guiDangKy} noValidate>
        <div>
          <h1>Tạo tài khoản</h1>
          <p className="tk-the-mo-ta">Điền thông tin bên dưới để bắt đầu học.</p>
        </div>

        <ONhapChung
          nhan="Tên đăng nhập"
          loi={loi.ten_dang_nhap}
          goiY="4 đến 30 ký tự, chỉ gồm chữ không dấu và số, không có khoảng trắng, dấu hay ký tự đặc biệt"
          type="text"
          maxLength={30}
          autoCapitalize="none"
          autoComplete="username"
          placeholder="Chọn tên đăng nhập"
          value={form.ten_dang_nhap}
          onChange={(e) => doi('ten_dang_nhap', e.target.value)}
        />
        <ONhapChung
          nhan="Gmail"
          loi={loi.gmail}
          type="email"
          autoComplete="email"
          placeholder="ten@gmail.com"
          value={form.gmail}
          onChange={(e) => doi('gmail', e.target.value)}
        />
        <ONhapChung
          nhan="Mật khẩu"
          loi={loi.mat_khau}
          goiY="Mật khẩu gồm 6 chữ số"
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          placeholder="Tạo mật khẩu"
          value={form.mat_khau}
          onChange={(e) => doi('mat_khau', chiChuSo(e.target.value))}
        />
        <ONhapChung
          nhan="Xác nhận mật khẩu"
          loi={loi.xac_nhan_mat_khau}
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          value={form.xac_nhan_mat_khau}
          onChange={(e) => doi('xac_nhan_mat_khau', chiChuSo(e.target.value))}
        />

        <div className={`tk-o${loi.vai_tro ? ' co-loi' : ''}`}>
          <span id="tdk-nhan-vai-tro">Vai trò</span>
          {/* Bấm thì xổ danh sách, chọn xong, bấm ra ngoài hoặc phím Esc thì đóng (đặc tả 2.3, khác thiết kế xổ khi rê chuột) */}
          <div className="tdk-vai-tro" ref={oVaiTro}>
            <button
              type="button"
              className="tk-o-nhap tdk-vai-tro-hien"
              aria-haspopup="listbox"
              aria-expanded={moVaiTro}
              aria-labelledby="tdk-nhan-vai-tro"
              onClick={() => setMoVaiTro(!moVaiTro)}
            >
              {vaiTroDaChon ? vaiTroDaChon[1] : <span className="tdk-vai-tro-goi-y">Chọn vai trò của bạn</span>}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            {moVaiTro && (
              <ul className="tdk-vai-tro-xo" role="listbox" aria-labelledby="tdk-nhan-vai-tro">
                {CHON_VAI_TRO.map(([so, ten, moTa]) => (
                  <li key={so} role="option" aria-selected={form.vai_tro === so}>
                    <button
                      type="button"
                      className={form.vai_tro === so ? 'da-chon' : undefined}
                      onClick={() => {
                        doi('vai_tro', so)
                        dongVaiTro()
                      }}
                    >
                      <b>{ten}</b>
                      <span>{moTa}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {loi.vai_tro && <span className="tk-goi-y loi">{loi.vai_tro}</span>}
        </div>

        <div className="tdk-dong-y">
          <label>
            <input type="checkbox" checked={form.dong_y} onChange={(e) => doi('dong_y', e.target.checked)} />
            <span>
              Tôi đã đọc và đồng ý với{' '}
              <a href="/chinh-sach" target="_blank" rel="noopener">Chính sách và điều khoản</a> của AVA
            </span>
          </label>
          {loi.dong_y && <span className="tk-goi-y loi">{loi.dong_y}</span>}
        </div>

        <button type="submit" className="tk-nut" disabled={dangGui}>Đăng ký</button>
        <div className="tk-chuyen">
          Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link>
        </div>
      </form>
    </KhungTaiKhoan>
  )
}

export default TrangDangKy
