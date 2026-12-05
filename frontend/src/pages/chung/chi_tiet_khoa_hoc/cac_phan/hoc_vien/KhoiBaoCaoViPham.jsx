// Phần của trang chi tiết khóa học: khối "Thấy nội dung vi phạm?" ở cuối hộp "Nội dung khóa học"
// Phần 16 mục 16.7. Chỉ học viên có quyền học thấy. Theo thiet_ke/chi_tiet_khoa_hoc/da_mua.html, câu lỗi đúng chỗ như
// thiet_ke/danh_gia_bao_cao/bao_cao_loi.html (bấm gửi thì hiện cùng lúc mọi lỗi, sửa ô nào thì lỗi ô đó mất, kế hoạch
// câu U6), gửi xong như thiet_ke/danh_gia_bao_cao/bao_cao_thanh_cong.html (dòng xanh trong khối).
// Các ô tích nằm ở danh sách bài (DanhSachBaiHoc); khối này nhận mục đã tích, giữ lý do, ghi chú.
import { useState } from 'react'
import { baoCaoKhoaHoc } from '../../../../../api/danhGiaBaoCao.js'
import { useThongBao } from '../../../../../hooks/useThongBao.js'
import { DA_GUI_BAO_CAO, GHI_CHU_BAO_CAO_TOI_DA, kiemLoiBaoCao } from '../../../../../utils/danhGiaBaoCao.js'
import ChonLyDoBaoCao from './ChonLyDoBaoCao.jsx'

// gioiThieu, cacBai: mục đang tích. daGui: đang hiện dòng "Đã gửi báo cáo. Cảm ơn bạn.".
// onDaGui(baoCaoCho): gửi được, trả các mục đang chờ mới; onDoiLyDo(): chọn lại lý do (ẩn dòng đã gửi);
// onTaiLai(): máy chủ báo trạng thái vừa đổi (kế hoạch câu U5).
function KhoiBaoCaoViPham({ idKhoa, gioiThieu, cacBai, daGui, onDaGui, onDoiLyDo, onTaiLai }) {
  const hienThongBao = useThongBao()
  const [lyDo, setLyDo] = useState('')
  const [ghiChu, setGhiChu] = useState('')
  const [loi, setLoi] = useState({})
  const [dangGui, setDangGui] = useState(false)
  const soMuc = (gioiThieu ? 1 : 0) + cacBai.length

  async function gui() {
    const loiMoi = kiemLoiBaoCao({ coMuc: soMuc > 0, lyDo, ghiChu, batBuocGhiChuKhiKhac: true })
    setLoi(loiMoi)
    if (Object.keys(loiMoi).length > 0) return
    setDangGui(true)
    try {
      const kq = await baoCaoKhoaHoc(idKhoa, { gioi_thieu: gioiThieu, bai: cacBai, ly_do: lyDo, ghi_chu: ghiChu.trim() })
      setLyDo('')
      setGhiChu('')
      onDaGui(kq.bao_cao_cho)
    } catch (loiGui) {
      const { muc, ly_do: loiLyDo, ghi_chu: loiGhiChu } = loiGui.cacO
      if (muc || loiLyDo || loiGhiChu) setLoi(loiGui.cacO)
      else {
        hienThongBao(loiGui.message, 'loi')
        onTaiLai()
      }
    } finally {
      setDangGui(false)
    }
  }

  // Lỗi "chưa tích mục nào" tự mất khi đã tích ít nhất một ô
  const loiMuc = soMuc === 0 ? loi.muc : undefined

  return (
    <>
      {loiMuc && <div className="ctk-loi-bc ctk-loi-muc">{loiMuc}</div>}
      <div className="ctk-bao-cao">
        <div className="ctk-bao-cao-tieu-de">Thấy nội dung vi phạm?</div>
        <p>
          Tích chọn phần giới thiệu khóa học hoặc một hay nhiều bài học ở trên, chọn lý do rồi gửi báo cáo để quản trị
          viên xem xét.
        </p>
        <div className="ctk-bao-cao-o">
          {daGui && (
            <div className="ctk-da-gui" role="status">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
              {DA_GUI_BAO_CAO}
            </div>
          )}
          <div>
            <ChonLyDoBaoCao
              giaTri={lyDo}
              coLoi={Boolean(loi.ly_do)}
              tat={dangGui}
              onChon={(moi) => {
                setLyDo(moi)
                setLoi(({ muc }) => ({ muc }))
                onDoiLyDo()
              }}
            />
            {loi.ly_do && <div className="ctk-loi-bc">{loi.ly_do}</div>}
          </div>
          <div>
            <textarea
              className={loi.ghi_chu ? 'loi' : undefined}
              maxLength={GHI_CHU_BAO_CAO_TOI_DA}
              placeholder="Ghi chú thêm (bắt buộc khi chọn Lý do khác)"
              aria-label="Ghi chú"
              value={ghiChu}
              disabled={dangGui}
              onChange={(e) => {
                setGhiChu(e.target.value)
                setLoi(({ ghi_chu: _boQua, ...conLai }) => conLai)
              }}
            />
            {loi.ghi_chu && <div className="ctk-loi-bc">{loi.ghi_chu}</div>}
          </div>
          <div>
            <button type="button" className="nut-dam nguy-hiem ctk-nut-bao-cao-vp" onClick={gui} disabled={dangGui}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
              Báo cáo vi phạm
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default KhoiBaoCaoViPham
