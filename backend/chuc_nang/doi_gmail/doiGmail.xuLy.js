// Luật đổi Gmail hai bước (Phần 5 mục 5.4): nhập mã gửi tới Gmail hiện tại, rồi nhập Gmail mới.
// Gmail mới không được xác minh, không gửi thư nào tới Gmail mới (hạn chế đã biết, Phần chung C17).
import bcrypt from 'bcrypt';
import { HIEU_LUC_MA_XAC_NHAN_PHUT, NHAP_MA_SAI_TOI_DA } from '../../constants/nghiepVu.js';
import { withTransaction } from '../../database/db.js';
import { loi400, loi409, loi429 } from '../../lib/httpError.js';
import { guiEmail } from '../../lib/email.js';
import { taoMa6So } from '../../lib/taoMa6So.js';
import * as boDem from '../../lib/boDem.js';
import * as luotDoi from '../../lib/luotDoiTaiKhoan.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';
import * as maDatLaiRepo from '../../repositories/maDatLaiMatKhauRepository.js';
import * as xacMinhIpRepo from '../../repositories/xacMinhIpRepository.js';
import { GMAIL_DA_DUNG } from '../dang_ky/dangKy.xuLy.js';
import {
  GUI_MA_QUA_NHIEU,
  MA_KHONG_DUNG,
  MA_HET_HAN,
  MA_SAI_QUA_NHIEU,
  loiMa,
  cheGmail,
} from '../dang_nhap/dangNhap.xuLy.js';

// ==========================================
// CHỨC NĂNG: XEM ĐANG Ở BƯỚC NÀO (Phần 5)
// nd: người đang đăng nhập (req.nguoiDung). phien: dấu của phiên đăng nhập (luotDoiTaiKhoan.js).
// ==========================================
export function xemLuot(nd, phien) {
  return {
    buoc: luotDoi.daQuaBuoc1Gmail(nd.id, phien) ? 2 : 1,
    da_gui_ma: luotDoi.luotGmailConMa(nd.id, phien) !== null,
    gmail_che: cheGmail(nd.gmail),
    giay_cho_gui_lai: luotDoi.giayChoGuiMaGmail(nd.id),
  };
}

// ==========================================
// CHỨC NĂNG: GỬI MÃ TỚI GMAIL HIỆN TẠI (Phần 5)
// Chưa đủ 60 giây thì báo "Gửi lại mã sau [số] giây". Quá 5 lần trong 1 giờ theo tài khoản (đếm riêng, không chung với
// mã đăng nhập) thì báo "Bạn đã yêu cầu gửi mã quá nhiều lần. Vui lòng thử lại sau."
// ==========================================
export async function guiMaGmailCu(nd, phien) {
  const giayCho = luotDoi.giayChoGuiMaGmail(nd.id);
  if (giayCho > 0) throw loi429(`Gửi lại mã sau ${giayCho} giây`, { them: { giay_cho_gui_lai: giayCho } });
  const khoaDem = `doi-gmail-${nd.id}`;
  if (!boDem.conGuiDuocMa(khoaDem)) throw loi429(GUI_MA_QUA_NHIEU);

  const luot = luotDoi.moLuotGmail(nd.id, phien);
  try {
    const ma = taoMa6So();
    const maDaBam = await bcrypt.hash(ma, 10);
    await guiEmail({
      den: nd.gmail,
      tieuDe: 'Mã xác nhận đổi Gmail AVA',
      noiDung: `Có yêu cầu đổi Gmail của tài khoản AVA của bạn. Mã xác nhận của bạn là: ${ma}. Mã có hiệu lực trong ${HIEU_LUC_MA_XAC_NHAN_PHUT} phút. Nếu không phải bạn, hãy đổi mật khẩu ngay.`,
    });
    luot.luuMa(maDaBam);
  } catch (loi) {
    luot.hoanLai();
    throw loi;
  }
  boDem.ghiDaGuiMa(khoaDem);
  return xemLuot(nd, phien);
}

// ==========================================
// CHỨC NĂNG: ĐỔI GMAIL, BƯỚC 1 (Phần 5)
// So mã. Không có mã hoặc quá 10 phút báo "Mã đã hết hạn, vui lòng bấm Gửi lại mã.", sai báo "Mã xác nhận không đúng.",
// sai đủ 5 lần báo "Bạn đã nhập sai quá nhiều lần, vui lòng bấm Gửi lại mã."
// ==========================================
export async function xacNhanGmailCu(id, phien, ma) {
  const luot = luotDoi.luotGmailConMa(id, phien);
  if (!luot) throw loiMa(MA_HET_HAN);
  if (luot.soLanSai >= NHAP_MA_SAI_TOI_DA) throw loiMa(MA_SAI_QUA_NHIEU);
  // Đếm trước khi so để gửi nhiều yêu cầu cùng lúc cũng không vượt được 5 lần
  luot.soLanSai += 1;
  if (!(await bcrypt.compare(ma, luot.maDaBam))) {
    throw loiMa(luot.soLanSai >= NHAP_MA_SAI_TOI_DA ? MA_SAI_QUA_NHIEU : MA_KHONG_DUNG);
  }
  luotDoi.ghiQuaBuoc1Gmail(luot);
}

// ==========================================
// CHỨC NĂNG: ĐỔI GMAIL, BƯỚC 2 (Phần 5)
// Chưa qua bước 1 hoặc đã quá 10 phút thì báo "Đã quá thời gian đổi Gmail, vui lòng làm lại từ đầu."
// Câu báo khác: "Gmail mới phải khác Gmail hiện tại", "Gmail này đã được sử dụng".
// ==========================================
export async function doiGmail(nd, phien, gmailMoi) {
  if (!luotDoi.daQuaBuoc1Gmail(nd.id, phien)) {
    throw loi409('Đã quá thời gian đổi Gmail, vui lòng làm lại từ đầu.', { ma: 'HET_LUOT_DOI_GMAIL' });
  }
  if (gmailMoi === nd.gmail.toLowerCase()) {
    const cau = 'Gmail mới phải khác Gmail hiện tại';
    throw loi400(cau, { cacO: { gmail: cau } });
  }

  // Ghi Gmail mới và hủy các mã đã gửi tới Gmail cũ trong một giao dịch. Trùng Gmail do ràng buộc không trùng của MySQL
  // báo ngay lúc ghi, nên hai người cùng đổi sang một Gmail thì chỉ một người được.
  try {
    await withTransaction(async (conn) => {
      await nguoiDungRepo.capNhatGmail(nd.id, gmailMoi, conn);
      await maDatLaiRepo.huyMaChuaDung(nd.id, conn);
      if (nd.id_hoc_vien) await xacMinhIpRepo.xoaTheoHocVien(nd.id_hoc_vien, conn);
    });
  } catch (loi) {
    if (loi.code === 'ER_DUP_ENTRY') throw loi409(GMAIL_DA_DUNG, { cacO: { gmail: GMAIL_DA_DUNG } });
    throw loi;
  }
  luotDoi.dongLuotGmail(nd.id);
}

// ==========================================
// CHỨC NĂNG: HỦY ĐỔI GMAIL GIỮA CHỪNG (Phần 5)
// Bỏ mã và bước đang làm; vẫn phải chờ đủ 60 giây và vẫn tính vào 5 lần gửi mỗi giờ.
// ==========================================
export function huyDoiGmail(id) {
  luotDoi.dongLuotGmail(id);
}
