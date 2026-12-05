// Phần của trang chi tiết khóa học: khối "Đánh giá khóa học"
// Phần 11 mục 11.6 và Phần 16 mục 16.3: điểm trung bình, "N đánh giá", 5 thanh sao kèm phần trăm (mỗi mức làm tròn
// riêng, kế hoạch Phần 16 câu U8). Chưa có đánh giá hợp lệ thì hiện "Chưa có đánh giá" và ẩn phân bố sao.
// Sau phần tổng kết là mục "Đánh giá của bạn" (MucDanhGiaCuaBan), rồi "Đánh giá của học viên": 3 đánh giá đầu, dòng
// "Hiển thị X trên N đánh giá", nút "Xem thêm đánh giá" mỗi lần tải thêm 10, hết thì ẩn.
// Học viên có quyền học thấy nút "Báo cáo" dưới đánh giá của người khác (mở hộp "Báo cáo đánh giá này?"); đã báo cáo
// thì thay bằng chữ mờ "Đã báo cáo" (thiet_ke/danh_gia_bao_cao/bao_cao_danh_gia.html).
import { useState } from 'react'
import { baoCaoDanhGia, taiThemDanhGia } from '../../../../api/danhGiaBaoCao.js'
import { useThongBao } from '../../../../hooks/useThongBao.js'
import { dinhDangDiemTrungBinh, dinhDangNgay, dinhDangSo, layChuCaiDau, tenCongKhai } from '../../../../utils/dinhDang.js'
import { NGUOI_XEM, phanTramSao } from '../../../../utils/chiTietKhoaHoc.js'
import {
  DA_GUI_BAO_CAO,
  LY_DO_BAO_CAO_DANH_GIA,
  SO_DANH_GIA_MOI_LAN_XEM_THEM,
  conXemThem,
  ghepDanhSach,
} from '../../../../utils/danhGiaBaoCao.js'
import HopBaoCao from '../../../../components/hop_thoai/hoc_vien/HopBaoCao.jsx'
import HangSao from './HangSao.jsx'
import MucDanhGiaCuaBan from './hoc_vien/MucDanhGiaCuaBan.jsx'

