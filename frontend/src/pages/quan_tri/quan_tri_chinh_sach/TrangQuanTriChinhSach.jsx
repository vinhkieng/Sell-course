// Trang Chính sách và điều khoản (khu quản trị), địa chỉ /quan-tri/chinh-sach
// Phần 24 mục 24.3, theo thiet_ke/quan_tri_chinh_sach/: dòng "Cập nhật lần cuối" (chưa sửa lần nào thì không hiện), nút
// "+ Thêm điều" (mờ khi đủ 50 điều), danh sách "Điều N. <tên>" với "Lên", "Xuống" (bấm là lưu ngay), "Sửa", "Xóa" (mờ khi còn
// 1 điều), khối "Lịch sử thay đổi" bên dưới. Mỗi lần thay đổi gửi kèm phien_ban đang có; máy chủ trả toàn bộ chính sách mới.
// Máy chủ trả 409 (admin khác vừa thay đổi) thì hiện câu báo, không lưu, hộp soạn vẫn mở để admin không mất chữ đã gõ.
import { useCallback, useEffect, useState } from 'react'
import { useThongBao } from '../../../hooks/useThongBao.js'
import {
  layChinhSachQuanTri,
  layLichSuChinhSach,
  themDieu,
  suaDieu,
  xoaDieu,
  doiThuTuDieu,
} from '../../../api/quanTriChinhSach.js'
import { dinhDangNgay } from '../../../utils/dinhDang.js'
import { nutCuaDieu, duocThemDieu } from '../../../utils/quanTriChinhSach.js'
import HopThoai from '../../../components/hop_thoai/HopThoai.jsx'
import HopSoanDieu from './cac_phan/HopSoanDieu.jsx'
import MucLichSuQuanTri from '../../../components/khung_trang/quan_tri/MucLichSuQuanTri.jsx'
import ManChoQuanTriChinhSach from './cac_phan/ManChoQuanTriChinhSach.jsx'
import './TrangQuanTriChinhSach.css'

function TrangQuanTriChinhSach() {
  const hienThongBao = useThongBao()
  const [chinhSach, setChinhSach] = useState(null) // { cac_dieu: [{ so, ten, noi_dung }], phien_ban, cap_nhat_luc }
  const [hop, setHop] = useState(null) // { loai: 'them' | 'sua' | 'xoa', dieu }
  const [dangDoiThuTu, setDangDoiThuTu] = useState(false)
  const [dangXoa, setDangXoa] = useState(false)
  const [lanTaiLichSu, setLanTaiLichSu] = useState(0)
  const dongHop = useCallback(() => setHop(null), [])

  useEffect(() => {
    let conDung = true
    layChinhSachQuanTri().then(
      (kq) => conDung && setChinhSach(kq),
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [hienThongBao])

  // Thay đổi thành công: dùng chính sách mới máy chủ trả, đóng hộp, báo, khối lịch sử về trang 1 và đọc lại
  function daThayDoi(moi, cauBao) {
    setChinhSach(moi)
    setHop(null)
    hienThongBao(cauBao)
    setLanTaiLichSu((n) => n + 1)
  }

  // Hộp soạn: lỗi dưới ô thì hộp tự hiện chữ đỏ; lỗi khác (409, 404, mất kết nối) thì hiện ô thông báo, hộp vẫn mở
  async function luuDieu(goiMayChu, cauBao) {
    try {
      daThayDoi(await goiMayChu(), cauBao)
    } catch (loi) {
      if (Object.keys(loi.cacO ?? {}).length === 0) hienThongBao(loi.message, 'loi')
      throw loi
    }
  }

  async function doiThuTu(so, huong) {
    setDangDoiThuTu(true)
    try {
      daThayDoi(await doiThuTuDieu(so, huong, chinhSach.phien_ban), 'Đã đổi thứ tự')
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
    } finally {
      setDangDoiThuTu(false)
    }
  }

  async function xacNhanXoa() {
    setDangXoa(true)
    try {
      daThayDoi(await xoaDieu(hop.dieu.so, chinhSach.phien_ban), 'Đã xóa điều')
    } catch (loi) {
      setHop(null)
      hienThongBao(loi.message, 'loi')
    } finally {
      setDangXoa(false)
    }
  }

  const tong = chinhSach?.cac_dieu.length ?? 0

  return (
    <>
      <div className="qtcs-dau">
        <div>
          <h1 className="kqt-tieu-de">Chính sách và điều khoản</h1>
          {chinhSach?.cap_nhat_luc && (
            <p className="qtcs-cap-nhat">Cập nhật lần cuối: {dinhDangNgay(chinhSach.cap_nhat_luc)}</p>
          )}
        </div>
        <button
          type="button"
          className="nut-dam"
          disabled={!chinhSach || !duocThemDieu(tong)}
          onClick={() => setHop({ loai: 'them' })}
        >
          + Thêm điều
        </button>
      </div>

      {chinhSach === null ? (
        <ManChoQuanTriChinhSach />
      ) : (
        <div className="hop qtcs-danh-sach hien-dan">
          {chinhSach.cac_dieu.map((dieu) => {
            const nut = nutCuaDieu(dieu.so, tong)
            return (
              <div key={dieu.so} className="qtcs-dong">
                <b className="qtcs-ten">
                  Điều {dieu.so}. {dieu.ten}
                </b>
                <div className="qtcs-cac-nut">
                  <button
                    type="button"
                    className="qtcs-nut mo"
                    disabled={!nut.len || dangDoiThuTu}
                    onClick={() => doiThuTu(dieu.so, 'len')}
                  >
                    Lên
                  </button>
                  <button
                    type="button"
                    className="qtcs-nut mo"
                    disabled={!nut.xuong || dangDoiThuTu}
                    onClick={() => doiThuTu(dieu.so, 'xuong')}
                  >
                    Xuống
                  </button>
                  <button type="button" className="qtcs-nut mo" onClick={() => setHop({ loai: 'sua', dieu })}>
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="qtcs-nut do"
                    disabled={!nut.xoa}
                    onClick={() => setHop({ loai: 'xoa', dieu })}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <MucLichSuQuanTri layTrang={layLichSuChinhSach} lanTai={lanTaiLichSu} />

      {hop?.loai === 'them' && (
        <HopSoanDieu
          tieuDe="Thêm điều"
          soDieu={tong + 1}
          onDong={dongHop}
          onGui={(ten, noiDung) => luuDieu(() => themDieu(ten, noiDung, chinhSach.phien_ban), 'Đã thêm điều')}
        />
      )}
      {hop?.loai === 'sua' && (
        <HopSoanDieu
          tieuDe={`Sửa Điều ${hop.dieu.so}`}
          soDieu={hop.dieu.so}
          giaTriDau={hop.dieu}
          onDong={dongHop}
          onGui={(ten, noiDung) =>
            luuDieu(() => suaDieu(hop.dieu.so, ten, noiDung, chinhSach.phien_ban), 'Đã lưu điều')
          }
        />
      )}
      {hop?.loai === 'xoa' && (
        <HopThoai
          tieuDe={`Xóa Điều ${hop.dieu.so}. ${hop.dieu.ten}?`}
          onDong={dongHop}
          dangGui={dangXoa}
          cacNut={
            <>
              <button type="button" className="nut-vien" onClick={dongHop} disabled={dangXoa}>
                Hủy
              </button>
              <button type="button" className="nut-dam nguy-hiem" onClick={xacNhanXoa} disabled={dangXoa}>
                Xóa
              </button>
            </>
          }
        />
      )}
    </>
  )
}

export default TrangQuanTriChinhSach
