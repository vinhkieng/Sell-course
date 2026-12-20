// Luật đăng nhập và xác nhận địa chỉ mạng mới của học viên bằng mã gửi qua Gmail (Phần 3 mục 3.4, 3.5).
import bcrypt from 'bcrypt';
import { VAI_TRO } from '../../constants/vaiTro.js';
import {
  CHAN_THEO_TEN_PHUT,
  CHAN_THEO_IP_PHUT,
  HIEU_LUC_MA_XAC_NHAN_PHUT,
  NHAP_MA_SAI_TOI_DA,
  GIAY_CHO_GUI_LAI_MA,
} from '../../constants/nghiepVu.js';
import { withTransaction } from '../../database/db.js';
import { loi400, loi401, loi429 } from '../../lib/httpError.js';
import { chuanHoaIp } from '../../lib/diaChiIp.js';
import { guiEmail } from '../../lib/email.js';
import { taoMa6So } from '../../lib/taoMa6So.js';
import * as boDem from '../../lib/boDem.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';
import * as xacMinhIpRepo from '../../repositories/xacMinhIpRepository.js';
import { thongTinNguoiXem } from '../khung_trang/khungTrang.xuLy.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO VÀ HÀM PHỤ
// Các câu báo đúng nguyên văn Phần 3. Lỗi của trang xác nhận hiện chữ đỏ dưới ô mã.
// Phần có export được trang đổi Gmail (Phần 5) dùng lại.
// ==========================================
const SAI_TEN_MAT_KHAU = 'Tên đăng nhập hoặc mật khẩu không đúng';
export const GUI_MA_QUA_NHIEU = 'Bạn đã yêu cầu gửi mã quá nhiều lần. Vui lòng thử lại sau.';
export const MA_KHONG_DUNG = 'Mã xác nhận không đúng.';
export const MA_HET_HAN = 'Mã đã hết hạn, vui lòng bấm Gửi lại mã.';
export const MA_SAI_QUA_NHIEU = 'Bạn đã nhập sai quá nhiều lần, vui lòng bấm Gửi lại mã.';

// Tên không tồn tại vẫn so với một bản băm giả, để thời gian trả lời như khi sai mật khẩu
const BAM_GIA = bcrypt.hashSync('000000', 10);

export const loiMa = (cau) => loi400(cau, { cacO: { ma: cau } });
const khongCoLuotCho = () =>
  loi400('Không có lượt đăng nhập đang chờ xác nhận.', { ma: 'KHONG_CO_LUOT_CHO_XAC_NHAN' });

// "an01@gmail.com" thành "a***@gmail.com"
export function cheGmail(gmail) {
  const [ten, mien] = gmail.split('@');
  return `${ten[0]}***@${mien}`;
}

// ==========================================
// DÙNG CHUNG: TẠO VÀ GỬI MÃ XÁC NHẬN
// Tạo mã 6 số, ghi bản băm vào xac_minh_ip rồi gửi thư. Ghi và gửi trong một giao dịch: gửi thư lỗi thì không để lại mã.
// Gửi quá 5 lần trong 1 giờ thì báo "Bạn đã yêu cầu gửi mã quá nhiều lần. Vui lòng thử lại sau."
// ==========================================
async function guiMaXacNhan(idHocVien, gmail, diaChiIpMoi) {
  if (!boDem.conGuiDuocMa(idHocVien)) throw loi429(GUI_MA_QUA_NHIEU);
  const ma = taoMa6So();
  const maDaBam = await bcrypt.hash(ma, 10);
  await withTransaction(async (conn) => {
    await xacMinhIpRepo.ghiMa(idHocVien, maDaBam, diaChiIpMoi, conn);
    await guiEmail({
      den: gmail,
      tieuDe: 'Mã xác nhận đăng nhập AVA',
      noiDung: `Có người vừa đăng nhập tài khoản AVA của bạn từ một địa chỉ mạng mới. Mã xác nhận của bạn là: ${ma}. Mã có hiệu lực trong ${HIEU_LUC_MA_XAC_NHAN_PHUT} phút. Nếu không phải bạn, hãy đổi mật khẩu ngay.`,
    });
  });
  boDem.ghiDaGuiMa(idHocVien);
  return { gmail_che: cheGmail(gmail), giay_cho_gui_lai: GIAY_CHO_GUI_LAI_MA };
}

