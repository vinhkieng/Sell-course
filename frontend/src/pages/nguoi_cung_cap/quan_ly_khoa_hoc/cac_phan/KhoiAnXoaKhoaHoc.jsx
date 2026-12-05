// Phần của trang Quản lý khóa học: khối "Quản lý khóa học" dưới bước 1 (Ẩn khóa học, Xóa khóa học)
// Theo thiet_ke/quan_ly_khoa_hoc/buoc_1_*.html và Phần 8 mục 8.3:
// - Đang bán: nút "Ẩn khóa học", bấm là ẩn ngay, không hỏi. Đang tự ẩn: nút "Đăng", bấm mở hộp cam kết.
//   Admin ẩn, hệ thống ẩn, bị gỡ vĩnh viễn: nút mờ.
// - "Xóa khóa học": mở hộp "Xóa khóa học này?". Không đủ điều kiện thì nút mờ kèm một dòng lý do; bị gỡ thì mờ, không có dòng.
// onAn, onDangLai, onXoa: hàm async của trang cha (gọi máy chủ, báo kết quả).
import { useState } from 'react'
import HopThoai from '../../../../components/hop_thoai/HopThoai.jsx'
import HopCamKet from '../../../../components/soan_khoa_hoc/nguoi_cung_cap/HopCamKet.jsx'
import { laBiGo, laDangBan, laTuAn, lyDoKhongXoa } from '../../../../utils/quanLyKhoaHoc.js'

function KhoiAnXoaKhoaHoc({ khoa, onAn, onDangLai, onXoa }) {
  const [hop, setHop] = useState(null) // null, 'dang-lai' hoặc 'xoa'
  const [dangGui, setDangGui] = useState(false)
  const biGo = laBiGo(khoa)
  const lyDo = biGo ? '' : lyDoKhongXoa(khoa)

  async function gui(viec) {
    setDangGui(true)
    try {
      await viec()
    } finally {
      setDangGui(false)
      setHop(null)
    }
  }

  return (
    <div className="hop tkh-hop qlk-khoi">
      <h2>Quản lý khóa học</h2>
      <div className="qlk-hang">
        <div className="qlk-hang-chu">
          <b>Ẩn khóa học</b>
          <div className="tkh-goi-y">
            Khóa sẽ không hiện trên trang bán. Học viên đã mua vẫn học bình thường. Bạn có thể đăng lại bất cứ lúc nào.
          </div>
        </div>
        {laTuAn(khoa) ? (
          <button type="button" className="nut-vien" onClick={() => setHop('dang-lai')}>Đăng</button>
        ) : (
          <button type="button" className="nut-vien" disabled={!laDangBan(khoa) || dangGui} onClick={() => gui(onAn)}>
            Ẩn khóa học
          </button>
        )}
      </div>
      <div className="qlk-hang">
        <div className="qlk-hang-chu">
          <b>Xóa khóa học</b>
          <div className="tkh-goi-y">Xóa vĩnh viễn khóa học và các bài học.</div>
          {lyDo && <div className="qlk-ghi-do">{lyDo}</div>}
        </div>
        <button type="button" className="nut-dam nguy-hiem" disabled={biGo || Boolean(lyDo)} onClick={() => setHop('xoa')}>
          Xóa khóa học
        </button>
      </div>

      {hop === 'dang-lai' && <HopCamKet onDang={() => gui(onDangLai)} onDong={() => setHop(null)} />}
      {hop === 'xoa' && (
        <HopThoai
          tieuDe="Xóa khóa học này?"
          gon
          dangGui={dangGui}
          onDong={() => setHop(null)}
          cacNut={
            <>
              <button type="button" className="nut-dam nguy-hiem" disabled={dangGui} onClick={() => gui(onXoa)}>
                Xóa khóa học
              </button>
              <button type="button" className="nut-vien" disabled={dangGui} onClick={() => setHop(null)}>Hủy</button>
            </>
          }
        >
          <p>Khóa học và toàn bộ bài học sẽ bị xóa vĩnh viễn, không thể hoàn tác.</p>
        </HopThoai>
      )}
    </div>
  )
}

export default KhoiAnXoaKhoaHoc
