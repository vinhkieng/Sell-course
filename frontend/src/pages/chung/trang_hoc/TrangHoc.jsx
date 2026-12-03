// Trang Trang học, địa chỉ /khoa-hoc/:id/hoc/:idBai
// Phần 14, theo thiet_ke/trang_hoc/ (bai_video, bai_video_an_danh_sach, bai_tai_lieu, bai_hoc_thu_chua_mua,
// khoa_hoc_khong_kha_dung). Dữ liệu lấy từ GET /api/khoa-hoc/:id/hoc/:idBai; máy chủ đã xét chế độ (đầy đủ, học thử, chủ
// khóa hoặc admin) và ghi lần mở bài. Đầu trang công khai, không có chân trang (khung đặt ở router/AppRouter.jsx).
// Máy chủ từ chối (mã CAN_MUA_KHOA_HOC) thì hiện ô thông báo đỏ và thay địa chỉ bằng trang chi tiết khóa (mục 14.3, kế hoạch
// câu U8, K3). Khóa không khả dụng thì hiện màn "Khóa học không khả dụng" ngay tại đây (câu U9).
// Bài trắc nghiệm (Phần 15): KhungTracNghiem; chấm xong thì cột bài đổi ngay dấu đã học và điểm (kế hoạch Phần 15 câu U7);
// mất quyền học giữa chừng thì tải lại dữ liệu để đi theo mục 14.3.
// Máy tính: khung tối kiểu rạp, nội dung bài bên trái, cột bài 320px bên phải. Dưới 1024px: cột bài xuống dưới tên bài.
import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { layBaiHoc } from '../../../api/trangHoc.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { LOAI_BAI } from '../../../utils/soanKhoaHoc.js'
import { CHE_DO, docAnDanhSach, ghiAnDanhSach, themBaiDaXong, tieuDeBai } from '../../../utils/trangHoc.js'
import { ghiDiemVaoTienDo } from '../../../utils/tracNghiem.js'
import TrangLoi from '../chinh_sach_loi/TrangLoi.jsx'
import KhoaHocKhongKhaDung from '../../../components/khoa_hoc/KhoaHocKhongKhaDung.jsx'
import DaiHocThu from './cac_phan/DaiHocThu.jsx'
import KhungPhatVideo from './cac_phan/KhungPhatVideo.jsx'
import CotNoiDungKhoaHoc from './cac_phan/CotNoiDungKhoaHoc.jsx'
import PhanDuoiBaiHoc from './cac_phan/PhanDuoiBaiHoc.jsx'
import KhoiBaiTiepTheo from './cac_phan/KhoiBaiTiepTheo.jsx'
import KhungTracNghiem from './cac_phan/KhungTracNghiem.jsx'
import './TrangHoc.css'

const MAU_ID = /^[1-9]\d{0,9}$/

// Khung xem PDF kéo theo thư viện pdfjs-dist khá nặng nên chỉ tải khi mở bài tài liệu, các trang khác không phải tải
const KhungXemTaiLieu = lazy(() => import('./cac_phan/KhungXemTaiLieu.jsx'))

function TrangHoc() {
  const { id, idBai } = useParams()
  const navigate = useNavigate()
  const { nguoiDung } = useAuth()
  const hienThongBao = useThongBao()
  const idNguoiXem = nguoiDung?.id ?? null
  const idHopLe = MAU_ID.test(id) && MAU_ID.test(idBai)
  const diaChi = `${id}/${idBai}`
  // Kết quả gắn với bài đã tải: bấm sang bài khác thì chưa hiện gì cho tới khi có dữ liệu mới
  const [ketQua, setKetQua] = useState({ diaChi: null, duLieu: null, khongThay: false })
  // Tăng lên thì tải lại dữ liệu (thêm vào giỏ mà máy chủ báo đã sở hữu, như trang chi tiết)
  const [lanTai, setLanTai] = useState(0)
  const taiLai = useCallback(() => setLanTai((n) => n + 1), [])
  // Video vừa học xong khi đang xem: cột bài đổi ngay dấu đã học, phần trăm, "Đã học x/y bài" (kế hoạch câu S1)
  const danhDauDaXong = useCallback(
    (idBaiXong) =>
      setKetQua((cu) => {
        const tienDoCu = cu.duLieu?.tien_do
        if (!tienDoCu) return cu
        const tienDoMoi = themBaiDaXong(tienDoCu, idBaiXong, cu.duLieu.bai_hoc.length)
        return tienDoMoi === tienDoCu ? cu : { ...cu, duLieu: { ...cu.duLieu, tien_do: tienDoMoi } }
      }),
    [],
  )
  // Bài trắc nghiệm đang mở vừa được chấm: học xong, điểm cao nhất mới
  const ghiDiemTracNghiem = useCallback(
    (diemCaoNhat) =>
      setKetQua((cu) => {
        const tienDoCu = cu.duLieu?.tien_do
        if (!tienDoCu) return cu
        const tienDo = ghiDiemVaoTienDo(tienDoCu, cu.duLieu.bai.id, diemCaoNhat, cu.duLieu.bai_hoc.length)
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
          hienThongBao(loi.message, 'loi')
        }
      },
    )
    return () => {
      conDung = false
    }
    // Đăng nhập, đăng xuất ngay trên trang thì tải lại để đúng chế độ của người xem mới
  }, [id, idBai, idHopLe, idNguoiXem, hienThongBao, navigate, lanTai])

  const duLieu = ketQua.diaChi === diaChi ? ketQua.duLieu : null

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
  if (!duLieu) return null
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

          <div className="th-noi-dung">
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
                key={bai.id}
                bai={bai}
                viTriCu={duLieu.vi_tri_xem_cu}
                ghiTienDo={cheDo === CHE_DO.DAY_DU}
                onDaHocXong={() => danhDauDaXong(bai.id)}
              />
            )}
            {bai.loai === LOAI_BAI.TAI_LIEU && (
              <Suspense fallback={null}>
                <KhungXemTaiLieu key={bai.id} bai={bai} />
              </Suspense>
            )}
            {bai.loai === LOAI_BAI.TRAC_NGHIEM && (
              <KhungTracNghiem
                key={bai.id}
                idKhoa={khoa.id}
                bai={bai}
                cheDo={cheDo}
                onDaCham={ghiDiemTracNghiem}
                onMatQuyen={taiLai}
              />
            )}
          </div>

          {!anDanhSach && <CotNoiDungKhoaHoc key={bai.id} duLieu={duLieu} onAn={() => doiAnDanhSach(true)} />}

          <PhanDuoiBaiHoc
            idKhoa={khoa.id}
            bai={bai}
            cheDo={cheDo}
            diem={diemCaoNhat?.[bai.id]}
            coPhieuCho={duLieu.co_phieu_cho}
            onTaiLai={taiLai}
          />
        </div>
      </section>

      <KhoiBaiTiepTheo
        idKhoa={khoa.id}
        cheDo={cheDo}
        baiTruoc={duLieu.bai_truoc}
        baiKe={duLieu.bai_ke}
        diemCaoNhat={diemCaoNhat}
      />
    </main>
  )
}

export default TrangHoc