// onTaiLai: tải lại dữ liệu trang (sau khi gửi đánh giá, hoặc khi máy chủ báo trạng thái vừa đổi)
function KhoiDanhGia({ idKhoa, danhGia, vaiTro, soBaiXong, onTaiLai }) {
  const hienThongBao = useThongBao()
  const { diem_trung_binh: diem, so_danh_gia: tong, so_luot_sao: soLuotSao } = danhGia
  const phanTram = phanTramSao(soLuotSao, tong)
  const coQuyenHoc = vaiTro === NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC

  // Danh sách đang hiện: trang tải lại thì quay về 3 đánh giá đầu của dữ liệu mới (kế hoạch câu U7)
  const [nguon, setNguon] = useState(danhGia)
  const [danhSach, setDanhSach] = useState(danhGia.danh_sach)
  const [lanTaiCuoi, setLanTaiCuoi] = useState(null)
  if (nguon !== danhGia) {
    setNguon(danhGia)
    setDanhSach(danhGia.danh_sach)
    setLanTaiCuoi(null)
  }
  const [dangTai, setDangTai] = useState(false)
  // Đánh giá đang mở hộp báo cáo
  const [dgBaoCao, setDgBaoCao] = useState(null)

  function xemThem() {
    setDangTai(true)
    taiThemDanhGia(idKhoa, danhSach.length, SO_DANH_GIA_MOI_LAN_XEM_THEM)
      .then(
        (kq) => {
          setDanhSach((ds) => ghepDanhSach(ds, kq.danh_sach))
          setLanTaiCuoi({ soNhan: kq.danh_sach.length, soXin: SO_DANH_GIA_MOI_LAN_XEM_THEM })
        },
        (loi) => hienThongBao(loi.message, 'loi'),
      )
      .finally(() => setDangTai(false))
  }

  function daGuiBaoCao() {
    const idDaBaoCao = dgBaoCao.id
    setDanhSach((ds) => ds.map((dg) => (dg.id === idDaBaoCao ? { ...dg, da_bao_cao: true } : dg)))
    setDgBaoCao(null)
    hienThongBao(DA_GUI_BAO_CAO)
  }

  // Máy chủ từ chối vì trạng thái vừa đổi (đã báo cáo ở thẻ khác, đánh giá vừa bị ẩn...): báo rồi tải lại (câu U5)
  function baoCaoLoi(loi) {
    setDgBaoCao(null)
    hienThongBao(loi.message, 'loi')
    onTaiLai()
  }

  return (
    <div className="hop ctk-danh-gia">
      <h2>Đánh giá khóa học</h2>
      {tong === 0 ? (
        <p className="ctk-chua-danh-gia">Chưa có đánh giá</p>
      ) : (
        <div className="ctk-tong-ket">
          <div className="ctk-diem-lon">
            <div className="ctk-diem-so">{dinhDangDiemTrungBinh(diem)}</div>
            <HangSao diem={diem} coChu={22} />
            <div className="ctk-diem-luot">{dinhDangSo(tong)} đánh giá</div>
          </div>
          <div className="ctk-phan-bo">
            {[5, 4, 3, 2, 1].map((sao) => (
              <div key={sao} className="ctk-phan-bo-dong">
                <span className="ctk-phan-bo-ten">{sao} sao</span>
                <div className="ctk-phan-bo-thanh">
                  <div style={{ width: `${phanTram[sao]}%` }} />
                </div>
                <span className="ctk-phan-bo-so">{phanTram[sao]}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <MucDanhGiaCuaBan
        idKhoa={idKhoa}
        vaiTro={vaiTro}
        cuaToi={danhGia.cua_toi}
        soBaiXong={soBaiXong}
        onDaLuu={onTaiLai}
      />

      {tong > 0 && (
        <div className="ctk-ds-danh-gia">
          <h3>Đánh giá của học viên</h3>
          {danhSach.map((dg) => {
            const ten = tenCongKhai(dg.ho_ten)
            return (
              <div key={dg.id} className="ctk-mot-danh-gia">
                <span className="ctk-chu-cai" aria-hidden="true">
                  {layChuCaiDau(ten)}
                </span>
                <div className="ctk-mot-danh-gia-than">
                  <div className="ctk-mot-danh-gia-dau">
                    <b>{ten}</b>
                    <HangSao diem={dg.so_sao} coChu={16} />
                    <span className="ctk-ngay-viet">{dinhDangNgay(dg.ngay_tao)}</span>
                    {coQuyenHoc &&
                      !dg.la_cua_toi &&
                      (dg.da_bao_cao ? (
                        <span className="ctk-da-bao-cao">Đã báo cáo</span>
                      ) : (
                        <button type="button" className="ctk-nut-bao-cao" onClick={() => setDgBaoCao(dg)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
                          Báo cáo
                        </button>
                      ))}
                  </div>
                  {dg.nhan_xet && <p>{dg.nhan_xet}</p>}
                </div>
              </div>
            )
          })}
          <div className="ctk-hien-thi-danh-gia">
            <span>
              Hiển thị {dinhDangSo(danhSach.length)} trên {dinhDangSo(tong)} đánh giá
            </span>
            {conXemThem(danhSach.length, tong, lanTaiCuoi) && (
              <button type="button" className="nut-vien ctk-nut-vien-nho" onClick={xemThem} disabled={dangTai}>
                Xem thêm đánh giá
              </button>
            )}
          </div>
        </div>
      )}

      {dgBaoCao && (
        <HopBaoCao
          tieuDe="Báo cáo đánh giá này?"
          moTa="Chọn lý do để quản trị viên xem xét đánh giá này."
          cacLyDo={LY_DO_BAO_CAO_DANH_GIA}
          guiBaoCao={(duLieu) => baoCaoDanhGia(dgBaoCao.id, duLieu)}
          onXong={daGuiBaoCao}
          onLoi={baoCaoLoi}
          onDong={() => setDgBaoCao(null)}
        />
      )}
    </div>
  )
}

export default KhoiDanhGia
