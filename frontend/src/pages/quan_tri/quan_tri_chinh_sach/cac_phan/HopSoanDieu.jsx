// Phần của trang Chính sách và điều khoản (khu quản trị): hộp soạn "Sửa Điều N" và "Thêm điều"
// Mục 24.3, theo thiet_ke/quan_tri_chinh_sach/chinh_sach_sua_dieu.html và chinh_sach_them_dieu_bao_loi.html: ô "Tên điều",
// ô "Nội dung" kèm bảng nhắc luật gõ và dòng nhắc vàng, khung "Xem trước" cập nhật khi gõ (điện thoại thì nằm dưới ô).
// Bấm "Lưu": kiểm trước, ô sai thì chữ đỏ dưới ô và chưa gửi. onGui(ten, noiDung) do trang truyền vào: lỗi dưới ô thì ném lại
// để hộp hiện chữ đỏ. Đã gõ thay đổi mà chưa lưu: rời trang thì hỏi lại, bấm ra ngoài hay phím Esc không đóng hộp.
import { useId, useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import NoiDungChinhSach from '../../../../components/noi_dung/NoiDungChinhSach.jsx'
import { useHoiKhiRoiTrang } from '../../../../hooks/useHoiKhiRoiTrang.js'
import { kiemTraDieu, TEN_DIEU_TOI_DA } from '../../../../utils/quanTriChinhSach.js'

function HopSoanDieu({ tieuDe, soDieu, giaTriDau = { ten: '', noi_dung: '' }, onGui, onDong }) {
  const idForm = useId()
  const [ten, setTen] = useState(giaTriDau.ten)
  const [noiDung, setNoiDung] = useState(giaTriDau.noi_dung)
  const [loi, setLoi] = useState({})
  const [dangGui, setDangGui] = useState(false)
  const coThayDoi = ten !== giaTriDau.ten || noiDung !== giaTriDau.noi_dung
  const chanRoiTrang = useHoiKhiRoiTrang(coThayDoi)

  async function gui(e) {
    e.preventDefault()
    const loiTruoc = kiemTraDieu(ten, noiDung)
    setLoi(loiTruoc)
    if (Object.keys(loiTruoc).length > 0) return
    setDangGui(true)
    try {
      await onGui(ten, noiDung)
    } catch (loiGoi) {
      setLoi(loiGoi.cacO ?? {})
      setDangGui(false)
    }
  }

  return (
    <>
      <HopThoai
        tieuDe={tieuDe}
        lon
        onDong={onDong}
        dangGui={dangGui}
        chiDongBangNut={coThayDoi}
        cacNut={
          <>
            <button type="button" className="nut-vien" onClick={onDong} disabled={dangGui}>
              Hủy
            </button>
            <button type="submit" form={idForm} className="nut-dam" disabled={dangGui}>
              Lưu
            </button>
          </>
        }
      >
        <form id={idForm} className="qtcs-soan" onSubmit={gui} noValidate>
          <label className={`tk-o${loi.ten ? ' co-loi' : ''}`}>
            <span>
              Tên điều<i className="qtcs-bat-buoc">*</i>
            </span>
            <input
              className="tk-o-nhap"
              value={ten}
              onChange={(e) => setTen(e.target.value)}
              maxLength={TEN_DIEU_TOI_DA}
              autoFocus
            />
            {loi.ten && <span className="tk-goi-y loi">{loi.ten}</span>}
            <span className="tk-goi-y">Chỉ gõ tên. Chữ "Điều {soDieu}." do hệ thống tự thêm.</span>
          </label>

          <div className="qtcs-soan-luoi">
            <div className="qtcs-soan-cot">
              <label className={`tk-o${loi.noi_dung ? ' co-loi' : ''}`}>
                <span>
                  Nội dung<i className="qtcs-bat-buoc">*</i>
                </span>
                <textarea
                  className="tk-o-nhap qtcs-o-noi-dung"
                  rows={13}
                  spellCheck={false}
                  value={noiDung}
                  onChange={(e) => setNoiDung(e.target.value)}
                />
                {loi.noi_dung && <span className="tk-goi-y loi">{loi.noi_dung}</span>}
              </label>
              <div className="qtcs-luat-go">
                <span>
                  <code>1.</code> ở đầu dòng: một khoản đánh số
                </span>
                <span>
                  <code>-</code> ở đầu dòng: gạch đầu dòng; thêm 2 dấu cách phía trước: gạch con nằm trong khoản phía trên
                </span>
                <span>Thụt 2 dấu cách, không có dấu: đoạn văn nằm trong khoản phía trên</span>
                <span>
                  <code>##</code> ở đầu dòng: tiêu đề nhỏ
                </span>
                <span>Bỏ một dòng trống: sang đoạn mới</span>
              </div>
              <div className="qtcs-nhac">
                Đổi thứ tự hoặc xóa điều có thể làm sai các chỗ ghi số điều (ví dụ "Điều 3") trong nội dung, hãy kiểm tra lại.
              </div>
            </div>
            <div className="qtcs-soan-cot hep">
              <b className="qtcs-nhan-xem">Xem trước</b>
              <div className="qtcs-xem-truoc">
                <NoiDungChinhSach noiDung={noiDung} />
              </div>
            </div>
          </div>
        </form>
      </HopThoai>

      {chanRoiTrang.state === 'blocked' && (
        <HopThoai
          tieuDe="Rời trang?"
          onDong={() => chanRoiTrang.reset()}
          cacNut={
            <>
              <button type="button" className="nut-vien" onClick={() => chanRoiTrang.reset()}>
                Ở lại
              </button>
              <button type="button" className="nut-dam" onClick={() => chanRoiTrang.proceed()}>
                Rời trang
              </button>
            </>
          }
        />
      )}
    </>
  )
}

export default HopSoanDieu
