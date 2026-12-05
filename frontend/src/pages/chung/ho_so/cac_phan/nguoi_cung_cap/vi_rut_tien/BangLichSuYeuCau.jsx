// Phần của trang Hồ sơ cá nhân: bảng "Lịch sử yêu cầu" ở cuối mục Rút tiền
// Phần 17 mục 17.6, theo thiet_ke/vi_rut_tien/. Ngày gửi dd/mm/yyyy HH:mm, Số tiền, Trạng thái (dòng "Đã chuyển" có mã giao
// dịch thì thêm dòng nhỏ "Mã giao dịch: ..."), Lý do từ chối (không có thì "-"). 10 yêu cầu mỗi trang, thanh phân trang chỉ
// hiện khi có từ 11 yêu cầu (câu U5). Dưới 768px mỗi yêu cầu một thẻ (câu U6).
import { dinhDangNgayGio, dinhDangTien } from '../../../../../../utils/dinhDang.js'
import NhanTrangThaiRutTien from '../../../../../../components/nhan/NhanTrangThaiRutTien.jsx'
import PhanTrang from '../../../../../../components/dieu_huong/PhanTrang.jsx'

const SO_YEU_CAU_MOI_TRANG = 10

function BangLichSuYeuCau({ lichSu, tong, trang, onDoiTrang }) {
  return (
    <div className="rt-lich-su">
      <b className="rt-tieu-de">Lịch sử yêu cầu</b>
      <table className="rt-bang">
        <thead>
          <tr>
            <th>Ngày gửi</th>
            <th>Số tiền</th>
            <th>Trạng thái</th>
            <th>Lý do từ chối</th>
          </tr>
        </thead>
        <tbody>
          {tong === 0 ? (
            <tr>
              <td colSpan={4} className="rt-trong">
                Chưa có yêu cầu rút tiền nào.
              </td>
            </tr>
          ) : (
            lichSu.map((yc) => (
              <tr key={yc.id}>
                <td className="rt-ngay">{dinhDangNgayGio(yc.ngay_tao)}</td>
                <td className="rt-tien" data-nhan="Số tiền">
                  {dinhDangTien(yc.so_tien)}
                </td>
                <td className="rt-trang-thai">
                  <NhanTrangThaiRutTien trangThai={yc.trang_thai} />
                  {yc.ma_giao_dich_ngan_hang && (
                    <div className="rt-ma-gd">Mã giao dịch: {yc.ma_giao_dich_ngan_hang}</div>
                  )}
                </td>
                <td className={`rt-ly-do${yc.ly_do_tu_choi ? '' : ' trong'}`} data-nhan="Lý do từ chối">
                  {yc.ly_do_tu_choi || '-'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      {tong > SO_YEU_CAU_MOI_TRANG && (
        <div className="rt-phan-trang">
          <PhanTrang
            trang={trang}
            tong={tong}
            soDongMoiTrang={SO_YEU_CAU_MOI_TRANG}
            donVi="yêu cầu"
            ghiSoDong={false}
            onDoiTrang={onDoiTrang}
          />
        </div>
      )}
    </div>
  )
}

export default BangLichSuYeuCau
