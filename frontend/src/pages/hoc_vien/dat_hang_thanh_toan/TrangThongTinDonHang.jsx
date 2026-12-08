// Trang Thông tin đơn hàng, địa chỉ /thong-tin-don-hang?khoa=<id>,<id> hoặc /thong-tin-don-hang?mua_ngay=<id>
// Phần 13 mục 13.3, 13.4, theo thiet_ke/dat_hang_thanh_toan/thong_tin_don_hang.html và thong_tin_don_hang_thieu_ho_so.html.
// Chỉ học viên (bộ chặn ở router/AppRouter.jsx). Mở trang không ghi gì: GET /api/dat-hang/xem-truoc; khóa không mua được
// bị bỏ kèm câu báo ở dải vàng đầu khung "Đơn hàng của bạn" (kế hoạch câu U3). Không còn khóa nào (hoặc đường dẫn sai
// dạng, câu U7) thì quay về giỏ hoặc trang khóa kèm "Các khóa bạn chọn không còn mua được.".
// Bấm "Thanh toán": POST /api/don-hang rồi chuyển trình duyệt sang VNPay; có thay đổi (409) thì ở lại, hiện dải vàng
// "Đơn hàng có thay đổi..." và "Giá đã đổi từ ... thành ..." dưới khóa đổi giá, tổng tiền tính lại.
// Dưới 1024px: "Thông tin người đặt" trên, "Đơn hàng của bạn" dưới, không dính (câu U1).
// Khối "Phương thức thanh toán" (mục 13.3): chưa chọn mà bấm "Thanh toán" thì báo đỏ, không gửi máy chủ; chọn phương
// thức chưa hỗ trợ thì nút mờ. Lựa chọn giữ nguyên khi đơn có thay đổi (409), tải lại trang thì về chưa chọn.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { xemTruocDon, taoDon } from '../../../api/datHang.js'
import { dinhDangTien } from '../../../utils/dinhDang.js'
import { tongTien } from '../../../utils/gioHang.js'
import { docThamSoDatHang, duongQuayVe, cauBoKhoa, cauDoiGia, gopKhoaBiBo } from '../../../utils/donHang.js'
import AnhBiaNho from '../../../components/anh/AnhBiaNho.jsx'
import ChonPhuongThuc from './cac_phan/ChonPhuongThuc.jsx'
import './TrangThongTinDonHang.css'

const GHI_CHU_TOI_DA = 500

// Giá trị lấy từ hồ sơ; trống thì "Chưa có" chữ mờ (kế hoạch câu U7)
const giaTriHoSo = (giaTri) => (giaTri ? <b>{giaTri}</b> : <b className="ttdh-chua-co">Chưa có</b>)

