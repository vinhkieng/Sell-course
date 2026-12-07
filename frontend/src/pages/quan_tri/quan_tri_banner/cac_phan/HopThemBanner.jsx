// Phần của trang Banner trang chủ (khu quản trị): hộp "Thêm banner"
// Mục 25.3: nút "Chọn ảnh" (đổi thành "Chọn ảnh khác" khi đã chọn) kèm dòng nhắc, khung xem trước tỉ lệ 3:1 hiện ảnh đúng như
// trang chủ (cả ảnh, phần thừa để trống), ô "Mô tả ảnh" kèm dòng nhắc, nút "Hủy" và "Lưu". Chọn ảnh xong là kiểm ngay loại
// theo đuôi tên và dung lượng (ảnh trình duyệt không đọc được cũng báo); bấm "Lưu" thì kiểm cả hai ô, ô sai hiện chữ đỏ và chưa gửi. onGui(file, moTa) do trang truyền
// vào: lỗi dưới ô thì ném lại để hộp hiện chữ đỏ. Đã chọn ảnh hoặc đã gõ mô tả: rời trang thì hỏi lại, bấm ra ngoài hay phím
// Esc không đóng hộp (như hộp soạn điều của Phần 24).
import { useEffect, useId, useRef, useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import { useHoiKhiRoiTrang } from '../../../../hooks/useHoiKhiRoiTrang.js'
import { kiemTraBanner, loiAnhBanner, MO_TA_BANNER_TOI_DA } from '../../../../utils/quanTriBanner.js'
import { ANH_SAI } from '../../../../utils/soanKhoaHoc.js'

function HopThemBanner({ onGui, onDong }) {
  const idForm = useId()
  const oChonAnh = useRef(null)
  const [file, setFile] = useState(null)
  const [moTa, setMoTa] = useState('')
  const [loi, setLoi] = useState({})
  const [dangGui, setDangGui] = useState(false)
  const coThayDoi = Boolean(file) || moTa !== ''
  const chanRoiTrang = useHoiKhiRoiTrang(coThayDoi)

  // Ảnh xem trước: chỉ dựng khi file đúng loại và dung lượng; đổi file hoặc đóng hộp thì trả lại bộ nhớ
  const [anhXem, setAnhXem] = useState(null)
  const anhXemHienTai = useRef(null)
  useEffect(
    () => () => {
      if (anhXemHienTai.current) URL.revokeObjectURL(anhXemHienTai.current)
    },
    [],
  )

  function chonAnh(e) {
    const moi = e.target.files[0]
    e.target.value = '' // chọn lại đúng file đó vẫn nhận
    if (!moi) return
    const loiAnh = loiAnhBanner(moi)
    if (anhXemHienTai.current) URL.revokeObjectURL(anhXemHienTai.current)
    anhXemHienTai.current = loiAnh ? null : URL.createObjectURL(moi)
    setAnhXem(anhXemHienTai.current)
    setFile(moi)
    setLoi((cu) => ({ ...cu, anh: loiAnh }))
  }

  async function gui(e) {
    e.preventDefault()
    const loiTruoc = kiemTraBanner(file, moTa)
    setLoi(loiTruoc)
    if (Object.keys(loiTruoc).length > 0) return
    setDangGui(true)
    try {
      await onGui(file, moTa)
    } catch (loiGoi) {
      setLoi(loiGoi.cacO ?? {})
      setDangGui(false)
    }
  }

  return (
    <>
      <HopThoai
        tieuDe="Thêm banner"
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
        <form id={idForm} className="qtbn-them" onSubmit={gui} noValidate>
          <div className={`tk-o${loi.anh ? ' co-loi' : ''}`}>
            <span>
              Ảnh banner<i className="qtbn-bat-buoc">*</i>
            </span>
            <div className="qtbn-chon-anh">
              <button type="button" className="nut-vien" onClick={() => oChonAnh.current?.click()} disabled={dangGui}>
                {file ? 'Chọn ảnh khác' : 'Chọn ảnh'}
              </button>
              {file && <span className="qtbn-ten-file">{file.name}</span>}
            </div>
            <input ref={oChonAnh} type="file" accept=".jpg,.jpeg,.png" hidden onChange={chonAnh} />
            {loi.anh && <span className="tk-goi-y loi">{loi.anh}</span>}
            <span className="tk-goi-y">
              JPG hoặc PNG, tối đa 2MB. Nên dùng ảnh 1920x640 (tỉ lệ 3:1), chữ và nút vẽ sẵn trong ảnh.
            </span>
            {anhXem && (
              <div className="qtbn-khung-anh lon">
                {/* Đuôi đúng mà trình duyệt không đọc được (ví dụ PDF đổi đuôi .png): ẩn khung, báo ngay; máy chủ vẫn kiểm lại */}
                <img
                  src={anhXem}
                  alt=""
                  onError={() => {
                    setAnhXem(null)
                    setLoi((cu) => ({ ...cu, anh: ANH_SAI }))
                  }}
                />
              </div>
            )}
          </div>

          <label className={`tk-o${loi.chu_thay_the ? ' co-loi' : ''}`}>
            <span>
              Mô tả ảnh<i className="qtbn-bat-buoc">*</i>
            </span>
            <input
              className="tk-o-nhap"
              value={moTa}
              onChange={(e) => setMoTa(e.target.value)}
              maxLength={MO_TA_BANNER_TOI_DA}
            />
            {loi.chu_thay_the && <span className="tk-goi-y loi">{loi.chu_thay_the}</span>}
            <span className="tk-goi-y">
              Chữ này được đọc cho người khiếm thị và hiện khi ảnh không tải được. Hãy ghi lại nội dung chữ trong ảnh.
            </span>
          </label>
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

export default HopThemBanner
