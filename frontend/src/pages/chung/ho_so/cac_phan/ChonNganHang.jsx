// Phần của trang Hồ sơ cá nhân: ô chọn "Ngân hàng" trong khung "Thông tin nhận tiền" (mục Rút tiền)
// Phần 17 mục 17.4, theo .bk của thiet_ke/ho_so/ho_so_nguoi_cung_cap.html. Thiết kế mở khi rê chuột, trang thật mở khi
// bấm như ô "Sắp xếp" ở Phần 10; bấm ra ngoài hoặc phím Esc thì đóng. Dòng đầu "Chọn ngân hàng" để bỏ chọn (câu U1).
import { useEffect, useRef, useState } from 'react'
import { CAC_NGAN_HANG } from '../../../../constants/nganHang.js'

function ChonNganHang({ giaTri, onChon, coLoi }) {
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

  const chon = (nganHang) => {
    setMo(false)
    onChon(nganHang)
  }

  return (
    <div className={`tk-o${coLoi ? ' co-loi' : ''}`}>
      <span id="rt-nhan-ngan-hang">Ngân hàng</span>
      <div className="rt-ngan-hang" ref={khung}>
        <button
          type="button"
          className="tk-o-nhap rt-ngan-hang-nut"
          aria-haspopup="listbox"
          aria-expanded={mo}
          aria-labelledby="rt-nhan-ngan-hang"
          onClick={() => setMo(!mo)}
        >
          <span className={giaTri ? undefined : 'rt-chu-mo'}>{giaTri || 'Chọn ngân hàng'}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        {mo && (
          <ul className="rt-ngan-hang-menu" role="listbox" aria-labelledby="rt-nhan-ngan-hang">
            {['', ...CAC_NGAN_HANG].map((nganHang) => (
              <li key={nganHang || 'bo-chon'} role="option" aria-selected={nganHang === giaTri}>
                <button
                  type="button"
                  className={`${nganHang === giaTri ? 'dang-chon' : ''}${nganHang ? '' : ' rt-chu-mo'}`}
                  onClick={() => chon(nganHang)}
                >
                  {nganHang || 'Chọn ngân hàng'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default ChonNganHang
