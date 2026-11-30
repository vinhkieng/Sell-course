// Gọi máy chủ cho trang danh sách khóa học (Phần 10 mục 10.5), cùng tên thư mục backend/chuc_nang/danh_sach_khoa_hoc.
import client from './client.js'

// thamSo: { tu_khoa, danh_muc: '1,3', gia_tu, gia_den, sap_xep, trang }. Trả { khoa_hoc, tong }.
export const layDanhSachKhoaHoc = (thamSo) => client.get('/khoa-hoc', { params: thamSo })
