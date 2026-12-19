// Thành phần dùng chung: hộp xem câu hỏi bài trắc nghiệm kèm đáp án đúng (chủ khóa và admin ở trang chi tiết khóa học,
// Phần 11 mục 11.3; admin ở trang chi tiết khóa học khu quản trị, Phần 19 mục 19.4).
// Theo thiet_ke/chi_tiet_khoa_hoc/chu_khoa_xem_bai_trac_nghiem.html và thiet_ke/quan_tri_khoa_hoc/xem_bai_trac_nghiem.html:
// tiêu đề "Bài 06 - <tên bài>", nhãn "Trắc nghiệm, 5 câu, 10 phút", từng câu với 4 lựa chọn, lựa chọn đúng có nhãn
// "Đáp án đúng"; chỉ có nút "Đóng", không làm bài được, không có điểm học viên.
// layCauHoi(idBai): hàm gọi máy chủ trả { cau_hoi }, trang gọi tự chọn đường (giữ cố định bằng useCallback hoặc hàm ngoài
// component để hộp không gọi lại máy chủ mỗi lần trang vẽ lại).
// trang xem đáp án bài trắc nghiệm của chính nhà cung cấp và admin(Phần 15 mục 15.3) dùng HopKetQuaTracNghiem.jsx, không dùng HopXemTracNghiem.jsx.
import { useEffect, useState } from 'react'
import { useThongBao } from '../../hooks/useThongBao.js'
import { nhanLoaiBai, soHaiChuSo } from '../../utils/chiTietKhoaHoc.js'
import HopThoai from './HopThoai.jsx'
import './HopXemTracNghiem.css'

const CAC_LUA_CHON = ['A', 'B', 'C', 'D']

function HopXemTracNghiem({ bai, layCauHoi, onDong }) {
  const hienThongBao = useThongBao()
  const [cauHoi, setCauHoi] = useState(null)

  useEffect(() => {
    let conDung = true
    layCauHoi(bai.id).then(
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
  }, [bai.id, layCauHoi, hienThongBao, onDong])

  return (
    <HopThoai
      rong
      tieuDe={`Bài ${soHaiChuSo(bai.so_thu_tu)} - ${bai.ten_bai_hoc}`}
      onDong={onDong}
      cacNut={
        <button type="button" className="nut-vien" onClick={onDong}>
          Đóngg
        </button>
      }
    >
      <div className="xtn-nhan">{nhanLoaiBai(bai)}</div>
      <div className="xtn-cuon">
        {cauHoi?.map((cau) => (
          <div key={cau.so_thu_tu}>
            <div className="xtn-cau">
              Câu {cau.so_thu_tu}. {cau.noi_dung}
            </div>
            <div className="xtn-lua-chon">
              {CAC_LUA_CHON.map((chu) => {
                const dung = cau.dap_an_dung === chu
                return (
                  <div key={chu} className={`xtn-mot${dung ? ' dung' : ''}`}>
                    <b>{chu}.</b>
                    <span>{cau[`lua_chon_${chu.toLowerCase()}`]}</span>
                    {dung && <span className="xtn-dung">Đáp án đúng</span>}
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
