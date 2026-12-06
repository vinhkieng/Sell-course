// Trang Người dùng (khu quản trị), địa chỉ /quan-tri/nguoi-dung
// Phần 21 mục 21.3, theo thiet_ke/quan_tri_nguoi_dung/nguoi_dung.html và nguoi_dung_mo_khoa.html.
// Dòng "Bị khóa" kèm lý do và người khóa (admin ghi ở nguoi_dung.id_quan_tri_vien).
// Ô tìm (tự tìm khi ngừng gõ khoảng 0,4 giây, kế hoạch câu U5), nút lọc "Vai trò:", bảng 6 cột mới tạo ở trên, 20 dòng
// mỗi trang. Từ khóa, vai trò, số trang nằm trên địa chỉ (?tu_khoa=&vai_tro=&trang=, câu U7); trang vượt quá thì tự về
// trang cuối. Mở lần đầu hiện khung chờ; đổi từ khóa, bộ lọc, trang thì bảng cũ hơi mờ tới khi có bảng mới (Phần chung C9).
// Khóa, mở khóa xong: ô thông báo nhỏ, bảng tải lại tại chỗ, đếm lại số tròn của menu. Lỗi khác lỗi dưới ô lý do (409,
// 403, 404): ô thông báo đỏ, đóng hộp, tải lại bảng (câu U4).
import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import { layDanhSachNguoiDung, khoaTaiKhoan, moKhoaTaiKhoan } from '../../../api/quanTriNguoiDung.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { docSoTrang } from '../../../utils/thongBao.js'
import {
  CAC_LOC_VAI_TRO,
  docLocVaiTro,
  chuanHoaTuKhoa,
  duongNguoiDung,
  nhanVaiTro,
  oHoTen,
  dongLyDoKhoa,
} from '../../../utils/quanTriNguoiDung.js'
import { VAI_TRO } from '../../../constants/vaiTro.js'
import PhanTrang from '../../../components/dieu_huong/PhanTrang.jsx'
import ManChoQuanTriNguoiDung from './cac_phan/ManChoQuanTriNguoiDung.jsx'
import HopKhoaTaiKhoan from './cac_phan/HopKhoaTaiKhoan.jsx'
import HopMoKhoaTaiKhoan from './cac_phan/HopMoKhoaTaiKhoan.jsx'
import './TrangQuanTriNguoiDung.css'

const SO_DONG_MOI_TRANG = 20 // Phần chung C16
const CHO_GO = 400 // mili giây ngừng gõ thì tìm (câu U5)
const TU_KHOA_TOI_DA = 100 // như máy chủ

