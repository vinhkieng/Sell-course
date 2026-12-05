// Phần của trang chi tiết khóa học: hàng 5 ngôi sao để chấm khi viết hoặc sửa đánh giá
// Phần 16 mục 16.5, theo .sr của thiet_ke/chi_tiet_khoa_hoc/da_mua.html: rê chuột tô tới sao đang rê, bấm thì chọn.
import { useState } from 'react'
import { DUONG_SAO } from '../HangSao.jsx'

// giaTri: số sao đang chọn (0 là chưa chọn); tat: đang mờ, không bấm được
function ChonSao({ giaTri, onChon, tat = false }) {
  const [dangRe, setDangRe] = useState(0)
  const soTo = dangRe || giaTri
  return (
    <div className="ctk-chon-sao" role="radiogroup" aria-label="Chọn số sao" onMouseLeave={() => setDangRe(0)}>
      {[1, 2, 3, 4, 5].map((so) => (
        <button
          key={so}
          type="button"
          role="radio"
          aria-checked={giaTri === so}
          aria-label={`${so} sao`}
          className={so <= soTo ? 'to' : ''}
          disabled={tat}
          onMouseEnter={() => setDangRe(so)}
          onClick={() => onChon(so)}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d={DUONG_SAO} />
          </svg>
        </button>
      ))}
    </div>
  )
}

export default ChonSao
