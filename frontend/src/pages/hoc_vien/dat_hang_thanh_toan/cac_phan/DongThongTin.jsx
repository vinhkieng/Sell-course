// Phần của trang kết quả thanh toán và trang Chi tiết đơn hàng: một dòng "nhãn bên trái, giá trị bên phải"
// Phần 13 mục 13.7, 13.10 (.rw trong thiet_ke/dat_hang_thanh_toan/). Giá trị dài tự xuống dòng (kế hoạch câu U2).
// kepHaiDong: cắt còn 2 dòng như ô Ghi chú ở trang kết quả (câu U7). Giá trị trống thì hiện chữ mờ khiTrong (mặc định
// "Chưa có"; "Ngày thanh toán" của đơn chưa thanh toán là "Chưa thanh toán", mục 13.10).
function DongThongTin({ nhan, children, kepHaiDong = false, khiTrong = 'Chưa có' }) {
  const trong = children === null || children === undefined || children === ''
  return (
    <div className={`dh-dong${kepHaiDong ? ' kep' : ''}`}>
      <span>{nhan}</span>
      {trong ? <b className="dh-chua-co">{khiTrong}</b> : <b>{children}</b>}
    </div>
  )
}

export default DongThongTin
