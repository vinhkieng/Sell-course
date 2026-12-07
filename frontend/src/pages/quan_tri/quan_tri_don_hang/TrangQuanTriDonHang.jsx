// Trang Đơn hàng (khu quản trị), địa chỉ /quan-tri/don-hang
// Phần 22 mục 22.3, theo thiet_ke/quan_tri_don_hang/don_hang.html. Ô tìm theo mã đơn, tên đăng nhập hoặc Gmail (tự tìm khi
// ngừng gõ khoảng 0,4 giây), năm nút lọc kèm số theo từ khóa đang tìm, bảng 6 cột mới nhất ở trên, 20 dòng mỗi trang.
// Từ khóa, lựa chọn lọc, số trang nằm trên địa chỉ (?tu_khoa=&trang_thai=&trang=, kế hoạch câu U10); trang vượt quá thì
// tự về trang cuối. Mở lần đầu hiện khung chờ; đổi từ khóa, bộ lọc, trang thì bảng cũ hơi mờ tới khi có bảng mới.
// Bấm một dòng mở hộp "Chi tiết đơn hàng" (không ghi lên địa chỉ). Hoàn tiền xong thì bảng tải lại tại chỗ.
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { layDanhSachDonHang } from '../../../api/quanTriDonHang.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { docSoTrang } from '../../../utils/thongBao.js'
import { chuanHoaTuKhoa } from '../../../utils/quanTriNguoiDung.js'
import { CAC_LOC_DON, docLocDon, donViLocDon, cauBangTrong, duongDonHang, chuKhoaKhac } from '../../../utils/quanTriDonHang.js'
import { dinhDangNgay, dinhDangTien, dinhDangNgayGio } from '../../../utils/dinhDang.js'
import PhanTrang from '../../../components/dieu_huong/PhanTrang.jsx'
import NhanTrangThaiDon from '../../../components/nhan/NhanTrangThaiDon.jsx'
import ManChoQuanTriDonHang from './cac_phan/ManChoQuanTriDonHang.jsx'
import HopChiTietDonHang from './cac_phan/HopChiTietDonHang.jsx'
import './TrangQuanTriDonHang.css'

const SO_DONG_MOI_TRANG = 20 // Phần chung C16
const CHO_GO = 400 // mili giây ngừng gõ thì tìm (kế hoạch câu U10)
const TU_KHOA_TOI_DA = 100 // như máy chủ

// "dd/mm/yyyy HH:mm" tách thành giờ để hiện dòng xám dưới ngày như thiết kế
const gioCua = (ngay) => dinhDangNgayGio(ngay).slice(11)

