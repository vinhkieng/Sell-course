// Phần của trang Trang học: màn giới thiệu bài trắc nghiệm trong khung trắng
// Phần 15 mục 15.3, theo thiet_ke/trac_nghiem/gioi_thieu_chua_lam.html và gioi_thieu_da_lam.html: "06. Tên bài",
// "N câu, M phút", "Điểm cao nhất" (chỉ khi đã có điểm), dòng nhắc đồng hồ, nút "Bắt đầu làm bài" hoặc "Làm lại".
import { dinhDangDiemTracNghiem } from '../../../../../utils/dinhDang.js'
import { chuSoCauThoiGian } from '../../../../../utils/tracNghiem.js'

function ManGioiThieuTracNghiem({ tieuDe, soCau, phut, diemCaoNhat, dangGui, onBatDau }) {
  const daCoDiem = diemCaoNhat !== null && diemCaoNhat !== undefined
  return (
    <div className="tn-khung tn-gioi-thieu">
      <h1>{tieuDe}</h1>
      <div className="tn-so-cau">{chuSoCauThoiGian(soCau, phut)}</div>
      {daCoDiem && <div className="tn-diem-cao">Điểm cao nhất: {dinhDangDiemTracNghiem(diemCaoNhat)}</div>}
      <p>Đồng hồ bắt đầu chạy khi bạn bấm nút bên dưới. Tắt trang thì thời gian vẫn chạy.</p>
      <button type="button" className={`th-nut-chinh${dangGui ? ' mo' : ''}`} disabled={dangGui} onClick={onBatDau}>
        {daCoDiem ? 'Làm lại' : 'Bắt đầu làm bài'}
      </button>
    </div>
  )
}

export default ManGioiThieuTracNghiem
