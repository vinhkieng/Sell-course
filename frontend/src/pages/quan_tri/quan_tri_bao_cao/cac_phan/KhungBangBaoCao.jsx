// Phần của trang Báo cáo khóa học và trang Báo cáo đánh giá: ba nút lọc kèm số, dòng "Mới nhất ở trên", bảng và phân trang
// Mục 20.3, theo thiet_ke/quan_tri_bao_cao/. Bộ lọc và số trang nằm trên địa chỉ (?loc=chua-xu-ly&trang=2, kế hoạch câu
// K4) để mở trang chi tiết khóa rồi quay lại vẫn đúng chỗ; trang vượt quá thì tự về trang cuối.
// Mở lần đầu hiện khung chờ; đổi bộ lọc hoặc trang thì bảng cũ hơi mờ, không bấm được tới khi có bảng mới (Phần chung C9).
// Trang tăng lanTai để đọc lại tại chỗ (sau khi mở mục, đóng hộp chi tiết, ẩn đánh giá). veBang(dong) trả colgroup,
// thead, tbody của bảng.
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useThongBao } from '../../../../hooks/useThongBao.js'
import { docSoTrang } from '../../../../utils/thongBao.js'
import { CAC_LOC_BAO_CAO, docLocBaoCao, donViLocBaoCao, duongBaoCao } from '../../../../utils/quanTriBaoCao.js'
import PhanTrang from '../../../../components/dieu_huong/PhanTrang.jsx'
import ManChoBaoCao from './ManChoBaoCao.jsx'
import './KhungBangBaoCao.css'

const SO_DONG_MOI_TRANG = 20 // Phần chung C16

function KhungBangBaoCao({ duongGoc, donViGoc, layDanhSach, lanTai, lopBang, veBang }) {
  const [thamSo] = useSearchParams()
  const loc = docLocBaoCao(thamSo.get('loc'))
  const trang = docSoTrang(thamSo.get('trang'))
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  // { loc, trang, so_dem, tong, dong } của lần tải gần nhất; null: đang tải lần đầu
  const [ketQua, setKetQua] = useState(null)
  const dangTaiMoi = Boolean(ketQua) && (ketQua.loc !== loc || ketQua.trang !== trang)

  useEffect(() => {
    // Đổi bộ lọc hoặc trang khi lần tải trước chưa xong thì bỏ kết quả cũ
    let conDung = true
    layDanhSach(loc, trang).then(
      (kq) => {
        if (!conDung) return
        if (kq.tong > 0 && kq.dong.length === 0) {
          navigate(duongBaoCao(duongGoc, loc, Math.ceil(kq.tong / SO_DONG_MOI_TRANG)), { replace: true })
          return
        }
        setKetQua(kq)
      },
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [loc, trang, lanTai, duongGoc, layDanhSach, navigate, hienThongBao])

  if (ketQua === null) return <ManChoBaoCao />

  return (
    <div className="hop hop-bang-qt hien-dan">
      <div className="nhom-nut-tab qtbc-loc" role="group" aria-label="Lọc theo trạng thái">
        {CAC_LOC_BAO_CAO.map(([giaTri, chu, tenSo]) => (
          <button
            key={giaTri}
            type="button"
            className={`nut-tab${giaTri === loc ? ' dang-chon' : ''}`}
            aria-pressed={giaTri === loc}
            onClick={() => giaTri !== loc && navigate(duongBaoCao(duongGoc, giaTri, 1))}
          >
            {chu}
            <em>{ketQua.so_dem[tenSo]}</em>
          </button>
        ))}
        <span className="qtbc-moi-nhat">Mới nhất ở trên</span>
      </div>

      <div className={`qtbc-bang-va-trang${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
        <div className="khung-bang-qt">
          <table className={`bang-qt gon qtbc-bang ${lopBang}`}>{veBang(ketQua.dong)}</table>
        </div>
        <PhanTrang
          trang={ketQua.trang}
          tong={ketQua.tong}
          soDongMoiTrang={SO_DONG_MOI_TRANG}
          donVi={donViLocBaoCao(donViGoc, ketQua.loc)}
          onDoiTrang={(so) => navigate(duongBaoCao(duongGoc, loc, so))}
        />
      </div>
    </div>
  )
}

export default KhungBangBaoCao
