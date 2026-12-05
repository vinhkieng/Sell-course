// Phần của trang Hồ sơ cá nhân: một thẻ khóa trong mục Quản lý khóa học
// Thẻ khóa theo thiet_ke/ho_so/ho_so_nguoi_cung_cap.html: ảnh bìa nhỏ (chưa có ảnh thì khối màu trang trí, kế hoạch
// Phần 8 câu T3), tên, trạng thái (Phần chung C11), "N bài" và giá (hai phần cách nhau bằng khoảng trắng CSS, không có dấu
// phẩy, Phần 8 mục 8.3), "Lý do: ..." khi khóa bị admin ẩn, hệ thống ẩn hoặc
// bị gỡ, nút "Quản lý khóa học" và "Sao chép link giới thiệu" (chỉ khóa đang bán; chép xong đổi thành
// "Đã sao chép" trong 2 giây, câu T6) (Phần 8 mục 8.3).
// Bấm tên khóa hoặc ảnh bìa (cả khối màu khi chưa có ảnh) mở trang chi tiết /khoa-hoc/:id (Phần 8 mục 8.3).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import NhanTrangThaiKhoa from '../../../../../../components/nhan/NhanTrangThaiKhoa.jsx'
import { dinhDangTien } from '../../../../../../utils/dinhDang.js'
import { duongAnhBia, laBiGo } from '../../../../../../utils/quanLyKhoaHoc.js'
import { saoChepChu } from '../../../../../../utils/saoChepChu.js'
import AnhGiuCho from '../../../../../../components/anh/AnhGiuCho.jsx'

const GIU_DA_SAO_CHEP_MS = 2000

function TheKhoaQuanLy({ khoa }) {
  const [daSaoChep, setDaSaoChep] = useState(false)
  const hen = useRef(null)
  const duongChiTiet = `/khoa-hoc/${khoa.id}`
  useEffect(() => () => clearTimeout(hen.current), [])

  async function saoChep() {
    if (!(await saoChepChu(khoa.link_gioi_thieu))) return
    setDaSaoChep(true)
    clearTimeout(hen.current)
    hen.current = setTimeout(() => setDaSaoChep(false), GIU_DA_SAO_CHEP_MS)
  }

  return (
    <div className="hs-the-khoa hien-dan">
      <Link to={duongChiTiet} className="hs-the-khoa-lien-ket-bia" tabIndex={-1} aria-hidden="true">
        {khoa.anh_bia ? (
          <AnhGiuCho className="hs-the-khoa-bia" src={duongAnhBia(khoa.anh_bia)} alt="" />
        ) : (
          <div className="hs-the-khoa-bia trong" />
        )}
      </Link>
      <div className="hs-the-khoa-giua">
        <div className="hs-the-khoa-ten">
          <Link to={duongChiTiet} className="hs-the-khoa-lien-ket-ten">
            <b>{khoa.ten_khoa_hoc}</b>
          </Link>
          <NhanTrangThaiKhoa trangThai={khoa.trang_thai} biAnBoi={khoa.bi_an_boi} />
        </div>
        <div className="hs-the-khoa-phu">
          <span>{khoa.so_bai} bài</span>
          <span>{dinhDangTien(khoa.gia_ban)}</span>
        </div>
        {khoa.ly_do_an && (
          <div className={`hs-the-khoa-ly-do${laBiGo(khoa) ? ' bi-go' : ''}`}>Lý do: {khoa.ly_do_an}</div>
        )}
      </div>
      <div className="hs-the-khoa-nut">
        <Link to={`/nguoi-cung-cap/khoa-hoc/${khoa.id}`} className="hs-nut-phu hs-the-khoa-quan-ly">
          Quản lý khóa học
        </Link>
        {khoa.link_gioi_thieu ? (
          <button type="button" className={`hs-nut-sao-chep${daSaoChep ? ' da-chep' : ''}`} onClick={saoChep}>
            {daSaoChep ? 'Đã sao chép' : 'Sao chép link giới thiệu'}
          </button>
        ) : (
          <>
            <button type="button" className="hs-nut-sao-chep" disabled>Sao chép link giới thiệu</button>
            <div className="hs-ghi-chu-nho">Chỉ khóa đang bán mới có link giới thiệu</div>
          </>
        )}
      </div>
    </div>
  )
}

export default TheKhoaQuanLy
