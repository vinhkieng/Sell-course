// Phần của trang Hồ sơ cá nhân: khung "Thông tin nhận tiền" ở đầu mục Rút tiền
// Phần 17 mục 17.4, theo thiet_ke/ho_so/ho_so_nguoi_cung_cap.html và thiet_ke/vi_rut_tien/. Ba ô cùng có hoặc cùng trống
// (xóa trắng cả ba rồi lưu thì xóa thông tin). Thiếu ô: dòng đỏ ngay trên nút "Lưu thông tin", ô trống viền đỏ (câu U2).
// Tên chủ tài khoản đổi in hoa không dấu ngay khi gõ, chờ bộ gõ tiếng Việt ghép dấu xong mới đổi (câu U3).
// Ô giữ chữ đang gõ: chỉ lấy giá trị từ máy chủ lúc mục vừa hiện, đổi trang lịch sử không ghi đè.
import { useState } from 'react'
import { useThongBao } from '../../../../../../hooks/useThongBao.js'
import { luuThongTinNhanTien } from '../../../../../../api/viRutTien.js'
import { doiTenChuTaiKhoan, kiemTraThongTinNhanTien, THIEU_O_NHAN_TIEN } from '../../../../../../utils/viRutTien.js'
import ONhapChung from '../../../../../../components/bieu_mau/ONhapChung.jsx'
import ChonNganHang from './ChonNganHang.jsx'

const thanhForm = (thongTin) => ({
  ten_ngan_hang: thongTin?.ten_ngan_hang ?? '',
  so_tai_khoan: thongTin?.so_tai_khoan ?? '',
  chu_tai_khoan: thongTin?.chu_tai_khoan ?? '',
})

function KhungThongTinNhanTien({ thongTinDaLuu, onDaLuu }) {
  const hienThongBao = useThongBao()
  const [form, setForm] = useState(() => thanhForm(thongTinDaLuu))
  const [loi, setLoi] = useState({})
  const [dangLuu, setDangLuu] = useState(false)

  const datO = (ten, giaTri) => {
    setForm((cu) => ({ ...cu, [ten]: giaTri }))
    setLoi({})
  }

  // Đang ghép dấu (isComposing) thì giữ nguyên chữ của bộ gõ, ghép xong (compositionend) mới đổi
  const doiTen = (e) => datO('chu_tai_khoan', e.nativeEvent.isComposing ? e.target.value : doiTenChuTaiKhoan(e.target.value))

  async function luu(e) {
    e.preventDefault()
    const loiTruoc = kiemTraThongTinNhanTien(form)
    setLoi(loiTruoc)
    if (Object.keys(loiTruoc).length > 0) return

    setDangLuu(true)
    try {
      const { thong_tin_nhan_tien: daLuu } = await luuThongTinNhanTien({
        ten_ngan_hang: form.ten_ngan_hang || null,
        so_tai_khoan: form.so_tai_khoan.trim() || null,
        chu_tai_khoan: form.chu_tai_khoan.trim() || null,
      })
      setForm(thanhForm(daLuu))
      onDaLuu(daLuu)
      hienThongBao('Đã lưu thông tin nhận tiền')
    } catch (loiGoi) {
      setLoi(loiGoi.cacO)
      // Câu "Vui lòng nhập đủ..." và lỗi số tài khoản đã có chỗ hiện; lỗi khác (câu chung, mất kết nối) hiện ô thông báo
      if (loiGoi.message !== THIEU_O_NHAN_TIEN && !loiGoi.cacO.so_tai_khoan) hienThongBao(loiGoi.message, 'loi')
    } finally {
      setDangLuu(false)
    }
  }

  const thieuO = Object.values(loi).includes(THIEU_O_NHAN_TIEN)
  const loiSoTaiKhoan = loi.so_tai_khoan === THIEU_O_NHAN_TIEN ? undefined : loi.so_tai_khoan

  return (
    <form className="rt-khung" onSubmit={luu} noValidate>
      <b className="rt-tieu-de">Thông tin nhận tiền</b>
      <div className="rt-cac-o">
        <ChonNganHang
          giaTri={form.ten_ngan_hang}
          onChon={(nganHang) => datO('ten_ngan_hang', nganHang)}
          coLoi={Boolean(loi.ten_ngan_hang)}
        />
        <ONhapChung
          nhan="Số tài khoản"
          placeholder="Số tài khoản"
          inputMode="numeric"
          autoComplete="off"
          value={form.so_tai_khoan}
          onChange={(e) => datO('so_tai_khoan', e.target.value)}
          loi={loiSoTaiKhoan}
          vienLoi={Boolean(loi.so_tai_khoan)}
        />
        <ONhapChung
          nhan="Tên chủ tài khoản"
          placeholder="Tên chủ tài khoản"
          autoComplete="off"
          value={form.chu_tai_khoan}
          onChange={doiTen}
          onCompositionEnd={(e) => datO('chu_tai_khoan', doiTenChuTaiKhoan(e.target.value))}
          vienLoi={Boolean(loi.chu_tai_khoan)}
        />
      </div>
      {thieuO && <p className="rt-loi-chung">{THIEU_O_NHAN_TIEN}</p>}
      <div>
        <button type="submit" className="hs-nut-chinh" disabled={dangLuu}>
          Lưu thông tin
        </button>
      </div>
    </form>
  )
}

export default KhungThongTinNhanTien
