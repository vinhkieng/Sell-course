// Trang Báo cáo đánh giá, địa chỉ /quan-tri/bao-cao-danh-gia
// Phần 20 mục 20.3, 20.5, theo thiet_ke/quan_tri_bao_cao/bao_cao_danh_gia.html và bao_cao_danh_gia_hop_chi_tiet.html.
// Mỗi dòng là các phiếu cùng đánh giá cùng kết quả. Bấm "Xem chi tiết" ở dòng "Chưa xử lý": các phiếu dòng đang hiện
// thành "Không vi phạm" ngay lúc mở hộp, số tròn menu đếm lại ngay; dòng đã xử lý chỉ mở hộp. Đóng hộp thì bảng tải
// lại (kế hoạch câu U4). Bấm "Ẩn đánh giá" thì hộp chi tiết tạm ẩn, chỉ còn hộp "Ẩn đánh giá này?"; "Hủy" quay lại hộp
// chi tiết; ẩn xong đóng cả hai hộp (kế hoạch câu U3). Chỉ nút bấm được, cả dòng không bấm được (kế hoạch câu U2).
import { useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { anDanhGia, layBaoCaoDanhGia, xemChiTietDanhGia } from '../../../api/quanTriBaoCao.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { dinhDangNgay } from '../../../utils/dinhDang.js'
import { chuGhiChuLyDoKhac, chuNoiDungDanhGia, oTrong } from '../../../utils/quanTriBaoCao.js'
import NhanKetQuaBaoCao from '../../../components/nhan/quan_tri/NhanKetQuaBaoCao.jsx'
import KhungBangBaoCao from './cac_phan/KhungBangBaoCao.jsx'
import HopChiTietDanhGia from './cac_phan/HopChiTietDanhGia.jsx'
import HopAnDanhGia from './cac_phan/HopAnDanhGia.jsx'
import './TrangBaoCaoDanhGia.css'

// Bề rộng cột theo colgroup của thiết kế, thêm cột "Người xử lý" (110px) trước cột Trạng thái
const BE_RONG_COT = [140, 110, 230, 130, 90, 110, 100, 160]

function TrangBaoCaoDanhGia() {
  const hienThongBao = useThongBao()
  const { demLaiSo } = useOutletContext()
  const [lanTai, setLanTai] = useState(0)
  // null: không có hộp; { buoc: 'chi-tiet' | 'an', chiTiet }
  const [hop, setHop] = useState(null)
  // id đánh giá đang chờ máy chủ trả dữ liệu hộp: nút "Xem chi tiết" của dòng đó mờ, bấm thêm không gửi lại
  const [dangMo, setDangMo] = useState(null)
  const dangMoRef = useRef(false)

  const taiLai = () => setLanTai((n) => n + 1)
  const dongHop = () => {
    setHop(null)
    taiLai()
  }

  async function bamXemChiTiet(dong) {
    if (dangMoRef.current) return
    dangMoRef.current = true
    setDangMo(dong.id_danh_gia)
    try {
      const denPhieu = dong.bien_phap_xu_ly === null ? dong.den_phieu : null
      setHop({ buoc: 'chi-tiet', chiTiet: await xemChiTietDanhGia(dong.id_danh_gia, denPhieu) })
      demLaiSo()
    } catch (loi) {
      hienThongBao(loi.message, 'loi')
      taiLai()
    } finally {
      dangMoRef.current = false
      setDangMo(null)
    }
  }

  // Lỗi dưới ô lý do thì ném lại cho hộp hiện chữ đỏ; lỗi khác (đánh giá vừa bị admin khác ẩn: 409 "Đánh giá này đã bị
  // ẩn.") thì ô thông báo màu đỏ, đóng hộp, bảng tải lại (kế hoạch câu U8)
  async function guiAn(lyDo) {
    try {
      await anDanhGia(hop.chiTiet.id, lyDo)
      hienThongBao('Đã ẩn đánh giá')
    } catch (loi) {
      if (loi.cacO?.ly_do) throw loi
      hienThongBao(loi.message, 'loi')
    }
    dongHop()
    demLaiSo()
  }

  const veBang = (cacDong) => (
    <>
      <colgroup>
        {BE_RONG_COT.map((rong, i) => (
          <col key={i} style={{ width: rong }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th>Khóa học</th>
          <th>Người viết</th>
          <th>Nội dung đánh giá</th>
          <th>Lý do</th>
          <th>Ngày gửi</th>
          <th>Người xử lý</th>
          <th>Trạng thái</th>
          <th>Hành động</th>
        </tr>
      </thead>
      <tbody>
        {cacDong.map((d) => {
          const noiDung = chuNoiDungDanhGia(d.so_sao_luc_bao_cao, d.nhan_xet_luc_bao_cao)
          const ghiChu = chuGhiChuLyDoKhac(d.ly_do, d.ghi_chu)
          return (
            <tr
              key={`${d.id_danh_gia}-${d.bien_phap_xu_ly ?? 'cho'}`}
              className={d.bien_phap_xu_ly === null ? 'qtbc-cho' : undefined}
            >
              <td>
                <b>{d.ten_khoa_hoc}</b>
              </td>
              <td>
                <b className="qtbcdg-nguoi-viet">{d.nguoi_viet}</b>
              </td>
              <td>
                <div className="qtbc-cat-2-dong" title={noiDung}>
                  {noiDung}
                </div>
                {d.da_sua && <span className="qtbcdg-da-sua">Đã sửa sau khi bị báo cáo</span>}
              </td>
              <td>
                <span className="qtbcdg-ly-do">{d.ly_do}</span>
                {ghiChu && (
                  <span className="qtbc-cat-2-dong qtbcdg-ghi-chu" title={ghiChu}>
                    {ghiChu}
                  </span>
                )}
              </td>
              <td className="qtbc-ngay">{dinhDangNgay(d.ngay_gui)}</td>
              <td>{oTrong(d.nguoi_xu_ly)}</td>
              <td>
                <NhanKetQuaBaoCao loai="danh_gia" bienPhap={d.bien_phap_xu_ly} />
              </td>
              <td>
                <button
                  type="button"
                  className="nut-bang-qt"
                  disabled={dangMo === d.id_danh_gia}
                  onClick={() => bamXemChiTiet(d)}
                >
                  Xem chi tiết
                </button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </>
  )

  return (
    <>
      <h1 className="kqt-tieu-de">Báo cáo đánh giá</h1>
      <KhungBangBaoCao
        duongGoc="/quan-tri/bao-cao-danh-gia"
        donViGoc="đánh giá bị báo cáo"
        layDanhSach={layBaoCaoDanhGia}
        lanTai={lanTai}
        lopBang="qtbcdg-bang"
        veBang={veBang}
      />
      {hop?.buoc === 'chi-tiet' && (
        <HopChiTietDanhGia chiTiet={hop.chiTiet} onDong={dongHop} onAn={() => setHop({ ...hop, buoc: 'an' })} />
      )}
      {hop?.buoc === 'an' && <HopAnDanhGia onGui={guiAn} onDong={() => setHop({ ...hop, buoc: 'chi-tiet' })} />}
    </>
  )
}

export default TrangBaoCaoDanhGia
