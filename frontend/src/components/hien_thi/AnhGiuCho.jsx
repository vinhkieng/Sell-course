// Ảnh có chỗ giữ sẵn (Phần chung C9): lúc đang tải hiện nền màu nhạt đúng kích thước ảnh, tải xong thì hiện mờ dần.
// Ảnh đã có sẵn trong bộ nhớ trình duyệt ngay lúc hiện ra thì hiện luôn, không chạy hiệu ứng (để khỏi chớp).
// Kích thước ảnh vẫn do lớp CSS truyền vào quyết định, như thẻ img thường.
import { useState } from 'react'

function AnhGiuCho({ className = '', alt = '', ...thuocTinh }) {
  // 'cho': đang tải, 'moi': vừa tải xong (chạy mờ dần), 'san': đã có sẵn từ trước
  const [trangThai, setTrangThai] = useState('cho')
  const xongTai = (giaTri) => setTrangThai((cu) => (cu === 'cho' ? giaTri : cu))

  return (
    <img
      {...thuocTinh}
      alt={alt}
      className={`${className} anh-giu-cho ${trangThai}`}
      ref={(anh) => {
        if (anh?.complete && anh.naturalWidth > 0) xongTai('san')
      }}
      onLoad={() => xongTai('moi')}
    />
  )
}

export default AnhGiuCho