function TrangQuanTriDonHang() {
  const [thamSo] = useSearchParams()
  const tuKhoa = chuanHoaTuKhoa(thamSo.get('tu_khoa'))
  const loc = docLocDon(thamSo.get('trang_thai'))
  const trang = docSoTrang(thamSo.get('trang'))
  const navigate = useNavigate()
  const hienThongBao = useThongBao()

  // { tuKhoa, loc, trang, so_dem, tong, don_hang } của lần tải gần nhất; null: đang tải lần đầu
  const [ketQua, setKetQua] = useState(null)
  const dangTaiMoi = Boolean(ketQua) && (ketQua.tuKhoa !== tuKhoa || ketQua.loc !== loc || ketQua.trang !== trang)
  const [lanTai, setLanTai] = useState(0) // tăng để đọc lại bảng tại chỗ sau khi hoàn tiền
  const [idDonMo, setIdDonMo] = useState(null)
  // Giữ cố định giữa các lần vẽ lại để hộp chi tiết không tải lại dữ liệu mỗi khi bảng đổi
  const dongHop = useCallback(() => setIdDonMo(null), [])
  const taiLaiBang = useCallback(() => setLanTai((n) => n + 1), [])

  // Chữ trong ô tìm; địa chỉ đổi từ ngoài (bấm "Đơn hàng" ở menu) thì ô theo địa chỉ
  const [chuTim, setChuTim] = useState(tuKhoa)
  const [tuKhoaDaThay, setTuKhoaDaThay] = useState(tuKhoa)
  if (tuKhoa !== tuKhoaDaThay) {
    setTuKhoaDaThay(tuKhoa)
    if (chuanHoaTuKhoa(chuTim) !== tuKhoa) setChuTim(tuKhoa)
  }

  // Ngừng gõ 0,4 giây thì ghi từ khóa lên địa chỉ (thay địa chỉ, không thêm bước "Quay lại"), về trang 1
  useEffect(() => {
    const moi = chuanHoaTuKhoa(chuTim)
    if (moi === tuKhoa) return undefined
    const hen = setTimeout(() => navigate(duongDonHang(moi, loc, 1), { replace: true }), CHO_GO)
    return () => clearTimeout(hen)
  }, [chuTim, tuKhoa, loc, navigate])

  useEffect(() => {
    // Đổi từ khóa, bộ lọc hoặc trang khi lần tải trước chưa xong thì bỏ kết quả cũ
    let conDung = true
    layDanhSachDonHang(tuKhoa, loc, trang).then(
      (kq) => {
        if (!conDung) return
        if (kq.tong > 0 && kq.don_hang.length === 0) {
          navigate(duongDonHang(tuKhoa, loc, Math.ceil(kq.tong / SO_DONG_MOI_TRANG)), { replace: true })
          return
        }
        setKetQua({ ...kq, tuKhoa, loc })
      },
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [tuKhoa, loc, trang, lanTai, navigate, hienThongBao])

  const cauTrong = ketQua && cauBangTrong(ketQua.loc, ketQua.tuKhoa)

  return (
    <>
      <h1 className="kqt-tieu-de">Đơn hàng</h1>
      {ketQua === null ? (
        <ManChoQuanTriDonHang />
      ) : (
        <div className="hop hop-bang-qt hien-dan">
          <label className="qtdh-o-tim">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="text"
              placeholder="Tìm theo mã đơn, tên đăng nhập hoặc Gmail học viên"
              aria-label="Tìm đơn hàng"
              maxLength={TU_KHOA_TOI_DA}
              value={chuTim}
              onChange={(e) => setChuTim(e.target.value)}
            />
          </label>
          <div className="nhom-nut-tab qtdh-loc" role="group" aria-label="Lọc theo trạng thái">
            {CAC_LOC_DON.map(([giaTri, chu, tenSo]) => (
              <button
                key={giaTri}
                type="button"
                className={`nut-tab${giaTri === loc ? ' dang-chon' : ''}`}
                aria-pressed={giaTri === loc}
                onClick={() => giaTri !== loc && navigate(duongDonHang(chuanHoaTuKhoa(chuTim), giaTri, 1))}
              >
                {chu}
                <em>{ketQua.so_dem[tenSo]}</em>
              </button>
            ))}
            <span className="qtdh-goi-y">Mới nhất ở trên. Bấm vào một dòng để xem chi tiết</span>
          </div>

          <div className={`qtdh-bang-va-trang${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
            <div className="khung-bang-qt">
              <table className="bang-qt qtdh-bang">
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Học viên</th>
                    <th>Ngày tạo</th>
                    <th>Các khóa trong đơn</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {ketQua.don_hang.map((don) => (
                    <tr
                      key={don.id}
                      className="qtdh-dong"
                      tabIndex={0}
                      onClick={() => setIdDonMo(don.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setIdDonMo(don.id)
                        }
                      }}
                    >
                      <td>
                        <b>{don.ma_don}</b>
                      </td>
                      <td>
                        <span className="qtdh-dong-chu">
                          <b className="qtdh-ten">{don.ten_dang_nhap}</b>
                        </span>
                        <span className="qtdh-dong-chu qtdh-mo">{don.gmail}</span>
                      </td>
                      <td>
                        <span className="qtdh-dong-chu qtdh-ngay">{dinhDangNgay(don.ngay_tao)}</span>
                        <span className="qtdh-dong-chu qtdh-mo">{gioCua(don.ngay_tao)}</span>
                      </td>
                      <td>
                        <span className="qtdh-dong-chu">{don.khoa_dau}</span>
                        {chuKhoaKhac(don.so_khoa_khac) && (
                          <span className="qtdh-dong-chu qtdh-mo">{chuKhoaKhac(don.so_khoa_khac)}</span>
                        )}
                      </td>
                      <td>
                        <b className="qtdh-tien">{dinhDangTien(don.tong_tien)}</b>
                      </td>
                      <td>
                        <NhanTrangThaiDon trangThai={don.trang_thai} />
                      </td>
                    </tr>
                  ))}
                  {ketQua.don_hang.length === 0 && cauTrong && (
                    <tr className="qtdh-trong">
                      <td colSpan={6}>{cauTrong}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <PhanTrang
              trang={ketQua.trang}
              tong={ketQua.tong}
              soDongMoiTrang={SO_DONG_MOI_TRANG}
              donVi={donViLocDon(ketQua.loc)}
              onDoiTrang={(so) => navigate(duongDonHang(tuKhoa, loc, so))}
            />
          </div>
        </div>
      )}

      {idDonMo !== null && (
        <HopChiTietDonHang idDon={idDonMo} onDong={dongHop} onDaDoi={taiLaiBang} />
      )}
    </>
  )
}

export default TrangQuanTriDonHang
