// Phần của trang Danh sách khóa học: ô "Sắp xếp" (menu xổ 5 cách sắp) cạnh dòng "Hiển thị N khóa học".
// Theo .sd của thiet_ke/danh_sach_khoa_hoc/; thiết kế mở khi rê chuột, trang thật mở khi bấm (điện thoại không rê
// chuột được), bấm ra ngoài hoặc phím Esc thì đóng (kế hoạch Phần 10 câu U4).
import { useEffect, useRef, useState } from 'react'
import { CAC_CACH_SAP_XEP } from '../../../../utils/danhSachKhoaHoc.js'

function ChonSapXep({ giaTri, onChon }) {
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

  const chuDangChon = CAC_CACH_SAP_XEP.find(([ma]) => ma === giaTri)?.[1]

  return (
    <div className="dsk-sap-xep">
      <span id="dsk-nhan-sap-xep">Sắp xếp</span>
      <div className="dsk-sap-xep-khung" ref={khung}>
        <button
          type="button"
          className="dsk-sap-xep-nut"
          aria-haspopup="listbox"
          aria-expanded={mo}
          aria-labelledby="dsk-nhan-sap-xep"
          onClick={() => setMo(!mo)}
        >
          <span>{chuDangChon}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        {mo && (
          <ul className="dsk-sap-xep-menu" role="listbox" aria-labelledby="dsk-nhan-sap-xep">
            {CAC_CACH_SAP_XEP.map(([ma, chu]) => (
              <li key={ma} role="option" aria-selected={ma === giaTri}>
                <button
                  type="button"
                  className={ma === giaTri ? 'dang-chon' : undefined}
                  onClick={() => {
                    setMo(false)
                    if (ma !== giaTri) onChon(ma)
                  }}
                >
                  {chu}
                  {ma === giaTri && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default ChonSapXep
