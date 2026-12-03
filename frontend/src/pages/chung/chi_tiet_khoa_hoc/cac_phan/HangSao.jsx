// Phần của trang chi tiết khóa học: hàng 5 ngôi sao chỉ để xem (điểm trung bình, số sao của một đánh giá)
// Tách từ KhoiDanhGia ở Phần 16 để mục "Đánh giá của bạn" dùng chung. Ngôi sao tô màu theo phần lẻ của điểm.
import { useId } from 'react'
import { dinhDangDiemTrungBinh } from '../../../../utils/dinhDang.js'
import { phanToSao } from '../../../../utils/chiTietKhoaHoc.js'

export const DUONG_SAO = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'

// Một ngôi sao tô màu theo tỉ lệ to (0 đến 1); phần không tô là nền trắng như thiết kế
function NgoiSao({ to, coChu }) {
  // Mã của useId có ký tự đặc biệt, bỏ đi để dùng được trong url(#...) của SVG
  const idTo = `sao${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg width={coChu} height={coChu} viewBox="0 0 24 24" className="ctk-ngoi-sao" aria-hidden="true">
      <defs>
        <linearGradient id={idTo}>
          <stop offset={`${to * 100}%`} style={{ stopColor: 'currentColor' }} />
          <stop offset={`${to * 100}%`} style={{ stopColor: 'var(--mau-trang)' }} />
        </linearGradient>
      </defs>
      <path d={DUONG_SAO} fill={`url(#${idTo})`} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

function HangSao({ diem, coChu }) {
  return (
    <span className="ctk-hang-sao" role="img" aria-label={`${dinhDangDiemTrungBinh(diem)} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((viTri) => (
        <NgoiSao key={viTri} to={phanToSao(diem, viTri)} coChu={coChu} />
      ))}
    </span>
  )
}

export default HangSao
