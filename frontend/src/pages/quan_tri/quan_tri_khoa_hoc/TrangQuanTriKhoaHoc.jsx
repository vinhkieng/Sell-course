// Trang Khóa học (khu quản trị), địa chỉ /quan-tri/khoa-hoc
// Phần 19 mục 19.3, theo thiet_ke/quan_tri_khoa_hoc/danh_sach_khoa_hoc.html. Trang mở đầu khi admin đăng nhập.
// Bốn nút lọc kèm số ("Tất cả", "Đang bán", "Bị ẩn", "Bị gỡ vĩnh viễn"), bảng khóa chưa xóa mới nhất ở trên, 20 dòng
// mỗi trang. Bộ lọc và số trang nằm trên địa chỉ (?trang_thai=bi-an&trang=2, kế hoạch câu U2) để bấm "Xem" rồi quay lại
// vẫn đúng chỗ cũ; trang vượt quá thì tự về trang cuối.
// Khóa admin ẩn, hệ thống ẩn hoặc bị gỡ có thêm dòng "Người xử lý: ..." dưới nhãn trạng thái (máy chủ trả nguoi_xu_ly).
// Mở lần đầu hiện khung chờ; đổi bộ lọc hoặc trang thì bảng cũ hơi mờ, không bấm được tới khi có bảng mới (Phần chung C9).
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { layDanhSachKhoa } from '../../../api/quanTriKhoaHoc.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { dinhDangNgay } from '../../../utils/dinhDang.js'
import { docSoTrang } from '../../../utils/thongBao.js'
import { CAC_LOC_KHOA, docLocKhoa, donViLocKhoa, duongDanhSachKhoa } from '../../../utils/quanTriKhoaHoc.js'
import AnhBiaNho from '../../../components/anh/AnhBiaNho.jsx'
import NhanTrangThaiKhoa from '../../../components/nhan/NhanTrangThaiKhoa.jsx'
import PhanTrang from '../../../components/dieu_huong/PhanTrang.jsx'
import ManChoQuanTriKhoaHoc from './cac_phan/ManChoQuanTriKhoaHoc.jsx'
import './TrangQuanTriKhoaHoc.css'

const SO_DONG_MOI_TRANG = 20 // Phần chung C16

function TrangQuanTriKhoaHoc() {
  const [thamSo] = useSearchParams()
  const loc = docLocKhoa(thamSo.get('trang_thai'))
  const trang = docSoTrang(thamSo.get('trang'))
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  // { loc, trang, so_dem, tong, khoa_hoc } của lần tải gần nhất; null: đang tải lần đầu
  const [ketQua, setKetQua] = useState(null)
  const dangTaiMoi = Boolean(ketQua) && (ketQua.loc !== loc || ketQua.trang !== trang)

  useEffect(() => {
    // Đổi bộ lọc hoặc trang khi lần tải trước chưa xong thì bỏ kết quả cũ
    let conDung = true
    layDanhSachKhoa(loc, trang).then(
      (kq) => {
        if (!conDung) return
        if (kq.tong > 0 && kq.khoa_hoc.length === 0) {
          navigate(duongDanhSachKhoa(loc, Math.ceil(kq.tong / SO_DONG_MOI_TRANG)), { replace: true })
          return
        }
        setKetQua({ ...kq, loc })
      },
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [loc, trang, navigate, hienThongBao])

  return (
    <>
      <h1 className="kqt-tieu-de">Khóa học</h1>
      {ketQua === null ? (
        <ManChoQuanTriKhoaHoc />
      ) : (
        <div className="hop hop-bang-qt hien-dan">
          <div className="nhom-nut-tab" role="group" aria-label="Lọc theo trạng thái">
            {CAC_LOC_KHOA.map(([giaTri, chu, tenSo]) => (
              <button
                key={giaTri}
                type="button"
                className={`nut-tab${giaTri === loc ? ' dang-chon' : ''}`}
                aria-pressed={giaTri === loc}
                onClick={() => giaTri !== loc && navigate(duongDanhSachKhoa(giaTri, 1))}
              >
                {chu}
                <em>{ketQua.so_dem[tenSo]}</em>
              </button>
            ))}
          </div>

          <div className={`qtkh-bang-va-trang${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
            <div className="khung-bang-qt">
              <table className="bang-qt gon qtkh-bang">
                <thead>
                  <tr>
                    <th>Khóa học</th>
                    <th>Người cung cấp</th>
                    <th>Danh mục</th>
                    <th>Ngày đăng</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {ketQua.khoa_hoc.map((k) => (
                    <tr key={k.id}>
                      <td>
                        <div className="qtkh-o-khoa">
                          <AnhBiaNho anhBia={k.anh_bia} idKhoa={k.id} />
                          <b>{k.ten_khoa_hoc}</b>
                        </div>
                      </td>
                      <td>{k.ten_nguoi_cung_cap}</td>
                      <td>{k.ten_danh_muc}</td>
                      <td className="qtkh-ngay">{dinhDangNgay(k.ngay_tao)}</td>
                      <td className="qtkh-trang-thai">
                        <NhanTrangThaiKhoa trangThai={k.trang_thai} biAnBoi={k.bi_an_boi} />
                        {k.nguoi_xu_ly && <div className="qtkh-nguoi-xu-ly">Người xử lý: {k.nguoi_xu_ly}</div>}
                      </td>
                      <td>
                        <Link className="nut-bang-qt" to={`/quan-tri/khoa-hoc/${k.id}`}>
                          Xem
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PhanTrang
              trang={ketQua.trang}
              tong={ketQua.tong}
              soDongMoiTrang={SO_DONG_MOI_TRANG}
              donVi={donViLocKhoa(ketQua.loc)}
              onDoiTrang={(so) => navigate(duongDanhSachKhoa(loc, so))}
            />
          </div>
        </div>
      )}
    </>
  )
}

export default TrangQuanTriKhoaHoc