// ==========================================
// CHỨC NĂNG: ĐĂNG NHẬP (Phần 3)
// Làm đúng thứ tự Phần 3 mục 3.4 (bước 1 đã qua schemaDangNhap). ip: địa chỉ đang dùng, đã chuẩn hóa.
// Trả { phien: { nguoiDung, ip }, thongTin } khi đăng nhập xong,
// hoặc { canXacNhan: { gmail_che, giay_cho_gui_lai }, choXacNhan: { id_hoc_vien, ip } } khi phải nhập mã.
// ==========================================
export async function dangNhap({ ten_dang_nhap: tenDangNhap, mat_khau: matKhau }, ip) {
  const tenThuong = tenDangNhap.toLowerCase();

  // ==========================================
  // BƯỚC 2: KIỂM ĐANG BỊ TẠM CHẶN
  // Sai 5 lần liên tiếp theo tên thì chặn 5 phút, sai 20 lần trong 15 phút theo địa chỉ IP thì chặn 15 phút.
  // Câu báo: "Bạn đã nhập sai nhiều lần, vui lòng thử lại sau 5 phút" (hoặc 15 phút).
  // ==========================================
  const biChan = boDem.dangBiChan(tenThuong, ip);
  if (biChan === 'ten') throw loi429(`Bạn đã nhập sai nhiều lần, vui lòng thử lại sau ${CHAN_THEO_TEN_PHUT} phút`);
  if (biChan === 'ip') throw loi429(`Bạn đã nhập sai nhiều lần, vui lòng thử lại sau ${CHAN_THEO_IP_PHUT} phút`);

  // ==========================================
  // BƯỚC 3: SO MẬT KHẨU
  // Không có tên hoặc sai mật khẩu thì đếm thêm một lần sai và báo "Tên đăng nhập hoặc mật khẩu không đúng".
  // ==========================================
  const taiKhoan = await nguoiDungRepo.timDeDangNhap(tenDangNhap);
  const dungMatKhau = await bcrypt.compare(matKhau, taiKhoan?.mat_khau_da_bam ?? BAM_GIA);
  if (!taiKhoan || !dungMatKhau) {
    boDem.ghiSaiDangNhap(tenThuong, ip);
    throw loi400(SAI_TEN_MAT_KHAU);
  }

  // ==========================================
  // BƯỚC 4: CHẶN TÀI KHOẢN BỊ KHÓA
  // Câu báo: "Tài khoản đã bị khóa. Lý do: [lý do]. Liên hệ hỗ trợ nếu bạn cho rằng có nhầm lẫn."
  // ==========================================
  if (taiKhoan.khoa === 1) {
    throw loi401(
      `Tài khoản đã bị khóa. Lý do: ${taiKhoan.ly_do_khoa}. Liên hệ hỗ trợ nếu bạn cho rằng có nhầm lẫn.`,
      { ma: 'TAI_KHOAN_BI_KHOA', them: { ly_do_khoa: taiKhoan.ly_do_khoa } },
    );
  }

  // ==========================================
  // BƯỚC 5: XÉT ĐỊA CHỈ MẠNG (CHỈ HỌC VIÊN)
  // Lần đầu đăng nhập thì ghi địa chỉ đang dùng. Địa chỉ khác địa chỉ đã xác nhận thì gửi mã qua Gmail và chờ nhập mã.
  // ==========================================
  if (taiKhoan.vai_tro === VAI_TRO.HOC_VIEN) {
    if (!taiKhoan.dia_chi_ip) {
      await nguoiDungRepo.capNhatDiaChiIp(taiKhoan.id_hoc_vien, ip);
    } else if (chuanHoaIp(taiKhoan.dia_chi_ip) !== ip) {
      return {
        canXacNhan: await guiMaXacNhan(taiKhoan.id_hoc_vien, taiKhoan.gmail, ip),
        choXacNhan: { id_hoc_vien: taiKhoan.id_hoc_vien, ip },
      };
    }
  }

  // ==========================================
  // BƯỚC 6: ĐĂNG NHẬP XONG
  // Xóa số lần sai của tên này, trả thông tin để cấp phiên.
  // ==========================================
  boDem.xoaSaiTheoTen(tenThuong);
  return {
    phien: { nguoiDung: taiKhoan, ip },
    thongTin: await thongTinNguoiXem(await nguoiDungRepo.timTheoId(taiKhoan.id)),
  };
}

