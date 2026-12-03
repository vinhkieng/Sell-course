// Phần của trang Hồ sơ cá nhân: mục Tiến độ học (chỉ học viên thấy)
// Phần 14 mục 14.7, theo thiet_ke/ho_so/ho_so_hoc_vien.html. Mỗi khóa đang có quyền học (không tính khóa "Không khả dụng")
// một dòng: tên khóa, "x/y bài", thanh tiến độ, phần trăm. Chưa mua khóa nào: "Bạn chưa mua khóa học nào."; có khóa nhưng
// đều không khả dụng thì mục chỉ có tiêu đề (kế hoạch câu U11). Kiểu dùng chung file với mục Khóa học của tôi.
import KhoiCho from '../../../../components/hien_thi/KhoiCho.jsx'
import './MucKhoaHocCuaToi.css'

// duLieu: { khoa_hoc_cua_toi, tien_do_hoc } của GET /api/hoc-vien/khoa-hoc-cua-toi, null khi đang tải hoặc tải lỗi;
// dangTai: đang tải thì hiện các dòng chờ, có dữ liệu thì hiện mờ dần (Phần chung C9)
function MucTienDoHoc({ duLieu, dangTai }) {
  return (
    <section id="tien-do-hoc" className="hop ho-so-muc">
      <h2 className="hs-tieu-de-sat">Tiến độ học</h2>
      {dangTai && (
        <div className="cot-cho">
          {[0, 1, 2].map((i) => (
            <KhoiCho key={i} cao={22} />
          ))}
        </div>
      )}
      {duLieu?.khoa_hoc_cua_toi.length === 0 && <p className="tdh-trong hien-dan">Bạn chưa mua khóa học nào.</p>}
      {duLieu?.tien_do_hoc.map((khoa) => (
        <div key={khoa.id} className="tdh-dong hien-dan">
          <b className="tdh-ten">{khoa.ten_khoa_hoc}</b>
          <span className="tdh-so-bai">
            {khoa.so_bai_xong}/{khoa.so_bai} bài
          </span>
          <div className="tdh-thanh">
            <div style={{ width: `${khoa.phan_tram}%` }} />
          </div>
          <b className="tdh-phan-tram">{khoa.phan_tram}%</b>
        </div>
      ))}
    </section>
  )
}

export default MucTienDoHoc
