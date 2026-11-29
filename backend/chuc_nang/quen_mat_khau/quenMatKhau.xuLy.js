// Luật quên mật khẩu: gửi mã đặt lại qua Gmail, gửi lại mã, đặt lại mật khẩu (Phần 4 mục 4.4, 4.5).
import bcrypt from 'bcrypt';
import { HIEU_LUC_MA_XAC_NHAN_PHUT, NHAP_MA_SAI_TOI_DA } from '../../constants/nghiepVu.js';
import { withTransaction } from '../../database/db.js';
import { loi400, loi429 } from '../../lib/httpError.js';
import { guiEmail } from '../../lib/email.js';
import { taoMa6So } from '../../lib/taoMa6So.js';
import * as boDem from '../../lib/boDem.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';
import * as maDatLaiRepo from '../../repositories/maDatLaiMatKhauRepository.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO
// Có tài khoản hay không đều trả đúng câu DA_GUI_MA_NEU_CO, để người lạ không dò được Gmail nào đã đăng ký (mục 4.4).
// Lỗi mã hiện chữ đỏ dưới ô mã của trang đặt lại.
// ==========================================
const DA_GUI_MA_NEU_CO = 'Nếu Gmail này đã đăng ký, mã xác nhận đã được gửi. Vui lòng kiểm tra hộp thư.';
const MA_DAT_LAI_SAI = 'Mã xác nhận không đúng hoặc đã hết hạn';
const DAT_LAI_SAI_QUA_NHIEU = 'Bạn đã nhập sai quá nhiều lần, vui lòng gửi lại mã mới';

function loiMaDatLai(cau) {
  return loi400(cau, { cacO: { ma: cau } });
}

// ==========================================
// DÙNG CHUNG: TẠO VÀ GỬI MÃ ĐẶT LẠI
// Chỉ gửi khi Gmail thuộc tài khoản đang hoạt động và đã đủ 60 giây từ mã trước.
// Trả số giây còn phải chờ (0 là đã gửi hoặc không có gì để gửi).
// ==========================================
async function guiMaDatLai(gmail) {
  const taiKhoan = await nguoiDungRepo.timTheoGmail(gmail);
  if (!taiKhoan || taiKhoan.khoa === 1) return 0;
  const giayCho = await maDatLaiRepo.giayChoGuiLai(taiKhoan.id);
  if (giayCho > 0) return giayCho;

  const ma = taoMa6So();
  const maDaBam = await bcrypt.hash(ma, 10);
  // Ghi và gửi trong một giao dịch: gửi thư lỗi thì không để lại mã, mã cũ vẫn còn hiệu lực
  await withTransaction(async (conn) => {
    await maDatLaiRepo.huyMaChuaDung(taiKhoan.id, conn);
    await maDatLaiRepo.themMa(taiKhoan.id, maDaBam, conn);
    await guiEmail({
      den: taiKhoan.gmail,
      tieuDe: 'Mã đặt lại mật khẩu AVA',
      noiDung: `Mã xác nhận để đặt lại mật khẩu tài khoản AVA của bạn là: ${ma}. Mã có hiệu lực trong ${HIEU_LUC_MA_XAC_NHAN_PHUT} phút. Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.`,
    });
  });
  return 0;
}

// ==========================================
// CHỨC NĂNG: QUÊN MẬT KHẨU (Phần 4)
// POST /api/tai-khoan/quen-mat-khau: chưa đủ 60 giây thì không gửi thêm nhưng vẫn trả câu như thường.
// ==========================================
export async function quenMatKhau(gmail) {
  await guiMaDatLai(gmail);
  return { thong_bao: DA_GUI_MA_NEU_CO };
}

// ==========================================
// CHỨC NĂNG: GỬI LẠI MÃ ĐẶT LẠI MẬT KHẨU (Phần 4)
// POST /api/tai-khoan/gui-lai-ma-dat-lai: như quên mật khẩu, nhưng tài khoản có thật mà chưa đủ 60 giây
// thì báo 429 "Gửi lại mã sau [số] giây".
// ==========================================
export async function guiLaiMaDatLai(gmail) {
  const giayCho = await guiMaDatLai(gmail);
  if (giayCho > 0) {
    throw loi429(`Gửi lại mã sau ${giayCho} giây`, { them: { giay_cho_gui_lai: giayCho } });
  }
  return { thong_bao: DA_GUI_MA_NEU_CO };
}

// ==========================================
// CHỨC NĂNG: ĐẶT LẠI MẬT KHẨU (Phần 4)
// POST /api/tai-khoan/dat-lai-mat-khau (mật khẩu mới đã được kiểm ở schemaDatLaiMatKhau).
// Mã sai hoặc hết hạn báo "Mã xác nhận không đúng hoặc đã hết hạn"; sai đủ 5 lần thì hủy mã và báo
// "Bạn đã nhập sai quá nhiều lần, vui lòng gửi lại mã mới".
// ==========================================
export async function datLaiMatKhau({ gmail, ma, mat_khau_moi: matKhauMoi }) {
  const taiKhoan = await nguoiDungRepo.timTheoGmail(gmail);
  // Tài khoản không có hoặc đang bị khóa thì coi như không có mã hợp lệ, không tăng số lần sai
  if (!taiKhoan || taiKhoan.khoa === 1) throw loiMaDatLai(MA_DAT_LAI_SAI);

  // ==========================================
  // BƯỚC 1: SO MÃ VÀ ĐỔI MẬT KHẨU TRONG MỘT GIAO DỊCH
  // Trả câu lỗi (số lần sai vẫn được lưu vì giao dịch không bị hủy) hoặc null khi đặt lại xong.
  // ==========================================
  const matKhauDaBam = await bcrypt.hash(matKhauMoi, 10);
  const cauLoi = await withTransaction(async (conn) => {
    const dong = await maDatLaiRepo.khoaMaMoiNhatChuaDung(taiKhoan.id, conn);
    if (!dong || dong.da_het_han) return MA_DAT_LAI_SAI;
    if (!(await bcrypt.compare(ma, dong.ma_6_so_da_bam))) {
      const soLanSai = dong.so_lan_sai + 1;
      const huyMa = soLanSai >= NHAP_MA_SAI_TOI_DA;
      await maDatLaiRepo.ghiLanSai(dong.id, soLanSai, huyMa, conn);
      return huyMa ? DAT_LAI_SAI_QUA_NHIEU : MA_DAT_LAI_SAI;
    }
    await nguoiDungRepo.capNhatMatKhau(taiKhoan.id, matKhauDaBam, conn);
    await maDatLaiRepo.danhDauDaDung(dong.id, conn);
    return null;
  });
  if (cauLoi) throw loiMaDatLai(cauLoi);

  // ==========================================
  // BƯỚC 2: GỠ TẠM CHẶN ĐĂNG NHẬP CỦA TÊN NÀY (mục 4.4)
  // ==========================================
  boDem.xoaSaiTheoTen(taiKhoan.ten_dang_nhap.toLowerCase());
}
