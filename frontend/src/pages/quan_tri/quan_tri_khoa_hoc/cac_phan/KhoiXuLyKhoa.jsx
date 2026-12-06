// Phần của trang Chi tiết khóa học (quản trị): cột phải của tab "Nội dung"
// Mục 19.4: khối xám "Lý do ẩn:" hoặc "Lý do gỡ:" chỉ khi có lý do (không có dòng "Học viên đã mua:" dù thiết kế có vẽ);
// nút "Ẩn khóa học" và "Gỡ vĩnh viễn" theo bảng 19.4: khóa admin ẩn hoặc hệ thống ẩn do khóa tài khoản thì nút ẩn mờ, không
// bấm được; khóa bị gỡ vĩnh viễn không có nút. Dưới lý do có dòng "Người xử lý: ..." khi máy chủ tìm được người đã ẩn
// hoặc gỡ (không tìm được thì không hiện). Không có lý do và không có nút thì không hiện khối này.
import { nhanLyDo, nutXuLyKhoa } from '../../../../utils/quanTriKhoaHoc.js'

function KhoiXuLyKhoa({ khoa, onAn, onGo }) {
  const nut = nutXuLyKhoa(khoa)
  const lyDo = nhanLyDo(khoa)

  if (!lyDo && !nut.an && !nut.go) return null

  return (
    <aside className="qtct-cot-phai">
      <div className="hop qtct-xu-ly">
        {lyDo && (
          <div className="qtct-khung-xam">
            <div>
              <b>{lyDo}</b> {khoa.ly_do_an}
            </div>
            {khoa.nguoi_xu_ly && (
              <div className="qtct-nguoi-xu-ly">
                <b>Người xử lý:</b> {khoa.nguoi_xu_ly}
              </div>
            )}
          </div>
        )}
        {nut.an && (
          <button type="button" className="qtct-nut-an" disabled={nut.an === 'mo'} onClick={onAn}>
            Ẩn khóa học
          </button>
        )}
        {nut.go && (
          <button type="button" className="qtct-nut-go" onClick={onGo}>
            Gỡ vĩnh viễn
          </button>
        )}
      </div>
    </aside>
  )
}

export default KhoiXuLyKhoa
