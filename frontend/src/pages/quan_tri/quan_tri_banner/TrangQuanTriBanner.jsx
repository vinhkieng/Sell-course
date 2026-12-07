// Trang Banner trang chủ (khu quản trị), địa chỉ /quan-tri/banner
// Phần 25 mục 25.3 (không có màn thiết kế riêng, theo cách trình bày của thiet_ke/quan_tri_chinh_sach/): tiêu đề kèm nút
// "+ Thêm banner" (mờ khi đủ 5 banner), dòng giới thiệu, danh sách banner theo thứ tự trang chủ (ảnh 3:1, "Banner N", mô tả,
// nút "Xóa" mờ khi còn 1 banner), khối "Lịch sử thay đổi" bên dưới. Máy chủ trả danh sách mới sau mỗi lần thêm, xóa.
// Thêm bị từ chối không vì ô sai (400 số banner, mất kết nối): hiện ô thông báo, hộp vẫn mở (như Phần 24 câu U-a).
// Xóa bị từ chối (409, 400): đóng hộp, ô thông báo đỏ đúng câu máy chủ, tự tải lại danh sách và khối lịch sử (như Phần 21-23).
import { useCallback, useEffect, useState } from 'react'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { layBannerQuanTri, layLichSuBanner, themBanner, xoaBanner } from '../../../api/quanTriBanner.js'
import { duocXoaBanner, duocThemBanner } from '../../../utils/quanTriBanner.js'
import AnhGiuCho from '../../../components/anh/AnhGiuCho.jsx'
import MucLichSuQuanTri from '../../../components/khung_trang/quan_tri/MucLichSuQuanTri.jsx'
import HopThemBanner from './cac_phan/HopThemBanner.jsx'
import HopXoaBanner from './cac_phan/HopXoaBanner.jsx'
import ManChoQuanTriBanner from './cac_phan/ManChoQuanTriBanner.jsx'
import './TrangQuanTriBanner.css'

function TrangQuanTriBanner() {
  const hienThongBao = useThongBao()
  const [cacBanner, setCacBanner] = useState(null) // [{ ten_anh, anh, chu_thay_the }], null: đang tải
  const [hop, setHop] = useState(null) // { loai: 'them' } hoặc { loai: 'xoa', banner, so }
  const [dangXoa, setDangXoa] = useState(false)
  const [lanTaiLichSu, setLanTaiLichSu] = useState(0)
  const [lanTaiDanhSach, setLanTaiDanhSach] = useState(0)
  const dongHop = useCallback(() => setHop(null), [])

  useEffect(() => {
    let conDung = true
    layBannerQuanTri().then(
      (kq) => conDung && setCacBanner(kq.cac_banner),
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [lanTaiDanhSach, hienThongBao])

  // Thêm, xóa thành công: dùng danh sách mới máy chủ trả, đóng hộp, báo, khối lịch sử về trang 1 và đọc lại
  function daThayDoi(kq, cauBao) {
    setCacBanner(kq.cac_banner)
    setHop(null)
    hienThongBao(cauBao)
    setLanTaiLichSu((n) => n + 1)
  }

  async function luuBanner(file, moTa) {
    try {
      daThayDoi(await themBanner(file, moTa), 'Đã thêm banner')
    } catch (loi) {
      if (Object.keys(loi.cacO ?? {}).length === 0) hienThongBao(loi.message, 'loi')
      throw loi
    }
  }

  async function xacNhanXoa() {
    setDangXoa(true)
    try {
      daThayDoi(await xoaBanner(hop.banner.ten_anh), 'Đã xóa banner')
    } catch (loi) {
      setHop(null)
      hienThongBao(loi.message, 'loi')
      setLanTaiDanhSach((n) => n + 1)
      setLanTaiLichSu((n) => n + 1)
    } finally {
      setDangXoa(false)
    }
  }

  const tong = cacBanner?.length ?? 0

  let danhSach
  if (cacBanner === null) danhSach = <ManChoQuanTriBanner />
  else if (tong === 0) {
    danhSach = <p className="hop qtbn-trong hien-dan">Chưa có banner nào. Khối banner trên trang chủ đang ẩn.</p>
  } else {
    danhSach = (
      <div className="hop qtbn-danh-sach hien-dan">
        {cacBanner.map((banner, i) => (
          <div key={banner.ten_anh} className="qtbn-dong">
            <div className="qtbn-khung-anh">
              <AnhGiuCho src={banner.anh} alt={banner.chu_thay_the} />
            </div>
            <div className="qtbn-chu">
              <b>Banner {i + 1}</b>
              <p className="qtbn-mo-ta" title={banner.chu_thay_the}>
                {banner.chu_thay_the}
              </p>
            </div>
            <button
              type="button"
              className="qtbn-nut-xoa"
              disabled={!duocXoaBanner(tong)}
              onClick={() => setHop({ loai: 'xoa', banner, so: i + 1 })}
            >
              Xóa
            </button>
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="qtbn-dau">
        <div>
          <h1 className="kqt-tieu-de">Banner trang chủ</h1>
          <p className="qtbn-gioi-thieu">
            Các ảnh dưới đây hiện ở khối đầu trang chủ theo thứ tự từ trên xuống, tự chuyển mỗi 5 giây. Bấm vào banner trên
            trang chủ sẽ mở trang danh sách khóa học.
          </p>
        </div>
        <button
          type="button"
          className="nut-dam"
          disabled={!cacBanner || !duocThemBanner(tong)}
          onClick={() => setHop({ loai: 'them' })}
        >
          + Thêm banner
        </button>
      </div>

      {danhSach}

      <MucLichSuQuanTri layTrang={layLichSuBanner} lanTai={lanTaiLichSu} />

      {hop?.loai === 'them' && <HopThemBanner onDong={dongHop} onGui={luuBanner} />}
      {hop?.loai === 'xoa' && (
        <HopXoaBanner
          soThuTu={hop.so}
          banner={hop.banner}
          dangGui={dangXoa}
          onXoa={xacNhanXoa}
          onDong={dongHop}
        />
      )}
    </>
  )
}

export default TrangQuanTriBanner
