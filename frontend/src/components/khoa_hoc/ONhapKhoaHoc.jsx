// Thành phần dùng chung của trang tạo khóa học và trang quản lý khóa học: một ô nhập kèm nhãn, chữ lỗi và chữ gợi ý (dùng ở bước 1 và màn thêm bài)
// Một ô của form tạo khóa (.fd trong thiet_ke/tao_khoa_hoc/): nhãn (kèm dấu * và chữ nhỏ bên cạnh),
// ô nhập, chữ lỗi đỏ rồi chữ gợi ý bên dưới, cuối cùng là dòng cảnh báo (câu đổi bài học thử, Phần 8). Kiểu ở SoanKhoaHoc.css.
function ONhapKhoaHoc({ nhan, htmlFor, batBuoc = false, phu, loi, goiY, canhBao, children }) {
  return (
    <div className={`tkh-o${loi ? ' co-loi' : ''}`}>
      <label className="tkh-nhan" htmlFor={htmlFor}>
        {nhan}
        {batBuoc && <i>*</i>}
        {phu && <span>{phu}</span>}
      </label>
      {children}
      {loi && <span className="tkh-loi">{loi}</span>}
      {goiY && <span className="tkh-goi-y">{goiY}</span>}
      {canhBao && <span className="tkh-canh-bao">{canhBao}</span>}
    </div>
  )
}

export default ONhapKhoaHoc
