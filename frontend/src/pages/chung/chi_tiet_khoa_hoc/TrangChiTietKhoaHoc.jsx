// Trang Chi tiết khóa học, địa chỉ /khoa-hoc/:id
// Phần 11, theo thiet_ke/chi_tiet_khoa_hoc/ (8 màn). Dữ liệu lấy từ GET /api/khoa-hoc/:id; máy chủ đã xét ai xem được
// khóa nào và trả vai trò người xem, trang chỉ chọn khối hiện theo vai trò đó.
// Máy tính: cột nội dung bên trái, cột phải (khung mua, khối chia sẻ) dính ở trên khi cuộn. Dưới 1024px: khung mua lên
// ngay dưới khối đầu, khối chia sẻ xuống cuối cột nội dung (kế hoạch câu U6).
// Mở trang từ ngoài vào bằng link có ?ref=<mã> thì gọi POST /api/gioi-thieu để ghi nhớ link giới thiệu (mục 11.5).
// Mở lần đầu thì hiện khung chờ (cac_phan/ManChoChiTiet.jsx); bấm sang khóa khác thì giữ trang khóa cũ hơi mờ, không bấm
// được, tới khi có dữ liệu khóa mới rồi hiện mờ dần (Phần chung C9).
import { useCallback, useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { layChiTietKhoaHoc, layTracNghiemXem } from '../../../api/chiTietKhoaHoc.js'
import { ghiNhoGioiThieu } from '../../../api/gioiThieu.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { maCanGhiNho, tachDong } from '../../../utils/chiTietKhoaHoc.js'
import TrangLoi from '../chinh_sach_loi/TrangLoi.jsx'
import KhoaHocKhongKhaDung from '../../../components/khoi_bao/hoc_vien/KhoaHocKhongKhaDung.jsx'
import HopXemTracNghiem from '../../../components/hop_thoai/HopXemTracNghiem.jsx'
import KhoiThongTinKhoa from './cac_phan/KhoiThongTinKhoa.jsx'
import DanhSachBaiHoc from './cac_phan/DanhSachBaiHoc.jsx'
import KhungMuaHang from './cac_phan/KhungMuaHang.jsx'
import KhoiChiaSe from './cac_phan/KhoiChiaSe.jsx'
import KhoiCungDanhMuc from './cac_phan/KhoiCungDanhMuc.jsx'
import KhoiDanhGia from './cac_phan/KhoiDanhGia.jsx'
import ManChoChiTiet from './cac_phan/ManChoChiTiet.jsx'
import './TrangChiTietKhoaHoc.css'

const MAU_ID = /^[1-9]\d{0,9}$/

// Đã xét lần hiện trang đầu tiên sau khi trình duyệt tải trang mới chưa. Biến nằm ngoài trang nên giữ nguyên khi chuyển
// trang bên trong web; quay lại đúng địa chỉ mở đầu bằng nút Quay lại cũng không ghi nhớ lần nữa (kế hoạch câu K5).
let daXetLanMoDau = false

// Khối có tiêu đề và mỗi dòng một ý; ô trống thì không hiện (mục 11.3)
function KhoiCacY({ tieuDe, chu, nho }) {
  const cacY = tachDong(chu)
  if (cacY.length === 0) return null
  return (
    <div className={`hop ctk-khoi-y${nho ? ' nho' : ''}`}>
      <h2>{tieuDe}</h2>
      <div className="ctk-luoi-y">
        {cacY.map((y, i) => (
          <div key={i} className="ctk-y">
            {y}
          </div>
        ))}
      </div>
    </div>
  )
}

function TrangChiTietKhoaHoc() {
  const { id } = useParams()
  const { search, key } = useLocation()
  const { nguoiDung } = useAuth()
  const hienThongBao = useThongBao()
  // Kết quả gắn với id đã tải: bấm sang khóa khác thì vẫn hiện khóa cũ (hơi mờ) cho tới khi có dữ liệu mới (Phần chung C9).
  // loiTai: lần tải đầu của id này lỗi (không phải 404), trang để trống như trước, đã có ô thông báo đỏ
  const [ketQua, setKetQua] = useState({ id: null, duLieu: null, khongThay: false })
  const idNguoiXem = nguoiDung?.id ?? null
  const idHopLe = MAU_ID.test(id)
  // Tăng lên thì tải lại dữ liệu (thêm vào giỏ mà máy chủ báo đã sở hữu, kế hoạch Phần 12 câu U4; gửi đánh giá, báo
  // cáo bị từ chối vì trạng thái vừa đổi, kế hoạch Phần 16 câu U5, U7)
  const [lanTai, setLanTai] = useState(0)
  const taiLai = useCallback(() => setLanTai((n) => n + 1), [])

  useEffect(() => {
    if (!idHopLe) return undefined
    let conDung = true
    layChiTietKhoaHoc(id).then(
      (duLieu) => conDung && setKetQua({ id, duLieu, khongThay: false }),
      (loi) => {
        if (!conDung) return
        if (loi.status === 404 || loi.status === 400) setKetQua({ id, duLieu: null, khongThay: true })
        else {
          setKetQua((cu) => (cu.id === id ? cu : { id, duLieu: null, khongThay: false, loiTai: true }))
          hienThongBao(loi.message, 'loi')
        }
      },
    )
    return () => {
      conDung = false
    }
    // Đăng nhập, đăng xuất ngay trên trang thì tải lại để khung mua, khối chia sẻ đúng người xem mới
  }, [id, idHopLe, idNguoiXem, hienThongBao, lanTai])

  // Ghi nhớ link giới thiệu một lần, khi trang này là trang đầu tiên hiện ra (React Router đặt key 'default' cho địa chỉ
  // lúc tải trang) và trang trước không thuộc website. Máy chủ tự bỏ qua mã sai hoặc khóa không đang bán.
  useEffect(() => {
    if (daXetLanMoDau) return
    daXetLanMoDau = true
    const ma = maCanGhiNho({
      search,
      referrer: document.referrer,
      origin: window.location.origin,
      laLanMoDau: key === 'default',
    })
    if (ma && idHopLe) ghiNhoGioiThieu(Number(id), ma).catch(() => {})
  }, [id, idHopLe, search, key])

  // Bài trắc nghiệm đang mở trong hộp xem câu hỏi (chủ khóa, admin)
  const [baiTracNghiem, setBaiTracNghiem] = useState(null)
  const dongHopTracNghiem = useCallback(() => setBaiTracNghiem(null), [])

  // Dữ liệu đang hiện: có thể là của khóa trước khi đang tải khóa mới (dangTaiMoi)
  const duLieu = ketQua.duLieu
  const dangTaiMoi = ketQua.id !== id
  // Hộp xem trắc nghiệm gọi đường của trang chi tiết (chủ khóa, admin), theo khóa đang hiện
  const idKhoaDangHien = duLieu?.khoa_hoc?.id
  const layCauHoi = useCallback((idBai) => layTracNghiemXem(idKhoaDangHien, idBai), [idKhoaDangHien])

  // Tên thẻ trình duyệt là tên khóa; rời trang thì trả lại tên cũ (kế hoạch câu U14)
  const tenKhoa = duLieu?.khoa_hoc?.ten_khoa_hoc
  useEffect(() => {
    if (!tenKhoa) return undefined
    const tenCu = document.title
    document.title = tenKhoa
    return () => {
      document.title = tenCu
    }
  }, [tenKhoa])

  if (!idHopLe || (ketQua.id === id && ketQua.khongThay)) return <TrangLoi ma={404} />
  if (ketQua.id === id && ketQua.loiTai) return null
  if (!duLieu) return <ManChoChiTiet />
  if (duLieu.khong_kha_dung) return <KhoaHocKhongKhaDung />

  const { khoa_hoc: khoa, bai_hoc: baiHoc, vai_tro_nguoi_xem: vaiTro, tien_do: tienDo } = duLieu
  const cacDoanMoTa = tachDong(khoa.mo_ta)

  return (
    // key: có dữ liệu khóa mới thì dựng lại cả trang (bỏ trạng thái của khóa cũ) và chạy hiệu ứng mờ dần
    <main
      key={khoa.id}
      className={`trang-ctk hien-dan${dangTaiMoi ? ' dang-tai-moi' : ''}`}
      inert={dangTaiMoi}
      aria-busy={dangTaiMoi}
    >
      <KhoiThongTinKhoa khoa={khoa} danhGia={duLieu.danh_gia} />

      <section className="ctk-than">
        <div className="ctk-cot-chinh">
          <KhoiCacY tieuDe="Bạn sẽ học được gì" chu={khoa.hoc_duoc_gi} />
          <div className="hop ctk-mo-ta">
            <h2>Mô tả khóa học</h2>
            {cacDoanMoTa.map((doan, i) => (
              <p key={i}>{doan}</p>
            ))}
          </div>
          <DanhSachBaiHoc
            key={khoa.id}
            khoa={khoa}
            baiHoc={baiHoc}
            vaiTro={vaiTro}
            tienDo={tienDo}
            baoCaoCho={duLieu.bao_cao_cho}
            onXemTracNghiem={setBaiTracNghiem}
            onTaiLai={taiLai}
          />
          <div className="ctk-hai-khoi">
            <KhoiCacY tieuDe="Yêu cầu trước khi học" chu={khoa.yeu_cau} nho />
            <KhoiCacY tieuDe="Khóa học dành cho ai" chu={khoa.danh_cho_ai} nho />
          </div>
          <KhoiDanhGia
            idKhoa={khoa.id}
            danhGia={duLieu.danh_gia}
            vaiTro={vaiTro}
            soBaiXong={tienDo?.so_bai_xong ?? 0}
            onTaiLai={taiLai}
          />
        </div>

        <div className="ctk-ben-phai">
          <KhungMuaHang
            key={khoa.id}
            khoa={khoa}
            baiHoc={baiHoc}
            vaiTro={vaiTro}
            tienDo={tienDo}
            coTrongGio={duLieu.co_trong_gio}
            onTaiLai={taiLai}
          />
          {duLieu.link_chia_se && <KhoiChiaSe link={duLieu.link_chia_se} />}
        </div>
      </section>

      <KhoiCungDanhMuc cacKhoa={duLieu.khoa_cung_danh_muc} />

      {baiTracNghiem && (
        <HopXemTracNghiem key={baiTracNghiem.id} bai={baiTracNghiem} layCauHoi={layCauHoi} onDong={dongHopTracNghiem} />
      )}
    </main>
  )
}

export default TrangChiTietKhoaHoc
