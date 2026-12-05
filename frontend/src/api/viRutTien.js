// Gọi máy chủ cho ví và rút tiền của người cung cấp (Phần 17 mục 17.7), cùng tên thư mục backend/chuc_nang/vi_rut_tien.
import client from './client.js'

// Bốn con số và một trang "Doanh thu gần đây" (5 lượt mỗi trang):
// { co_the_rut, dang_tam_giu, dang_cho_duyet_rut, da_rut, doanh_thu, tong, trang }
export const layVi = (trang) => client.get('/nguoi-cung-cap/vi', { params: { trang } })

// Mục Rút tiền: { thong_tin_nhan_tien (null khi chưa có), co_the_rut, co_yeu_cau_cho, lich_su, tong, trang }
export const layRutTien = (trang) => client.get('/nguoi-cung-cap/rut-tien', { params: { trang } })

// Lưu ba ô (cả ba null để xóa): { thong_tin_nhan_tien }; tên chủ tài khoản trả về đã đổi in hoa không dấu
export const luuThongTinNhanTien = (thongTin) => client.put('/nguoi-cung-cap/thong-tin-nhan-tien', thongTin)

// Gửi yêu cầu rút: lỗi 400 kèm cac_o.so_tien, 409 DANG_CO_YEU_CAU_CHO, 400 CHUA_DU_TIEN_RUT
export const guiYeuCauRut = (soTien) => client.post('/nguoi-cung-cap/rut-tien', { so_tien: soTien })
