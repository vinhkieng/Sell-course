// Phần của trang chi tiết khóa học: khung mua hàng bên phải
// Phần 11 mục 11.3, ba kiểu theo người xem:
//   khách, học viên chưa mua: giá, "Mua ngay", "Thêm vào giỏ hàng" (đã có trong giỏ thì "Đã có trong giỏ - Xem giỏ hàng"),
//     bốn dòng thông tin;
//   học viên có quyền học: "Đã sở hữu", "Đã học x/y bài", thanh tiến độ, "Vào học", ba dòng thông tin;
//   người cung cấp, admin: giá, dòng "không thể mua", ba dòng thông tin (giữ theo thiết kế, kế hoạch câu U11).
import { Link } from 'react-router-dom'
import { dinhDangSo, dinhDangTien } from '../../../../utils/dinhDang.js'
import { NGUOI_XEM, duongBaiHoc } from '../../../../utils/chiTietKhoaHoc.js'

function DongThongTin({ soBai, coHocThu }) {
  return (
    <div className="ctk-mua-dong">
      {coHocThu && <div className="ctk-y">Học thử miễn phí bài đầu tiên</div>}
      <div className="ctk-y">Học mãi mãi sau khi mua</div>
      <div className="ctk-y">{dinhDangSo(soBai)} bài học</div>
      <div className="ctk-y">Tiến độ học tự động cập nhật</div>
    </div>
  )
}

function KhungMuaHang({ khoa, baiHoc, vaiTro, tienDo, coTrongGio }) {
  const soBai = baiHoc.length

  if (vaiTro === NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC) {
    return (
      <aside className="hop ctk-mua">
        <span className="ctk-so-huu">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
          Đã sở hữu
        </span>
        <div>
          <div className="ctk-tien-do-chu">
            <span>
              Đã học {tienDo.so_bai_xong}/{soBai} bài
            </span>
            <b>{tienDo.phan_tram}%</b>
          </div>
          <div className="ctk-thanh-tien-do">
            <div style={{ width: `${tienDo.phan_tram}%` }} />
          </div>
        </div>
        {/* tạm: mở bài số 1; Phần 14 đổi sang gọi GET /api/khoa-hoc/:id/vao-hoc để mở bài học gần nhất */}
        {baiHoc[0] && (
          <Link className="ctk-nut-vao-hoc" to={duongBaiHoc(khoa.id, baiHoc[0].id)}>
            Vào học
          </Link>
        )}
        <DongThongTin soBai={soBai} />
      </aside>
    )
  }

  const coTheMua = vaiTro === NGUOI_XEM.KHACH || vaiTro === NGUOI_XEM.HOC_VIEN_CHUA_MUA
  return (
    <aside className="hop ctk-mua">
      <b className="ctk-gia">{dinhDangTien(khoa.gia_ban)}</b>
      {coTheMua ? (
        <>
          {/* tạm: hai nút chưa làm gì; Phần 12 nối hành vi mua ngay, thêm vào giỏ (kế hoạch câu U1) */}
          <button type="button" className="ctk-nut-mua-ngay">
            Mua ngay
          </button>
          {coTrongGio ? (
            <Link className="ctk-nut-gio" to="/gio-hang">
              Đã có trong giỏ - Xem giỏ hàng
            </Link>
          ) : (
            <button type="button" className="ctk-nut-gio">
              Thêm vào giỏ hàng
            </button>
          )}
        </>
      ) : (
        <div className="ctk-khong-mua">Tài khoản người cung cấp và quản trị viên không thể mua khóa học.</div>
      )}
      <DongThongTin soBai={soBai} coHocThu={coTheMua} />
    </aside>
  )
}

export default KhungMuaHang
