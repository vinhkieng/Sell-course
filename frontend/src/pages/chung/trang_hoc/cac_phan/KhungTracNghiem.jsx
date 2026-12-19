// Phần của trang Trang học: nội dung bài trắc nghiệm (khung trắng bên trái cột bài)
// Phần 15, theo thiet_ke/trac_nghiem/. Học viên có quyền học: màn giới thiệu, làm bài, xem đáp án và hộp "Hoàn thành bài
// tập"; dữ liệu từ GET /api/bai-hoc/:id/trac-nghiem. Có lượt còn giờ thì vào thẳng màn làm bài; lượt hết giờ vừa được
// máy chủ chấm thì hiện màn giới thiệu kèm hộp kết quả. Đáp án chỉ giữ trên trang sau khi nộp; đóng hộp hoặc rời trang
// là mất. Chủ khóa và admin: danh sách câu hỏi kèm đáp án đúng qua đường xem của Phần 11 (kế hoạch câu U2, K4), không
// làm bài, không tạo lượt.
// Máy chủ trả 404 (mất quyền học giữa chừng) thì gọi onMatQuyen để trang học tải lại và đi theo Phần 14 mục 14.3.
// màn xem đáp án của học viên
import { useCallback, useEffect, useRef, useState } from 'react'
import { batDauLamBai, layTracNghiem } from '../../../../api/tracNghiem.js'
import { layTracNghiemXem } from '../../../../api/chiTietKhoaHoc.js'
import { useThongBao } from '../../../../hooks/useThongBao.js'
import { dinhDangDiemTracNghiem } from '../../../../utils/dinhDang.js'
import { CHE_DO, tieuDeBai } from '../../../../utils/trangHoc.js'
import { chuSoCauThoiGian, docTraLoiMoBai, doiCauHoiXem } from '../../../../utils/tracNghiem.js'
import ManGioiThieuTracNghiem from './hoc_vien/ManGioiThieuTracNghiem.jsx'
import ManLamBai from './hoc_vien/ManLamBai.jsx'
import DanhSachDapAn from './DanhSachDapAn.jsx'
import HopKetQuaTracNghiem from './hoc_vien/HopKetQuaTracNghiem.jsx'
import './KhungTracNghiem.css'

// Khung trắng trống trong lúc chờ dữ liệu, để cột bài bên phải không co lại
const KhungCho = () => <div className="tn-khung tn-gioi-thieu" />

