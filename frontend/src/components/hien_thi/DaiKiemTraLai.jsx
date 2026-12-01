// Dải báo của "Kiểm tra lại thanh toán" (Phần 13 mục 13.8): mục Lịch sử đơn hàng ở hồ sơ và trang "Đơn hàng đã hết hạn".
// Theo thiet_ke/dat_hang_thanh_toan/kiem_tra_lai_dang_kiem_tra.html (xanh nhạt, vòng xoay "Đang kiểm tra với VNPay",
// bỏ dấu ba chấm theo C18), kiem_tra_lai_chua_ghi_nhan.html (vàng), kiem_tra_lai_loi_ket_noi.html (đỏ nhạt).
// Chữ "VNPay" lấy từ tên cổng máy chủ trả. Không đang kiểm và chưa có kết quả thì không hiện gì.
import './DaiKiemTraLai.css'

function DaiKiemTraLai({ dangKiem, ketQua, tenCong }) {
  if (dangKiem) {
    return (
      <div className="dai-ktl dang" role="status">
        <svg className="dai-ktl-xoay" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9" /><path d="M12 3a9 9 0 0 1 9 9" opacity=".25" /></svg>
        <span>Đang kiểm tra với {tenCong}</span>
      </div>
    )
  }
  if (!ketQua) return null
  if (ketQua.ket_qua === 'loi_ket_noi') {
    return (
      <div className="dai-ktl loi" role="alert">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 2.5 20h19z" /><path d="M12 10v5M12 17.5v.01" /></svg>
        <span>{ketQua.thong_bao}</span>
      </div>
    )
  }
  return (
    <div className="dai-ktl chua-ghi-nhan" role="status">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
      <span>{ketQua.thong_bao}</span>
    </div>
  )
}

export default DaiKiemTraLai
