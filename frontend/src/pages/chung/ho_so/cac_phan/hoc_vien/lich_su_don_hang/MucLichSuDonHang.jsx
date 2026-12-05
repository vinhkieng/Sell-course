// Phần của trang Hồ sơ cá nhân: mục Lịch sử đơn hàng (chỉ học viên thấy)
// Phần 13 mục 13.8, 13.10, theo thiet_ke/ho_so/ho_so_hoc_vien.html và thiet_ke/dat_hang_thanh_toan/kiem_tra_lai_*.html.
// Bảng Mã đơn, Ngày đặt, Khóa học (tên lúc mua, mỗi khóa một dòng), Số tiền, Trạng thái, Hành động ("Xem chi tiết";
// thêm "Kiểm tra lại thanh toán" với đơn chờ còn hạn và đơn hết hạn trong 24 giờ). 10 đơn mỗi trang, thanh phân trang chỉ
// hiện khi có từ 2 trang (kế hoạch câu U6). Chưa có đơn: "Bạn chưa có đơn hàng nào.".
// Bấm kiểm tra lại: dải ở đầu mục, mọi nút kiểm tra lại mờ khi đang chờ (câu N3); xong thì tải lại danh sách (câu U7).
// Dưới 768px mỗi đơn thành một thẻ (câu U2).
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useThongBao } from '../../../../../../hooks/useThongBao.js'
import { useKiemTraLai } from '../../../../../../hooks/useKiemTraLai.js'
import { layLichSuDon } from '../../../../../../api/donHang.js'
import { dinhDangNgay, dinhDangTien } from '../../../../../../utils/dinhDang.js'
import NhanTrangThaiDon from '../../../../../../components/nhan/NhanTrangThaiDon.jsx'
import DaiKiemTraLai from '../../../../../../components/khoi_bao/hoc_vien/DaiKiemTraLai.jsx'
import PhanTrang from '../../../../../../components/dieu_huong/PhanTrang.jsx'
import KhoiCho from '../../../../../../components/cho_tai/KhoiCho.jsx'
import './MucLichSuDonHang.css'

const SO_DON_MOI_TRANG = 10

function MucLichSuDonHang() {
  const hienThongBao = useThongBao()
  const [trang, setTrang] = useState(1)
  // null: đang tải lần đầu (dòng chờ, Phần chung C9); false: tải lỗi
  const [duLieu, setDuLieu] = useState(null)

  const taiDanhSach = useCallback(
    () =>
      layLichSuDon(trang).then(
        (kq) => setDuLieu(kq),
        (loi) => {
          setDuLieu((cu) => cu ?? false)
          hienThongBao(loi.message, 'loi')
        },
      ),
    [trang, hienThongBao],
  )
  const { dangKiem, ketQua, kiemTra } = useKiemTraLai(taiDanhSach)

  useEffect(() => {
    taiDanhSach()
  }, [taiDanhSach])

  return (
    <section id="lich-su-don-hang" className="hop ho-so-muc">
      <h2>Lịch sử đơn hàng</h2>
      {duLieu === null && (
        <div className="cot-cho">
          {[0, 1, 2, 3].map((i) => (
            <KhoiCho key={i} cao={44} />
          ))}
        </div>
      )}
      {duLieu && (
        <>
          <DaiKiemTraLai dangKiem={dangKiem} ketQua={ketQua} tenCong={duLieu.ten_cong} />
          {duLieu.tong === 0 ? (
            <p className="lsdh-trong hien-dan">Bạn chưa có đơn hàng nào.</p>
          ) : (
            <table className="lsdh-bang hien-dan">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Ngày đặt</th>
                  <th>Khóa học</th>
                  <th>Số tiền</th>
                  <th>Trạng thái</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {duLieu.don_hang.map((don) => (
                  <tr key={don.id}>
                    <td className="lsdh-ma">{don.ma_don}</td>
                    <td className="lsdh-ngay" data-nhan="Ngày đặt">
                      {dinhDangNgay(don.ngay_tao)}
                    </td>
                    <td className="lsdh-khoa" data-nhan="Khóa học">
                      {don.khoa_hoc.map((ten, i) => (
                        <div key={i}>{ten}</div>
                      ))}
                    </td>
                    <td className="lsdh-tien" data-nhan="Số tiền">
                      {dinhDangTien(don.tong_tien)}
                    </td>
                    <td className="lsdh-trang-thai">
                      <NhanTrangThaiDon trangThai={don.trang_thai} />
                    </td>
                    <td className="lsdh-o-nut">
                      <div className="lsdh-hanh-dong">
                        <Link to={`/don-hang/${don.id}`} className="lsdh-xem">
                          Xem chi tiết
                        </Link>
                        {don.co_kiem_tra_lai && (
                          <button
                            type="button"
                            className="lsdh-nut-kiem-tra"
                            disabled={dangKiem}
                            onClick={() => kiemTra(don.id)}
                          >
                            Kiểm tra lại thanh toán
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {duLieu.tong > SO_DON_MOI_TRANG && (
            <div className="lsdh-phan-trang">
              <PhanTrang
                trang={trang}
                tong={duLieu.tong}
                soDongMoiTrang={SO_DON_MOI_TRANG}
                donVi="đơn hàng"
                onDoiTrang={setTrang}
              />
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default MucLichSuDonHang
