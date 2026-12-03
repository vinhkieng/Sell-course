// Phần của trang Trang chủ: khối banner ở đầu trang
// Phần 9 mục 9.3: mỗi banner là nguyên một ảnh (chữ và nút vẽ sẵn trong ảnh), bấm cả banner thì mở địa chỉ của nó.
// Cứ 5 giây chuyển banner kế (mờ dần), rê chuột thì tạm dừng; chấm tròn để nhảy tới banner, bấm chấm thì đếm lại
// 5 giây; 1 banner thì không có chấm, không tự chuyển; danh sách rỗng hoặc lỗi thì ẩn cả khối.
// Lúc đang tải vẽ sẵn khung 3:1 và hàng chấm để trang không bị đẩy xuống khi banner về (Phần chung C9).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { layBanner } from '../../../../api/trangChu.js'
import AnhGiuCho from '../../../../components/hien_thi/AnhGiuCho.jsx'
import './KhoiBanner.css'

const CHUYEN_SAU_MS = 5000

function KhoiBanner() {
  const [cacBanner, setCacBanner] = useState(null) // null: đang tải
  const [dangHien, setDangHien] = useState(0)
  const [tamDung, setTamDung] = useState(false)
  // Tăng lên mỗi lần bấm chấm để hẹn giờ chạy lại từ đầu
  const [lanBamCham, setLanBamCham] = useState(0)

  useEffect(() => {
    layBanner().then(
      (kq) => setCacBanner(kq.cac_banner),
      () => setCacBanner([]),
    )
  }, [])

  const soBanner = cacBanner?.length ?? 0
  useEffect(() => {
    if (soBanner < 2 || tamDung) return undefined
    const hen = setInterval(() => setDangHien((i) => (i + 1) % soBanner), CHUYEN_SAU_MS)
    return () => clearInterval(hen)
  }, [soBanner, tamDung, lanBamCham])

  if (!cacBanner) {
    return (
      <section className="khoi-banner" aria-hidden="true">
        <div className="kb-khung" />
        <div className="kb-cac-cham" />
      </section>
    )
  }
  if (soBanner === 0) return null

  // Chỉ chuột mới tạm dừng; chạm trên điện thoại cũng sinh sự kiện "rê vào" nhưng không có "rời ra"
  const doiTamDung = (giaTri) => (e) => {
    if (e.pointerType === 'mouse') setTamDung(giaTri)
  }

  return (
    <section className="khoi-banner">
      <div className="kb-khung" onPointerEnter={doiTamDung(true)} onPointerLeave={doiTamDung(false)}>
        {cacBanner.map((banner, i) => (
          <Link
            key={i}
            to={banner.duong_dan}
            className={`kb-banner${i === dangHien ? ' dang-hien' : ''}`}
            aria-hidden={i !== dangHien}
            tabIndex={i === dangHien ? 0 : -1}
          >
            <AnhGiuCho src={banner.anh} alt={banner.chu_thay_the} />
          </Link>
        ))}
      </div>
      {soBanner > 1 && (
        <div className="kb-cac-cham">
          {cacBanner.map((banner, i) => (
            <button
              key={i}
              type="button"
              className={`kb-cham${i === dangHien ? ' dang-hien' : ''}`}
              aria-label={banner.chu_thay_the}
              aria-current={i === dangHien}
              onClick={() => {
                setDangHien(i)
                setLanBamCham((n) => n + 1)
              }}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default KhoiBanner