// ==========================================
// CHỨC NĂNG: XÁC NHẬN ĐĂNG NHẬP BẰNG MÃ (Phần 3)
// cho: nội dung cookie tạm (null nếu không có). Mã quá 10 phút báo "Mã đã hết hạn, vui lòng bấm Gửi lại mã.",
// sai báo "Mã xác nhận không đúng.", sai đủ 5 lần báo "Bạn đã nhập sai quá nhiều lần, vui lòng bấm Gửi lại mã."
// Mã đúng thì ghi nhận địa chỉ mạng mới và trả như dangNhap khi xong.
// ==========================================
export async function xacNhanDangNhap(cho, ma) {
  if (!cho) throw khongCoLuotCho();
  const dong = await xacMinhIpRepo.timTheoHocVien(cho.id_hoc_vien);
  if (!dong || dong.da_het_han) throw loiMa(MA_HET_HAN);
  if (dong.so_lan_nhap_ma_sai >= NHAP_MA_SAI_TOI_DA) throw loiMa(MA_SAI_QUA_NHIEU);
  if (!(await bcrypt.compare(ma, dong.ma_xac_minh_da_bam))) {
    await xacMinhIpRepo.tangLanSai(cho.id_hoc_vien);
    throw loiMa(dong.so_lan_nhap_ma_sai + 1 >= NHAP_MA_SAI_TOI_DA ? MA_SAI_QUA_NHIEU : MA_KHONG_DUNG);
  }

  await withTransaction(async (conn) => {
    await nguoiDungRepo.capNhatDiaChiIp(cho.id_hoc_vien, dong.dia_chi_ip_moi, conn);
    await xacMinhIpRepo.xoaTheoHocVien(cho.id_hoc_vien, conn);
  });
  const nguoiDung = await nguoiDungRepo.timTheoId(dong.id_nguoi_dung);
  boDem.xoaSaiTheoTen(nguoiDung.ten_dang_nhap.toLowerCase());
  return {
    phien: { nguoiDung, ip: dong.dia_chi_ip_moi },
    thongTin: await thongTinNguoiXem(nguoiDung),
  };
}

// ==========================================
// CHỨC NĂNG: GỬI LẠI MÃ XÁC NHẬN ĐĂNG NHẬP (Phần 3)
// Chưa đủ 60 giây từ lần gửi trước thì báo "Gửi lại mã sau [số] giây". Trả { gmail_che, giay_cho_gui_lai }.
// ==========================================
export async function guiLaiMaDangNhap(cho) {
  if (!cho) throw khongCoLuotCho();
  const dong = await xacMinhIpRepo.timTheoHocVien(cho.id_hoc_vien);
  if (!dong) throw khongCoLuotCho();
  if (dong.giay_cho_gui_lai > 0) {
    throw loi429(`Gửi lại mã sau ${dong.giay_cho_gui_lai} giây`, {
      them: { giay_cho_gui_lai: dong.giay_cho_gui_lai },
    });
  }
  return guiMaXacNhan(cho.id_hoc_vien, dong.gmail, cho.ip);
}
