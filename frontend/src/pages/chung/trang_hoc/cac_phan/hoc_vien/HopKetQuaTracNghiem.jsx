// Phần của trang Trang học: hộp "Hoàn thành bài tập" sau khi nộp bài trắc nghiệm
// Phần 15 mục 15.3, theo thiet_ke/trac_nghiem/hoan_thanh.html: "Điểm lần này", "Đúng x/y câu", "Điểm cao nhất",
// "Thời gian làm", nút "Xem đáp án" và "Làm lại"; tự nộp do hết giờ thì thêm dòng "Đã hết giờ, bài được tự nộp." ngay dưới
// tiêu đề. Chỉ nút ✕ đóng được hộp, phím Esc và bấm ra nền tối không đóng (kế hoạch câu U4), vì đóng là mất đáp án.
import HopThoai from '../../../../../components/hop_thoai/HopThoai.jsx'
import { chuHopKetQua } from '../../../../../utils/tracNghiem.js'

function HopKetQuaTracNghiem({ ketQua, dangGui, onDong, onXemDapAn, onLamLai }) {
  const chu = chuHopKetQua(ketQua)
  return (
    <HopThoai
      tieuDe="Hoàn thành bài tập"
      nutX
      chiDongBangNut
      dangGui={dangGui}
      onDong={onDong}
      cacNut={
        <>
          <button type="button" className="th-nut-vien" onClick={onXemDapAn}>
            Xem đáp án
          </button>
          <button type="button" className={`th-nut-chinh${dangGui ? ' mo' : ''}`} disabled={dangGui} onClick={onLamLai}>
            Làm lại
          </button>
        </>
      }
    >
      {chu.hetGio && <div className="tn-het-gio">{chu.hetGio}</div>}
      <div className="tn-diem-lan-nay">{chu.diemLanNay}</div>
      <div className="tn-ket-qua-dong">
        {chu.cacDong.map((dong) => (
          <span key={dong}>{dong}</span>
        ))}
      </div>
    </HopThoai>
  )
}

export default HopKetQuaTracNghiem
