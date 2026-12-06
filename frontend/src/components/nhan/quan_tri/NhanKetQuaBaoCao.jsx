// Thành phần dùng chung của khu quản trị: nhãn kết quả phiếu báo cáo ("Chưa xử lý", "Không vi phạm", "Đã ẩn khóa",
// "Đã gỡ vĩnh viễn", "Đã ẩn đánh giá"). Chữ theo Phần chung C11; màu theo .wt, .ok, .rj của thiet_ke/quan_tri_bao_cao/.
// loai: 'khoa' (bao_cao_khoa_hoc) hoặc 'danh_gia' (bao_cao_danh_gia); bienPhap null là chưa xử lý.
import { chuBienPhapBaoCaoKhoaHoc, chuBienPhapBaoCaoDanhGia } from '../../../utils/dinhDang.js'
import './NhanKetQuaBaoCao.css'

function NhanKetQuaBaoCao({ loai, bienPhap }) {
  const lop = bienPhap === null ? 'cho' : bienPhap === 'Không vi phạm' ? 'khong-vi-pham' : 'da-xu-ly'
  return (
    <span className={`nhan nhan-bao-cao ${lop}`}>
      {loai === 'khoa' ? chuBienPhapBaoCaoKhoaHoc(bienPhap) : chuBienPhapBaoCaoDanhGia(bienPhap)}
    </span>
  )
}

export default NhanKetQuaBaoCao