// ==========================================
// CHỦ KHÓA VÀ ADMIN: XEM CÂU HỎI KÈM ĐÁP ÁN
// ==========================================
function XemCauHoiChuKhoa({ idKhoa, bai }) {
  const hienThongBao = useThongBao()
  const [cauHoi, setCauHoi] = useState(null)

  useEffect(() => {
    let conDung = true
    layTracNghiemXem(idKhoa, bai.id).then(
      (kq) => conDung && setCauHoi(kq.cau_hoi.map(doiCauHoiXem)),
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [idKhoa, bai.id, hienThongBao])

  if (!cauHoi) return <KhungCho />
  return (
    <DanhSachDapAn
      tieuDe={tieuDeBai(bai)}
      dongPhu={chuSoCauThoiGian(cauHoi.length, bai.thoi_gian_lam_bai)}
      cauHoi={cauHoi}
      laHocVien={false}
    />
  )
}

// ==========================================
// HỌC VIÊN CÓ QUYỀN HỌC: LÀM BÀI
// man: 'gioi_thieu' | 'lam_bai' | 'dap_an'. ketQua: kết quả lần nộp vừa rồi (kèm đáp án), giữ tới khi đóng hộp hoặc làm lại.
// ==========================================
function LamBaiTracNghiem({ bai, dangRoi, onDaCham, onMatQuyen }) {
  const hienThongBao = useThongBao()
  const [gioiThieu, setGioiThieu] = useState(null)
  const [man, setMan] = useState('gioi_thieu')
  const [luot, setLuot] = useState(null)
  const [ketQua, setKetQua] = useState(null)
  const [moHop, setMoHop] = useState(false)
  const [dangGui, setDangGui] = useState(false)
  const [lanTai, setLanTai] = useState(0)

  // Nhận một kết quả chấm (nộp, tự nộp, hoặc lượt hết giờ máy chủ vừa chấm): mở hộp, đổi điểm cao nhất và cột bài
  const nhanKetQua = useCallback(
    (kq) => {
      setKetQua(kq)
      setMoHop(true)
      setMan('gioi_thieu')
      setGioiThieu((cu) => cu && { ...cu, diem_cao_nhat: kq.diem_cao_nhat })
      onDaCham(bai.id, kq.diem_cao_nhat)
    },
    [bai.id, onDaCham],
  )

  const xuLyLoi = useCallback(
    (loi) => {
      if (loi.status === 404) onMatQuyen()
      else hienThongBao(loi.message, 'loi')
    },
    [onMatQuyen, hienThongBao],
  )

  // Còn gắn trên trang không (rời trang thì không cập nhật gì nữa)
  const conGan = useRef(true)
  useEffect(() => {
    conGan.current = true
    return () => {
      conGan.current = false
    }
  }, [])

  // Mở bài: lượt đã hết giờ thì máy chủ chấm ngay ở lần gọi này. Câu trả lời cũ mang ket_qua vẫn được dùng (xem
  // docTraLoiMoBai), nếu không thì hộp kết quả và dòng "Đã hết giờ, bài được tự nộp." bị mất.
  useEffect(() => {
    let laMoiNhat = true
    layTracNghiem(bai.id).then(
      (kq) => {
        const trangThai = conGan.current && docTraLoiMoBai(kq, laMoiNhat)
        if (!trangThai) return
        setGioiThieu(trangThai.gioiThieu)
        setMan(trangThai.man)
        if (trangThai.luot) setLuot(trangThai.luot)
        if (trangThai.ketQua) nhanKetQua(trangThai.ketQua)
      },
      (loi) => laMoiNhat && conGan.current && xuLyLoi(loi),
    )
    return () => {
      laMoiNhat = false
    }
  }, [bai.id, lanTai, nhanKetQua, xuLyLoi])

  // "Bắt đầu làm bài" hoặc "Làm lại" (ở màn giới thiệu, hộp kết quả, màn đáp án): vào thẳng màn làm bài
  const batDau = async () => {
    setDangGui(true)
    try {
      const moi = await batDauLamBai(bai.id)
      setLuot(moi)
      setKetQua(null)
      setMoHop(false)
      setMan('lam_bai')
    } catch (loi) {
      xuLyLoi(loi)
    } finally {
      setDangGui(false)
    }
  }

  // Lượt bị hủy (ManLamBai đã hiện ô thông báo đỏ): về màn giới thiệu, đọc lại thông tin bài
  const luotBiHuy = useCallback(() => {
    setLuot(null)
    setMan('gioi_thieu')
    setLanTai((n) => n + 1)
  }, [])

  if (!gioiThieu) return <KhungCho />
  const tieuDe = tieuDeBai(gioiThieu)

  if (man === 'lam_bai' && luot) {
    return (
      <ManLamBai
        key={luot.id_luot}
        idBai={bai.id}
        tieuDe={tieuDe}
        luot={luot}
        dangRoi={dangRoi}
        onXong={nhanKetQua}
        onHuy={luotBiHuy}
        onMatQuyen={onMatQuyen}
      />
    )
  }

  if (man === 'dap_an' && ketQua) {
    return (
      <DanhSachDapAn
        tieuDe={tieuDe}
        dongPhu={`Điểm lần này: ${dinhDangDiemTracNghiem(ketQua.diem)}, đúng ${ketQua.so_cau_dung}/${ketQua.tong_so_cau} câu`}
        cauHoi={ketQua.dap_an}
        laHocVien
        nutCuoi={
          <button type="button" className={`th-nut-chinh${dangGui ? ' mo' : ''}`} disabled={dangGui} onClick={batDau}>
            Làm lại
          </button>
        }
      />
    )
  }

  return (
    <>
      <ManGioiThieuTracNghiem
        tieuDe={tieuDe}
        soCau={gioiThieu.so_cau}
        phut={gioiThieu.thoi_gian_lam_bai}
        diemCaoNhat={gioiThieu.diem_cao_nhat}
        dangGui={dangGui}
        onBatDau={batDau}
      />
      {moHop && ketQua && (
        <HopKetQuaTracNghiem
          ketQua={ketQua}
          dangGui={dangGui}
          onDong={() => {
            setMoHop(false)
            setKetQua(null)
          }}
          onXemDapAn={() => {
            setMoHop(false)
            setMan('dap_an')
          }}
          onLamLai={batDau}
        />
      )}
    </>
  )
}

// dangRoi: đã bấm sang bài khác, khung này còn hiện mờ chờ bài mới (Phần chung C9); onDaCham(id bài, điểm cao nhất)
function KhungTracNghiem({ idKhoa, bai, cheDo, dangRoi = false, onDaCham, onMatQuyen }) {
  if (cheDo === CHE_DO.CHU_KHOA_ADMIN) return <XemCauHoiChuKhoa idKhoa={idKhoa} bai={bai} />
  if (cheDo === CHE_DO.DAY_DU) {
    return <LamBaiTracNghiem bai={bai} dangRoi={dangRoi} onDaCham={onDaCham} onMatQuyen={onMatQuyen} />
  }
  return null
}

export default KhungTracNghiem
