// Trang Yêu cầu rút tiền (khu quản trị), địa chỉ /quan-tri/rut-tien
// Phần 23 mục 23.3, theo thiet_ke/quan_tri_rut_tien/yeu_cau_rut_tien.html. Bốn nút lọc kèm số, bảng 6 cột mới nhất ở trên,
// 20 dòng mỗi trang. Lựa chọn lọc và số trang nằm trên địa chỉ (?trang_thai=&trang=, kế hoạch câu U10); trang vượt quá thì
// tự về trang cuối. Mở lần đầu hiện khung chờ; đổi bộ lọc, trang thì bảng cũ hơi mờ tới khi có bảng mới.
// Dòng chờ duyệt có nút "Đã chuyển", "Từ chối" mở hộp; dòng đã xử lý hiện mã giao dịch hoặc lý do và dòng người xử lý ở
// cột Hành động (câu U1). Xử lý xong: ô thông báo nhỏ, bảng tải lại tại chỗ, đếm lại số tròn của menu (câu U8).
import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import { layDanhSachRutTien, xacNhanDaChuyen, tuChoiYeuCauRut } from '../../../api/quanTriRutTien.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { docSoTrang } from '../../../utils/thongBao.js'
import {
  CAC_LOC_RUT_TIEN,
  docLocRutTien,
  donViLocRutTien,
  cauBangTrongRutTien,
  duongRutTien,
  dongNguoiXuLy,
} from '../../../utils/quanTriRutTien.js'
import { dinhDangNgay, dinhDangTien } from '../../../utils/dinhDang.js'
import PhanTrang from '../../../components/dieu_huong/PhanTrang.jsx'
import NhanTrangThaiRutTien from '../../../components/nhan/NhanTrangThaiRutTien.jsx'
import ManChoQuanTriRutTien from './cac_phan/ManChoQuanTriRutTien.jsx'
import HopDaChuyenTien from './cac_phan/HopDaChuyenTien.jsx'
import HopTuChoiRutTien from './cac_phan/HopTuChoiRutTien.jsx'
import './TrangQuanTriRutTien.css'

const SO_DONG_MOI_TRANG = 20 // Phần chung C16

// Ô cột Hành động của dòng đã xử lý: mã giao dịch hoặc khung lý do, rồi dòng người xử lý
function OXuLy({ yc }) {
  return (
    <div className="qtrt-xu-ly">
      {yc.ma_giao_dich_ngan_hang && <span className="qtrt-ma">Mã giao dịch: {yc.ma_giao_dich_ngan_hang}</span>}
      {yc.ly_do_tu_choi && (
        <span className="qtrt-ly-do">
          <b>Lý do từ chối:</b> {yc.ly_do_tu_choi}
        </span>
      )}
      <span className="qtrt-nguoi-xu-ly">{dongNguoiXuLy(yc)}</span>
    </div>
  )
}

