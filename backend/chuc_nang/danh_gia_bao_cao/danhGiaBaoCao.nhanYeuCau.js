// Nhận yêu cầu đánh giá và báo cáo của học viên (Phần 16 mục 16.8), gọi phần xử lý và trả kết quả.
import * as xuLy from './danhGiaBaoCao.xuLy.js';

// ==========================================
// CHỨC NĂNG: TẢI THÊM ĐÁNH GIÁ
// Trả { danh_sach, so_danh_gia }; người này không xem được khóa thì 404.
// ==========================================
export async function taiThem(req, res) {
  res.json(await xuLy.taiThem(req.validated.params.id, req.validated.query, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: VIẾT HOẶC SỬA ĐÁNH GIÁ CỦA TÔI
// Trả { moi, danh_gia }; moi đúng khi vừa thêm đánh giá lần đầu (trang chọn câu "Đã gửi đánh giá" hay
// "Đã cập nhật đánh giá").
// ==========================================
export async function luuDanhGia(req, res) {
  res.json(await xuLy.luuDanhGia(req.validated.params.id, req.validated.body, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: BÁO CÁO ĐÁNH GIÁ
// Trả { da_bao_cao: true }.
// ==========================================
export async function baoCaoDanhGia(req, res) {
  res.json(await xuLy.baoCaoDanhGia(req.validated.params.id, req.validated.body, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: BÁO CÁO KHÓA HỌC
// Trả { bao_cao_cho: { gioi_thieu, bai } } là các mục đang có phiếu chờ sau khi gửi.
// ==========================================
export async function baoCaoKhoaHoc(req, res) {
  res.json(await xuLy.baoCaoKhoaHoc(req.validated.params.id, req.validated.body, req.nguoiDung));
}
