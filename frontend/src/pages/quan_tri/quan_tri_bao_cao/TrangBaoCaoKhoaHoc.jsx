// Trang Báo cáo khóa học, địa chỉ /quan-tri/bao-cao-khoa-hoc
// Phần 20 mục 20.3, 20.4, theo thiet_ke/quan_tri_bao_cao/bao_cao_khoa_hoc.html. Mỗi dòng là các phiếu cùng mục (một bài
// hoặc phần giới thiệu khóa) cùng kết quả. Bấm "Mở khóa học" ở dòng "Chưa xử lý": các phiếu dòng đang hiện thành
// "Không vi phạm" ngay lúc bấm rồi mới mở trang chi tiết khóa kèm ?muc= (Phần 19); bấm chuột giữa hoặc Ctrl, Shift kèm
// bấm thì trình duyệt mở thẻ mới, thẻ này đổi phiếu rồi tải lại bảng (kế hoạch câu U1). Dòng đã xử lý chỉ mở trang.
// Chỉ nút bấm được, cả dòng không bấm được (kế hoạch câu U2). Chữ "N báo cáo" mở hộp liệt kê các phiếu của dòng.
import { useRef, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { layBaoCaoKhoaHoc, moMucBaoCao } from '../../../api/quanTriBaoCao.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { dinhDangNgay } from '../../../utils/dinhDang.js'
import { chuNoiDungBiBaoCao, chuSoBaoCao, duongMoKhoa, oTrong } from '../../../utils/quanTriBaoCao.js'
import NhanKetQuaBaoCao from '../../../components/nhan/quan_tri/NhanKetQuaBaoCao.jsx'
import KhungBangBaoCao from './cac_phan/KhungBangBaoCao.jsx'
import HopCacBaoCao from './cac_phan/HopCacBaoCao.jsx'
import './TrangBaoCaoKhoaHoc.css'

// Bề rộng cột theo colgroup của thiết kế, thêm cột "Người xử lý" (110px) trước cột Trạng thái
const BE_RONG_COT = [130, 150, 110, 120, 86, 110, 136, 200]

const khoaDong = (d) => `${d.loai}-${d.id_muc}-${d.bien_phap_xu_ly ?? 'cho'}`

function TrangBaoCaoKhoaHoc() {
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const { demLaiSo } = useOutletContext()
  const [lanTai, setLanTai] = useState(0)
  const [dongXemPhieu, setDongXemPhieu] = useState(null)
  // Đang gửi đổi phiếu: bấm thêm lần nữa không gửi lại
  const dangGui = useRef(false)

  async function bamMoKhoa(e, dong) {
    if (dong.bien_phap_xu_ly !== null) return // dòng đã xử lý: liên kết tự mở trang, không đổi phiếu
    const moNoiKhac = e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
    if (!moNoiKhac) e.preventDefault()
    if (dangGui.current) return
    dangGui.current = true
    try {
      await moMucBaoCao({ loai: dong.loai, id: dong.id_muc }, dong.den_phieu)
      if (moNoiKhac) {
        setLanTai((n) => n + 1)
        demLaiSo()
      } else {
        navigate(duongMoKhoa(dong))
      }
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      setLanTai((n) => n + 1)
    } finally {
      dangGui.current = false
    }
  }

  const veBang = (cacDong) => (
    <>
      <colgroup>
        {BE_RONG_COT.map((rong, i) => (
          <col key={i} style={{ width: rong }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th>Khóa học</th>
          <th>Nội dung bị báo cáo</th>
          <th>Lý do</th>
          <th>Ghi chú</th>
          <th>Ngày gửi</th>
          <th>Người xử lý</th>
          <th>Trạng thái</th>
          <th>Hành động</th>
        </tr>
      </thead>
      <tbody>
        {cacDong.map((d) => {
          const soBaoCao = chuSoBaoCao(d.so_bao_cao)
          return (
            <tr key={khoaDong(d)} className={d.bien_phap_xu_ly === null ? 'qtbc-cho' : undefined}>
              <td>
                <b>{d.ten_khoa_hoc}</b>
              </td>
              <td>
                <div>{chuNoiDungBiBaoCao(d)}</div>
                {soBaoCao && (
                  <button type="button" className="qtbck-so-bao-cao" onClick={() => setDongXemPhieu(d)}>
                    {soBaoCao}
                  </button>
                )}
              </td>
              <td>{d.ly_do}</td>
              <td>
                <div className="qtbc-cat-2-dong" title={d.ghi_chu ?? undefined}>
                  {oTrong(d.ghi_chu)}
                </div>
              </td>
              <td className="qtbc-ngay">{dinhDangNgay(d.ngay_gui)}</td>
              <td>{oTrong(d.nguoi_xu_ly)}</td>
              <td>
                <NhanKetQuaBaoCao loai="khoa" bienPhap={d.bien_phap_xu_ly} />
              </td>
              <td>
                {d.khoa_da_xoa ? (
                  <span className="qtbck-khoa-xoa">Khóa đã bị xóa</span>
                ) : (
                  <Link
                    className="nut-bang-qt"
                    to={duongMoKhoa(d)}
                    onClick={(e) => bamMoKhoa(e, d)}
                    onAuxClick={(e) => e.button === 1 && bamMoKhoa(e, d)}
                  >
                    Mở khóa học
                  </Link>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </>
  )

  return (
    <>
      <h1 className="kqt-tieu-de">Báo cáo khóa học</h1>
      <KhungBangBaoCao
        duongGoc="/quan-tri/bao-cao-khoa-hoc"
        donViGoc="mục bị báo cáo"
        layDanhSach={layBaoCaoKhoaHoc}
        lanTai={lanTai}
        lopBang="qtbck-bang"
        veBang={veBang}
      />
      {dongXemPhieu && <HopCacBaoCao dong={dongXemPhieu} onDong={() => setDongXemPhieu(null)} />}
    </>
  )
}

export default TrangBaoCaoKhoaHoc
