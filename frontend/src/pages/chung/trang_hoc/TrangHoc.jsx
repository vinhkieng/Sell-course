// Trang Trang học, địa chỉ /khoa-hoc/:id/hoc/:idBai
// Phần 14, theo thiet_ke/trang_hoc/ (bai_video, bai_video_an_danh_sach, bai_tai_lieu, bai_hoc_thu_chua_mua,
// khoa_hoc_khong_kha_dung). Dữ liệu lấy từ GET /api/khoa-hoc/:id/hoc/:idBai; máy chủ đã xét chế độ (đầy đủ, học thử, chủ
// khóa hoặc admin) và ghi lần mở bài. Đầu trang công khai, không có chân trang (khung đặt ở router/AppRouter.jsx).
// Máy chủ từ chối (mã CAN_MUA_KHOA_HOC) thì hiện ô thông báo đỏ và thay địa chỉ bằng trang chi tiết khóa (mục 14.3, kế hoạch
// câu U8, K3). Khóa không khả dụng thì hiện màn "Khóa học không khả dụng" ngay tại đây (câu U9).
// Bài trắc nghiệm (Phần 15): KhungTracNghiem; chấm xong thì cột bài đổi ngay dấu đã học và điểm (kế hoạch Phần 15 câu U7);
// mất quyền học giữa chừng thì tải lại dữ liệu để đi theo mục 14.3.
// Máy tính: khung tối kiểu rạp, nội dung bài bên trái, cột bài 320px bên phải. Dưới 1024px: cột bài xuống dưới tên bài.
// Mở lần đầu thì hiện khung chờ (cac_phan/ManChoTrangHoc.jsx). Sang bài khác của cùng khóa thì giữ tên khóa, cột bài; bài
// cũ (nội dung, tên bài, khối "Bài trước", "Học bài tiếp theo") hơi mờ, không bấm được, video cũ dừng, bài trắc nghiệm cũ
// dừng đồng hồ. Có dữ liệu bài mới thì khung bài cũ bị gỡ hẳn, bài mới hiện mờ dần (Phần chung C9).
import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { layBaiHoc, duongTaiLieu } from '../../../api/trangHoc.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { LOAI_BAI } from '../../../utils/soanKhoaHoc.js'
import {
  CHE_DO,
  baiThuocKhoaDangHien,
  chonBaiDangHien,
  docAnDanhSach,
  ghiAnDanhSach,
  themBaiDaXong,
  tieuDeBai,
} from '../../../utils/trangHoc.js'
import { ghiDiemVaoTienDo } from '../../../utils/tracNghiem.js'
import TrangLoi from '../chinh_sach_loi/TrangLoi.jsx'
import KhoaHocKhongKhaDung from '../../../components/khoi_bao/hoc_vien/KhoaHocKhongKhaDung.jsx'
import DaiHocThu from './cac_phan/DaiHocThu.jsx'
import KhungPhatVideo from './cac_phan/KhungPhatVideo.jsx'
import CotNoiDungKhoaHoc from './cac_phan/CotNoiDungKhoaHoc.jsx'
import PhanDuoiBaiHoc from './cac_phan/PhanDuoiBaiHoc.jsx'
import KhoiBaiTiepTheo from './cac_phan/KhoiBaiTiepTheo.jsx'
import KhungTracNghiem from './cac_phan/KhungTracNghiem.jsx'
import ManChoTrangHoc from './cac_phan/ManChoTrangHoc.jsx'
import KhoiCho from '../../../components/cho_tai/KhoiCho.jsx'
import './TrangHoc.css'

const MAU_ID = /^[1-9]\d{0,9}$/

// Khung xem PDF kéo theo thư viện pdfjs-dist khá nặng nên chỉ tải khi mở bài tài liệu, các trang khác không phải tải
const KhungXemTaiLieu = lazy(() => import('../../../components/xem_bai/KhungXemTaiLieu.jsx'))