function TrangQuanTriNguoiDung() {
  const [thamSo] = useSearchParams()
  const tuKhoa = chuanHoaTuKhoa(thamSo.get('tu_khoa'))
  const vaiTro = docLocVaiTro(thamSo.get('vai_tro'))
  const trang = docSoTrang(thamSo.get('trang'))
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const { demLaiSo } = useOutletContext()

  // { tuKhoa, vaiTro, trang, tong, nguoi_dung } của lần tải gần nhất; null: đang tải lần đầu
  const [ketQua, setKetQua] = useState(null)
  const dangTaiMoi =
    Boolean(ketQua) && (ketQua.tuKhoa !== tuKhoa || ketQua.vaiTro !== vaiTro || ketQua.trang !== trang)
  const [lanTai, setLanTai] = useState(0) // tăng để đọc lại bảng tại chỗ sau khi khóa, mở khóa
  const [hop, setHop] = useState(null) // { loai: 'khoa' | 'mo', nd }

  // Chữ trong ô tìm; địa chỉ đổi từ ngoài (bấm "Người dùng" ở menu) thì ô theo địa chỉ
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
    const hen = setTimeout(() => navigate(duongNguoiDung(moi, vaiTro, 1), { replace: true }), CHO_GO)
    return () => clearTimeout(hen)
  }, [chuTim, tuKhoa, vaiTro, navigate])

  useEffect(() => {
    // Đổi từ khóa, bộ lọc hoặc trang khi lần tải trước chưa xong thì bỏ kết quả cũ
    let conDung = true
    layDanhSachNguoiDung(tuKhoa, vaiTro, trang).then(
      (kq) => {
        if (!conDung) return
        if (kq.tong > 0 && kq.nguoi_dung.length === 0) {
          navigate(duongNguoiDung(tuKhoa, vaiTro, Math.ceil(kq.tong / SO_DONG_MOI_TRANG)), { replace: true })
          return
        }
        setKetQua({ ...kq, tuKhoa, vaiTro })
      },
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [tuKhoa, vaiTro, trang, lanTai, navigate, hienThongBao])

  function xong(cau) {
    setHop(null)
    setLanTai((n) => n + 1)
    demLaiSo()
    if (cau) hienThongBao(cau)
  }

  // Lỗi dưới ô lý do thì ném lại cho hộp hiện chữ đỏ; lỗi khác: ô thông báo đỏ, đóng hộp, tải lại bảng
  function baoLoi(loi) {
    if (loi.cacO?.ly_do) throw loi
    hienThongBao(loi.message, 'loi')
    xong(null)
  }

  async function guiKhoa(lyDo) {
    try {
      await khoaTaiKhoan(hop.nd.id, lyDo)
    } catch (loi) {
      baoLoi(loi)
      return
    }
    xong('Đã khóa tài khoản')
  }

  async function guiMoKhoa() {
    try {
      await moKhoaTaiKhoan(hop.nd.id)
    } catch (loi) {
      baoLoi(loi)
      return
    }
    xong('Đã mở khóa tài khoản')
  }

  return (
    <>
      <h1 className="kqt-tieu-de">Người dùng</h1>
      {ketQua === null ? (
        <ManChoQuanTriNguoiDung />
      ) : (
        <div className="hop hop-bang-qt hien-dan">
          <div className="qtnd-cong-cu">
            <label className="qtnd-o-tim">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <input
                type="text"
                placeholder="Tìm theo tên đăng nhập, họ tên hoặc Gmail"
                aria-label="Tìm theo tên đăng nhập, họ tên hoặc Gmail"
                maxLength={TU_KHOA_TOI_DA}
                value={chuTim}
                onChange={(e) => setChuTim(e.target.value)}
              />
            </label>
            <div className="qtnd-loc" role="group" aria-label="Lọc theo vai trò">
              <span>Vai trò:</span>
              {CAC_LOC_VAI_TRO.map(([giaTri, chu]) => (
                <button
                  key={giaTri}
                  type="button"
                  className={`nut-tab${giaTri === vaiTro ? ' dang-chon' : ''}`}
                  aria-pressed={giaTri === vaiTro}
                  onClick={() => giaTri !== vaiTro && navigate(duongNguoiDung(chuanHoaTuKhoa(chuTim), giaTri, 1))}
                >
                  {chu}
                </button>
              ))}
            </div>
          </div>

          <div className={`qtnd-bang-va-trang${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
            <div className="khung-bang-qt">
              <table className="bang-qt qtnd-bang">
                <thead>
                  <tr>
                    <th>Tên đăng nhập</th>
                    <th>Họ tên</th>
                    <th>Gmail</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {ketQua.nguoi_dung.map((nd) => {
                    const [chuVaiTro, lopVaiTro] = nhanVaiTro(nd.vai_tro)
                    return (
                      <tr key={nd.id}>
                        <td>
                          <b>{nd.ten_dang_nhap}</b>
                        </td>
                        <td>{oHoTen(nd.ho_ten)}</td>
                        <td className="qtnd-gmail">{nd.gmail}</td>
                        <td>
                          <span className={`nhan qtnd-vai-tro ${lopVaiTro}`}>{chuVaiTro}</span>
                        </td>
                        <td className="qtnd-trang-thai">
                          {nd.khoa ? (
                            <>
                              <span className="nhan qtnd-bi-khoa">Bị khóa</span>
                              <div className="qtnd-ly-do">{dongLyDoKhoa(nd.ly_do_khoa, nd.nguoi_khoa)}</div>
                            </>
                          ) : (
                            <span className="nhan qtnd-hoat-dong">Hoạt động</span>
                          )}
                        </td>
                        <td>
                          {nd.vai_tro === VAI_TRO.ADMIN ? (
                            <span className="qtnd-khong-nut">-</span>
                          ) : nd.khoa ? (
                            <button type="button" className="qtnd-nut mo" onClick={() => setHop({ loai: 'mo', nd })}>
                              Mở khóa
                            </button>
                          ) : (
                            <button type="button" className="qtnd-nut khoa" onClick={() => setHop({ loai: 'khoa', nd })}>
                              Khóa
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <PhanTrang
              trang={ketQua.trang}
              tong={ketQua.tong}
              soDongMoiTrang={SO_DONG_MOI_TRANG}
              donVi="người dùng"
              onDoiTrang={(so) => navigate(duongNguoiDung(tuKhoa, vaiTro, so))}
            />
          </div>
        </div>
      )}

      {hop?.loai === 'khoa' && (
        <HopKhoaTaiKhoan tenTaiKhoan={hop.nd.ten_kem_dang_nhap} onGui={guiKhoa} onDong={() => setHop(null)} />
      )}
      {hop?.loai === 'mo' && (
        <HopMoKhoaTaiKhoan
          tenTaiKhoan={hop.nd.ten_kem_dang_nhap}
          lyDoKhoa={hop.nd.ly_do_khoa}
          nguoiKhoa={hop.nd.nguoi_khoa}
          onGui={guiMoKhoa}
          onDong={() => setHop(null)}
        />
      )}
    </>
  )
}

export default TrangQuanTriNguoiDung
