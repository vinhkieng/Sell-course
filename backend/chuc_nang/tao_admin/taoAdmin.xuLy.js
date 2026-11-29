// Luật tạo tài khoản admin (Phần chung C2). Dùng chung cho lệnh npm run seed và cho phần chuẩn bị kiểm thử.
import bcrypt from 'bcrypt';
import { withTransaction } from '../../database/db.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { sinhMaGioiThieu } from '../../lib/maGioiThieu.js';
import { schemaAdmin } from './taoAdmin.kiemTra.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';
import * as quanTriVienRepo from '../../repositories/quanTriVienRepository.js';

// ==========================================
// DÙNG CHUNG: THÔNG TIN HỢP ĐỒNG MẪU
// Admin đầu tiên dùng CCCD 079200001234 và hợp đồng HD-2026-001. Admin thứ hai trở đi dùng số tự tăng:
// CCCD 079200001235, 079200001236...; hợp đồng HD-2026-002, HD-2026-003...
// ==========================================
const CCCD_DAU_TIEN = 79200001234;
const HOP_DONG_DAU_TIEN = 1;
const HOP_DONG_MAU = {
  ngayCapCccd: '2021-05-01',
  noiCapCccd: 'Cục Cảnh sát quản lý hành chính về trật tự xã hội',
  ngayBatDauLam: '2026-01-02',
};

// ==========================================
// CHỨC NĂNG: TẠO ADMIN (Phần chung C2)
// Tên đăng nhập hoặc Gmail đã có thì bỏ qua, không báo lỗi, trả { daTao: false }.
// Tạo xong dòng nguoi_dung và dòng quan_tri_vien trong một giao dịch thì trả { daTao: true, soHopDong }.
// ==========================================
export async function taoAdmin(thongTin) {
  const { tenDangNhap, gmail, matKhau } = schemaAdmin.parse(thongTin);

  const daCo = await nguoiDungRepo.timTheoTenDangNhapHoacGmail(tenDangNhap, gmail);
  if (daCo.length > 0) return { daTao: false };

  const matKhauDaBam = await bcrypt.hash(matKhau, 10);

  return withTransaction(async (conn) => {
    let maGioiThieu = sinhMaGioiThieu();
    while (await nguoiDungRepo.maGioiThieuDaCo(maGioiThieu, conn)) maGioiThieu = sinhMaGioiThieu();

    // ==========================================
    // BƯỚC 1: TÌM SỐ CCCD VÀ SỐ HỢP ĐỒNG MẪU KẾ TIẾP CHƯA DÙNG
    // ==========================================
    let thuTu = 0;
    let soCccd;
    let soHopDong;
    for (;;) {
      soCccd = String(CCCD_DAU_TIEN + thuTu).padStart(12, '0');
      soHopDong = `HD-2026-${String(HOP_DONG_DAU_TIEN + thuTu).padStart(3, '0')}`;
      const trung =
        (await quanTriVienRepo.soCccdDaCo(soCccd, conn)) ||
        (await quanTriVienRepo.soHopDongDaCo(soHopDong, conn));
      if (!trung) break;
      thuTu += 1;
    }

    // ==========================================
    // BƯỚC 2: GHI DÒNG NGƯỜI DÙNG VÀ DÒNG QUẢN TRỊ VIÊN
    // ==========================================
    const idNguoiDung = await nguoiDungRepo.themNguoiDung(
      { tenDangNhap, gmail, matKhauDaBam, vaiTro: VAI_TRO.ADMIN, maGioiThieu },
      conn,
    );
    await quanTriVienRepo.themQuanTriVien({ idNguoiDung, soCccd, soHopDong, ...HOP_DONG_MAU }, conn);
    return { daTao: true, soHopDong };
  });
}
