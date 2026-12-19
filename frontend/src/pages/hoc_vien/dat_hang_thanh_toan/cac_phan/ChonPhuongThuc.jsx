// // Phần của trang Thông tin đơn hàng: khối "Phương thức thanh toán" trong khung "Đơn hàng của bạn", trên nút "Thanh toán"
// // Phần 13 mục 13.3. Khối không có trong màn thiết kế; kiểu nút tròn giống ô chọn lý do của hộp báo cáo (Phần 16).
// // Chữ "VNPay" lấy từ tên cổng (Phần chung C11); "Ví MoMo", "Chuyển khoản ngân hàng" chỉ có trên giao diện.
// // Đang chọn phương thức chưa hỗ trợ thì hiện câu nhắc chọn VNPay; ngoài ra hiện câu lỗi trang truyền vào (nếu có).
import './ChonPhuongThuc.css'

function ChonPhuongThuc({ tenCong, phuongThuc, onChon, loi }) {
  const cacLuaChon = [
    ['vnpay', tenCong],
    
    ['momo', 'Ví MoMo'],
    ['chuyen_khoan', 'Chuyển khoản ngân hàng'],
  ]
  const cauBao =
    phuongThuc && phuongThuc !== 'vnpay' ? `Phương thức này chưa được hỗ trợ, vui lòng chọn ${tenCong}.` : loi

  return (
    <div className="cpt">
      <b className="cpt-tieu-de" id="cpt-tieu-de">
        Phương thức thanh toán
      </b>
      <div className="cpt-ds" role="radiogroup" aria-labelledby="cpt-tieu-de">
        {cacLuaChon.map(([ma, ten]) => (
          <label key={ma} className={phuongThuc === ma ? 'dang-chon' : ''}>
            <input type="radio" name="phuong-thuc" checked={phuongThuc === ma} onChange={() => onChon(ma)} />
            {ten}
          </label>
        ))}
      </div>
      {cauBao && (
        <div className="cpt-loi" role="alert">
          {cauBao}
        </div>
      )}
    </div>
  )
}

export default ChonPhuongThuc
