// Phần của trang Đơn hàng: hộp "Chi tiết đơn hàng"
// Phần 22 mục 22.4, 22.5, theo thiet_ke/quan_tri_don_hang/don_hang_chi_tiet_don_moi.html và don_hang_chi_tiet_qua_7_ngay.html.
// Nhãn trạng thái, thông tin học viên (trống thì "-", kế hoạch câu U6), khung các khóa (bốn ô tiền, hàng "Tiến độ học" hoặc
// "Người hoàn tiền", nút "Hoàn tiền" hoặc nút mờ kèm "Đã quá 7 ngày"), ba dòng ngày và mã giao dịch, bảng "Lịch sử giao dịch
// VNPay" (ẩn khi đơn chưa có dòng sổ, câu U9). Đang tải thì khung chờ trong hộp; hộp dài thì cuộn bên trong.
// Hoàn tiền (câu U8): xong thì ô thông báo "Đã ghi nhận hoàn tiền", hộp vẽ lại; bị từ chối thì ô thông báo đỏ và tải lại hộp.
import { useCallback, useEffect, useState } from 'react'
import { layChiTietDonHang, hoanTienKhoaHoc } from '../../../../api/quanTriDonHang.js'
import { useThongBao } from '../../../../hooks/useThongBao.js'
import { dinhDangTien, dinhDangNgayGio, chuNguonDen } from '../../../../utils/dinhDang.js'
import { oTrong } from '../../../../utils/quanTriBaoCao.js'
import { chuTienDo, chuOTien, chuMucChia } from '../../../../utils/quanTriDonHang.js'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'
import NhanTrangThaiDon from '../../../../components/nhan/NhanTrangThaiDon.jsx'
import NhanNguonBan from '../../../../components/nhan/NhanNguonBan.jsx'
import HopHoanTien from './HopHoanTien.jsx'
import './HopChiTietDonHang.css'

// Chữ mờ thay cho giá trị chưa có ("Không có ghi chú", "Chưa thanh toán", "Chưa có")
const ChuMo = ({ children }) => <span className="qtdh-chu-mo">{children}</span>

// Một ô nhỏ trong khung khóa: nhãn xám ở trên, giá trị đậm ở dưới
function OKhoa({ nhan, children, rong = false }) {
  return (
    <div className={`qtdh-o${rong ? ' rong' : ''}`}>
      <span className="qtdh-o-nhan">{nhan}</span>
      <span className="qtdh-o-gia-tri">{children}</span>
    </div>
  )
}

function KhoaTrongDon({ khoa, onHoanTien }) {
  return (
    <div className="qtdh-khoa">
      <span className="qtdh-ten-khoa">{khoa.ten_khoa_hoc}</span>
      <span className="qtdh-ben-phai">
        <b className="qtdh-gia">{dinhDangTien(khoa.gia)}</b>
        {khoa.da_hoan_tien && <span className="nhan qtdh-nhan-nho qtdh-da-hoan">Đã hoàn tiền</span>}
        {khoa.hoan_duoc && (
          <button type="button" className="qtdh-nut-hoan" onClick={() => onHoanTien(khoa)}>
            Hoàn tiền
          </button>
        )}
        {khoa.qua_7_ngay && (
          <span className="qtdh-qua-han">
            <button type="button" className="qtdh-nut-hoan" disabled>
              Hoàn tiền
            </button>
            <span>Đã quá 7 ngày</span>
          </span>
        )}
      </span>
      <div className="qtdh-cac-o">
        <OKhoa nhan="Nguồn">
          {khoa.nguon_ban ? <NhanNguonBan nguonBan={khoa.nguon_ban} /> : <span className="qtdh-gach">-</span>}
        </OKhoa>
        <OKhoa nhan="Mức chia">{chuMucChia(khoa.ti_le_chia)}</OKhoa>
        <OKhoa nhan="Người cung cấp nhận">{chuOTien(khoa.nguoi_cung_cap_nhan, khoa.da_hoan_tien)}</OKhoa>
        <OKhoa nhan="AVA nhận">{chuOTien(khoa.ava_nhan)}</OKhoa>
        {khoa.da_hoan_tien ? (
          khoa.nguoi_hoan_tien && (
            <OKhoa nhan="Người hoàn tiền" rong>
              {khoa.nguoi_hoan_tien}
            </OKhoa>
          )
        ) : (
          <OKhoa nhan="Tiến độ học" rong>
            {chuTienDo(khoa.tien_do)}
            {khoa.tien_do?.qua_30 && <span className="nhan qtdh-nhan-nho qtdh-qua-30">Đã học quá 30%</span>}
          </OKhoa>
        )}
      </div>
    </div>
  )
}

