// Phần của trang chi tiết khóa học: ô chọn xổ lý do trong khối "Thấy nội dung vi phạm?"
// Phần 16 mục 16.7, theo .rd của thiet_ke/chi_tiet_khoa_hoc/da_mua.html: chưa chọn thì hiện chữ mờ "Chọn lý do báo cáo".
// Thiết kế mở khi rê chuột; trang thật mở khi bấm, bấm ra ngoài hoặc phím Esc thì đóng (kế hoạch Phần 16 câu U1,
// giống ô "Sắp xếp" của Phần 10).
import { useEffect, useRef, useState } from 'react'
import { LY_DO_BAO_CAO_KHOA_HOC } from '../../../../../utils/danhGiaBaoCao.js'

// coLoi: viền đỏ khi đang báo "Hãy chọn lý do báo cáo"
function ChonLyDoBaoCao({ giaTri, onChon, coLoi = false, tat = false }) {
  const [mo, setMo] = useState(false)
  const khung = useRef(null)

  useEffect(() => {
    if (!mo) return undefined
    const dongKhiBamNgoai = (e) => {
      if (!khung.current?.contains(e.target)) setMo(false)
    }
    const dongKhiEsc = (e) => {
      if (e.key === 'Escape') setMo(false)
    }
    document.addEventListener('mousedown', dongKhiBamNgoai)
    document.addEventListener('keydown', dongKhiEsc)
    return () => {
      document.removeEventListener('mousedown', dongKhiBamNgoai)
      document.removeEventListener('keydown', dongKhiEsc)
    }
  }, [mo])

  return (
    <div className="ctk-chon-ly-do" ref={khung}>
      <button
        type="button"
        className={`ctk-chon-ly-do-nut${coLoi ? ' loi' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={mo}
        aria-label="Chọn lý do báo cáo"
        onClick={() => setMo(!mo)}
        disabled={tat}
      >
        <span className={giaTri ? '' : 'chu-mo'}>{giaTri || 'Chọn lý do báo cáo'}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {mo && (
        <ul className="ctk-chon-ly-do-menu" role="listbox" aria-label="Lý do báo cáo">
          {LY_DO_BAO_CAO_KHOA_HOC.map((lyDo) => (
            <li key={lyDo} role="option" aria-selected={lyDo === giaTri}>
              <button
                type="button"
                className={lyDo === giaTri ? 'dang-chon' : undefined}
                onClick={() => {
                  setMo(false)
                  onChon(lyDo)
                }}
              >
                {lyDo}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ChonLyDoBaoCao
