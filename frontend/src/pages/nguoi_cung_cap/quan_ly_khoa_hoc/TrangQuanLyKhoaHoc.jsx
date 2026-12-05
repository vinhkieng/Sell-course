// Trang Quản lý khóa học, địa chỉ /nguoi-cung-cap/khoa-hoc/:id
// Trang quản lý một khóa của người cung cấp (Phần 8 mục 8.3, thiet_ke/quan_ly_khoa_hoc/). Dùng lại bước 1, bước 2,
// màn thêm và sửa bài của trang tạo khóa (components/soan_khoa_hoc/nguoi_cung_cap); bước 1, bước 2 và màn soạn bài cùng một đường dẫn.
// Khóa của người khác hoặc đã xóa: trang 404. Mở trang thì xóa mọi file tạm cũ của người này (như trang tạo khóa).
// Mọi thay đổi chỉ nằm trong trang cho tới khi bấm "Đăng" ở bước 2; "Hủy" hoặc rời trang thì khóa giữ nguyên, file tạm
// bị xóa; có thay đổi chưa đăng thì hỏi lại (kế hoạch Phần 8 câu T9).
// Khóa bị admin ẩn, hệ thống ẩn hoặc bị gỡ: hiện "Lý do: ..." dưới tiêu đề. Khóa bị gỡ: chỉ xem, mọi nút mờ.
// Hồ sơ thiếu họ tên hoặc số điện thoại: chỉ xem kèm dòng nhắc, không đăng được thay đổi (câu N4); ẩn, đăng lại, xóa vẫn được.
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { useHoiKhiRoiTrang } from '../../../hooks/useHoiKhiRoiTrang.js'
import { layHoSo } from '../../../api/hoSo.js'
import { layTatCaDanhMuc, xoaFileTam, xoaTatCaFileTam } from '../../../api/taoKhoaHoc.js'
import { dangLaiKhoa, dangThayDoi, layChiTietKhoa, tuAnKhoa, xoaKhoa } from '../../../api/quanLyKhoaHoc.js'
import {
  BAI_1_SAI,
  FILE_DA_CO,
  FILE_KHONG_CON,
  bai1LaTracNghiem,
  chenBai,
  loiBuoc1TuMayChu,
  suaBai,
  xoaBai,
} from '../../../utils/soanKhoaHoc.js'
import {
  TRANG_THAI_KHOA,
  TU_AN,
  anhBiaTuMayChu,
  baiTuMayChu,
  canhBaoBaiHocThu,
  kiemTraBuoc1Sua,
  laBiGo,
  taoDuLieuSua,
  thongTinTuMayChu,
} from '../../../utils/quanLyKhoaHoc.js'
import HopThoai from '../../../components/hop_thoai/HopThoai.jsx'
import TrangLoi from '../../chung/chinh_sach_loi/TrangLoi.jsx'
import ThanhBuoc from '../../../components/soan_khoa_hoc/nguoi_cung_cap/ThanhBuoc.jsx'
import Buoc1ThongTinKhoaHoc from '../../../components/soan_khoa_hoc/nguoi_cung_cap/Buoc1ThongTinKhoaHoc.jsx'
import Buoc2BaiHoc from '../../../components/soan_khoa_hoc/nguoi_cung_cap/Buoc2BaiHoc.jsx'
import ManSoanBai from '../../../components/soan_khoa_hoc/nguoi_cung_cap/ManSoanBai.jsx'
import NhanTrangThaiKhoa from '../../../components/nhan/NhanTrangThaiKhoa.jsx'
import KhoiAnXoaKhoaHoc from './cac_phan/KhoiAnXoaKhoaHoc.jsx'
import '../../../components/soan_khoa_hoc/nguoi_cung_cap/SoanKhoaHoc.css'
import './TrangQuanLyKhoaHoc.css'

