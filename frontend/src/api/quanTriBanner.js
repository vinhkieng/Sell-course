// Gọi máy chủ cho trang Banner trang chủ của khu quản trị (Phần 25 mục 25.5), cùng tên thư mục backend/chuc_nang/quan_tri_banner.
// Đường thêm, xóa trả danh sách mới { cac_banner: [{ ten_anh, anh, chu_thay_the }], so_toi_thieu, so_toi_da }.
import client from './client.js'

export const layBannerQuanTri = () => client.get('/quan-tri/banner')
export const layLichSuBanner = (trang) => client.get('/quan-tri/banner/lich-su', { params: { trang } })

// Gửi multipart: file ảnh ở ô "anh", mô tả ở ô "chu_thay_the"
export function themBanner(file, moTa) {
  const duLieu = new FormData()
  duLieu.append('chu_thay_the', moTa)
  duLieu.append('anh', file)
  return client.post('/quan-tri/banner', duLieu)
}

export const xoaBanner = (tenAnh) => client.delete(`/quan-tri/banner/${encodeURIComponent(tenAnh)}`)
