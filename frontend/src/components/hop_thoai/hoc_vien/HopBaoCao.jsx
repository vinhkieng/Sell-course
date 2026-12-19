// Hộp báo cáo dùng chung (Phần 16): "Báo cáo đánh giá này?" ở trang chi tiết khóa học (mục 16.6) và "Báo cáo bài học
// này?" ở trang học (mục 16.7). Theo hộp của thiet_ke/danh_gia_bao_cao/bao_cao_danh_gia.html: lý do là các nút tròn,
// ô "Ghi chú" đếm "0/500", nút "Hủy" và "Gửi báo cáo".
// batBuocGhiChuKhiKhac: báo cáo bài học bắt buộc ghi chú khi chọn "Lý do khác" (nhãn và chữ mờ trong ô đổi theo,
// kế hoạch Phần 16 câu U4); báo cáo đánh giá thì ghi chú luôn không bắt buộc.
// guiBaoCao({ ly_do, ghi_chu }) gọi máy chủ; gửi được thì onXong(); lỗi dưới ô hiện ngay trong hộp, lỗi khác (trạng thái
// vừa đổi) chuyển cho onLoi(loi) để trang báo và tải lại (kế hoạch câu U5).
// hộp báo cáo đánh giá và báo cáo khóa học
import { useId, useState } from 'react'
import HopThoai from '../HopThoai.jsx'
import { GHI_CHU_BAO_CAO_TOI_DA, kiemLoiBaoCao } from '../../../utils/danhGiaBaoCao.js'
import './HopBaoCao.css'

function HopBaoCao({ tieuDe, moTa, cacLyDo, batBuocGhiChuKhiKhac = false, guiBaoCao, onXong, onLoi, onDong }) {
  const [lyDo, setLyDo] = useState('')
  const [ghiChu, setGhiChu] = useState('')
  const [loi, setLoi] = useState({})
  const [dangGui, setDangGui] = useState(false)
  const idForm = useId()

  async function gui(e) {
    e.preventDefault()
    const loiMoi = kiemLoiBaoCao({ lyDo, ghiChu, batBuocGhiChuKhiKhac })
    setLoi(loiMoi)
    if (Object.keys(loiMoi).length > 0) return
    setDangGui(true)
    try {
      await guiBaoCao({ ly_do: lyDo, ghi_chu: ghiChu.trim() })
      onXong()
    } catch (loiGui) {
      setDangGui(false)
      if (loiGui.cacO.ly_do || loiGui.cacO.ghi_chu) setLoi(loiGui.cacO)
      else onLoi(loiGui)
    }
  }

  return (
    <HopThoai
      tieuDe={tieuDe}
      onDong={onDong}
      dangGui={dangGui}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
            Hủy
          </button>
          <button type="submit" form={idForm} className="nut-dam nguy-hiem" disabled={dangGui}>
            Gửi báo cáo
          </button>
        </>
      }
    >
      <form id={idForm} className="hbc" onSubmit={gui} noValidate>
        {moTa && <p className="hbc-mo-ta">{moTa}</p>}
        <div className="hbc-ly-do" role="radiogroup" aria-label="Lý do báo cáo">
          {cacLyDo.map((ten) => (
            <label key={ten} className={lyDo === ten ? 'dang-chon' : ''}>
              <input
                type="radio"
                name={`${idForm}-ly-do`}
                checked={lyDo === ten}
                onChange={() => {
                  setLyDo(ten)
                  setLoi(({ ly_do: _boQua, ...conLai }) => conLai)
                }}
              />
              {ten}
            </label>
          ))}
        </div>
        {loi.ly_do && <div className="hbc-loi">{loi.ly_do}</div>}

        <div className="hbc-ghi-chu">
          <b>
            Ghi chú<span>{batBuocGhiChuKhiKhac ? 'Bắt buộc khi chọn Lý do khác' : 'Không bắt buộc'}</span>
          </b>
          <div className="hbc-o">
            <textarea
              rows="3"
              maxLength={GHI_CHU_BAO_CAO_TOI_DA}
              placeholder={
                batBuocGhiChuKhiKhac ? 'Ghi chú thêm (bắt buộc khi chọn Lý do khác)' : 'Mô tả thêm (không bắt buộc)'
              }
              value={ghiChu}
              onChange={(e) => {
                setGhiChu(e.target.value)
                setLoi(({ ghi_chu: _boQua, ...conLai }) => conLai)
              }}
              aria-invalid={Boolean(loi.ghi_chu)}
            />
            <span className="hbc-dem">
              {ghiChu.length}/{GHI_CHU_BAO_CAO_TOI_DA}
            </span>
          </div>
          {loi.ghi_chu && <div className="hbc-loi">{loi.ghi_chu}</div>}
        </div>
      </form>
    </HopThoai>
  )
}

export default HopBaoCao