function TrangHoc() {
  const { id, idBai } = useParams()
  const navigate = useNavigate()
  const { nguoiDung } = useAuth()
  const hienThongBao = useThongBao()
  const idNguoiXem = nguoiDung?.id ?? null
  const idHopLe = MAU_ID.test(id) && MAU_ID.test(idBai)
  const diaChi = `${id}/${idBai}`
  // Kết quả gắn với bài đã tải: bấm sang bài khác của cùng khóa thì vẫn hiện tên khóa, cột bài cũ cho tới khi có dữ liệu
  // mới (Phần chung C9). loiTai: lần tải đầu của bài này lỗi (không phải 404), trang để trống, đã có ô thông báo đỏ
  const [ketQua, setKetQua] = useState({ diaChi: null, duLieu: null, khongThay: false })
  // Tăng lên thì tải lại dữ liệu (thêm vào giỏ mà máy chủ báo đã sở hữu, như trang chi tiết)
  const [lanTai, setLanTai] = useState(0)
  const taiLai = useCallback(() => setLanTai((n) => n + 1), [])
  // Video vừa học xong khi đang xem: cột bài đổi ngay dấu đã học, phần trăm, "Đã học x/y bài" (kế hoạch câu S1).
  // Câu trả lời về muộn, lúc đã sang khóa khác, thì bỏ qua để không đếm thêm một bài lạ vào tiến độ khóa đó.
  const danhDauDaXong = useCallback(
    (idBaiXong) =>
      setKetQua((cu) => {
        const tienDoCu = cu.duLieu?.tien_do
        if (!tienDoCu || !baiThuocKhoaDangHien(cu.duLieu, idBaiXong)) return cu
        const tienDoMoi = themBaiDaXong(tienDoCu, idBaiXong, cu.duLieu.bai_hoc.length)
        return tienDoMoi === tienDoCu ? cu : { ...cu, duLieu: { ...cu.duLieu, tien_do: tienDoMoi } }
      }),
    [],
  )
  // Bài trắc nghiệm vừa được chấm: học xong, điểm cao nhất mới. Ghi theo đúng id bài được chấm (không theo bài đang mở),
  // vì kết quả có thể về sau khi học viên đã bấm sang bài khác.
  const ghiDiemTracNghiem = useCallback(
    (idBaiCham, diemCaoNhat) =>
      setKetQua((cu) => {
        const tienDoCu = cu.duLieu?.tien_do
        if (!tienDoCu || !baiThuocKhoaDangHien(cu.duLieu, idBaiCham)) return cu
        const tienDo = ghiDiemVaoTienDo(tienDoCu, idBaiCham, diemCaoNhat, cu.duLieu.bai_hoc.length)
        return { ...cu, duLieu: { ...cu.duLieu, tien_do: tienDo } }
      }),
    [],
  )
  const [anDanhSach, setAnDanhSach] = useState(docAnDanhSach)

  useEffect(() => {
    if (!idHopLe) return undefined
    let conDung = true
    layBaiHoc(id, idBai).then(
      (duLieu) => conDung && setKetQua({ diaChi: `${id}/${idBai}`, duLieu, khongThay: false }),
      (loi) => {
        if (!conDung) return
        if (loi.ma === 'CAN_MUA_KHOA_HOC') {
          hienThongBao(loi.message, 'loi')
          navigate(`/khoa-hoc/${id}`, { replace: true })
        } else if (loi.status === 404 || loi.status === 400) {
          setKetQua({ diaChi: `${id}/${idBai}`, duLieu: null, khongThay: true })
        } else {
          setKetQua((cu) =>
            cu.diaChi === `${id}/${idBai}` ? cu : { diaChi: `${id}/${idBai}`, duLieu: null, khongThay: false, loiTai: true },
          )
          hienThongBao(loi.message, 'loi')
        }
      },
    )
    return () => {
      conDung = false
    }
    // Đăng nhập, đăng xuất ngay trên trang thì tải lại để đúng chế độ của người xem mới
  }, [id, idBai, idHopLe, idNguoiXem, hienThongBao, navigate, lanTai])

  // Đang tải bài khác: còn giữ dữ liệu bài cũ nếu cùng khóa, khác khóa thì hiện khung chờ cả trang
  const { duLieu, dangTaiMoi } = chonBaiDangHien(ketQua, diaChi, Number(id))

  // Tên thẻ trình duyệt là số thứ tự và tên bài (kế hoạch câu U12); rời trang thì trả lại tên cũ
  const tenThe = duLieu?.bai ? tieuDeBai(duLieu.bai) : null
  useEffect(() => {
    if (!tenThe) return undefined
    const tenCu = document.title
    document.title = tenThe
    return () => {
      document.title = tenCu
    }
  }, [tenThe])

  const doiAnDanhSach = (an) => {
    setAnDanhSach(an)
    ghiAnDanhSach(an)
  }

  if (!idHopLe || (ketQua.diaChi === diaChi && ketQua.khongThay)) return <TrangLoi ma={404} />
  if (ketQua.diaChi === diaChi && ketQua.loiTai) return null
  if (!duLieu) return <ManChoTrangHoc />
  if (duLieu.khong_kha_dung) return <KhoaHocKhongKhaDung />

  const { che_do: cheDo, khoa_hoc: khoa, bai, tien_do: tienDo } = duLieu
  const diemCaoNhat = tienDo?.diem_cao_nhat

  return (
    <main className="trang-hoc">
      <section className="th-vung th-dau">
        <Link className="th-quay-lai" to={`/khoa-hoc/${khoa.id}`}>
          Quay lại khóa học
        </Link>
        <span className="th-gach" />
        <b className="th-ten-khoa">{khoa.ten_khoa_hoc}</b>
      </section>

      <section className="th-vung">
        <div className={`th-rap${anDanhSach ? ' an-cot' : ''}`}>
          {anDanhSach && (
            <button type="button" className="th-nut-hien" onClick={() => doiAnDanhSach(false)}>
              Hiện
            </button>
          )}

          {/* Mỗi bài một khung nội dung riêng: bài mới về thì khung bài cũ bị gỡ hẳn (video dừng, PDF đóng) rồi khung mới
              hiện mờ dần. key có tiền tố "noi-dung-" để không trùng key với cột bài bên cạnh: hai thành phần cùng cha mà trùng
              key thì React không gỡ được khung cũ, bài cũ nằm đè dưới bài mới (lỗi bấm tay đợt 2 chuyển trang mượt) */}
          <div
            key={`noi-dung-${bai.id}`}
            className={`th-noi-dung hien-dan${dangTaiMoi ? ' dang-tai-moi' : ''}`}
            inert={dangTaiMoi}
          >
            {cheDo === CHE_DO.HOC_THU && (
              <DaiHocThu
                idKhoa={khoa.id}
                vaiTro={duLieu.vai_tro_nguoi_xem}
                soBai={duLieu.bai_hoc.length}
                coTrongGio={duLieu.co_trong_gio}
                onTaiLai={taiLai}
              />
            )}
            {bai.loai === LOAI_BAI.VIDEO && (
              <KhungPhatVideo
                bai={bai}
                viTriCu={duLieu.vi_tri_xem_cu}
                ghiTienDo={cheDo === CHE_DO.DAY_DU}
                dangRoi={dangTaiMoi}
                onDaHocXong={() => danhDauDaXong(bai.id)}
              />
            )}
            {bai.loai === LOAI_BAI.TAI_LIEU && (
              // Lần đầu mở bài tài liệu còn phải tải code xem PDF: giữ chỗ bằng khối chờ cùng cỡ
              <Suspense fallback={<KhoiCho toi bo={20} className="th-cho-bai" />}>
                <KhungXemTaiLieu
                  duongDan={duongTaiLieu(bai.id)}
                  duongTaiVe={duongTaiLieu(bai.id, true)}
                  tenFile={bai.ten_file}
                  dungLuong={bai.dung_luong}
                />
              </Suspense>
            )}
            {bai.loai === LOAI_BAI.TRAC_NGHIEM && (
              <KhungTracNghiem
                idKhoa={khoa.id}
                bai={bai}
                cheDo={cheDo}
                dangRoi={dangTaiMoi}
                onDaCham={ghiDiemTracNghiem}
                onMatQuyen={taiLai}
              />
            )}
          </div>

          {!anDanhSach && <CotNoiDungKhoaHoc key={`cot-${bai.id}`} duLieu={duLieu} onAn={() => doiAnDanhSach(true)} />}

          <div className={`th-o-duoi${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
            <PhanDuoiBaiHoc
              idKhoa={khoa.id}
              bai={bai}
              cheDo={cheDo}
              diem={diemCaoNhat?.[bai.id]}
              coPhieuCho={duLieu.co_phieu_cho}
              onTaiLai={taiLai}
            />
          </div>
        </div>
      </section>

      <div className={dangTaiMoi ? 'dang-tai-moi' : undefined} inert={dangTaiMoi}>
        <KhoiBaiTiepTheo
          idKhoa={khoa.id}
          cheDo={cheDo}
          baiTruoc={duLieu.bai_truoc}
          baiKe={duLieu.bai_ke}
          diemCaoNhat={diemCaoNhat}
        />
      </div>
    </main>
  )
}

export default TrangHoc
