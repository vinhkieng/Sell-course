// Hộp thoại dùng chung: lớp tối phủ trang, hộp trắng có tiêu đề, nội dung và hàng nút bên phải.
// Theo các hộp ở thiet_ke/quan_tri_danh_muc/. Bấm "Hủy", phím Esc hoặc bấm ra lớp tối đều gọi onDong,
// trừ khi đang gửi (dangGui) để không đóng giữa chừng.
// lon: hộp soạn rộng 960px, cách trên 40px (thiet_ke/quan_tri_chinh_sach/chinh_sach_sua_dieu.html, .dg.dgl).
// rong: hộp rộng 780px, phần giữa tự cuộn (hộp xem bài trắc nghiệm, thiet_ke/chi_tiet_khoa_hoc/chu_khoa_xem_bai_trac_nghiem.html).
// gon: kiểu hộp của thiet_ke/tao_khoa_hoc/ (tiêu đề 22px, hàng nút bên trái sát nội dung); không truyền tieuDe thì không có tiêu đề.
// nutX: nút ✕ tròn ở góc phải trên (thiet_ke/trac_nghiem/hoan_thanh.html). chiDongBangNut: phím Esc và bấm ra lớp tối
// không đóng hộp, chỉ nút trong hộp đóng được (hộp kết quả trắc nghiệm, kế hoạch Phần 15 câu U4, K5).
import { useEffect, useId } from 'react'
import './HopThoai.css'

function HopThoai({
  tieuDe,
  onDong,
  dangGui = false,
  gon = false,
  rong = false,
  lon = false,
  nutX = false,
  chiDongBangNut = false,
  cacNut,
  children,
}) {
  const dongNgoai = !dangGui && !chiDongBangNut
  const idTieuDe = useId()

  useEffect(() => {
    const bamPhim = (e) => {
      if (e.key === 'Escape' && dongNgoai) onDong()
    }
    document.addEventListener('keydown', bamPhim)
    return () => document.removeEventListener('keydown', bamPhim)
  }, [onDong, dongNgoai])

  return (
    <div
      className="hop-thoai-phu"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && dongNgoai) onDong()
      }}
    >
      <div
        className={`hop-thoai${gon ? ' gon' : ''}${rong ? ' rong' : ''}${lon ? ' lon' : ''}${nutX ? ' co-nut-x' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tieuDe ? idTieuDe : undefined}
      >
        {nutX && (
          <button type="button" className="hop-thoai-x" aria-label="Đóng" onClick={onDong} disabled={dangGui}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
          </button>
        )}
        {tieuDe && <h2 id={idTieuDe}>{tieuDe}</h2>}
        {children}
        <div className="hop-thoai-nut">{cacNut}</div>
      </div>
    </div>
  )
}

export default HopThoai
