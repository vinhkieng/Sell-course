// Luật đổi mật khẩu hai bước (Phần 5 mục 5.4). Đổi xong không đăng xuất các nơi khác (Phần chung C4).
import bcrypt from 'bcrypt';
import { CHAN_THEO_TEN_PHUT } from '../../constants/nghiepVu.js';
import { loi400, loi409, loi429 } from '../../lib/httpError.js';
import * as boDem from '../../lib/boDem.js';
import * as luotDoi from '../../lib/luotDoiTaiKhoan.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';

// ==========================================
// CHỨC NĂNG: ĐỔI MẬT KHẨU, BƯỚC 1 (Phần 5)
// So mật khẩu hiện tại, đúng thì ghi nhớ để được làm bước 2 trong 10 phút. Sai báo "Mật khẩu hiện tại không đúng".
// Sai 5 lần liên tiếp thì chặn 5 phút: "Bạn đã nhập sai nhiều lần, vui lòng thử lại sau 5 phút" (không chặn đăng nhập).
// ==========================================
export async function kiemTraMatKhauHienTai(id, phien, matKhau) {
  if (boDem.dangBiChanMatKhauHienTai(id)) {
    throw loi429(`Bạn đã nhập sai nhiều lần, vui lòng thử lại sau ${CHAN_THEO_TEN_PHUT} phút`);
  }
  // Tính là sai trước khi so, đúng thì xóa: gửi nhiều yêu cầu cùng lúc cũng không vượt được 5 lần
  boDem.ghiSaiMatKhauHienTai(id);
  const matKhauDaBam = await nguoiDungRepo.layMatKhauDaBam(id);
  if (!(await bcrypt.compare(matKhau, matKhauDaBam))) {
    const cau = 'Mật khẩu hiện tại không đúng';
    throw loi400(cau, { cacO: { mat_khau_hien_tai: cau } });
  }
  boDem.xoaSaiMatKhauHienTai(id);
  luotDoi.ghiQuaBuoc1MatKhau(id, phien, matKhauDaBam);
}

// ==========================================
// CHỨC NĂNG: ĐỔI MẬT KHẨU, BƯỚC 2 (Phần 5)
// Chưa qua bước 1 hoặc đã quá 10 phút thì báo "Đã quá thời gian đổi mật khẩu, vui lòng nhập lại mật khẩu hiện tại."
// Trùng mật khẩu cũ thì báo "Mật khẩu mới trùng với mật khẩu cũ, vui lòng nhập mật khẩu khác".
// ==========================================
export async function doiMatKhau(id, phien, matKhauMoi) {
  const matKhauDaBam = await nguoiDungRepo.layMatKhauDaBam(id);
  if (!luotDoi.daQuaBuoc1MatKhau(id, phien, matKhauDaBam)) {
    throw loi409('Đã quá thời gian đổi mật khẩu, vui lòng nhập lại mật khẩu hiện tại.', { ma: 'HET_LUOT_DOI_MAT_KHAU' });
  }
  if (await bcrypt.compare(matKhauMoi, matKhauDaBam)) {
    const cau = 'Mật khẩu mới trùng với mật khẩu cũ, vui lòng nhập mật khẩu khác';
    throw loi400(cau, { cacO: { mat_khau_moi: cau } });
  }
  await nguoiDungRepo.capNhatMatKhau(id, await bcrypt.hash(matKhauMoi, 10));
  luotDoi.xoaLuotMatKhau(id);
}
