// Phần của trang Trang học: màn đang làm bài trắc nghiệm trong khung trắng
// Phần 15 mục 15.3, 15.4, theo thiet_ke/trac_nghiem/dang_lam.html và hoi_lai_khi_nop.html: thanh trên dính khi cuộn có
// "Còn lại mm:ss" và "Đã làm x/y câu"; cả bài trên một trang, mỗi câu 4 nút tròn A, B, C, D; nút "Nộp bài" cuối trang;
// còn câu chưa làm thì hỏi lại trước khi nộp.
// Đồng hồ tính theo hạn chót (lúc nhận số giây của máy chủ cộng số giây đó), không đếm từng tiếng tích, nên thẻ bị ẩn hay
// máy ngủ dậy vẫn đúng. Mỗi lần chọn gửi ngay lên máy chủ, các lần gửi xếp hàng nối tiếp (lần sau chờ lần trước xong)
// nên chọn nhanh liên tiếp thì máy chủ vẫn giữ lựa chọn sau cùng. Nộp (bấm hoặc hết giờ) thì khóa các nút chọn, chờ hàng
// đợi chạy hết rồi mới gửi lệnh nộp. Lưu lỗi vì mạng: nút quay về lựa chọn đã lưu, ô thông báo đỏ (kế hoạch câu U5).
// Rời trang khi đang làm: không hỏi lại, không tự nộp; máy chủ chấm khi mở lại nếu đã hết giờ.
import { useCallback, useEffect, useRef, useState } from 'react'
import { luuCauTraLoi, nopBai } from '../../../../../api/tracNghiem.js'
import { useThongBao } from '../../../../../hooks/useThongBao.js'
import HopThoai from '../../../../../components/hop_thoai/HopThoai.jsx'
import {
  CAC_LUA_CHON,
  CHO_TU_NOP_MS,
  cauHoiNop,
  demDaLam,
  dinhDangDongHo,
  giayConLai,
} from '../../../../../utils/tracNghiem.js'