function TrangThongTinDonHang() {
  const { search } = useLocation()
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const datHang = useMemo(() => docThamSoDatHang(search), [search])

  // duLieu: những gì máy chủ trả lúc mở trang (người đặt, hồ sơ đủ chưa, tên cổng), gắn với chuỗi tìm kiếm đã tải
  const [duLieu, setDuLieu] = useState(null)
  const [khoaHoc, setKhoaHoc] = useState([])
  const [khoaBiBo, setKhoaBiBo] = useState([])
  const [doiGia, setDoiGia] = useState({})
  const [coThayDoi, setCoThayDoi] = useState(false)
  const [ghiChu, setGhiChu] = useState('')
  const [phuongThuc, setPhuongThuc] = useState(null)
  const [loiPhuongThuc, setLoiPhuongThuc] = useState(null)
  const [dangGui, setDangGui] = useState(false)
  // Chỉ báo và chuyển trang một lần (StrictMode chạy effect hai lần ở chế độ chạy thử)
  const daQuayVe = useRef(false)

  useEffect(() => {
    const quayVe = () => {
      if (daQuayVe.current) return
      daQuayVe.current = true
      hienThongBao('Các khóa bạn chọn không còn mua được.')
      navigate(duongQuayVe(datHang), { replace: true })
    }
    if (!datHang) {
      quayVe()
      return undefined
    }
    let conDung = true
    xemTruocDon(datHang).then(
      (kq) => {
        if (!conDung) return
        if (kq.khoa_hoc.length === 0) return quayVe()
        setDuLieu({ ...kq, chuoi: search })
        setKhoaHoc(kq.khoa_hoc)
        setKhoaBiBo(kq.khoa_bi_bo)
        setDoiGia({})
        setCoThayDoi(false)
      },
      (loi) => {
        if (!conDung) return
        if (loi.status === 400) quayVe()
        else hienThongBao(loi.message, 'loi')
      },
    )
    return () => {
      conDung = false
    }
  }, [datHang, search, navigate, hienThongBao])

  // Bấm "Quay lại" từ trang VNPay, trình duyệt có thể khôi phục trang cũ đang ở trạng thái "đang gửi": mở lại nút
  useEffect(() => {
    const khiHienLai = (suKien) => suKien.persisted && setDangGui(false)
    window.addEventListener('pageshow', khiHienLai)
    return () => window.removeEventListener('pageshow', khiHienLai)
  }, [])

  // Đang tải: giữ chiều cao để chân trang không nhảy; có dữ liệu thì trang hiện mờ dần (Phần chung C9)
  if (!duLieu || duLieu.chuoi !== search) return <div className="cho-trang" aria-busy="true" />

  const { nguoi_dat: nguoiDat, ho_so_du: hoSoDu, ten_cong: tenCong } = duLieu

  async function thanhToan() {
    if (!phuongThuc) {
      setLoiPhuongThuc('Vui lòng chọn phương thức thanh toán')
      return
    }
    setDangGui(true)
    try {
      const kq = await taoDon({
        khoa: khoaHoc.map((k) => ({ id: k.id, gia: k.gia_ban })),
        ghi_chu: ghiChu,
        tu: datHang.tu,
        phuong_thuc: phuongThuc,
      })
      window.location.assign(kq.duong_dan_thanh_toan)
    } catch (loi) {
      setDangGui(false)
      if (loi.ma === 'DON_THAY_DOI') {
        const { khoa_hoc: moi, khoa_bi_bo: biBo, doi_gia: cacDoiGia } = loi.them
        if (moi.length === 0) {
          hienThongBao('Các khóa bạn chọn không còn mua được.')
          navigate(duongQuayVe(datHang), { replace: true })
          return
        }
        setKhoaHoc(moi)
        setKhoaBiBo((cu) => gopKhoaBiBo(cu, biBo))
        setDoiGia(Object.fromEntries(cacDoiGia.map((d) => [d.id, d])))
        setCoThayDoi(true)
      } else if (loi.ma === 'THIEU_HO_SO') {
        setDuLieu((cu) => ({ ...cu, ho_so_du: false }))
      } else if (loi.cacO.phuong_thuc) {
        setLoiPhuongThuc(loi.cacO.phuong_thuc)
      } else {
        hienThongBao(loi.message, 'loi')
      }
    }
  }

  const coDaiVang = coThayDoi || khoaBiBo.length > 0

  return (
    <main className="ttdh hien-dan">
      <nav className="ttdh-vi-tri" aria-label="Vị trí">
        <Link to="/">Trang chủ</Link> /{' '}
        {datHang.tu === 'mua_ngay' ? (
          <Link to={`/khoa-hoc/${datHang.ids[0]}`}>{khoaHoc[0].ten_khoa_hoc}</Link>
        ) : (
          <Link to="/gio-hang">Giỏ hàng</Link>
        )}{' '}
        / <b>Thông tin đơn hàng</b>
      </nav>
      <h1>Thông tin đơn hàng</h1>

      <div className="ttdh-than">
        <section className="hop ttdh-nguoi-dat">
          <h2>Thông tin người đặt</h2>
          <div className="ttdh-lay-tu">
            <span>Lấy từ hồ sơ của bạn.</span>
            <Link to="/ho-so#thong-tin-ca-nhan">Cập nhật hồ sơ</Link>
          </div>
          <div className="ttdh-cot">
            <div>
              <div className="ttdh-dong">
                <span>Họ và tên</span>
                {giaTriHoSo(nguoiDat.ho_ten?.trim())}
              </div>
              <div className="ttdh-dong">
                <span>Gmail</span>
                {giaTriHoSo(nguoiDat.gmail)}
              </div>
              <div className="ttdh-dong">
                <span>Số điện thoại</span>
                {giaTriHoSo(nguoiDat.so_dien_thoai)}
              </div>
            </div>
            {!hoSoDu && (
              <div className="ttdh-thieu-ho-so" role="alert">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></svg>
                <span>Hồ sơ của bạn còn thiếu họ tên hoặc số điện thoại. Vui lòng cập nhật hồ sơ để thanh toán.</span>
                <Link to="/ho-so#thong-tin-ca-nhan" className="ttdh-nut-cap-nhat">
                  Cập nhật hồ sơ
                </Link>
              </div>
            )}
            <span className="ttdh-ghi-chu-nho">
              Gmail và số điện thoại dùng để quản trị viên liên hệ khi đơn hàng có sự cố.
            </span>
            <label className="ttdh-ghi-chu">
              <span>
                Ghi chú <span className="ttdh-goi-y">(không bắt buộc)</span>
              </span>
              <textarea
                rows={4}
                maxLength={GHI_CHU_TOI_DA}
                placeholder="Bạn muốn nhắn gì cho chúng tôi?"
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
              />
              <span className="ttdh-goi-y ttdh-dem">
                {ghiChu.length}/{GHI_CHU_TOI_DA} ký tự
              </span>
            </label>
          </div>
        </section>

        <aside className="hop ttdh-don">
          <h2>Đơn hàng của bạn</h2>
          {coDaiVang && (
            <div className="ttdh-dai-vang" role="status">
              {coThayDoi && <b>Đơn hàng có thay đổi, vui lòng xem lại trước khi thanh toán.</b>}
              {khoaBiBo.map((k) => (
                <span key={k.id}>{cauBoKhoa(k)}</span>
              ))}
            </div>
          )}
          {khoaHoc.map((k) => (
            <div key={k.id} className="ttdh-khoa">
              <div className="ttdh-khoa-dong">
                <AnhBiaNho anhBia={k.anh_bia} idKhoa={k.id} lon />
                <b className="ttdh-khoa-ten">{k.ten_khoa_hoc}</b>
                <b className="ttdh-khoa-gia">{dinhDangTien(k.gia_ban)}</b>
              </div>
              {doiGia[k.id] && (
                <p className="ttdh-doi-gia">{cauDoiGia(doiGia[k.id].gia_cu, doiGia[k.id].gia_moi)}</p>
              )}
            </div>
          ))}
          <div className="ttdh-tong">
            <b>Tổng tiền</b>
            <b className="ttdh-tong-tien">{dinhDangTien(tongTien(khoaHoc))}</b>
          </div>
          <ChonPhuongThuc
            tenCong={tenCong}
            phuongThuc={phuongThuc}
            onChon={(ma) => {
              setPhuongThuc(ma)
              setLoiPhuongThuc(null)
            }}
            loi={loiPhuongThuc}
          />
          <button
            type="button"
            className="ttdh-nut-thanh-toan"
            disabled={!hoSoDu || dangGui || (phuongThuc !== null && phuongThuc !== 'vnpay')}
            onClick={thanhToan}
          >
            Thanh toán
          </button>
          <div className="ttdh-an-toan">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            Thanh toán an toàn qua {tenCong}
          </div>
          <div className="ttdh-30-phut">Bạn có 30 phút để hoàn tất thanh toán sau khi bấm nút này</div>
        </aside>
      </div>
    </main>
  )
}

export default TrangThongTinDonHang
