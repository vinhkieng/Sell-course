// Luật của trang danh sách khóa học (Phần 10): tìm kiếm, lọc danh mục và giá, sắp xếp, phân trang 9 khóa.
import { SO_KHOA_MOI_TRANG } from '../../constants/nghiepVu.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';

// ==========================================
// CHỨC NĂNG: DANH SÁCH KHÓA HỌC (Phần 10 mục 10.3, 10.4, 10.5)
// Trả 9 khóa của trang đang xem và tổng số khóa thỏa điều kiện. Chỉ có khóa 'Đang bán', chưa xóa, người cung cấp
// không bị khóa. Học viên đang xem thì thẻ khóa có cờ "Đã sở hữu", người cung cấp đang xem thì khóa của mình có cờ
// "Khóa học của tôi" (nguoiXem: { idHocVien, idNguoiCungCap }). Trang vượt số trang thì danh sách rỗng.
// ==========================================
export async function layDanhSach({ tu_khoa, danh_muc, gia_tu, gia_den, sap_xep, trang }, nguoiXem) {
  // ==========================================
  // BƯỚC 1: GOM BỘ LỌC
  // "Từ" lớn hơn "Đến" là khoảng giá không hợp lệ: không lọc theo giá, các điều kiện khác vẫn lọc (mục 10.4).
  // ==========================================
  const khoangGiaSai = gia_tu !== undefined && gia_den !== undefined && gia_tu > gia_den;
  const boLoc = {
    tuKhoa: tu_khoa,
    danhMuc: danh_muc,
    giaTu: khoangGiaSai ? undefined : gia_tu,
    giaDen: khoangGiaSai ? undefined : gia_den,
  };

  // ==========================================
  // BƯỚC 2: LẤY MỘT TRANG VÀ ĐẾM TỔNG
  // ==========================================
  const [khoaHoc, tong] = await Promise.all([
    khoaHocRepo.layTheKhoaHoc({
      boLoc,
      sapXep: sap_xep,
      soKhoa: SO_KHOA_MOI_TRANG,
      boQua: (trang - 1) * SO_KHOA_MOI_TRANG,
      ...nguoiXem,
    }),
    khoaHocRepo.demKhoaCongKhai(boLoc),
  ]);
  return { khoa_hoc: khoaHoc, tong };
}
