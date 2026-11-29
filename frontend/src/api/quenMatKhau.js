// Gọi máy chủ cho trang quên mật khẩu và trang đặt lại mật khẩu (Phần 4 mục 4.5), cùng tên thư mục backend/chuc_nang/quen_mat_khau.
import client from './client.js'

export const quenMatKhau = (gmail) => client.post('/tai-khoan/quen-mat-khau', { gmail })
export const guiLaiMaDatLai = (gmail) => client.post('/tai-khoan/gui-lai-ma-dat-lai', { gmail })
// duLieu: { gmail, ma, mat_khau_moi, nhap_lai }
export const datLaiMatKhau = (duLieu) => client.post('/tai-khoan/dat-lai-mat-khau', duLieu)
