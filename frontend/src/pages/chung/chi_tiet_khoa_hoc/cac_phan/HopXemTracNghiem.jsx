// Phần của trang chi tiết khóa học: hộp xem câu hỏi bài trắc nghiệm của chủ khóa và admin
// Phần 11 mục 11.3, theo thiet_ke/chi_tiet_khoa_hoc/chu_khoa_xem_bai_trac_nghiem.html: tiêu đề "Bài 06 - <tên bài>",
// nhãn "Trắc nghiệm, 5 câu, 10 phút", từng câu với 4 lựa chọn, lựa chọn đúng có nhãn "Đáp án đúng"; chỉ có nút "Đóng",
// không làm bài được, không có điểm học viên. Câu hỏi lấy từ GET /api/khoa-hoc/:id/bai/:idBai/trac-nghiem-xem.
import { useEffect, useState } from 'react'
import { layTracNghiemXem } from '../../../../api/chiTietKhoaHoc.js'
import { useThongBao } from '../../../../hooks/useThongBao.js'
import { nhanLoaiBai, soHaiChuSo } from '../../../../utils/chiTietKhoaHoc.js'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'

const CAC_LUA_CHON = ['A', 'B', 'C', 'D']

function HopXemTracNghiem({ idKhoa, bai, onDong }) {
  const hienThongBao = useThongBao()
  const [cauHoi, setCauHoi] = useState(null)

  useEffect(() => {
    let conDung = true
    layTracNghiemXem(idKhoa, bai.id).then(
      (kq) => conDung && setCauHoi(kq.cau_hoi),
      (loi) => {
        if (!conDung) return
        hienThongBao(loi.message, 'loi')
        onDong()
      },
    )
    return () => {
      conDung = false
    }
  }, [idKhoa, bai.id, hienThongBao, onDong])

  return (
    <HopThoai
      rong
      tieuDe={`Bài ${soHaiChuSo(bai.so_thu_tu)} - ${bai.ten_bai_hoc}`}
      onDong={onDong}
      cacNut={
        <button type="button" className="nut-vien" onClick={onDong}>
          Đóng
        </button>
      }
    >
      <div className="ctk-tn-nhan">{nhanLoaiBai(bai)}</div>
      <div className="ctk-tn-cuon">
        {cauHoi?.map((cau) => (
          <div key={cau.so_thu_tu}>
            <div className="ctk-tn-cau">
              Câu {cau.so_thu_tu}. {cau.noi_dung}
            </div>
            <div className="ctk-tn-lua-chon">
              {CAC_LUA_CHON.map((chu) => {
                const dung = cau.dap_an_dung === chu
                return (
                  <div key={chu} className={`ctk-tn-mot${dung ? ' dung' : ''}`}>
                    <b>{chu}.</b>
                    <span>{cau[`lua_chon_${chu.toLowerCase()}`]}</span>
                    {dung && <span className="ctk-tn-dung">Đáp án đúng</span>}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </HopThoai>
  )
}

export default HopXemTracNghiem