// onXong(kết quả nộp), onHuy() khi lượt bị hủy (LUOT_DA_HUY), onMatQuyen() khi máy chủ trả 404 (mất quyền học).
// dangRoi: đã bấm sang bài khác, màn này còn hiện mờ chờ bài mới (Phần chung C9): dừng đồng hồ, không tự nộp, như rời trang.
function ManLamBai({ idBai, tieuDe, luot, dangRoi = false, onXong, onHuy, onMatQuyen }) {
  const hienThongBao = useThongBao()
  const [traLoi, setTraLoi] = useState(luot.cau_tra_loi)
  const [hanChot] = useState(() => Date.now() + luot.giay_con_lai * 1000)
  const [bayGio, setBayGio] = useState(() => Date.now())
  const [dangNop, setDangNop] = useState(false)
  const [hoiNop, setHoiNop] = useState(false)
  const hangDoi = useRef(Promise.resolve())
  const daLuu = useRef({ ...luot.cau_tra_loi }) // các câu máy chủ đã nhận
  const daNop = useRef(false) // đã bắt đầu nộp: không nhận lựa chọn mới
  const daKetThuc = useRef(false) // lượt bị hủy hoặc mất quyền: dừng mọi việc

  const conLai = giayConLai(hanChot, bayGio)
  const soDaLam = demDaLam(traLoi, luot.cau_hoi)

  // ==========================================
  // LỖI TỪ MÁY CHỦ KHI LƯU HOẶC NỘP
  // Trả true khi đã xử lý xong (lượt hủy, mất quyền); false là lỗi khác.
  // ==========================================
  const xuLyLoiChung = useCallback(
    (loi) => {
      if (loi.ma === 'LUOT_DA_HUY') {
        if (!daKetThuc.current) {
          daKetThuc.current = true
          hienThongBao(loi.message, 'loi')
          onHuy()
        }
        return true
      }
      if (loi.status === 404) {
        if (!daKetThuc.current) onMatQuyen()
        daKetThuc.current = true
        return true
      }
      return false
    },
    [hienThongBao, onHuy, onMatQuyen],
  )

  // ==========================================
  // NỘP BÀI: chờ các lần lưu đang gửi xong rồi mới gửi lệnh nộp
  // ==========================================
  const nop = useCallback(async () => {
    if (daNop.current || daKetThuc.current) return
    daNop.current = true
    setHoiNop(false)
    setDangNop(true)
    await hangDoi.current
    // Trong lúc chờ có lần lưu báo lượt đã hủy hoặc mất quyền thì không nộp nữa
    if (daKetThuc.current) return
    try {
      onXong(await nopBai(idBai, luot.id_luot))
    } catch (loi) {
      if (xuLyLoiChung(loi)) return
      daNop.current = false
      hienThongBao(loi.message, 'loi')
      setDangNop(false)
    }
  }, [idBai, luot.id_luot, onXong, xuLyLoiChung, hienThongBao])

  // ==========================================
  // LƯU MỘT CÂU: xếp vào hàng đợi
  // ==========================================
  const chon = (soThuTu, chu) => {
    if (daNop.current || daKetThuc.current) return
    setTraLoi((cu) => ({ ...cu, [soThuTu]: chu }))
    hangDoi.current = hangDoi.current.then(async () => {
      if (daKetThuc.current) return
      try {
        await luuCauTraLoi(idBai, luot.id_luot, soThuTu, chu)
        daLuu.current[soThuTu] = chu
      } catch (loi) {
        if (loi.ma === 'HET_GIO') {
          nop()
          return
        }
        if (xuLyLoiChung(loi)) return
        // Lỗi khác: nút quay về lựa chọn máy chủ đã lưu (trừ khi học viên đã chọn khác sau đó)
        setTraLoi((cu) => {
          if (cu[soThuTu] !== chu) return cu
          const moi = { ...cu }
          if (daLuu.current[soThuTu]) moi[soThuTu] = daLuu.current[soThuTu]
          else delete moi[soThuTu]
          return moi
        })
        hienThongBao(loi.message, 'loi')
      }
    })
  }

  // Đồng hồ: cập nhật hai lần mỗi giây cho mượt; về 00:00 thì chờ thêm 1 giây rồi tự nộp (kế hoạch câu K6)
  useEffect(() => {
    if (dangRoi) return undefined
    if (conLai === 0) {
      const hen = setTimeout(nop, CHO_TU_NOP_MS)
      return () => clearTimeout(hen)
    }
    const nhip = setInterval(() => setBayGio(Date.now()), 500)
    return () => clearInterval(nhip)
  }, [conLai, nop, dangRoi])

  const bamNop = () => {
    if (soDaLam < luot.cau_hoi.length) setHoiNop(true)
    else nop()
  }

  return (
    <div className="tn-khung">
      <div className="tn-thanh-tren">
        <b className="tn-dong-ho">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 3h6" /></svg>
          Còn lại {dinhDangDongHo(conLai)}
        </b>
        <span className="tn-da-lam">
          Đã làm {soDaLam}/{luot.cau_hoi.length} câu
        </span>
      </div>

      <div className="tn-noi-dung">
        <h1 className="tn-tieu-de-lam">{tieuDe}</h1>
        <div className="tn-ds-cau">
          {luot.cau_hoi.map((cau) => (
            <fieldset key={cau.so_thu_tu} className="tn-cau" disabled={dangNop}>
              <legend className="tn-cau-hoi">
                Câu {cau.so_thu_tu}. {cau.noi_dung}
              </legend>
              <div className="tn-ds-lua-chon">
                {CAC_LUA_CHON.map((chu) => {
                  const dangChon = traLoi[cau.so_thu_tu] === chu
                  return (
                    <label key={chu} className={`tn-lua-chon${dangChon ? ' dang-chon' : ''}`}>
                      <input
                        type="radio"
                        name={`cau-${cau.so_thu_tu}`}
                        checked={dangChon}
                        onChange={() => chon(cau.so_thu_tu, chu)}
                      />
                      <span>
                        <b>{chu}.</b> {cau.cac_lua_chon[chu]}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="tn-nut-cuoi">
          <button type="button" className={`th-nut-chinh${dangNop ? ' mo' : ''}`} disabled={dangNop} onClick={bamNop}>
            Nộp bài
          </button>
        </div>
      </div>

      {hoiNop && (
        <HopThoai
          onDong={() => setHoiNop(false)}
          cacNut={
            <>
              <button type="button" className="th-nut-vien" onClick={() => setHoiNop(false)}>
                Làm tiếp
              </button>
              <button type="button" className="th-nut-chinh" onClick={nop}>
                Nộp bài
              </button>
            </>
          }
        >
          <p className="tn-hoi-nop">{cauHoiNop(luot.cau_hoi.length - soDaLam)}</p>
        </HopThoai>
      )}
    </div>
  )
}

export default ManLamBai