function TrangQuanTriRutTien() {
  const [thamSo] = useSearchParams()
  const loc = docLocRutTien(thamSo.get('trang_thai'))
  const trang = docSoTrang(thamSo.get('trang'))
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const { demLaiSo } = useOutletContext()

  // { loc, trang, so_dem, tong, yeu_cau } của lần tải gần nhất; null: đang tải lần đầu
  const [ketQua, setKetQua] = useState(null)
  const dangTaiMoi = Boolean(ketQua) && (ketQua.loc !== loc || ketQua.trang !== trang)
  const [lanTai, setLanTai] = useState(0) // tăng để đọc lại bảng tại chỗ sau khi xử lý
  // { loai: 'da-chuyen' | 'tu-choi', yc } của hộp đang mở
  const [hop, setHop] = useState(null)

  useEffect(() => {
    // Đổi bộ lọc hoặc trang khi lần tải trước chưa xong thì bỏ kết quả cũ
    let conDung = true
    layDanhSachRutTien(loc, trang).then(
      (kq) => {
        if (!conDung) return
        if (kq.tong > 0 && kq.yeu_cau.length === 0) {
          navigate(duongRutTien(loc, Math.ceil(kq.tong / SO_DONG_MOI_TRANG)), { replace: true })
          return
        }
        setKetQua({ ...kq, loc })
      },
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [loc, trang, lanTai, navigate, hienThongBao])

  function xong(cau) {
    setHop(null)
    setLanTai((n) => n + 1)
    demLaiSo()
    if (cau) hienThongBao(cau)
  }

  // Lỗi dưới ô thì ném lại cho hộp hiện chữ đỏ; lỗi khác (409 đã xử lý, 404): ô thông báo đỏ, đóng hộp, tải lại bảng
  function baoLoi(loi) {
    if (loi.cacO?.ly_do || loi.cacO?.ma_giao_dich) throw loi
    hienThongBao(loi.message, 'loi')
    xong(null)
  }

  async function guiDaChuyen(maGiaoDich) {
    try {
      await xacNhanDaChuyen(hop.yc.id, maGiaoDich)
    } catch (loi) {
      baoLoi(loi)
      return
    }
    xong('Đã xác nhận chuyển tiền')
  }

  async function guiTuChoi(lyDo) {
    try {
      await tuChoiYeuCauRut(hop.yc.id, lyDo)
    } catch (loi) {
      baoLoi(loi)
      return
    }
    xong('Đã từ chối yêu cầu')
  }

  return (
    <>
      <div className="qtrt-dau">
        <h1 className="kqt-tieu-de">Yêu cầu rút tiền</h1>
        <p className="qtrt-thu-nghiem">Bản thử nghiệm: chuyển khoản chỉ mô phỏng</p>
      </div>
      {ketQua === null ? (
        <ManChoQuanTriRutTien />
      ) : (
        <div className="hop hop-bang-qt hien-dan">
          <div className="nhom-nut-tab qtrt-loc" role="group" aria-label="Lọc theo trạng thái">
            {CAC_LOC_RUT_TIEN.map(([giaTri, chu, tenSo]) => (
              <button
                key={giaTri}
                type="button"
                className={`nut-tab${giaTri === loc ? ' dang-chon' : ''}`}
                aria-pressed={giaTri === loc}
                onClick={() => giaTri !== loc && navigate(duongRutTien(giaTri, 1))}
              >
                {chu}
                <em>{ketQua.so_dem[tenSo]}</em>
              </button>
            ))}
            <span className="qtrt-goi-y">Mới nhất ở trên</span>
          </div>

          <div className={`qtrt-bang-va-trang${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
            <div className="khung-bang-qt">
              <table className="bang-qt qtrt-bang">
                <colgroup>
                  <col className="qtrt-cot-ten" />
                  <col className="qtrt-cot-tien" />
                  <col />
                  <col className="qtrt-cot-ngay" />
                  <col className="qtrt-cot-trang-thai" />
                  <col className="qtrt-cot-hanh-dong" />
                </colgroup>
                <thead>
                  <tr>
                    <th>Người cung cấp</th>
                    <th>Số tiền</th>
                    <th>Thông tin ngân hàng</th>
                    <th>Ngày gửi</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {ketQua.yeu_cau.map((yc) => (
                    <tr key={yc.id}>
                      <td>
                        <b className="qtrt-ten">{yc.nguoi_cung_cap}</b>
                      </td>
                      <td>
                        <b className="qtrt-tien">{dinhDangTien(yc.so_tien)}</b>
                      </td>
                      <td>
                        <div className="qtrt-ngan-hang">
                          <b>{yc.ten_ngan_hang}</b>
                          <span>STK: {yc.so_tai_khoan}</span>
                          <span>Chủ TK: {yc.chu_tai_khoan}</span>
                        </div>
                      </td>
                      <td className="qtrt-ngay">{dinhDangNgay(yc.ngay_tao)}</td>
                      <td>
                        <NhanTrangThaiRutTien trangThai={yc.trang_thai} />
                      </td>
                      <td>
                        {yc.trang_thai === 'Chờ duyệt' ? (
                          <div className="qtrt-hai-nut">
                            <button type="button" className="nut-bang-qt" onClick={() => setHop({ loai: 'da-chuyen', yc })}>
                              Đã chuyển
                            </button>
                            <button
                              type="button"
                              className="nut-bang-qt qtrt-nut-do"
                              onClick={() => setHop({ loai: 'tu-choi', yc })}
                            >
                              Từ chối
                            </button>
                          </div>
                        ) : (
                          <OXuLy yc={yc} />
                        )}
                      </td>
                    </tr>
                  ))}
                  {ketQua.yeu_cau.length === 0 && (
                    <tr className="qtrt-trong">
                      <td colSpan={6}>{cauBangTrongRutTien(ketQua.loc)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <PhanTrang
              trang={ketQua.trang}
              tong={ketQua.tong}
              soDongMoiTrang={SO_DONG_MOI_TRANG}
              donVi={donViLocRutTien(ketQua.loc)}
              onDoiTrang={(so) => navigate(duongRutTien(loc, so))}
            />
          </div>
        </div>
      )}

      {hop?.loai === 'da-chuyen' && (
        <HopDaChuyenTien yeuCau={hop.yc} onGui={guiDaChuyen} onDong={() => setHop(null)} />
      )}
      {hop?.loai === 'tu-choi' && (
        <HopTuChoiRutTien yeuCau={hop.yc} onGui={guiTuChoi} onDong={() => setHop(null)} />
      )}
    </>
  )
}

export default TrangQuanTriRutTien
