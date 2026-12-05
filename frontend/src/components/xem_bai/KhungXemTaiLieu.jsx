// Thành phần dùng chung: khung xem tài liệu PDF và thanh công cụ (trang học, Phần 14 mục 14.4; hộp xem bài tài liệu và
// hộp file cũ của admin, Phần 19 mục 19.4, 19.7).
// Theo thiet_ke/trang_hoc/bai_tai_lieu.html. Vẽ từng trang bằng pdfjs-dist; pdfjs tự tải file theo duongDan (Phần chung
// C2). Thanh công cụ: tên file, "PDF, 1,2 MB" (không có tên file, dung lượng thì không hiện), "−", phần trăm, "+",
// "Trước", "x / y", "Sau", "Tải về" (chỉ khi có duongTaiVe; kế hoạch Phần 14 câu U4: không có mũi tên, không có hai nút
// tròn hai bên trang). 100% là trang vừa bề rộng khung; khung cao tối đa 560px, cuộn bên trong. Hàng chấm chỉ khi tài
// liệu có tối đa 20 trang.
import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import duongWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { PHONG_TO, chuDungLuongPdf, coHangCham, doiPhongTo } from '../../utils/trangHoc.js'
import './KhungXemTaiLieu.css'

// pdfjs đọc PDF trong một luồng chạy riêng (worker) để trang không bị đứng
GlobalWorkerOptions.workerSrc = duongWorker

function KhungXemTaiLieu({ duongDan, tenFile = null, dungLuong = null, duongTaiVe = null }) {
  const khungRef = useRef(null)
  const canvasRef = useRef(null)
  const [pdf, setPdf] = useState(null)
  const [trang, setTrang] = useState(1)
  const [phongTo, setPhongTo] = useState(100)
  const [rongKhung, setRongKhung] = useState(0)

  // Tải file một lần cho mỗi đường dẫn (mỗi bài); rời bài thì hủy
  useEffect(() => {
    const viecTai = getDocument({ url: duongDan })
    viecTai.promise.then(setPdf, () => {})
    return () => {
      viecTai.destroy()
    }
  }, [duongDan])

  // Bề rộng khung đổi (xoay điện thoại, đổi cỡ cửa sổ, ẩn hoặc hiện cột bài) thì vẽ lại cho vừa
  useEffect(() => {
    const khung = khungRef.current
    const quanSat = new ResizeObserver(() => setRongKhung(khung.clientWidth))
    quanSat.observe(khung)
    return () => quanSat.disconnect()
  }, [])

  // Vẽ trang đang xem; đổi trang hoặc phóng to thì hủy lần vẽ cũ trước
  useEffect(() => {
    if (!pdf || rongKhung === 0) return undefined
    let daHuy = false
    let viecVe = null
    pdf.getPage(trang).then((trangPdf) => {
      if (daHuy) return
      const tiLe = (rongKhung / trangPdf.getViewport({ scale: 1 }).width) * (phongTo / 100)
      const khungNhin = trangPdf.getViewport({ scale: tiLe })
      // Vẽ theo mật độ điểm ảnh của màn hình để chữ không bị nhòe
      const matDo = window.devicePixelRatio || 1
      const canvas = canvasRef.current
      canvas.width = Math.floor(khungNhin.width * matDo)
      canvas.height = Math.floor(khungNhin.height * matDo)
      canvas.style.width = `${Math.floor(khungNhin.width)}px`
      canvas.style.height = `${Math.floor(khungNhin.height)}px`
      viecVe = trangPdf.render({
        canvas,
        viewport: khungNhin,
        transform: matDo === 1 ? undefined : [matDo, 0, 0, matDo, 0, 0],
      })
      viecVe.promise.catch(() => {})
    }, () => {})
    return () => {
      daHuy = true
      viecVe?.cancel()
    }
  }, [pdf, trang, phongTo, rongKhung])

  const soTrang = pdf?.numPages ?? 0
  const sangTrang = (so) => {
    setTrang(so)
    khungRef.current.scrollTop = 0
  }

  return (
    <div className="xem-pdf">
      <div className="xem-pdf-thanh">
        {tenFile && <b className="xem-pdf-ten">{tenFile}</b>}
        {dungLuong !== null && <span className="xem-pdf-nhan">{chuDungLuongPdf(dungLuong)}</span>}
        <span className="xem-pdf-nhom xem-pdf-nhom-dau">
          <button
            type="button"
            className="xem-pdf-nut"
            aria-label="Thu nhỏ"
            disabled={phongTo <= PHONG_TO.NHO_NHAT}
            onClick={() => setPhongTo((cu) => doiPhongTo(cu, -1))}
          >
            −
          </button>
          <b className="xem-pdf-phan-tram">{phongTo}%</b>
          <button
            type="button"
            className="xem-pdf-nut"
            aria-label="Phóng to"
            disabled={phongTo >= PHONG_TO.LON_NHAT}
            onClick={() => setPhongTo((cu) => doiPhongTo(cu, 1))}
          >
            +
          </button>
        </span>
        <span className="xem-pdf-nhom">
          <button type="button" className="xem-pdf-nut chu" disabled={trang <= 1} onClick={() => sangTrang(trang - 1)}>
            Trước
          </button>
          <b>{soTrang > 0 ? `${trang} / ${soTrang}` : ''}</b>
          <button
            type="button"
            className="xem-pdf-nut chu"
            disabled={trang >= soTrang}
            onClick={() => sangTrang(trang + 1)}
          >
            Sau
          </button>
        </span>
        {duongTaiVe && (
          <a className="xem-pdf-tai-ve" href={duongTaiVe}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
            Tải về
          </a>
        )}
      </div>

      <div ref={khungRef} className="xem-pdf-trang">
        <canvas ref={canvasRef} />
      </div>

      {soTrang > 0 && coHangCham(soTrang) && (
        <div className="xem-pdf-cham" aria-hidden="true">
          {Array.from({ length: soTrang }, (_, i) => (
            <span key={i} className={i + 1 === trang ? 'dang-xem' : undefined} />
          ))}
        </div>
      )}
      {soTrang > 0 && (
        <div className="xem-pdf-so-trang">
          Trang {trang} / {soTrang}
        </div>
      )}
    </div>
  )
}

export default KhungXemTaiLieu
