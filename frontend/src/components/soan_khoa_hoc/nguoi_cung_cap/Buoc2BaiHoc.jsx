// Thành phần dùng chung của trang tạo khóa học và trang quản lý khóa học: bước 2, danh sách bài học và nút Đăng
// Bước 2 "Bài học" (mục 7.3; thiet_ke/tao_khoa_hoc/buoc_2_chua_du_3_bai.html, buoc_2_hop_dang.html):
// danh sách bài theo số thứ tự, hộp "Xóa bài học này?", hộp cam kết khi bấm "Đăng" (HopCamKet).
// loiBai: { [khoa của bài]: câu lỗi } khi máy chủ báo trùng file hoặc file tạm không còn: bài đó viền đỏ.
// onDang: hàm async của trang cha, xong (thành công hay lỗi) thì hộp "Đăng" đóng.
// Bấm "Xóa" ở bài 1 khi bài 2 là trắc nghiệm: không mở hộp xóa, hiện dải đỏ và viền đỏ bài 1
// (như thiet_ke/quan_ly_khoa_hoc/buoc_2_loi_bai_so_1.html); bấm việc khác ở bước 2 hoặc rời bước 2 thì mất.
// Trang quản lý khóa (Phần 8, thiet_ke/quan_ly_khoa_hoc/buoc_2_*.html): chuNho "Quản lý khóa học", nhanTrangThai cạnh
// tên khóa; giuToiThieu: còn đúng 3 bài thì nút "Xóa" mờ kèm chữ khi rê chuột; canLyDo(bai): hộp xóa có ô "Lý do xóa"
// bắt buộc (khóa đã có người mua, bài đã có trên AVA); chiXem: khóa bị gỡ, mọi nút mờ.
// onXoa(khoa, lyDo): lyDo là chữ đã gõ ở ô "Lý do xóa" (trống khi không có ô).
import { useEffect, useState } from 'react'
import HopThoai from '../../hop_thoai/HopThoai.jsx'
import HopCamKet from './HopCamKet.jsx'
import ONhapKhoaHoc from './ONhapKhoaHoc.jsx'
import {
  BAI_1_SAI,
  LOAI_BAI,
  SO_BAI_TOI_THIEU,
  bai1LaTracNghiem,
  chuLoaiBai,
  xoaBai,
} from '../../../utils/soanKhoaHoc.js'

const LOP_NHAN = {
  [LOAI_BAI.VIDEO]: 'tkh-nhan-video',
  [LOAI_BAI.TAI_LIEU]: 'tkh-nhan-tai-lieu',
  [LOAI_BAI.TRAC_NGHIEM]: 'tkh-nhan-trac-nghiem',
}
const CAN_3_BAI = 'Khóa học cần ít nhất 3 bài. Hãy thêm bài mới trước khi xóa.'
const LY_DO_TOI_DA = 255

