// Trang Thông báo, địa chỉ /thong-bao
// Phần 18 mục 18.3, theo thiet_ke/thong_bao/tat_ca_thong_bao.html. Chỉ người cung cấp (chặn ở router/AppRouter.jsx).
// Mọi thông báo của chính người cung cấp, mới nhất ở trên, 10 thông báo mỗi trang. Số trang nằm trên địa chỉ
// (/thong-bao?trang=2), trang vượt quá thì tự về trang cuối (kế hoạch câu U5). Dòng "Hiển thị a-b trên N thông báo" luôn
// hiện khi có thông báo, thanh "Trước", số trang, "Sau" chỉ hiện khi có từ 2 trang (câu U4).
// Bấm một thông báo hoặc "Đánh dấu tất cả đã đọc" xử lý giống bảng chuông (hooks/useBamThongBao.js).
// Mở lần đầu hiện khung chờ; đổi trang thì danh sách cũ hơi mờ, không bấm được tới khi có danh sách mới (Phần chung C9).
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { layTatCa } from '../../../api/thongBao.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { useBamThongBao } from '../../../hooks/useBamThongBao.js'
import { docSoTrang } from '../../../utils/thongBao.js'
import { moTaPhanTrang } from '../../../utils/phanTrang.js'
import DongThongBao from '../../../components/khung_trang/nguoi_cung_cap/DongThongBao.jsx'
import PhanTrang from '../../../components/dieu_huong/PhanTrang.jsx'
import ManChoThongBao from './cac_phan/ManChoThongBao.jsx'
import './TrangThongBao.css'

const SO_THONG_BAO_MOI_TRANG = 10
const duongDanTrang = (so) => (so > 1 ? `/thong-bao?trang=${so}` : '/thong-bao')

function TrangThongBao() {
  const [thamSo] = useSearchParams()
  const trang = docSoTrang(thamSo.get('trang'))
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const { datSoChuaDoc, bamThongBao, danhDauHet } = useBamThongBao()
  // { so_chua_doc, tong, trang, bay_gio, thong_bao } của lần tải gần nhất; null: đang tải lần đầu; false: tải lỗi
  const [ketQua, setKetQua] = useState(null)
  const dangTaiMoi = Boolean(ketQua) && ketQua.trang !== trang

  useEffect(() => {
    // Đổi trang khi lần tải trước chưa xong thì bỏ kết quả cũ
    let conDung = true
    layTatCa(trang).then(
      (kq) => {
        if (!conDung) return
        if (kq.tong > 0 && kq.thong_bao.length === 0) {
          navigate(duongDanTrang(Math.ceil(kq.tong / SO_THONG_BAO_MOI_TRANG)), { replace: true })
          return
        }
        setKetQua(kq)
        datSoChuaDoc(kq.so_chua_doc)
      },
      (loi) => {
        if (!conDung) return
        setKetQua((cu) => cu ?? false)
        hienThongBao(loi.message, 'loi')
      },
    )
    return () => {
      conDung = false
    }
  }, [trang, navigate, hienThongBao, datSoChuaDoc])

  async function danhDauTatCaDaDoc() {
    if (await danhDauHet()) {
      setKetQua((cu) => ({ ...cu, so_chua_doc: 0, thong_bao: cu.thong_bao.map((tb) => ({ ...tb, da_doc: true })) }))
    }
  }

  const coChuaDoc = Boolean(ketQua) && ketQua.so_chua_doc > 0

  return (
    <main className="trang-thong-bao">
      <div className="ttb-dau">
        <div>
          <h1>Thông báo</h1>
          <p>Mới nhất ở trên</p>
        </div>
        <button type="button" className="ttb-danh-dau" disabled={!coChuaDoc || dangTaiMoi} onClick={danhDauTatCaDaDoc}>
          Đánh dấu tất cả đã đọc
        </button>
      </div>

      {ketQua === null && <ManChoThongBao />}

      {ketQua && ketQua.tong === 0 && (
        <div className="hop ttb-danh-sach hien-dan">
          <p className="ttb-trong">Chưa có thông báo nào.</p>
        </div>
      )}

      {ketQua && ketQua.tong > 0 && (
        <div className={`hien-dan${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
          <div className="hop ttb-danh-sach">
            {ketQua.thong_bao.map((tb) => (
              <DongThongBao key={tb.id} thongBao={tb} bayGio={ketQua.bay_gio} onBam={bamThongBao} />
            ))}
          </div>
          <div className="ttb-phan-trang">
            {ketQua.tong > SO_THONG_BAO_MOI_TRANG ? (
              <PhanTrang
                trang={ketQua.trang}
                tong={ketQua.tong}
                soDongMoiTrang={SO_THONG_BAO_MOI_TRANG}
                donVi="thông báo"
                ghiSoDong={false}
                onDoiTrang={(so) => navigate(duongDanTrang(so))}
              />
            ) : (
              <div className="phan-trang">
                <span className="phan-trang-mo-ta">
                  {moTaPhanTrang(ketQua.trang, ketQua.tong, SO_THONG_BAO_MOI_TRANG, 'thông báo', false)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export default TrangThongBao
