// Màn "Khóa học không khả dụng" dùng chung: trang chi tiết khóa học (Phần 11 mục 11.4) và trang học (Phần 14 mục 14.3).
// Hiện khi học viên đã mua mà khóa bị gỡ vĩnh viễn hoặc người cung cấp đang bị khóa tài khoản (máy chủ trả
// { khong_kha_dung: true }), theo thiet_ke/trang_hoc/khoa_hoc_khong_kha_dung.html. Tên thẻ trình duyệt là
// "Khóa học không khả dụng" (kế hoạch Phần 11 câu U5).
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import './KhoaHocKhongKhaDung.css'

const TIEU_DE = 'Khóa học không khả dụng'

function KhoaHocKhongKhaDung() {
  useEffect(() => {
    const tenCu = document.title
    document.title = TIEU_DE
    return () => {
      document.title = tenCu
    }
  }, [])

  return (
    <main className="khkd">
      <div className="hop khkd-hop">
        <div className="khkd-hinh">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>
        </div>
        <h1>{TIEU_DE}</h1>
        <p>Vui lòng liên hệ hỗ trợ nếu bạn cần được hỗ trợ.</p>
        <Link className="khkd-nut" to="/ho-so#khoa-hoc-cua-toi">
          Về Khóa học của tôi
        </Link>
      </div>
    </main>
  )
}

export default KhoaHocKhongKhaDung
