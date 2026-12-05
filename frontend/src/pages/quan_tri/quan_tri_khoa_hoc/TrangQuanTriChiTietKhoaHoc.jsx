// Trang Chi tiết khóa học (quản trị), địa chỉ /quan-tri/khoa-hoc/:id
// Phần 19 mục 19.4 đến 19.7, theo thiet_ke/quan_tri_khoa_hoc/ (khoa_dang_ban, khoa_tu_an, khoa_admin_an,
// khoa_an_do_khoa_tai_khoan, khoa_bi_go_vinh_vien, xem_bai_hoc, xem_bai_trac_nghiem, lich_su_thay_doi).
// Đường dẫn trên cùng, tên khóa, người cung cấp, nhãn trạng thái, hai tab "Nội dung" và "Lịch sử thay đổi" (tab chỉ đổi
// trong trang, địa chỉ giữ nguyên kể cả ?muc=, kế hoạch câu U3). Mở từ trang báo cáo thì địa chỉ có ?muc=bai-<id> hoặc
// ?muc=gioi-thieu, gửi kèm khi ẩn hoặc gỡ để đổi đúng phiếu (mục 19.6).
// Ẩn hoặc gỡ xong: ô thông báo nhỏ theo trạng thái máy chủ trả về (ẩn lần thứ hai là "Đã gỡ vĩnh viễn khóa học"), tải lại
// dữ liệu tại chỗ, đếm lại số tròn trên menu (câu U9, U10). Lỗi không gắn với ô lý do: đóng hộp, ô thông báo đỏ, tải lại.
// Mở lần đầu hiện khung chờ; bấm sang khóa khác thì giữ trang cũ hơi mờ tới khi có dữ liệu mới (Phần chung C9).
import { useCallback, useEffect, useState } from 'react'
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom'
import { anKhoa, goKhoa, layChiTietKhoa, layTracNghiemQuanTri } from '../../../api/quanTriKhoaHoc.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { cauXongXuLyKhoa, docMucBaoCao } from '../../../utils/quanTriKhoaHoc.js'
import { LOAI_BAI } from '../../../utils/soanKhoaHoc.js'
import TrangLoi from '../../chung/chinh_sach_loi/TrangLoi.jsx'
import NhanTrangThaiKhoa from '../../../components/nhan/NhanTrangThaiKhoa.jsx'
import HopXemTracNghiem from '../../../components/hop_thoai/HopXemTracNghiem.jsx'
import KhoiNoiDungKhoa from './cac_phan/KhoiNoiDungKhoa.jsx'
import KhoiXuLyKhoa from './cac_phan/KhoiXuLyKhoa.jsx'
import MucLichSuThayDoi from './cac_phan/MucLichSuThayDoi.jsx'
import HopAnGoKhoa from './cac_phan/HopAnGoKhoa.jsx'
import HopXemBai from './cac_phan/HopXemBai.jsx'
import HopFileCu from './cac_phan/HopFileCu.jsx'
import ManChoChiTietKhoaHoc from './cac_phan/ManChoChiTietKhoaHoc.jsx'
import './TrangQuanTriChiTietKhoaHoc.css'

const MAU_ID = /^[1-9]\d{0,9}$/

