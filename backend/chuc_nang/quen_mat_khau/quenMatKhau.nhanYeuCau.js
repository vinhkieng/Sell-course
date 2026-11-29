// Nhận yêu cầu quên mật khẩu, gửi lại mã và đặt lại mật khẩu (Phần 4 mục 4.5) và trả kết quả.
import * as xuLy from './quenMatKhau.xuLy.js';

// ==========================================
// CHỨC NĂNG: QUÊN MẬT KHẨU (Phần 4)
// Gửi mã đặt lại tới Gmail và trả câu "Nếu Gmail này đã đăng ký, mã xác nhận đã được gửi. Vui lòng kiểm tra hộp thư."
// ==========================================
export async function quenMatKhau(req, res) {
  res.json(await xuLy.quenMatKhau(req.validated.body.gmail));
}

// ==========================================
// CHỨC NĂNG: GỬI LẠI MÃ ĐẶT LẠI MẬT KHẨU (Phần 4)
// Như quên mật khẩu, nhưng chưa đủ 60 giây thì báo "Gửi lại mã sau [số] giây".
// ==========================================
export async function guiLaiMaDatLai(req, res) {
  res.json(await xuLy.guiLaiMaDatLai(req.validated.body.gmail));
}

// ==========================================
// CHỨC NĂNG: ĐẶT LẠI MẬT KHẨU (Phần 4)
// Giao mã và mật khẩu mới cho phần luật; đặt lại xong trả 200.
// ==========================================
export async function datLaiMatKhau(req, res) {
  await xuLy.datLaiMatKhau(req.validated.body);
  res.status(200).end();
}
