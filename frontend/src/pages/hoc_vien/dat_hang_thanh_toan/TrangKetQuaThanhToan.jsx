// Trang Kết quả thanh toán ("Thanh toán thành công", "Thanh toán không thành công", "Đơn hàng đã hết hạn"),
// địa chỉ /thanh-toan/ket-qua?vnp_... (VNPay đưa trình duyệt về) hoặc /thanh-toan/ket-qua?don=<id>
// Phần 13 mục 13.7, theo thiet_ke/dat_hang_thanh_toan/thanh_toan_thanh_cong.html, thanh_toan_that_bai.html,
// don_hang_het_han.html.
// ?vnp_...: gửi nguyên chuỗi lên GET /api/thanh-toan/vnpay-tra-ve (chỉ một lần, kế hoạch câu K7); máy chủ xử lý đơn trước
// rồi mới xét người xem: khách 401 thì sang đăng nhập rồi quay lại đúng đường dẫn này, người cung cấp và admin 403,
// học viên không phải chủ đơn 404 (câu N1). Không gọi được máy chủ: bố cục "không thành công" với câu "Không xác nhận
// được..." (câu U4). ?don=<id>: chỉ học viên, hiện theo trạng thái hiện tại của đơn, không xử lý gì; đơn đang chờ thì
// chuyển sang /don-hang/<id> (câu U7). Không có cả hai thì 404.
// Trang hết hạn có nút "Kiểm tra lại thanh toán" (mục 13.8); thành công thì chuyển sang ?don=<id> và tải lại đơn.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { useKiemTraLai } from '../../../hooks/useKiemTraLai.js'
import { guiKetQuaVnpay } from '../../../api/thanhToan.js'
import { layChiTietDon } from '../../../api/donHang.js'
import { VAI_TRO } from '../../../constants/vaiTro.js'
import { docThamSoKetQua, ketQuaTheoTrangThai } from '../../../utils/donHang.js'
import TrangLoi from '../../chung/chinh_sach_loi/TrangLoi.jsx'
import ManKetQuaThanhToan from './cac_phan/ManKetQuaThanhToan.jsx'
import './TrangKetQuaThanhToan.css'

function TrangKetQuaThanhToan() {
  // key đổi cả khi chuyển tới đúng địa chỉ đang mở (kiểm tra lại thành công ở trang ?don=<id>): đọc lại đơn
  const { pathname, search, key } = useLocation()
  const navigate = useNavigate()
  const { nguoiDung, dangTai, setNguoiDung, taiLai } = useAuth()
  const hienThongBao = useThongBao()
  const kiemTraLai = useKiemTraLai()
  // Trang còn mở không: lỗi 401 về muộn sau khi đã bị chuyển sang đăng nhập (luật C4) thì không chuyển trang lần nữa
  const dangMo = useRef(true)
  useEffect(() => {
    dangMo.current = true
    return () => {
      dangMo.current = false
    }
  }, [])
  const thamSo = useMemo(() => docThamSoKetQua(search), [search])
  const laVnpay = thamSo?.loai === 'vnpay'
  const laHocVien = nguoiDung?.vai_tro === VAI_TRO.HOC_VIEN
  // hien: { chuoi, ket_qua, don_hang } hoặc { chuoi, maLoi: 403 | 404 }, gắn với chuỗi tìm kiếm đã tải
  const [hien, setHien] = useState(null)
  // Chuỗi vnp_ đã gửi: chỉ gửi một lần (StrictMode chạy effect hai lần; gửi lại thì sổ thêm một dòng, kế hoạch câu K7)
  const daGui = useRef(null)

  // ?vnp_...: gửi máy chủ ngay, không chờ biết người xem là ai (đơn luôn được xử lý trước)
  useEffect(() => {
    if (!laVnpay || daGui.current === search) return
    daGui.current = search
    guiKetQuaVnpay(search).then(
      (kq) => {
        setHien({ chuoi: search, ...kq })
        // Các khóa vừa mua đã bị xóa khỏi giỏ: đọc lại người xem để số trên biểu tượng giỏ đúng
        if (kq.ket_qua === 'thanh_cong') taiLai()
      },
      (loi) => {
        if (loi.status === 401) {
          // Khách, hoặc phiên vừa bị máy chủ xóa (tài khoản bị khóa, đăng nhập nơi khác): đăng nhập rồi quay lại đây
          if (!dangMo.current) return
          setNguoiDung(null)
          navigate(`/dang-nhap?quay_lai=${encodeURIComponent(pathname + search)}`, { replace: true })
        } else if (loi.status === 403 || loi.status === 404) {
          setHien({ chuoi: search, maLoi: loi.status })
        } else {
          setHien({ chuoi: search, ket_qua: 'khong_xac_nhan', don_hang: null })
        }
      },
    )
  }, [laVnpay, search, pathname, navigate, setNguoiDung, taiLai])

  // ?don=<id>: chỉ học viên đọc đơn của mình, không xử lý gì
  const idDon = thamSo?.loai === 'don' ? thamSo.id : null
  useEffect(() => {
    if (!idDon || !laHocVien) return undefined
    let conDung = true
    layChiTietDon(idDon).then(
      (don) => {
        if (!conDung) return
        const ketQua = ketQuaTheoTrangThai(don.trang_thai)
        if (!ketQua) navigate(`/don-hang/${idDon}`, { replace: true })
        else setHien({ chuoi: search, ket_qua: ketQua, don_hang: don })
      },
      (loi) => {
        if (!conDung) return
        if (loi.status === 404) setHien({ chuoi: search, maLoi: 404 })
        else hienThongBao(loi.message, 'loi')
      },
    )
    return () => {
      conDung = false
    }
  }, [idDon, laHocVien, search, key, navigate, hienThongBao])

  if (!thamSo) return <TrangLoi ma={404} />
  if (!laVnpay) {
    if (dangTai) return <div className="cho-trang" aria-busy="true" />
    if (!nguoiDung) return <Navigate to={`/dang-nhap?quay_lai=${encodeURIComponent(pathname + search)}`} replace />
    if (!laHocVien) return <TrangLoi ma={403} />
  }
  // Đang tải: giữ chiều cao để chân trang không nhảy; có kết quả thì màn hiện mờ dần (Phần chung C9)
  if (!hien || hien.chuoi !== search) return <div className="cho-trang" aria-busy="true" />
  if (hien.maLoi) return <TrangLoi ma={hien.maLoi} />
  return <ManKetQuaThanhToan ketQua={hien.ket_qua} don={hien.don_hang} kiemTraLai={kiemTraLai} />
}

export default TrangKetQuaThanhToan
