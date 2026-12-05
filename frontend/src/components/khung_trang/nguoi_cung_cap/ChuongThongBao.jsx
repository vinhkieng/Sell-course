// Chuông thông báo ở đầu trang của người cung cấp và bảng "Thông báo" mở khi bấm chuông (Phần 18 mục 18.3).
// Theo thiet_ke/thong_bao/ (co_thong_bao_moi, mo_bang_thong_bao, chua_co_thong_bao).
// Số tròn là số chưa đọc (nguoiDung.so_thong_bao_chua_doc), bằng 0 thì không hiện. Số được lấy lại ngầm mỗi lần chuyển
// trang (đổi đường dẫn hoặc phần ?...; chỉ đổi neo # thì không), giữ số cũ tới khi có số mới, bỏ kết quả của lần gọi cũ
// đến muộn (kế hoạch câu K5). Bảng đóng khi bấm ra ngoài, phím Esc, bấm một thông báo hoặc chuyển trang.
// Bọc ngoài là thẻ display: contents nên nút chuông vẫn đứng thẳng trên thanh đầu trang như các nút tròn khác.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import { useBamThongBao, docBoNhoChuong, ghiBoNhoChuong } from '../../../hooks/useBamThongBao.js'
import { useDongKhiBamNgoai } from '../../../hooks/useDongKhiBamNgoai.js'
import { layChuong } from '../../../api/thongBao.js'
import DongThongBao from './DongThongBao.jsx'
import KhoiCho from '../../cho_tai/KhoiCho.jsx'
import './ChuongThongBao.css'

// onMo: đầu trang đóng menu ảnh đại diện và menu ba gạch khi bảng chuông mở
function ChuongThongBao({ onMo }) {
  const { nguoiDung } = useAuth()
  const { pathname, search } = useLocation()
  const { datSoChuaDoc, bamThongBao, danhDauHet } = useBamThongBao()
  const idNguoiDung = nguoiDung.id
  const soChuaDoc = nguoiDung.so_thong_bao_chua_doc ?? 0
  const viTri = pathname + search
  // Địa chỉ lúc mở bảng; chuyển sang địa chỉ khác thì bảng tự đóng mà không cần đặt lại
  const [moTai, setMoTai] = useState(null)
  const mo = moTai === viTri
  // { so_chua_doc, bay_gio, thong_bao } của lần tải gần nhất; null là chưa tải lần nào (bảng hiện khung chờ)
  const [duLieu, setDuLieu] = useState(() => docBoNhoChuong(idNguoiDung))
  const vung = useRef(null)
  const lanGoi = useRef(0)

  const dong = useCallback(() => setMoTai(null), [])
  useDongKhiBamNgoai(mo, dong, vung)

  const taiLai = useCallback(() => {
    lanGoi.current += 1
    const lanNay = lanGoi.current
    // Lỗi mạng thì giữ số và bảng đang có; 401 bị khóa hoặc đăng nhập nơi khác đã được api/client.js xử lý
    layChuong().then(
      (kq) => {
        if (lanNay !== lanGoi.current) return
        ghiBoNhoChuong(idNguoiDung, kq)
        setDuLieu(kq)
        datSoChuaDoc(kq.so_chua_doc)
      },
      () => {},
    )
  }, [idNguoiDung, datSoChuaDoc])

  // Mỗi lần chuyển trang: lấy lại số trên chuông
  useEffect(() => {
    taiLai()
  }, [viTri, taiLai])

  function batTat() {
    if (mo) {
      dong()
      return
    }
    // Hiện ngay bản đã có (kể cả đã đổi ở trang Thông báo), rồi tải bản mới
    setDuLieu(docBoNhoChuong(idNguoiDung))
    setMoTai(viTri)
    onMo?.()
    taiLai()
  }

  async function bam(thongBao) {
    dong()
    await bamThongBao(thongBao)
  }

  async function danhDauTatCaDaDoc() {
    if (await danhDauHet()) setDuLieu(docBoNhoChuong(idNguoiDung))
  }

  return (
    <div className="dt-chuong" ref={vung}>
      <button
        type="button"
        aria-label="Thông báo"
        aria-haspopup="dialog"
        aria-expanded={mo}
        className="dt-tron"
        onClick={batTat}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        {soChuaDoc > 0 && <span className="so-tron">{soChuaDoc}</span>}
      </button>

      {mo && (
        <div className="ctb-bang" role="dialog" aria-label="Thông báo">
          <div className="ctb-dau">
            <b>Thông báo</b>
            <button type="button" className="ctb-danh-dau" disabled={soChuaDoc === 0} onClick={danhDauTatCaDaDoc}>
              Đánh dấu tất cả đã đọc
            </button>
          </div>

          {duLieu === null && (
            <div className="ctb-cho">
              {[0, 1, 2].map((i) => (
                <div key={i} className="cot-cho">
                  <KhoiCho rong="90%" cao={14} />
                  <KhoiCho rong="60%" cao={14} />
                  <KhoiCho rong={70} cao={10} />
                </div>
              ))}
            </div>
          )}

          {duLieu && duLieu.thong_bao.length === 0 && <p className="ctb-trong hien-dan">Chưa có thông báo nào.</p>}

          {duLieu && duLieu.thong_bao.length > 0 && (
            <>
              <div className="hien-dan">
                {duLieu.thong_bao.map((tb) => (
                  <DongThongBao key={tb.id} thongBao={tb} bayGio={duLieu.bay_gio} onBam={bam} />
                ))}
              </div>
              <div className="ctb-chan">
                <span>Hiển thị 5 thông báo gần nhất</span>
                <Link to="/thong-bao" onClick={dong}>Xem tất cả thông báo</Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default ChuongThongBao
