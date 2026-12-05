// Luật thông báo của người cung cấp (Phần 18): xem chuông, xem tất cả, đánh dấu đã đọc; hàm tạo thông báo và các hàm
// dựng câu dùng chung cho Phần 19, 21, 23 (gọi trong cùng giao dịch với việc gây ra thông báo).
import { loi404 } from '../../lib/httpError.js';
import { dinhDangTien } from '../quan_ly_khoa_hoc/quanLyKhoaHoc.xuLy.js';
import { SO_THONG_BAO_TRONG_CHUONG, SO_THONG_BAO_MOI_TRANG } from '../../constants/nghiepVu.js';
import * as thongBaoRepo from '../../repositories/thongBaoRepository.js';

// ==========================================
// DÙNG CHUNG: TẠO THÔNG BÁO (mục 18.4)
// ketNoi là kết nối của giao dịch đang mở (withTransaction), để thông báo và việc gây ra nó cùng lưu hoặc cùng hoàn tác.
// doiTuong: { idKhoaHoc } với thông báo khóa học, { idYeuCauRutTien } với thông báo rút tiền.
// noiDung: câu dựng sẵn bằng các hàm ở khối DỰNG CÂU dưới đây. Trả id thông báo.
// Ví dụ: await taoThongBao(conn, idNcc, LOAI_THONG_BAO.KHOA_HOC_BI_AN, { idKhoaHoc }, cauAdminAnKhoa(ten, lyDo))
// ==========================================
export function taoThongBao(ketNoi, idNguoiCungCap, loai, { idKhoaHoc = null, idYeuCauRutTien = null }, noiDung) {
  return thongBaoRepo.them(ketNoi, { idNguoiCungCap, loai, idKhoaHoc, idYeuCauRutTien, noiDung });
}

// ==========================================
// DÙNG CHUNG: DỰNG CÂU (mục 18.4)
// Lý do đã kết thúc bằng ".", "!" hoặc "?" thì không thêm dấu chấm (kế hoạch câu U9). Số tiền dạng 500.000đ.
// ==========================================
const ketCau = (lyDo) => {
  const chu = lyDo.trim();
  return /[.!?]$/.test(chu) ? chu : `${chu}.`;
};
const CAU_AN_LAN_HAI = 'Nếu bị ẩn thêm 1 lần nữa, khóa học sẽ bị gỡ vĩnh viễn.';

// 'Khóa học bị ẩn', admin ẩn lần được tính thứ nhất (Phần 19)
export const cauAdminAnKhoa = (tenKhoa, lyDo) =>
  `Khóa học "${tenKhoa}" đã bị quản trị viên ẩn. Lý do: ${ketCau(lyDo)} ${CAU_AN_LAN_HAI}`;

// 'Khóa học bị ẩn', hệ thống ẩn do khóa tài khoản người cung cấp (Phần 21)
export const cauHeThongAnKhoa = (tenKhoa) =>
  `Khóa học "${tenKhoa}" đã bị ẩn do tài khoản bị khóa. Lý do: Tài khoản bị khóa. ${CAU_AN_LAN_HAI}`;

// 'Khóa học bị gỡ vĩnh viễn' (Phần 19, 21)
export const cauGoKhoa = (tenKhoa, lyDo) => `Khóa học "${tenKhoa}" đã bị gỡ vĩnh viễn. Lý do: ${ketCau(lyDo)}`;

// 'Đã chuyển tiền' (Phần 23); không có mã giao dịch thì dừng ở "đã được chuyển."
export const cauDaChuyenTien = (soTien, maGiaoDich) =>
  `Yêu cầu rút tiền ${dinhDangTien(soTien)} đã được chuyển.${maGiaoDich ? ` Mã giao dịch: ${maGiaoDich}.` : ''}`;

// 'Từ chối rút tiền' (Phần 21, 23)
export const cauTuChoiRutTien = (soTien, lyDo) =>
  `Yêu cầu rút tiền ${dinhDangTien(soTien)} bị từ chối. Lý do: ${ketCau(lyDo)}`;

// ==========================================
// DÙNG CHUNG: MỘT TRANG THÔNG BÁO
// da_doc trả về true hoặc false; bay_gio là giờ MySQL lúc đọc (trang tính "5 phút trước" theo giờ này).
// ==========================================
async function layMotTrang(idNguoiCungCap, trang, soDong) {
  const { bayGio, cacThongBao } = await thongBaoRepo.layTrang(idNguoiCungCap, trang, soDong);
  return { bay_gio: bayGio, thong_bao: cacThongBao.map((tb) => ({ ...tb, da_doc: tb.da_doc === 1 })) };
}

// ==========================================
// CHỨC NĂNG: XEM CHUÔNG (Phần 18 mục 18.3, 18.5)
// Số chưa đọc và 5 thông báo mới nhất. Trang gọi lại mỗi lần chuyển trang để cập nhật số trên chuông.
// ==========================================
export async function xemChuong(idNguoiCungCap) {
  const [soChuaDoc, motTrang] = await Promise.all([
    thongBaoRepo.demChuaDoc(idNguoiCungCap),
    layMotTrang(idNguoiCungCap, 1, SO_THONG_BAO_TRONG_CHUONG),
  ]);
  return { so_chua_doc: soChuaDoc, ...motTrang };
}

// ==========================================
// CHỨC NĂNG: XEM TẤT CẢ THÔNG BÁO (Phần 18 mục 18.3, 18.5)
// 10 thông báo mỗi trang. Trang vượt quá thì danh sách rỗng, trang tự chuyển về trang cuối theo tong (câu U5).
// ==========================================
export async function xemTatCa(idNguoiCungCap, trang) {
  const [soChuaDoc, tong, motTrang] = await Promise.all([
    thongBaoRepo.demChuaDoc(idNguoiCungCap),
    thongBaoRepo.demTong(idNguoiCungCap),
    layMotTrang(idNguoiCungCap, trang, SO_THONG_BAO_MOI_TRANG),
  ]);
  return { so_chua_doc: soChuaDoc, tong, trang, ...motTrang };
}

// ==========================================
// CHỨC NĂNG: ĐÁNH DẤU MỘT THÔNG BÁO ĐÃ ĐỌC (Phần 18 mục 18.3, 18.5)
// Thông báo không có hoặc của người cung cấp khác thì 404. Đã đọc rồi vẫn trả đường dẫn (câu K3).
// Thông báo khóa học mở trang quản lý khóa, thông báo rút tiền mở mục Rút tiền ở hồ sơ.
// ==========================================
export async function danhDauDaDoc(idNguoiCungCap, idThongBao) {
  const thongBao = await thongBaoRepo.layCuaNguoiCungCap(idThongBao, idNguoiCungCap);
  if (!thongBao) throw loi404();
  await thongBaoRepo.danhDauDaDoc(idThongBao, idNguoiCungCap);
  return {
    duong_dan: thongBao.id_khoa_hoc ? `/nguoi-cung-cap/khoa-hoc/${thongBao.id_khoa_hoc}` : '/ho-so#rut-tien',
    so_chua_doc: await thongBaoRepo.demChuaDoc(idNguoiCungCap),
  };
}

// ==========================================
// CHỨC NĂNG: ĐÁNH DẤU TẤT CẢ ĐÃ ĐỌC (Phần 18 mục 18.3, 18.5)
// Chỉ thông báo của chính người cung cấp.
// ==========================================
export async function danhDauTatCa(idNguoiCungCap) {
  await thongBaoRepo.danhDauTatCa(idNguoiCungCap);
  return { so_chua_doc: 0 };
}
