// Nhận yêu cầu của khung trang dùng chung (Phần 1 mục 1.4) và trả kết quả.
// Menu danh mục, cổng thanh toán, số tròn và kiểm tra kết nối chỉ đọc database, không có luật, nên đọc thẳng repositories.
import * as xuLy from './khungTrang.xuLy.js';
import * as danhMucRepo from '../../repositories/danhMucRepository.js';
import * as congThanhToanRepo from '../../repositories/congThanhToanRepository.js';
import * as quanTriRepo from '../../repositories/quanTriRepository.js';
import * as heThongRepo from '../../repositories/heThongRepository.js';

// ==========================================
// CHỨC NĂNG: NGƯỜI ĐANG XEM TRANG (Phần 1)
// Trả { dang_nhap: false } cho khách, hoặc tên, vai trò, ảnh đại diện của người đang đăng nhập để vẽ đầu trang.
// ==========================================
export async function nguoiDangXem(req, res) {
  res.json(await xuLy.thongTinNguoiXem(req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: MENU DANH MỤC Ở ĐẦU TRANG (Phần 1, Phần chung C9)
// Trả các danh mục đang có ít nhất một khóa "Đang bán", kèm số khóa, sắp theo tên.
// ==========================================
export async function menuDanhMuc(req, res) {
  res.json(await danhMucRepo.layMenu());
}

// ==========================================
// CHỨC NĂNG: TÊN CỔNG THANH TOÁN (Phần 1, Phần chung C11)
// Trả cổng thanh toán mặc định (cong_thanh_toan id = 1). Chân trang không còn dùng (Phần chung C9); giữ cho Phần 13.
// ==========================================
export async function congThanhToanMacDinh(req, res) {
  res.json(await congThanhToanRepo.layMacDinh());
}

// ==========================================
// CHỨC NĂNG: SỐ TRÒN TRÊN MENU KHU QUẢN TRỊ (Phần 1, Phần chung C9)
// Trả ba con số: báo cáo khóa học, báo cáo đánh giá và yêu cầu rút tiền đang chờ xử lý.
// ==========================================
export async function soChoXuLy(req, res) {
  res.json(await quanTriRepo.demChoXuLy());
}

// ==========================================
// CHỨC NĂNG: KIỂM TRA KẾT NỐI (Phần chung C6)
// Trả { server: "ok", database: "ok" } khi máy chủ chạy và kết nối được MySQL; không kết nối được thì báo lỗi 500.
// ==========================================
export async function kiemTraKetNoi(req, res) {
  await heThongRepo.kiemTraKetNoiCsdl();
  res.json({ server: 'ok', database: 'ok' });
}
