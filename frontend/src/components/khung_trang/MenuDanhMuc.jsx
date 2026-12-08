// Menu "Danh mục" hai cột ở đầu trang công khai (Phần chung C9): cột 1 các danh mục, cột 2 tối đa 6 khóa của danh mục
// đang chọn. Mở khi bấm nút; bấm lại nút, bấm ra ngoài hoặc Esc thì đóng.
// Máy có chuột và màn từ 1024px: rê chuột (dừng 0,15 giây) hoặc Tab tới một danh mục thì cột 2 hiện bên cạnh; bấm danh
// mục thì mở trang danh sách lọc danh mục đó. Máy không có chuột (mọi độ rộng) hoặc màn hẹp: chỉ hiện một cột, chạm
// danh mục thì thay bằng danh sách khóa, nút "Quay lại" về danh sách danh mục (lớp mot-cot, việc ẩn hiện làm bằng CSS).
// Độ rộng chỉ quyết định menu xổ dưới nút hay nằm trong nút ba gạch (CSS).
// Khóa lấy từ đường danh sách khóa của Phần 10 (cách sắp mặc định "Nhiều học viên nhất"), lấy 6 khóa đầu.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { layDanhSachKhoaHoc } from '../../api/danhSachKhoaHoc.js'
import { useDongKhiBamNgoai } from '../../hooks/useDongKhiBamNgoai.js'
import { useThongBao } from '../../hooks/useThongBao.js'
import KhoiCho from '../cho_tai/KhoiCho.jsx'
import './MenuDanhMuc.css'

const SO_KHOA_COT_2 = 6
const DANG_TAI = 'dang_tai'
const LOI_TAI = 'loi'
// Chuột dừng trên danh mục chừng này mới đổi cột 2, để kéo chéo sang cột 2 không nhảy sang danh mục khác
const CHO_RE_CHUOT = 150
// Máy có chuột (trình duyệt báo rê được và con trỏ chính xác) và màn từ 1024px (cùng mốc với CSS) thì dùng cách rê chuột
const CHE_DO_RE = '(hover: hover) and (pointer: fine) and (min-width: 1024px)'
const docCheDoRe = () => window.matchMedia(CHE_DO_RE).matches
// Đổi cửa sổ, cắm hoặc rút chuột thì dựng lại menu theo cách mới
function theoDoiCheDoRe(baoDoi) {
  const truyVan = window.matchMedia(CHE_DO_RE)
  truyVan.addEventListener('change', baoDoi)
  return () => truyVan.removeEventListener('change', baoDoi)
}

const muiNhon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
)

