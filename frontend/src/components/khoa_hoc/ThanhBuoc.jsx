// Thành phần dùng chung của trang tạo khóa học và trang quản lý khóa học: thanh hai bước ở đầu trang
// Thanh hai bước ở đầu trang tạo khóa (thiet_ke/tao_khoa_hoc/buoc_1.html, buoc_2_chua_du_3_bai.html).
// Ở bước 1, "2. Bài học" mờ kèm ổ khóa (phải bấm "Tiếp tục" để kiểm bước 1); ở bước 2 bấm "1. Thông tin khóa học" để quay lại.
// Trang quản lý khóa (Phần 8, thiet_ke/quan_ly_khoa_hoc/): soBai hiện "2. Bài học (N)"; có onSangBuoc2 thì ở bước 1
// bấm được "2. Bài học (N)" (làm giống "Tiếp tục", kế hoạch Phần 8 câu T16).
function ThanhBuoc({ buoc, onVeBuoc1, soBai, onSangBuoc2 }) {
  const chuBuoc2 = soBai == null ? '2. Bài học' : `2. Bài học (${soBai})`
  if (buoc === 1) {
    return (
      <div className="tkh-buoc">
        <div className="tkh-buoc-o dang" aria-current="step">1. Thông tin khóa học</div>
        {onSangBuoc2 ? (
          <button type="button" className="tkh-buoc-o" onClick={onSangBuoc2}>{chuBuoc2}</button>
        ) : (
          <div className="tkh-buoc-o khoa" aria-disabled="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            {chuBuoc2}
          </div>
        )}
      </div>
    )
  }
  return (
    <div className="tkh-buoc">
      <button type="button" className="tkh-buoc-o" onClick={onVeBuoc1}>1. Thông tin khóa học</button>
      <div className="tkh-buoc-o dang" aria-current="step">{chuBuoc2}</div>
    </div>
  )
}

export default ThanhBuoc