function Buoc2BaiHoc({
  tenKhoa,
  baiHoc,
  loiBai,
  onThem,
  onSua,
  onXoa,
  onDang,
  onHuy,
  chuNho = 'Tạo khóa học mới',
  nhanTrangThai,
  giuToiThieu = false,
  canLyDo = () => false,
  chiXem = false,
}) {
  const [baiCanXoa, setBaiCanXoa] = useState(null)
  const [lyDo, setLyDo] = useState('')
  const [loiLyDo, setLoiLyDo] = useState('')
  const [moHopDang, setMoHopDang] = useState(false)
  const [baoBai1, setBaoBai1] = useState(false)
  const khongXoaDuoc = giuToiThieu && baiHoc.length <= SO_BAI_TOI_THIEU

  // Mọi nút ở bước 2 đi qua đây để bỏ dải báo đỏ trước khi làm việc khác
  const lam = (viec) => (...thamSo) => {
    setBaoBai1(false)
    viec(...thamSo)
  }

  function bamXoa(khoa) {
    if (bai1LaTracNghiem(xoaBai(baiHoc, khoa))) {
      setBaoBai1(true)
      return
    }
    setBaoBai1(false)
    setLyDo('')
    setLoiLyDo('')
    setBaiCanXoa(khoa)
  }

  const baiDangXoa = baiHoc.find((b) => b.khoa === baiCanXoa)
  const hoiLyDo = baiDangXoa ? canLyDo(baiDangXoa) : false

  function xacNhanXoa() {
    if (hoiLyDo && !lyDo.trim()) {
      setLoiLyDo('Vui lòng nhập lý do')
      return
    }
    onXoa(baiCanXoa, hoiLyDo ? lyDo.trim() : '')
    setBaiCanXoa(null)
  }

  // Có bài bị báo lỗi thì cuộn tới bài đó (T7)
  useEffect(() => {
    if (Object.keys(loiBai).length > 0) {
      document.querySelector('.tkh-dong.co-loi')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [loiBai])

  async function dang() {
    try {
      await onDang()
    } finally {
      setMoHopDang(false)
    }
  }

  const nutXoa = (bai) => {
    if (khongXoaDuoc) {
      return (
        <span className="tkh-goi-y-re" data-tip={CAN_3_BAI} tabIndex={0}>
          <button type="button" className="tkh-nut-xoa" disabled>Xóa</button>
        </span>
      )
    }
    return (
      <button type="button" className="tkh-nut-xoa" disabled={chiXem} onClick={() => bamXoa(bai.khoa)}>Xóa</button>
    )
  }

  return (
    <>
      <div className="tkh-dau-buoc-2">
        <div className="tkh-dau-buoc-2-ten">
          <div className="tkh-chu-nho">{chuNho}</div>
          <div className="tkh-ten-va-nhan">
            <h1 className="tkh-tieu-de tkh-tieu-de-khoa">{tenKhoa}</h1>
            {nhanTrangThai}
          </div>
        </div>
        <button type="button" className="nut-dam" disabled={chiXem} onClick={lam(onThem)}>+ Thêm bài học</button>
      </div>

      <div className="hop tkh-hop tkh-hop-buoc-2">
        <div className="tkh-chu-nho tkh-so-bai">{baiHoc.length} bài học</div>
        {baoBai1 && (
          <div className="tkh-dai-loi" role="alert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></svg>
            {BAI_1_SAI}
          </div>
        )}
        <div className="tkh-ds">
          {baiHoc.map((bai, i) => (
            <div
              key={bai.khoa}
              className={`tkh-dong${loiBai[bai.khoa] || (baoBai1 && i === 0) ? ' co-loi' : ''}`}
            >
              <span className="tkh-so">{i + 1}</span>
              <div className="tkh-ten-bai">
                {bai.ten_bai_hoc}
                {i === 0 && <span className="tkh-nhan-thu">Bài học thử</span>}
              </div>
              <span className={`nhan ${LOP_NHAN[bai.loai]}`}>{chuLoaiBai(bai)}</span>
              <div className="tkh-dong-nut">
                <button type="button" className="tkh-nut-sua" disabled={chiXem} onClick={lam(() => onSua(bai.khoa))}>
                  Sửa
                </button>
                {nutXoa(bai)}
              </div>
              {loiBai[bai.khoa] && <p className="tkh-loi tkh-loi-dong">{loiBai[bai.khoa]}</p>}
            </div>
          ))}
        </div>
        <div className="tkh-hang-nut tkh-hang-nut-ke">
          <button
            type="button"
            className="nut-dam tkh-nut-lon"
            disabled={chiXem || baiHoc.length < SO_BAI_TOI_THIEU}
            onClick={lam(() => setMoHopDang(true))}
          >
            Đăng
          </button>
          <button type="button" className="nut-vien tkh-nut-lon" disabled={chiXem} onClick={lam(onHuy)}>Hủy</button>
        </div>
      </div>

      {baiCanXoa !== null && (
        <HopThoai
          tieuDe="Xóa bài học này?"
          gon
          onDong={() => setBaiCanXoa(null)}
          cacNut={
            <>
              <button type="button" className="nut-dam nguy-hiem" onClick={xacNhanXoa}>Xóa</button>
              <button type="button" className="nut-vien" onClick={() => setBaiCanXoa(null)}>Hủy</button>
            </>
          }
        >
          {hoiLyDo && (
            <div className="tkh-ly-do-xoa">
              <ONhapKhoaHoc nhan="Lý do xóa" htmlFor="tkh-ly-do-xoa" batBuoc loi={loiLyDo}>
                <textarea
                  id="tkh-ly-do-xoa"
                  className="tkh-nhap"
                  rows={3}
                  maxLength={LY_DO_TOI_DA}
                  value={lyDo}
                  onChange={(e) => {
                    setLyDo(e.target.value)
                    setLoiLyDo('')
                  }}
                />
              </ONhapKhoaHoc>
            </div>
          )}
        </HopThoai>
      )}

      {moHopDang && <HopCamKet onDang={dang} onDong={() => setMoHopDang(false)} />}
    </>
  )
}

export default Buoc2BaiHoc