function MenuDanhMuc({ danhMuc }) {
  const hienThongBao = useThongBao()
  const cheDoRe = useSyncExternalStore(theoDoiCheDoRe, docCheDoRe)
  const [mo, setMo] = useState(false)
  const [dangChon, setDangChon] = useState(null)
  // { id danh mục: danh sách khóa | DANG_TAI | LOI_TAI }. Xóa khi đóng menu để lần mở sau tải mới.
  const [khoaTheoDanhMuc, setKhoaTheoDanhMuc] = useState({})
  // Tăng mỗi lần đóng menu: kết quả của lần mở trước về muộn thì bỏ
  const lanMo = useRef(0)
  // id danh mục đã tải hoặc đang tải trong lần mở này (lỗi thì bỏ ra để lần chọn sau tải lại)
  const daTai = useRef(new Set())
  const henRe = useRef(null)
  const vung = useRef(null)

  const huyHenRe = useCallback(() => clearTimeout(henRe.current), [])
  useEffect(() => huyHenRe, [huyHenRe])

  const dong = useCallback(() => {
    huyHenRe()
    lanMo.current += 1
    daTai.current = new Set()
    setMo(false)
    setDangChon(null)
    setKhoaTheoDanhMuc({})
  }, [huyHenRe])
  useDongKhiBamNgoai(mo, dong, vung)

  // Chỉ dùng ref và hàm đặt state nên gọi muộn từ hẹn giờ rê chuột vẫn đúng
  function chonDanhMuc(dm) {
    setDangChon(dm)
    if (daTai.current.has(dm.id)) return
    daTai.current.add(dm.id)
    const lanNay = lanMo.current
    const ghi = (giaTri) => {
      if (lanNay === lanMo.current) setKhoaTheoDanhMuc((cu) => ({ ...cu, [dm.id]: giaTri }))
    }
    ghi(DANG_TAI)
    layDanhSachKhoaHoc({ danh_muc: dm.id }).then(
      (kq) => ghi(kq.khoa_hoc.slice(0, SO_KHOA_COT_2)),
      (loi) => {
        if (lanNay !== lanMo.current) return
        daTai.current.delete(dm.id)
        ghi(LOI_TAI)
        hienThongBao(loi.message, 'loi')
      },
    )
  }

  function reVaoDanhMuc(dm) {
    if (!cheDoRe) return
    huyHenRe()
    henRe.current = setTimeout(() => chonDanhMuc(dm), CHO_RE_CHUOT)
  }

  function chonBangBanPhim(dm) {
    if (!cheDoRe) return
    huyHenRe()
    chonDanhMuc(dm)
  }

  // Cách rê chuột: để liên kết mở trang danh sách rồi đóng menu. Cách chạm: không đổi trang mà chuyển sang danh sách
  // khóa (preventDefault cũng báo đầu trang đừng đóng menu ba gạch).
  function bamDanhMuc(e, dm) {
    if (cheDoRe) {
      dong()
      return
    }
    e.preventDefault()
    chonDanhMuc(dm)
  }

  const khoa = dangChon ? khoaTheoDanhMuc[dangChon.id] : undefined

  return (
    <div className="dt-danh-muc" ref={vung}>
      <button type="button" className="dt-nut-danh-muc" aria-expanded={mo} onClick={() => (mo ? dong() : setMo(true))}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        Danh mục
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>

      {mo && (
        <div className="dt-xo">
          <div className={`dt-xo-hop${cheDoRe ? '' : ' mot-cot'}${dangChon ? ' co-cot-2' : ''}`}>
            <div className="dt-xo-cot-1">
              <div className="dt-xo-tieu-de">Danh mục khóa học</div>
              {danhMuc.map((dm) => (
                <Link
                  key={dm.id}
                  to={`/khoa-hoc?danh_muc=${dm.id}`}
                  className={`dt-xo-muc dt-xo-danh-muc${dm.id === dangChon?.id ? ' dang-chon' : ''}`}
                  onMouseEnter={() => reVaoDanhMuc(dm)}
                  onMouseLeave={huyHenRe}
                  onFocus={() => chonBangBanPhim(dm)}
                  onClick={(e) => bamDanhMuc(e, dm)}
                >
                  <span>{dm.ten}</span>
                  {muiNhon}
                </Link>
              ))}
              <Link to="/khoa-hoc" className="dt-xo-muc dt-xo-tat-ca" onClick={dong}>
                Xem tất cả khóa học
              </Link>
            </div>

            {dangChon && (
              <div className="dt-xo-cot-2">
                <button type="button" className="dt-xo-quay-lai" onClick={() => setDangChon(null)}>
                  Quay lại
                </button>
                <div className="dt-xo-tieu-de">Khóa học {dangChon.ten}</div>
                {khoa === DANG_TAI && (
                  <div aria-hidden="true">
                    {[0, 1, 2].map((so) => (
                      <div key={so} className="dt-xo-khoa-cho">
                        <KhoiCho rong="75%" cao={16} />
                      </div>
                    ))}
                  </div>
                )}
                {Array.isArray(khoa) && khoa.length === 0 && (
                  <p className="dt-xo-trong">Danh mục này chưa có khóa học nào</p>
                )}
                {Array.isArray(khoa) && khoa.length > 0 && (
                  <div className="hien-dan">
                    {khoa.map((k) => (
                      <Link key={k.id} to={`/khoa-hoc/${k.id}`} className="dt-xo-muc" onClick={dong}>
                        <span className="dt-xo-ten-khoa">{k.ten_khoa_hoc}</span>
                      </Link>
                    ))}
                    <Link to={`/khoa-hoc?danh_muc=${dangChon.id}`} className="dt-xo-muc dt-xo-tat-ca" onClick={dong}>
                      Xem tất cả khóa học {dangChon.ten}
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default MenuDanhMuc
