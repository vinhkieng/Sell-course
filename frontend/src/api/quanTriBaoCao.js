// Gọi máy chủ cho trang "Báo cáo khóa học" và "Báo cáo đánh giá" (Phần 20 mục 20.6), cùng tên thư mục
// backend/chuc_nang/quan_tri_bao_cao.
import client from './client.js'

// { loc, trang, so_dem: { tat_ca, chua_xu_ly, da_xu_ly }, tong, dong }; loc: tat-ca, chua-xu-ly, da-xu-ly
export const layBaoCaoKhoaHoc = (loc, trang) => client.get('/quan-tri/bao-cao-khoa-hoc', { params: { loc, trang } })

// Mở mục từ dòng "Chưa xử lý": muc { loai: 'bai' | 'gioi_thieu', id }, denPhieu là den_phieu của dòng. Trả { id_khoa_hoc }.
export const moMucBaoCao = (muc, denPhieu) => client.post('/quan-tri/bao-cao-khoa-hoc/mo', { muc, den_phieu: denPhieu })

export const layBaoCaoDanhGia = (loc, trang) => client.get('/quan-tri/bao-cao-danh-gia', { params: { loc, trang } })

// Dữ liệu hộp chi tiết; denPhieu chỉ truyền khi bấm ở dòng "Chưa xử lý" (dòng đã xử lý truyền null, không đổi phiếu)
export const xemChiTietDanhGia = (id, denPhieu) =>
  client.post(`/quan-tri/danh-gia/${id}/xem-chi-tiet`, denPhieu ? { den_phieu: denPhieu } : {})

export const anDanhGia = (id, lyDo) => client.post(`/quan-tri/danh-gia/${id}/an`, { ly_do: lyDo })
