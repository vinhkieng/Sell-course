// Phần của trang Kết quả thanh toán: toàn bộ khung giữa trang (biểu tượng tròn, tiêu đề, câu giải thích, khung thông tin
// đơn, các nút) theo từng trường hợp
// Phần 13 mục 13.7, theo thiet_ke/dat_hang_thanh_toan/thanh_toan_thanh_cong.html, thanh_toan_that_bai.html,
// don_hang_het_han.html. ketQua: 'thanh_cong', 'that_bai', 'het_han', 'khong_xac_nhan' (bố cục "không thành công" với
// câu "Không xác nhận được...", không có khối đơn khi không tìm thấy đơn).
// Trang hết hạn: nút "Kiểm tra lại thanh toán" chỉ khi đơn tạo chưa quá 24 giờ (co_kiem_tra_lai), câu kết quả hiện ở
// dải ngay dưới nút (mục 13.7, kế hoạch câu U7). kiemTraLai: { dangKiem, ketQua, kiemTra } của hooks/useKiemTraLai.js.
// là trang hiện trạng thái đơn có thể là thành công/ thất bại hoặc hết hạn
import { Link } from 'react-router-dom'
import { dinhDangNgayGio } from '../../../../utils/dinhDang.js'
import NhanTrangThaiDon from '../../../../components/nhan/NhanTrangThaiDon.jsx'
import DaiKiemTraLai from '../../../../components/khoi_bao/hoc_vien/DaiKiemTraLai.jsx'
import KhungThongTinDon from './KhungThongTinDon.jsx'
import DongThongTin from './DongThongTin.jsx'

// Biểu tượng tròn đầu trang theo thiết kế
const BIEU_TUONG = {
  'thanh-cong': (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
  ),
  'that-bai': (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 5v9" /><circle cx="12" cy="19" r=".6" fill="currentColor" /></svg>
  ),
  'het-han': (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
  ),
}

// Nội dung từng trường hợp (mục 13.7): kiểu biểu tượng, tiêu đề, câu giải thích
const NOI_DUNG = {
  thanh_cong: ['thanh-cong', 'Thanh toán thành công', 'Cảm ơn bạn. Các khóa học đã được mở, bạn có thể học ngay.'],
  that_bai: [
    'that-bai',
    'Thanh toán không thành công',
    'Giao dịch bị hủy hoặc gặp lỗi. Bạn chưa bị trừ tiền cho đơn này, và giỏ hàng của bạn vẫn được giữ lại.',
  ],
  khong_xac_nhan: [
    'that-bai',
    'Thanh toán không thành công',
    'Không xác nhận được kết quả thanh toán. Nếu bạn đã bị trừ tiền, vui lòng bấm Kiểm tra lại thanh toán ở Lịch sử đơn hàng hoặc liên hệ hỗ trợ.',
  ],
  het_han: [
    'het-han',
    'Đơn hàng đã hết hạn',
    "Bạn chưa hoàn tất thanh toán trong 30 phút nên đơn đã hết hạn. Nếu bạn đã bị trừ tiền, hãy bấm 'Kiểm tra lại thanh toán' hoặc liên hệ hỗ trợ ở cuối trang. Nếu muốn mua, vui lòng đặt lại từ đầu.",
  ],
}

function ManKetQuaThanhToan({ ketQua, don, kiemTraLai }) {
  const [kieu, tieuDe, moTa] = NOI_DUNG[ketQua]
  const thanhCong = ketQua === 'thanh_cong'
  const coNutKiemTra = ketQua === 'het_han' && don?.co_kiem_tra_lai
  return (
    <main className="tkq hien-dan">
      <div className="hop tkq-hop">
        <div className={`tkq-bieu-tuong ${kieu}`}>{BIEU_TUONG[kieu]}</div>
        <h1>{tieuDe}</h1>
        <p className="tkq-mo-ta">{moTa}</p>
        {don && (
          <KhungThongTinDon khoaHoc={don.khoa_hoc} tongTien={don.tong_tien}>
            <DongThongTin nhan="Mã đơn">{don.ma_don}</DongThongTin>
            {thanhCong ? (
              <>
                <DongThongTin nhan="Ngày thanh toán">{dinhDangNgayGio(don.ngay_thanh_toan)}</DongThongTin>
                <DongThongTin nhan="Phương thức">{don.ten_cong}</DongThongTin>
                <DongThongTin nhan="Họ và tên">{don.nguoi_dat.ho_ten?.trim()}</DongThongTin>
                <DongThongTin nhan="Gmail">{don.nguoi_dat.gmail}</DongThongTin>
                <DongThongTin nhan="Số điện thoại">{don.nguoi_dat.so_dien_thoai}</DongThongTin>
                {don.ghi_chu && (
                  <DongThongTin nhan="Ghi chú" kepHaiDong>
                    {don.ghi_chu}
                  </DongThongTin>
                )}
              </>
            ) : (
              <DongThongTin nhan="Trạng thái">
                <NhanTrangThaiDon trangThai={don.trang_thai} />
              </DongThongTin>
            )}
          </KhungThongTinDon>
        )}
        <div className="tkq-nut">
          {(ketQua === 'that_bai' || ketQua === 'khong_xac_nhan') && (
            <Link to="/gio-hang" className="nut-dam">
              Quay lại giỏ hàng
            </Link>
          )}
          <Link to="/" className={ketQua === 'het_han' ? 'nut-dam' : 'nut-vien'}>
            Về trang chủ
          </Link>
          {coNutKiemTra && (
            <button
              type="button"
              className="nut-vien"
              disabled={kiemTraLai.dangKiem}
              onClick={() => kiemTraLai.kiemTra(don.id)}
            >
              Kiểm tra lại thanh toán
            </button>
          )}
        </div>
        {coNutKiemTra && (
          <div className="tkq-dai">
            <DaiKiemTraLai dangKiem={kiemTraLai.dangKiem} ketQua={kiemTraLai.ketQua} tenCong={don.ten_cong} />
          </div>
        )}
      </div>
    </main>
  )
}

export default ManKetQuaThanhToan
