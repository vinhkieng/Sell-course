// Phần của trang chi tiết khóa học: khối "Chia sẻ khóa học"
// Phần 11 mục 11.3: ô chứa link (máy chủ dựng sẵn, có mã giới thiệu của chính người xem khi đã đăng nhập) và nút
// "Sao chép link"; chép xong đổi thành "Đã sao chép" trong 2 giây như nút ở hồ sơ (Phần 8).
import { useEffect, useRef, useState } from 'react'
import { saoChepChu } from '../../../../utils/saoChepChu.js'

const GIU_DA_SAO_CHEP_MS = 2000

function KhoiChiaSe({ link }) {
  const [daSaoChep, setDaSaoChep] = useState(false)
  const hen = useRef(null)
  useEffect(() => () => clearTimeout(hen.current), [])

  async function saoChep() {
    if (!(await saoChepChu(link))) return
    setDaSaoChep(true)
    clearTimeout(hen.current)
    hen.current = setTimeout(() => setDaSaoChep(false), GIU_DA_SAO_CHEP_MS)
  }

  return (
    <div className="hop ctk-chia-se">
      <div>
        <b className="ctk-chia-se-tieu-de">Chia sẻ khóa học</b>
        <div className="ctk-chia-se-phu">Gửi khóa học này cho bạn bè.</div>
      </div>
      <input
        className="ctk-chia-se-link"
        readOnly
        value={link}
        aria-label="Đường dẫn khóa học"
        onFocus={(e) => e.target.select()}
      />
      <div>
        <button type="button" className={`ctk-nut-sao-chep${daSaoChep ? ' da-chep' : ''}`} onClick={saoChep}>
          {daSaoChep && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
          )}
          {daSaoChep ? 'Đã sao chép' : 'Sao chép link'}
        </button>
      </div>
    </div>
  )
}

export default KhoiChiaSe
