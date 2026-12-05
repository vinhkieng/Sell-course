// Phần của trang chi tiết khóa học: mục "Đánh giá của bạn" trong khối "Đánh giá khóa học"
// Phần 16 mục 16.5. Theo thiet_ke/chi_tiet_khoa_hoc/da_mua.html (biểu mẫu viết), da_mua_chua_hoc_xong_bai_nao.html (dòng
// nhắc và biểu mẫu mờ), thiet_ke/danh_gia_bao_cao/da_mua_da_danh_gia.html (đã có đánh giá, nút "Sửa đánh giá").
// Các trạng thái chưa có thiết kế (biểu mẫu sửa, đánh giá bị ẩn, dòng của khách và học viên chưa mua) vẽ theo kế hoạch
// câu U4. Nút "Gửi đánh giá" xám kèm chữ xám "Hãy chọn số sao trước khi gửi" tới khi chọn sao; bấm khi chưa chọn thì chữ
// đổi sang đỏ (câu U3). Người cung cấp, admin không có mục này.
// Gửi xong: ô thông báo "Đã gửi đánh giá" hoặc "Đã cập nhật đánh giá" rồi onDaLuu() để trang tải lại (câu U7).
import { useState } from 'react'
import { luuDanhGiaCuaToi } from '../../../../../api/danhGiaBaoCao.js'
import { useThongBao } from '../../../../../hooks/useThongBao.js'
import { dinhDangNgay } from '../../../../../utils/dinhDang.js'
import {
  CHON_SO_SAO,
  NHAN_XET_TOI_DA,
  TRANG_THAI_CUA_BAN as T,
  trangThaiCuaBan,
} from '../../../../../utils/danhGiaBaoCao.js'
import HangSao from '../HangSao.jsx'
import ChonSao from './ChonSao.jsx'

// Dòng nhắc thay cho biểu mẫu (mục 16.5, 16.10)
const DONG_NHAC = {
  [T.KHACH]: 'Đăng nhập và mua khóa học để viết đánh giá.',
  [T.CHUA_MUA]: 'Mua khóa học này để viết đánh giá.',
  [T.CHUA_HOC_XONG]: 'Hãy học xong ít nhất 1 bài để viết đánh giá.',
}

// Biểu mẫu viết (banDau null) hoặc sửa (banDau là đánh giá đang có). tat: biểu mẫu mờ khi chưa học xong bài nào.
function BieuMauDanhGia({ idKhoa, banDau, tat = false, onDaLuu, onHuy }) {
  const hienThongBao = useThongBao()
  const [soSao, setSoSao] = useState(banDau?.so_sao ?? 0)
  const [nhanXet, setNhanXet] = useState(banDau?.nhan_xet ?? '')
  const [baoThieuSao, setBaoThieuSao] = useState(false)
  const [dangGui, setDangGui] = useState(false)

  async function gui() {
    if (!soSao) {
      setBaoThieuSao(true)
      return
    }
    setDangGui(true)
    try {
      const kq = await luuDanhGiaCuaToi(idKhoa, { so_sao: soSao, nhan_xet: nhanXet })
      hienThongBao(kq.moi ? 'Đã gửi đánh giá' : 'Đã cập nhật đánh giá')
      onDaLuu()
    } catch (loi) {
      setDangGui(false)
      hienThongBao(loi.message, 'loi')
      // Trạng thái vừa đổi (mất quyền học, đánh giá vừa bị ẩn): tải lại để mục hiện đúng (câu U5)
      if (loi.status === 404 || loi.status === 409) onDaLuu()
    }
  }

  return (
    <div className={`ctk-bieu-mau-dg${tat ? ' tat' : ''}`}>
      <ChonSao giaTri={soSao} onChon={setSoSao} tat={tat || dangGui} />
      <div className="ctk-o-nhan-xet">
        <textarea
          maxLength={NHAN_XET_TOI_DA}
          placeholder="Chia sẻ cảm nhận của bạn về khóa học (không bắt buộc)"
          value={nhanXet}
          onChange={(e) => setNhanXet(e.target.value)}
          disabled={tat || dangGui}
          aria-label="Nhận xét"
        />
        <span>
          {nhanXet.length}/{NHAN_XET_TOI_DA}
        </span>
      </div>
      <div className="ctk-hang-nut-dg">
        <button
          type="button"
          className={`nut-dam${soSao ? '' : ' ctk-nut-chua-sao'}`}
          onClick={gui}
          disabled={tat || dangGui}
        >
          {banDau ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
        </button>
        {banDau && (
          <button type="button" className="nut-vien ctk-nut-vien-nho" onClick={onHuy} disabled={dangGui}>
            Hủy
          </button>
        )}
        {!soSao && <span className={`ctk-goi-y-sao${baoThieuSao ? ' loi' : ''}`}>{CHON_SO_SAO}</span>}
      </div>
    </div>
  )
}

// Đánh giá của mình đang có: hàng sao, ngày viết, nhận xét
function DanhGiaDaViet({ danhGia }) {
  return (
    <>
      <div className="ctk-mot-danh-gia-dau">
        <HangSao diem={danhGia.so_sao} coChu={16} />
        <span className="ctk-ngay-viet">{dinhDangNgay(danhGia.ngay_tao)}</span>
      </div>
      {danhGia.nhan_xet && <p className="ctk-nhan-xet-cua-ban">{danhGia.nhan_xet}</p>}
    </>
  )
}

function MucDanhGiaCuaBan({ idKhoa, vaiTro, cuaToi, soBaiXong, onDaLuu }) {
  const [dangSua, setDangSua] = useState(false)
  const trangThai = trangThaiCuaBan(vaiTro, cuaToi, soBaiXong)
  if (!trangThai) return null

  const daLuu = () => {
    setDangSua(false)
    onDaLuu()
  }

  let noiDung
  if (trangThai === T.KHACH || trangThai === T.CHUA_MUA) {
    noiDung = <p className="ctk-nhac-dg">{DONG_NHAC[trangThai]}</p>
  } else if (trangThai === T.CHUA_HOC_XONG) {
    noiDung = (
      <>
        <p className="ctk-nhac-dg">{DONG_NHAC[trangThai]}</p>
        <BieuMauDanhGia idKhoa={idKhoa} banDau={null} tat />
      </>
    )
  } else if (trangThai === T.VIET) {
    noiDung = <BieuMauDanhGia idKhoa={idKhoa} banDau={null} onDaLuu={daLuu} />
  } else if (trangThai === T.BI_AN) {
    noiDung = (
      <>
        <DanhGiaDaViet danhGia={cuaToi} />
        <p className="ctk-nhac-dg">Đánh giá này đã bị ẩn khỏi trang khóa học.</p>
      </>
    )
  } else if (dangSua) {
    noiDung = <BieuMauDanhGia idKhoa={idKhoa} banDau={cuaToi} onDaLuu={daLuu} onHuy={() => setDangSua(false)} />
  } else {
    noiDung = (
      <>
        <DanhGiaDaViet danhGia={cuaToi} />
        <div>
          <button type="button" className="nut-vien ctk-nut-vien-nho" onClick={() => setDangSua(true)}>
            Sửa đánh giá
          </button>
        </div>
      </>
    )
  }

  return (
    <div className="ctk-cua-ban">
      <h3>Đánh giá của bạn</h3>
      {noiDung}
    </div>
  )
}

export default MucDanhGiaCuaBan
