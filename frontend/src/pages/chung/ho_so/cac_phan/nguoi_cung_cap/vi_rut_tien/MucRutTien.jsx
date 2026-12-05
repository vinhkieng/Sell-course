// Phần của trang Hồ sơ cá nhân: mục Rút tiền (chỉ người cung cấp thấy)
// Phần 17 mục 17.4 đến 17.6, theo thiet_ke/ho_so/ho_so_nguoi_cung_cap.html (#wd) và thiet_ke/vi_rut_tien/. Hai khung
// "Thông tin nhận tiền" và "Rút tiền" cạnh nhau (xếp chồng khi hẹp), bên dưới là bảng "Lịch sử yêu cầu".
// Một lần gọi GET /api/nguoi-cung-cap/rut-tien cho cả mục. Tải lần đầu: khung chờ; đổi trang lịch sử: giữ nội dung cũ mờ
// tới khi có trang mới (Phần chung C9). Gửi yêu cầu xong thì tải lại mục này và báo trang hồ sơ tải lại mục Ví.
import { useEffect, useRef, useState } from 'react'
import { useThongBao } from '../../../../../../hooks/useThongBao.js'
import { layRutTien } from '../../../../../../api/viRutTien.js'
import KhoiCho from '../../../../../../components/cho_tai/KhoiCho.jsx'
import KhungThongTinNhanTien from './KhungThongTinNhanTien.jsx'
import KhungGuiYeuCauRut from './KhungGuiYeuCauRut.jsx'
import BangLichSuYeuCau from './BangLichSuYeuCau.jsx'
import './MucRutTien.css'

// Khung chờ đúng hình dáng: hai khung cạnh nhau và vài dòng bảng
function ManChoRutTien() {
  return (
    <div className="cot-cho" aria-busy="true">
      <div className="rt-hai-khung">
        {[0, 1].map((i) => (
          <KhoiCho key={i} cao={300} bo={16} />
        ))}
      </div>
      <KhoiCho rong={160} cao={20} className="rt-cho-tieu-de" />
      {[0, 1, 2].map((i) => (
        <KhoiCho key={i} cao={40} />
      ))}
    </div>
  )
}

function MucRutTien({ onDaGuiYeuCau }) {
  const hienThongBao = useThongBao()
  const [trang, setTrang] = useState(1)
  // Tăng lên để tải lại cùng trang (sau khi gửi yêu cầu)
  const [lanTai, setLanTai] = useState(0)
  // null: đang tải lần đầu; false: tải lỗi
  const [duLieu, setDuLieu] = useState(null)
  const trangDaHien = useRef(null)
  const dangTaiMoi = Boolean(duLieu) && duLieu.trang !== trang

  useEffect(() => {
    let boQua = false
    layRutTien(trang).then(
      (kq) => {
        if (boQua) return
        trangDaHien.current = kq.trang
        setDuLieu(kq)
      },
      (loi) => {
        if (boQua) return
        setDuLieu((cu) => cu ?? false)
        if (trangDaHien.current !== null) setTrang(trangDaHien.current)
        hienThongBao(loi.message, 'loi')
      },
    )
    return () => {
      boQua = true
    }
  }, [trang, lanTai, hienThongBao])

  const taiLai = () => {
    setLanTai((n) => n + 1)
    onDaGuiYeuCau()
  }

  return (
    <section id="rut-tien" className="hop ho-so-muc">
      <h2>Rút tiền</h2>
      {duLieu === null && <ManChoRutTien />}
      {duLieu && (
        <div className="hien-dan">
          <div className="rt-hai-khung">
            <KhungThongTinNhanTien
              thongTinDaLuu={duLieu.thong_tin_nhan_tien}
              onDaLuu={(thongTin) => setDuLieu((cu) => ({ ...cu, thong_tin_nhan_tien: thongTin }))}
            />
            <KhungGuiYeuCauRut
              coTheRut={duLieu.co_the_rut}
              coYeuCauCho={duLieu.co_yeu_cau_cho}
              coThongTin={duLieu.thong_tin_nhan_tien !== null}
              onCanTaiLai={taiLai}
            />
          </div>
          <div className={dangTaiMoi ? 'dang-tai-moi' : undefined} inert={dangTaiMoi}>
            <BangLichSuYeuCau
              lichSu={duLieu.lich_su}
              tong={duLieu.tong}
              trang={duLieu.trang}
              onDoiTrang={setTrang}
            />
          </div>
        </div>
      )}
    </section>
  )
}

export default MucRutTien