const VE_QUAN_LY = '/ho-so#quan-ly-khoa-hoc'
const THIEU_HO_SO = 'Hãy cập nhật họ tên và số điện thoại trong hồ sơ trước khi tạo khóa học.'
const VE_KHONG_HOI = { state: { boQuaHoiRoiTrang: true } }

const boKhoa = (doiTuong, khoa) => Object.fromEntries(Object.entries(doiTuong).filter(([k]) => k !== String(khoa)))

// Dạng so sánh để biết trang có thay đổi chưa đăng không (không tính trạng thái khóa, vì ẩn, đăng lại lưu ngay)
const banSoSanh = (trang) => JSON.stringify({ ...taoDuLieuSua(trang), trang_thai_luc_mo: null })

function TrangQuanLyKhoaHoc() {
  const { id } = useParams()
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const [khoa, setKhoa] = useState(null) // chi tiết khóa máy chủ trả (trạng thái, các cờ)
  const [khongThay, setKhongThay] = useState(false)
  const [duHoSo, setDuHoSo] = useState(true)
  const [danhMuc, setDanhMuc] = useState([])
  const [buoc, setBuoc] = useState(1)
  const [thongTin, setThongTin] = useState(null)
  const [anhBia, setAnhBia] = useState(null)
  const [loi1, setLoi1] = useState({})
  const [lanBaoLoi1, setLanBaoLoi1] = useState(0)
  const [baiHoc, setBaiHoc] = useState([])
  const [baiXoa, setBaiXoa] = useState([]) // [{ id, ly_do_xoa }] các bài cũ đã bấm xóa
  const [loiBai, setLoiBai] = useState({})
  const [soan, setSoan] = useState(null) // null: không soạn bài; { bai: null }: thêm; { bai }: sửa
  const [banGoc, setBanGoc] = useState('')

  const taiDanhMuc = () => layTatCaDanhMuc().then(setDanhMuc, () => {})

  // Xóa file tạm cũ xong mới hiện form, để file tải lên sau đó không bị xóa nhầm
  useEffect(() => {
    Promise.all([layChiTietKhoa(id), layHoSo(), xoaTatCaFileTam().catch(() => {})]).then(
      ([ct, hs]) => {
        const trang = {
          thongTin: thongTinTuMayChu(ct),
          anhBia: anhBiaTuMayChu(ct),
          baiHoc: ct.bai_hoc.map(baiTuMayChu),
          baiXoa: [],
          khoa: ct,
        }
        setKhoa(ct)
        setThongTin(trang.thongTin)
        setAnhBia(trang.anhBia)
        setBaiHoc(trang.baiHoc)
        setDuHoSo(Boolean(hs.ho_ten && hs.so_dien_thoai))
        setBanGoc(banSoSanh(trang))
      },
      (loi) => {
        if (loi.status === 404 || loi.status === 400) setKhongThay(true)
        else hienThongBao(loi.message, 'loi')
      },
    )
    layTatCaDanhMuc().then(setDanhMuc, () => {})
  }, [id, hienThongBao])

  const coThayDoi =
    Boolean(khoa) && (soan !== null || banSoSanh({ thongTin, anhBia, baiHoc, baiXoa, khoa }) !== banGoc)
  const chanRoiTrang = useHoiKhiRoiTrang(coThayDoi)

  if (khongThay) return <TrangLoi ma={404} />
  // Đang tải: giữ chiều cao để chân trang không nhảy; có dữ liệu thì trang hiện mờ dần (Phần chung C9)
  if (!khoa || !thongTin) return <div className="cho-trang" aria-busy="true" />

  const biGo = laBiGo(khoa)
  const chiXem = biGo || !duHoSo
  const nhan = <NhanTrangThaiKhoa trangThai={khoa.trang_thai} biAnBoi={khoa.bi_an_boi} lon />

  // Đổi bước hoặc mở màn soạn bài: về đầu trang (cùng đường dẫn nên bộ cuộn trang không tự làm)
  function chuyen(buocMoi, soanMoi = null) {
    setBuoc(buocMoi)
    setSoan(soanMoi)
    window.scrollTo(0, 0)
  }

  function baoLoi1(loi) {
    setLoi1(loi)
    setLanBaoLoi1((n) => n + 1)
  }

  // "Tiếp tục" hoặc bấm "2. Bài học (N)": kiểm bước 1 như trang tạo khóa, thêm luật giá 24 giờ (câu T11, T16)
  function tiepTuc() {
    if (chiXem) {
      chuyen(2)
      return
    }
    const loi = kiemTraBuoc1Sua(thongTin, danhMuc, khoa)
    if (loi1.anh_bia) loi.anh_bia = loi1.anh_bia
    baoLoi1(loi)
    if (Object.keys(loi).length === 0) chuyen(2)
  }

  // Lưu bài từ màn soạn bài. Bài cũ giữ id; đổi số thứ tự ở trang "Sửa bài học" thì đánh dấu doiSo để máy chủ ghi
  // 'Đổi thứ tự bài' đúng bài này (câu K3). Bài trắc nghiệm mà lên số 1 thì không lưu, trả câu lỗi.
  function luuBai(bai, soThuTu) {
    const cu = soan.bai
    const moi = { ...bai, id: cu?.id, doiSo: cu?.doiSo }
    const dsMoi = cu ? suaBai(baiHoc, moi, soThuTu) : chenBai(baiHoc, moi, soThuTu)
    if (bai1LaTracNghiem(dsMoi)) return BAI_1_SAI
    if (cu && dsMoi.indexOf(moi) !== baiHoc.findIndex((b) => b.khoa === cu.khoa)) moi.doiSo = true
    setBaiHoc(dsMoi)
    if (cu && bai.file?.ma_file_tam !== cu.file?.ma_file_tam) setLoiBai((l) => boKhoa(l, bai.khoa))
    chuyen(2)
    return ''
  }

  // Xóa bài: bài đã có trên AVA vào danh sách chờ xóa kèm lý do; bài mới chưa đăng thì bỏ luôn (câu N2)
  function xoaBaiHoc(khoaBai, lyDo) {
    const bai = baiHoc.find((b) => b.khoa === khoaBai)
    if (bai.file?.ma_file_tam) xoaFileTam(bai.file.ma_file_tam).catch(() => {})
    if (bai.id) setBaiXoa((ds) => [...ds, { id: bai.id, ly_do_xoa: lyDo || null }])
    setBaiHoc((ds) => xoaBai(ds, khoaBai))
    setLoiBai((l) => boKhoa(l, khoaBai))
  }

  // Bài có file tạm không còn: mở sửa với ô file trống để chọn lại
  function moSua(khoaBai) {
    const bai = baiHoc.find((b) => b.khoa === khoaBai)
    chuyen(2, { bai: loiBai[khoaBai] === FILE_KHONG_CON ? { ...bai, file: null } : bai })
  }

  // Đăng thay đổi. Lỗi của máy chủ: khóa vừa bị admin ẩn hoặc gỡ thì về hồ sơ (câu T10); trùng file, file tạm không
  // còn thì tô đỏ đúng bài; lỗi bước 1 (giá 24 giờ, danh mục không còn, ảnh bìa) thì về bước 1 báo dưới ô.
  async function dang() {
    try {
      await dangThayDoi(id, taoDuLieuSua({ thongTin, anhBia, baiHoc, baiXoa, khoa }))
      hienThongBao('Đã đăng thay đổi')
      navigate(VE_QUAN_LY, VE_KHONG_HOI)
    } catch (loi) {
      const viTri = loi.them.vi_tri_bai
      if (loi.ma === 'KHOA_VUA_BI_AN_GO') {
        hienThongBao(loi.message, 'loi')
        xoaTatCaFileTam().catch(() => {})
        navigate(VE_QUAN_LY, VE_KHONG_HOI)
      } else if (viTri && (loi.ma === 'TRUNG_FILE' || loi.ma === 'FILE_TAM_KHONG_CON')) {
        setLoiBai({ [baiHoc[viTri - 1].khoa]: loi.ma === 'TRUNG_FILE' ? FILE_DA_CO : FILE_KHONG_CON })
      } else if (loi.ma === 'FILE_TAM_KHONG_CON') {
        // Ảnh bìa mới không còn: quay về bước 1, báo dưới ô Ảnh bìa
        if (anhBia?.xemTruoc?.startsWith('blob:')) URL.revokeObjectURL(anhBia.xemTruoc)
        setAnhBia((cu) => ({ ...cu, ma_file_tam: null, xemTruoc: null }))
        chuyen(1)
        baoLoi1({ anh_bia: FILE_KHONG_CON })
      } else if (loi.ma === 'DANH_MUC_KHONG_CON') {
        taiDanhMuc()
        setThongTin((cu) => ({ ...cu, id_danh_muc: '' }))
        chuyen(1)
        baoLoi1({ id_danh_muc: loi.message })
      } else {
        if (loi.ma === 'DOI_GIA_QUA_SOM') setKhoa((cu) => ({ ...cu, co_the_doi_gia: false }))
        const loiBuoc1 = loiBuoc1TuMayChu(loi.cacO)
        if (Object.keys(loiBuoc1).length > 0) {
          chuyen(1)
          baoLoi1(loiBuoc1)
        } else {
          hienThongBao(loi.message, 'loi')
        }
      }
    }
  }

  // Ẩn, đăng lại: chỉ đổi trạng thái khóa, các ô trên trang giữ nguyên (câu T8).
  // Máy chủ từ chối (trạng thái vừa đổi ở nơi khác) thì báo lỗi rồi đọc lại trạng thái khóa.
  async function doiTrangThai(goi, cauXong, trangThaiMoi) {
    try {
      await goi(id)
      hienThongBao(cauXong)
      setKhoa((cu) => ({ ...cu, ...trangThaiMoi }))
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      layChiTietKhoa(id).then(
        (ct) => setKhoa((cu) => ({ ...cu, trang_thai: ct.trang_thai, bi_an_boi: ct.bi_an_boi, ly_do_an: ct.ly_do_an })),
        () => {},
      )
    }
  }

  async function xoa() {
    try {
      await xoaKhoa(id)
      hienThongBao('Đã xóa khóa học')
      xoaTatCaFileTam().catch(() => {})
      navigate(VE_QUAN_LY, VE_KHONG_HOI)
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      layChiTietKhoa(id).then(setKhoa, () => {})
    }
  }

  const hopRoiTrang = chanRoiTrang.state === 'blocked' && (
    <HopThoai
      tieuDe="Rời trang?"
      onDong={() => chanRoiTrang.reset()}
      cacNut={
        <>
          <button type="button" className="nut-vien" onClick={() => chanRoiTrang.reset()}>Ở lại</button>
          <button
            type="button"
            className="nut-dam"
            onClick={() => {
              xoaTatCaFileTam().catch(() => {})
              chanRoiTrang.proceed()
            }}
          >
            Rời trang
          </button>
        </>
      }
    >
      <p>Các thay đổi chưa đăng sẽ bị mất.</p>
    </HopThoai>
  )

  if (soan) {
    const dangSua = soan.bai
    return (
      <>
        <ManSoanBai
          baiDau={dangSua}
          soThuTuDau={dangSua ? baiHoc.findIndex((b) => b.khoa === dangSua.khoa) + 1 : baiHoc.length + 1}
          tenKhoa={thongTin.ten_khoa_hoc.trim()}
          soBaiHienCo={dangSua ? baiHoc.length - 1 : baiHoc.length}
          maDangDung={baiHoc
            .filter((b) => b.khoa !== dangSua?.khoa && b.file?.ma_file_tam)
            .map((b) => b.file.ma_file_tam)}
          onLuu={luuBai}
          onHuy={() => chuyen(2)}
          chuViTri="Khóa học"
          nhanTrangThai={<NhanTrangThaiKhoa trangThai={khoa.trang_thai} biAnBoi={khoa.bi_an_boi} />}
          canhBaoSoThuTu={dangSua ? (so, ten) => canhBaoBaiHocThu(baiHoc, dangSua.khoa, so, ten) : undefined}
          idChoXoa={baiXoa.map((b) => b.id)}
        />
        {hopRoiTrang}
      </>
    )
  }

  return (
    <main className={`tkh-trang hien-dan${buoc === 2 ? ' rong' : ''}`}>
      {buoc === 2 && (
        <button type="button" className="tkh-quay-lai" onClick={() => chuyen(1)}>Quay lại</button>
      )}
      <nav className="tkh-vi-tri" aria-label="Vị trí">
        <Link to="/ho-so">Hồ sơ</Link>
        <span>/</span>
        <Link to={VE_QUAN_LY}>Quản lý khóa học</Link>
        <span>/</span>
        <b>Khóa học</b>
      </nav>
      <ThanhBuoc buoc={buoc} soBai={baiHoc.length} onVeBuoc1={() => chuyen(1)} onSangBuoc2={tiepTuc} />

      {buoc === 1 ? (
        <>
          <div className="qlk-dau">
            <h1 className="tkh-tieu-de">Quản lý khóa học</h1>
            {nhan}
          </div>
          {khoa.ly_do_an && (
            <div className="qlk-ly-do">
              <b>Lý do:</b> {khoa.ly_do_an}
            </div>
          )}
          {!duHoSo && (
            <div className="hop tkh-hop tkh-thieu-ho-so qlk-thieu-ho-so">
              <p>{THIEU_HO_SO}</p>
              <Link to="/ho-so#thong-tin-ca-nhan" className="tkh-lien-ket">Cập nhật hồ sơ</Link>
            </div>
          )}
          <Buoc1ThongTinKhoaHoc
            thongTin={thongTin}
            doi={(ten, giaTri) => setThongTin((cu) => ({ ...cu, [ten]: giaTri }))}
            loi={loi1}
            setLoi={setLoi1}
            lanBaoLoi={lanBaoLoi1}
            danhMuc={danhMuc}
            anhBia={anhBia}
            setAnhBia={setAnhBia}
            onTiepTuc={tiepTuc}
            onHuy={() => navigate(VE_QUAN_LY)}
            chiXem={chiXem}
            huyMo={biGo}
          />
          <KhoiAnXoaKhoaHoc
            khoa={khoa}
            onAn={() => doiTrangThai(tuAnKhoa, 'Đã ẩn khóa học', { trang_thai: TRANG_THAI_KHOA.BI_AN, bi_an_boi: TU_AN })}
            onDangLai={() =>
              doiTrangThai(dangLaiKhoa, 'Đã đăng lại khóa học', { trang_thai: TRANG_THAI_KHOA.DANG_BAN, bi_an_boi: null })
            }
            onXoa={xoa}
          />
        </>
      ) : (
        <Buoc2BaiHoc
          tenKhoa={thongTin.ten_khoa_hoc.trim()}
          baiHoc={baiHoc}
          loiBai={loiBai}
          onThem={() => chuyen(2, { bai: null })}
          onSua={moSua}
          onXoa={xoaBaiHoc}
          onDang={dang}
          onHuy={() => navigate(VE_QUAN_LY)}
          chuNho="Quản lý khóa học"
          nhanTrangThai={nhan}
          giuToiThieu
          canLyDo={(bai) => khoa.co_nguoi_mua && Boolean(bai.id)}
          chiXem={chiXem}
        />
      )}
      {hopRoiTrang}
    </main>
  )
}

export default TrangQuanLyKhoaHoc
