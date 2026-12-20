// Luật đăng ký tài khoản học viên hoặc người cung cấp (Phần 2 mục 2.4, 2.5).
import bcrypt from 'bcrypt';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { withTransaction } from '../../database/db.js';
import { loi409 } from '../../lib/httpError.js';
import { sinhMaGioiThieu } from '../../lib/maGioiThieu.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO TRÙNG
// Trùng tên đăng nhập hoặc Gmail thì trả 409 kèm lỗi dưới đúng ô; câu chung là câu của ô đầu tiên bị trùng.
// ==========================================
const TEN_DA_DUNG = 'Tên đăng nhập đã được sử dụng';
export const GMAIL_DA_DUNG = 'Gmail này đã được sử dụng';

function loiTrung(trungTen, trungGmail) {
  const cacO = {};
  if (trungTen) cacO.ten_dang_nhap = TEN_DA_DUNG;
  if (trungGmail) cacO.gmail = GMAIL_DA_DUNG;
  return loi409(Object.values(cacO)[0], { cacO });
}

// ==========================================
// CHỨC NĂNG: ĐĂNG KÝ (Phần 2)
// Chặn tên đăng nhập hoặc Gmail đã có người dùng, cất mật khẩu đã băm, tạo mã giới thiệu,
// rồi tạo tài khoản kèm dòng học viên hoặc người cung cấp. Câu báo: "Tên đăng nhập đã được sử dụng",
// "Gmail này đã được sử dụng". duLieu đã qua schemaDangKy: tên đã trim, Gmail đã trim và viết thường.
// ==========================================
export async function dangKy({ ten_dang_nhap: tenDangNhap, gmail, mat_khau: matKhau, vai_tro: vaiTro }) {
  // ==========================================
  // BƯỚC 1: KIỂM TRÙNG TÊN ĐĂNG NHẬP VÀ GMAIL
  // So không phân biệt hoa thường nhờ collation của bảng.
  // ==========================================
  const daCo = await nguoiDungRepo.timTheoTenDangNhapHoacGmail(tenDangNhap, gmail);
  if (daCo.length > 0) {
    throw loiTrung(
      daCo.some((nd) => nd.ten_dang_nhap.toLowerCase() === tenDangNhap.toLowerCase()),
      daCo.some((nd) => nd.gmail === gmail),
    );
  }

  // ==========================================
  // BƯỚC 2: TẠO TÀI KHOẢN TRONG MỘT GIAO DỊCH
  // Ghi dòng nguoi_dung kèm mã giới thiệu chưa ai dùng, rồi ghi dòng hoc_vien hoặc nguoi_cung_cap.
  // ==========================================
  const matKhauDaBam = await bcrypt.hash(matKhau, 10);
  try {
    await withTransaction(async (conn) => {
      let maGioiThieu = sinhMaGioiThieu();
      while (await nguoiDungRepo.maGioiThieuDaCo(maGioiThieu, conn)) maGioiThieu = sinhMaGioiThieu();
      const id = await nguoiDungRepo.themNguoiDung(
        { tenDangNhap, gmail, matKhauDaBam, vaiTro, maGioiThieu },
        conn,
      );
      if (vaiTro === VAI_TRO.HOC_VIEN) await nguoiDungRepo.themHocVien(id, conn);
      else await nguoiDungRepo.themNguoiCungCap(id, conn);
    });
  } catch (loi) {
    // Hai người cùng đăng ký một tên hoặc Gmail gần như cùng lúc: ràng buộc không trùng của MySQL chặn người sau
    if (loi.code !== 'ER_DUP_ENTRY') throw loi;
    const trungTen = loi.message.includes('uq_nguoi_dung_ten_dang_nhap');
    const trungGmail = loi.message.includes('uq_nguoi_dung_gmail');
    if (!trungTen && !trungGmail) throw loi;
    throw loiTrung(trungTen, trungGmail);
  }
}
