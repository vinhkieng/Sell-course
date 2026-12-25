// Phần của trang Trang chủ: khối "Học hỏi và gặp gỡ cùng những chuyên gia"
// Phần 9 mục 9.3: hiện 2 đến 6 người cùng lúc tùy bề rộng màn hình. Nhiều người hơn thì cứ 5 giây trượt 1 người, nối vòng
// từ người cuối về người đầu; rê chuột vào khối thì tạm dừng; hai nút tròn ở hai đầu hàng trượt 1 người, bấm thì đếm lại
// 5 giây. Không nhiều hơn thì đứng yên, không có nút. Phần trượt không có trong luận văn.
// cacChuyenGia: null là đang tải (vẽ khung chờ, Phần chung C9), danh sách rỗng thì ẩn cả khối.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import AnhDaiDien from '../../../../components/anh/AnhDaiDien.jsx'
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'
import { tenCongKhai } from '../../../../utils/dinhDang.js'
import { choDung, lapDanhSach, soNguoiHienCungLuc } from '../../../../utils/khoiChuyenGia.js'
import './KhoiChuyenGia.css'

const TRUOT_SAU_MS = 5000
const TRUOT_TRONG_MS = 500
// Ảnh chỉ tải cho người trong khung và chừng này người kế mỗi bên, để lúc trượt tới thì ảnh đã có sẵn
const SO_NGUOI_TAI_TRUOC = 3

const docSoHien = () => soNguoiHienCungLuc(window.innerWidth)
function theoDoiBeRong(baoDoi) {
  window.addEventListener('resize', baoDoi)
  return () => window.removeEventListener('resize', baoDoi)
}

function KhoiChuyenGia({ cacChuyenGia }) {
  const soHien = useSyncExternalStore(theoDoiBeRong, docSoHien)
  const [dau, setDau] = useState(0) // vị trí người đứng đầu khung
  const [tamDung, setTamDung] = useState(false)
  // Tăng lên mỗi lần bấm nút để hẹn giờ chạy lại từ đầu
  const [lanBam, setLanBam] = useState(0)
  const bang = useRef(null)
  const dauTruoc = useRef(0)

  const coTruot = (cacChuyenGia?.length ?? 0) > soHien
  useEffect(() => {
    if (!coTruot || tamDung) return undefined
    const hen = setInterval(() => setDau((i) => i + 1), TRUOT_SAU_MS)
    return () => clearInterval(hen)
  }, [coTruot, tamDung, lanBam])

  // Mọi người đã đứng ở chỗ mới, cả hàng bắt đầu từ chỗ cũ rồi trượt về. composite 'add' cộng dồn các lần trượt chưa
  // xong, nên bấm nút liên tục không bị giật.
  useLayoutEffect(() => {
    const buoc = dau - dauTruoc.current
    dauTruoc.current = dau
    if (buoc === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    bang.current?.animate(
      [
        { transform: `translateX(calc((100% + var(--cg-cach)) / var(--cg-so-hien) * ${buoc}))` },
        { transform: 'translateX(0)' },
      ],
      { duration: TRUOT_TRONG_MS, easing: 'ease', composite: 'add' },
    )
  }, [dau])

  if (!cacChuyenGia) {
    return (
      <section className="tc-khoi" aria-hidden="true">
        <KhoiCho rong="min(620px, 90%)" className="cg-cho-tieu-de" />
        <KhoiCho rong="min(620px, 100%)" className="cg-cho-gioi-thieu" />
        <div className="cg-hang" style={{ '--cg-so-hien': soHien }}>
          <div className="cg-khung">
            <div className="cg-bang">
              {Array.from({ length: soHien }, (_, i) => (
                <div key={i} className="cg-nguoi" style={{ '--cg-cho': i }}>
                  <KhoiCho rong={120} cao={120} bo="50%" />
                  <KhoiCho rong="70%" cao={23} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    )
  }
  if (cacChuyenGia.length === 0) return null

  // Chỉ chuột mới tạm dừng; chạm trên điện thoại cũng sinh sự kiện "rê vào" nhưng không có "rời ra"
  const doiTamDung = (giaTri) => (e) => {
    if (e.pointerType === 'mouse') setTamDung(giaTri)
  }
  const veNut = (buoc, nhan, hinh) => (
    <button
      type="button"
      className="cg-nut"
      aria-label={nhan}
      onClick={() => {
        setDau((i) => i + buoc)
        setLanBam((n) => n + 1)
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={hinh} /></svg>
    </button>
  )
  const danhSach = coTruot ? lapDanhSach(cacChuyenGia, soHien) : cacChuyenGia

  return (
    <section className="tc-khoi" onPointerEnter={doiTamDung(true)} onPointerLeave={doiTamDung(false)}>
      <h2 className="cg-tieu-de">Học hỏi và gặp gỡ cùng những chuyên gia</h2>
      <p className="cg-gioi-thieu">
        Người cung cấp trên AVA là những người làm nghề thật, luôn hào hứng chia sẻ công cụ, kỹ thuật và hành trình chuyên
        môn của họ với bạn
      </p>
      <div className={`cg-hang${coTruot ? ' co-truot' : ''}`} style={{ '--cg-so-hien': soHien }}>
        {coTruot && veNut(-1, 'Người cung cấp trước', 'm15 6-6 6 6 6')}
        <div className="cg-khung">
          <div className="cg-bang" ref={bang}>
            {danhSach.map((ng, i) => {
              const ten = tenCongKhai(ng.ho_ten)
              const cho = coTruot ? choDung(i, dau, danhSach.length, soHien) : i
              const ganKhung = cho >= -SO_NGUOI_TAI_TRUOC && cho < soHien + SO_NGUOI_TAI_TRUOC
              return (
                <div key={i} className="cg-nguoi" style={{ '--cg-cho': cho }} aria-hidden={cho < 0 || cho >= soHien}>
                  <AnhDaiDien nguoiDung={{ ho_ten: ten, anh_dai_dien: ganKhung ? ng.anh_dai_dien : null }} co={120} />
                  <b>{ten}</b>
                </div>
              )
            })}
          </div>
        </div>
        {coTruot && veNut(1, 'Người cung cấp sau', 'm9 6 6 6-6 6')}
      </div>
    </section>
  )
}

export default KhoiChuyenGia