function TrangQuanTriChiTietKhoaHoc() {
  const { id } = useParams()
  const [thamSo] = useSearchParams()
  const muc = docMucBaoCao(thamSo.get('muc'))
  const { demLaiSo } = useOutletContext()
  const hienThongBao = useThongBao()
  const idHopLe = MAU_ID.test(id)
  // Kết quả gắn với id đã tải; loiTai: lần tải đầu của id này lỗi (không phải 404), đã có ô thông báo đỏ
  const [ketQua, setKetQua] = useState({ id: null, duLieu: null, khongThay: false })
  const [lanTai, setLanTai] = useState(0)
  const taiLai = useCallback(() => setLanTai((n) => n + 1), [])
  // Tab đang mở của khóa nào; sang khóa khác thì về "Nội dung"
  const [tabCua, setTabCua] = useState({ id: null, tab: 'noi-dung' })
  const tab = tabCua.id === id ? tabCua.tab : 'noi-dung'
  // Hộp đang mở: { loai: 'an' | 'go' } hoặc { loai: 'bai', bai } hoặc { loai: 'file-cu', dong }
  const [hop, setHop] = useState(null)
  const dongHop = useCallback(() => setHop(null), [])

  useEffect(() => {
    if (!idHopLe) return undefined
    let conDung = true
    layChiTietKhoa(id).then(
      (duLieu) => conDung && setKetQua({ id, duLieu, khongThay: false }),
      (loi) => {
        if (!conDung) return
        if (loi.status === 404 || loi.status === 400) setKetQua({ id, duLieu: null, khongThay: true })
        else {
          setKetQua((cu) => (cu.id === id ? cu : { id, duLieu: null, khongThay: false, loiTai: true }))
          hienThongBao(loi.message, 'loi')
        }
      },
    )
    return () => {
      conDung = false
    }
  }, [id, idHopLe, lanTai, hienThongBao])

  if (!idHopLe || (ketQua.id === id && ketQua.khongThay)) return <TrangLoi ma={404} />
  if (ketQua.id === id && ketQua.loiTai) return null
  const khoa = ketQua.duLieu
  if (!khoa) return <ManChoChiTietKhoaHoc />
  const dangTaiMoi = ketQua.id !== id

  // Lỗi dưới ô lý do (máy chủ báo) thì ném lại để hộp hiện chữ đỏ; lỗi khác đóng hộp, báo, tải lại (câu U10)
  async function xuLyKhoa(loai, lyDo) {
    const goi = loai === 'an' ? anKhoa : goKhoa
    try {
      const kq = await goi(khoa.id, {
        ly_do: lyDo,
        muc,
        trang_thai_luc_mo: { trang_thai: khoa.trang_thai, bi_an_boi: khoa.bi_an_boi },
      })
      hienThongBao(cauXongXuLyKhoa(kq.trang_thai))
    } catch (loi) {
      if (loi.cacO?.ly_do) throw loi
      hienThongBao(loi.message, 'loi')
    }
    setHop(null)
    taiLai()
    demLaiSo()
  }

  return (
    // key: có dữ liệu khóa mới thì dựng lại phần nội dung và chạy hiệu ứng mờ dần
    <div
      key={ketQua.id}
      className={`qtct hien-dan${dangTaiMoi ? ' dang-tai-moi' : ''}`}
      inert={dangTaiMoi}
      aria-busy={dangTaiMoi}
    >
      <nav className="qtct-duong-dan" aria-label="Đường dẫn">
        <Link to="/quan-tri/khoa-hoc">Khóa học</Link>
        <span>/</span>
        <b>Chi tiết khóa học (quản trị)</b>
      </nav>

      <div className="qtct-dau">
        <h1>{khoa.ten_khoa_hoc}</h1>
        <div className="qtct-dau-dong">
          <span>
            Người cung cấp: <b>{khoa.ten_nguoi_cung_cap}</b>
          </span>
          <NhanTrangThaiKhoa trangThai={khoa.trang_thai} biAnBoi={khoa.bi_an_boi} />
        </div>
      </div>

      <div className="nhom-nut-tab" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'noi-dung'}
          className={`nut-tab${tab === 'noi-dung' ? ' dang-chon' : ''}`}
          onClick={() => setTabCua({ id, tab: 'noi-dung' })}
        >
          Nội dung
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'lich-su'}
          className={`nut-tab${tab === 'lich-su' ? ' dang-chon' : ''}`}
          onClick={() => setTabCua({ id, tab: 'lich-su' })}
        >
          Lịch sử thay đổi<em>{khoa.so_dong_lich_su}</em>
        </button>
      </div>

      {tab === 'noi-dung' ? (
        <div className="qtct-hai-cot">
          <KhoiNoiDungKhoa khoa={khoa} onXemBai={(bai) => setHop({ loai: 'bai', bai })} />
          <KhoiXuLyKhoa khoa={khoa} onAn={() => setHop({ loai: 'an' })} onGo={() => setHop({ loai: 'go' })} />
        </div>
      ) : (
        <MucLichSuThayDoi
          key={lanTai}
          idKhoa={khoa.id}
          onXemFileCu={(dong) => setHop({ loai: 'file-cu', dong })}
        />
      )}

      {(hop?.loai === 'an' || hop?.loai === 'go') && (
        <HopAnGoKhoa loai={hop.loai} onGui={(lyDo) => xuLyKhoa(hop.loai, lyDo)} onDong={dongHop} />
      )}
      {hop?.loai === 'bai' &&
        (hop.bai.loai === LOAI_BAI.TRAC_NGHIEM ? (
          <HopXemTracNghiem bai={hop.bai} layCauHoi={layTracNghiemQuanTri} onDong={dongHop} />
        ) : (
          <HopXemBai bai={hop.bai} onDong={dongHop} />
        ))}
      {hop?.loai === 'file-cu' && <HopFileCu dong={hop.dong} onDong={dongHop} />}
    </div>
  )
}

export default TrangQuanTriChiTietKhoaHoc