function ManChoHop() {
  return (
    <div className="qtdh-hop-cho" aria-busy="true">
      <KhoiCho rong={110} cao={26} bo={999} />
      {[0, 1, 2, 3, 4].map((i) => (
        <KhoiCho key={i} rong={`${60 - i * 6}%`} cao={16} />
      ))}
      <KhoiCho rong="100%" cao={180} bo={16} />
      {[0, 1, 2].map((i) => (
        <KhoiCho key={`n${i}`} rong="50%" cao={16} />
      ))}
    </div>
  )
}

function HopChiTietDonHang({ idDon, onDong, onDaDoi }) {
  const hienThongBao = useThongBao()
  const [don, setDon] = useState(null)
  const [khoaHoan, setKhoaHoan] = useState(null) // khóa đang mở hộp "Hoàn tiền khóa học này?"

  const taiDon = useCallback(() => {
    let conDung = true
    layChiTietDonHang(idDon).then(
      (kq) => conDung && setDon(kq),
      (loi) => {
        if (!conDung) return
        hienThongBao(loi.message, 'loi')
        onDong()
      },
    )
    return () => {
      conDung = false
    }
  }, [idDon, hienThongBao, onDong])

  useEffect(() => taiDon(), [taiDon])

  async function guiHoanTien() {
    try {
      const moi = await hoanTienKhoaHoc(khoaHoan.id)
      setDon(moi)
      hienThongBao('Đã ghi nhận hoàn tiền')
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      taiDon()
    }
    setKhoaHoan(null)
    onDaDoi()
  }

  const tenCong = don?.ten_cong

  return (
    <>
      <HopThoai
        tieuDe="Chi tiết đơn hàng"
        nutX
        onDong={onDong}
        chiDongBangNut={khoaHoan !== null}
        cacNut={
          <button type="button" className="nut-vien" onClick={onDong}>
            Đóng
          </button>
        }
      >
        <div className="qtdh-hop">
          {don === null ? (
            <ManChoHop />
          ) : (
            <div className="hien-dan">
              <NhanTrangThaiDon trangThai={don.trang_thai} />
              <dl className="qtdh-thong-tin">
                <dt>Mã đơn</dt>
                <dd>{don.ma_don}</dd>
                <dt>Họ tên</dt>
                <dd>{oTrong(don.ho_ten)}</dd>
                <dt>Gmail</dt>
                <dd>{don.gmail}</dd>
                <dt>Số điện thoại</dt>
                <dd>{oTrong(don.so_dien_thoai)}</dd>
                <dt>Ghi chú của học viên</dt>
                <dd>{don.ghi_chu ? don.ghi_chu : <ChuMo>Không có ghi chú</ChuMo>}</dd>
              </dl>

              <div className="qtdh-khung-khoa">
                <div className="qtdh-nhan-muc">Các khóa trong đơn ({don.khoa_hoc.length} khóa)</div>
                {don.khoa_hoc.map((k) => (
                  <KhoaTrongDon key={k.id} khoa={k} onHoanTien={setKhoaHoan} />
                ))}
                <div className="qtdh-tong">
                  <b>Tổng tiền</b>
                  <b className="qtdh-tong-tien">{dinhDangTien(don.tong_tien)}</b>
                </div>
              </div>

              <dl className="qtdh-thong-tin qtdh-ngay-thang">
                <dt>Ngày tạo đơn</dt>
                <dd>{dinhDangNgayGio(don.ngay_tao)}</dd>
                <dt>Ngày thanh toán</dt>
                <dd>{don.ngay_thanh_toan ? dinhDangNgayGio(don.ngay_thanh_toan) : <ChuMo>Chưa thanh toán</ChuMo>}</dd>
                <dt>Mã giao dịch {tenCong}</dt>
                <dd>{don.ma_giao_dich_cong ? don.ma_giao_dich_cong : <ChuMo>Chưa có</ChuMo>}</dd>
              </dl>

              {don.giao_dich.length > 0 && (
                <div className="qtdh-so">
                  <div className="qtdh-nhan-muc">Lịch sử giao dịch {tenCong}</div>
                  <div className="qtdh-khung-so">
                    <table>
                      <thead>
                        <tr>
                          <th>Thời điểm</th>
                          <th>Nguồn</th>
                          <th>Kết quả</th>
                          <th>Số tiền</th>
                          <th>Ngân hàng</th>
                        </tr>
                      </thead>
                      <tbody>
                        {don.giao_dich.map((g, i) => (
                          <tr key={i}>
                            <td>{dinhDangNgayGio(g.thoi_diem)}</td>
                            <td>{chuNguonDen(g.nguon_den, tenCong)}</td>
                            <td>{g.ket_qua}</td>
                            <td>{g.so_tien === null ? '-' : dinhDangTien(g.so_tien)}</td>
                            <td>{oTrong(g.ngan_hang)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </HopThoai>

      {khoaHoan && <HopHoanTien khoa={khoaHoan} onGui={guiHoanTien} onDong={() => setKhoaHoan(null)} />}
    </>
  )
}

export default HopChiTietDonHang
