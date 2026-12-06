// Luật của khu quản trị người dùng (Phần 21): danh sách, khóa và mở khóa tài khoản học viên, người cung cấp.
// Gỡ vĩnh viễn ở lần ẩn thứ hai dùng lại goVinhVienTrongGiaoDich của Phần 19; thông báo dùng hàm của Phần 18.
import { withTransaction } from '../../database/db.js';
import { loi403, loi404, loi409 } from '../../lib/httpError.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import {
  TRANG_THAI_KHOA_HOC,
  BI_AN_BOI,
  LOAI_THONG_BAO,
  HANH_DONG_LICH_SU as HANH_DONG,
} from '../../constants/trangThai.js';
import { SO_DONG_QUAN_TRI_MOI_TRANG as SO_DONG } from '../../constants/nghiepVu.js';
import { taoThongBao, cauHeThongAnKhoa, cauTuChoiRutTien } from '../thong_bao/thongBao.xuLy.js';
import { goVinhVienTrongGiaoDich, chuTrangThai } from '../quan_tri_khoa_hoc/quanTriKhoaHoc.xuLy.js';
import * as nguoiDungRepo from '../../repositories/nguoiDungRepository.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as lichSuKhoaHocRepo from '../../repositories/lichSuKhoaHocRepository.js';
import * as yeuCauRutTienRepo from '../../repositories/yeuCauRutTienRepository.js';
import * as baoCaoKhoaHocRepo from '../../repositories/baoCaoKhoaHocRepository.js';
import * as baoCaoDanhGiaRepo from '../../repositories/baoCaoDanhGiaRepository.js';

const { DANG_BAN, BI_AN } = TRANG_THAI_KHOA_HOC;
const HE_THONG = BI_AN_BOI.HE_THONG_KHOA_TAI_KHOAN;

// ==========================================
// DÙNG CHUNG: CÂU BÁO VÀ LÝ DO TỰ GHI (mục 21.8, kế hoạch câu U4)
// ==========================================
const LY_DO_TAI_KHOAN_BI_KHOA = 'Tài khoản bị khóa';
const LY_DO_AN_LAN_HAI = 'Khóa học bị ẩn lần thứ 2 nên bị gỡ vĩnh viễn';
const CHU_HE_THONG_AN = chuTrangThai(BI_AN, HE_THONG); // "Bị ẩn (hệ thống - khóa tài khoản)"
const loiTrangThai = () =>
  loi409('Trạng thái tài khoản vừa thay đổi, vui lòng tải lại trang.', { ma: 'TRANG_THAI_TAI_KHOAN_DA_DOI' });

// ==========================================
// CHỨC NĂNG: DANH SÁCH NGƯỜI DÙNG (mục 21.3)
// Tìm theo tên đăng nhập, họ tên hoặc Gmail; lọc vai trò; mới tạo ở trên; 20 dòng mỗi trang. Trang vượt quá thì danh
// sách rỗng, trang tự về trang cuối theo tong (như Phần 19).
// ==========================================
const LOC_VAI_TRO = {
  'tat-ca': null,
  'hoc-vien': VAI_TRO.HOC_VIEN,
  'nguoi-cung-cap': VAI_TRO.NGUOI_CUNG_CAP,
  admin: VAI_TRO.ADMIN,
};

export async function danhSach({ tu_khoa: tuKhoa, vai_tro: vaiTro, trang }) {
  const { tong, cacNguoiDung } = await nguoiDungRepo.layTrangQuanTri(
    { tuKhoa, vaiTro: LOC_VAI_TRO[vaiTro] },
    SO_DONG,
    (trang - 1) * SO_DONG,
  );
  return { tong, trang, nguoi_dung: cacNguoiDung.map((nd) => ({ ...nd, khoa: nd.khoa === 1 })) };
}

// ==========================================
// DÙNG CHUNG: KHÓA DÒNG VÀ KIỂM
// Thứ tự khóa dòng: các khóa học cần đổi của người đó (trạng thái, bi_an_boi), rồi dòng người cung cấp, rồi dòng người
// dùng; cùng thứ tự với Phần 19 và Phần 17 nên không kẹt chéo (kế hoạch câu K2). Đọc có khóa nên luôn thấy bản mới nhất.
// Không có: 404. Tài khoản admin (kể cả chính mình): 403. Trạng thái khác điều cần (canDangKhoa): 409.
// Trả { taiKhoan, cacKhoa } (cacKhoa rỗng với học viên).
// ==========================================
async function khoaDongVaKiem(conn, id, canDangKhoa, trangThaiKhoa, biAnBoi) {
  const cacKhoa = await khoaHocRepo.khoaDongCuaTaiKhoan(id, trangThaiKhoa, biAnBoi, conn);
  const taiKhoan = await nguoiDungRepo.khoaDongTaiKhoan(id, conn);
  if (!taiKhoan) throw loi404();
  if (taiKhoan.vai_tro === VAI_TRO.ADMIN) throw loi403(undefined, { ma: 'KHONG_KHOA_ADMIN' });
  if ((taiKhoan.khoa === 1) !== canDangKhoa) throw loiTrangThai();
  return { taiKhoan, cacKhoa };
}

// ==========================================
// CHỨC NĂNG: KHÓA TÀI KHOẢN (mục 21.4)
// Mọi việc trong một giao dịch, lỗi ở bước nào cũng hủy hết. Trả { khoa: true, ly_do_khoa }.
// ==========================================
export async function khoaTaiKhoan(admin, id, lyDo) {
  return withTransaction(async (conn) => {
    // ==========================================
    // BƯỚC 1: KHÓA DÒNG VÀ KIỂM (kèm các khóa 'Đang bán' chưa xóa của người cung cấp, dùng ở bước 5)
    // ==========================================
    const { taiKhoan, cacKhoa } = await khoaDongVaKiem(conn, id, false, DANG_BAN, null);
    const idQuanTriVien = admin.id_quan_tri_vien;

    // ==========================================
    // BƯỚC 2: ĐÁNH DẤU KHÓA
    // Làm trước mọi việc khác: yêu cầu rút người cung cấp gửi cùng lúc hoặc đã xong trước (đọc có khóa ở bước 4), hoặc
    // chờ tới khi giao dịch này xong rồi thấy tài khoản bị khóa (Phần 17 kiểm khoa sau khi khóa dòng).
    // ==========================================
    await nguoiDungRepo.datKhoa(id, lyDo, idQuanTriVien, conn);

    // ==========================================
    // BƯỚC 3: HỌC VIÊN: XÓA PHIẾU BÁO CÁO CHỜ
    // Phiếu do học viên gửi và phiếu người khác báo cáo đánh giá của học viên đó. Đánh giá không đụng tới, tự không
    // hiện nhờ luật "đánh giá hợp lệ" (Phần 16 mục 16.4).
    // ==========================================
    if (taiKhoan.id_hoc_vien) {
      await baoCaoKhoaHocRepo.xoaPhieuChoCuaHocVien(taiKhoan.id_hoc_vien, conn);
      await baoCaoDanhGiaRepo.xoaPhieuChoLienQuanHocVien(taiKhoan.id_hoc_vien, conn);
    }

    const idNguoiCungCap = taiKhoan.id_nguoi_cung_cap;
    if (idNguoiCungCap) {
      // ==========================================
      // BƯỚC 4: NGƯỜI CUNG CẤP: TỪ CHỐI YÊU CẦU RÚT ĐANG CHỜ
      // Tiền tự quay về ví vì ví tính lại từ yêu cầu rút (Phần 17).
      // ==========================================
      const yeuCau = await yeuCauRutTienRepo.khoaDongChoDuyet(idNguoiCungCap, conn);
      if (yeuCau) {
        await yeuCauRutTienRepo.tuChoi(yeuCau.id, LY_DO_TAI_KHOAN_BI_KHOA, idQuanTriVien, conn);
        await taoThongBao(
          conn,
          idNguoiCungCap,
          LOAI_THONG_BAO.TU_CHOI_RUT_TIEN,
          { idYeuCauRutTien: yeuCau.id },
          cauTuChoiRutTien(yeuCau.so_tien, LY_DO_TAI_KHOAN_BI_KHOA),
        );
      }

      // ==========================================
      // BƯỚC 5: NGƯỜI CUNG CẤP: ẨN HOẶC GỠ TỪNG KHÓA ĐANG BÁN
      // Đếm lần ẩn sau khi đã khóa dòng (Phần chung C15). Chưa có lần nào: hệ thống ẩn, phiếu chờ giữ "Chưa xử lý".
      // Đã có: lần thứ hai, ghi dòng ẩn rồi gỡ vĩnh viễn như Phần 19 (một thông báo gỡ, phiếu chờ thành 'Gỡ vĩnh viễn').
      // Khóa tự ẩn, admin ẩn, đã gỡ, đã xóa: không đụng.
      // ==========================================
      for (const khoa of cacKhoa) {
        const lanAnTruoc = await lichSuKhoaHocRepo.demLanAn(khoa.id, conn);
        await lichSuKhoaHocRepo.ghiLichSu(
          [
            {
              idKhoaHoc: khoa.id,
              idNguoiDung: admin.id,
              hanhDong: HANH_DONG.HE_THONG_AN_DO_KHOA_TAI_KHOAN,
              giaTriCu: DANG_BAN,
              giaTriMoi: CHU_HE_THONG_AN,
              ghiChu: LY_DO_TAI_KHOAN_BI_KHOA,
            },
          ],
          conn,
        );
        if (lanAnTruoc > 0) {
          await goVinhVienTrongGiaoDich(conn, khoa, {
            lyDo: LY_DO_AN_LAN_HAI,
            idNguoiDung: admin.id,
            hanhDong: HANH_DONG.HE_THONG_GO_VINH_VIEN,
            giaTriCu: CHU_HE_THONG_AN,
            phieu: { idQuanTriVien, muc: null },
          });
          continue;
        }
        await khoaHocRepo.capNhat(
          khoa.id,
          { trang_thai: BI_AN, bi_an_boi: HE_THONG, ly_do_an: LY_DO_TAI_KHOAN_BI_KHOA },
          conn,
        );
        await taoThongBao(
          conn,
          idNguoiCungCap,
          LOAI_THONG_BAO.KHOA_HOC_BI_AN,
          { idKhoaHoc: khoa.id },
          cauHeThongAnKhoa(khoa.ten_khoa_hoc),
        );
      }
    }
    return { khoa: true, ly_do_khoa: lyDo };
  });
}

// ==========================================
// CHỨC NĂNG: MỞ KHÓA TÀI KHOẢN (mục 21.5)
// Một giao dịch. Người cung cấp: khóa bị hệ thống ẩn bán lại, lần ẩn đó vẫn tính; khóa admin ẩn, đã gỡ giữ nguyên;
// yêu cầu rút đã từ chối giữ nguyên. Không tạo thông báo. Trả { khoa: false, ly_do_khoa: null }.
// ==========================================
export async function moKhoaTaiKhoan(admin, id) {
  return withTransaction(async (conn) => {
    // Các khóa bị hệ thống ẩn chưa xóa của người cung cấp (học viên thì rỗng)
    const { cacKhoa } = await khoaDongVaKiem(conn, id, true, BI_AN, HE_THONG);
    await nguoiDungRepo.datKhoa(id, null, null, conn);

    for (const khoa of cacKhoa) {
      await khoaHocRepo.capNhat(khoa.id, { trang_thai: DANG_BAN, bi_an_boi: null, ly_do_an: null }, conn);
    }
    await lichSuKhoaHocRepo.ghiLichSu(
      cacKhoa.map((khoa) => ({
        idKhoaHoc: khoa.id,
        idNguoiDung: admin.id,
        hanhDong: HANH_DONG.HE_THONG_BAN_LAI_DO_MO_KHOA_TAI_KHOAN,
        giaTriCu: CHU_HE_THONG_AN,
        giaTriMoi: DANG_BAN,
      })),
      conn,
    );
    return { khoa: false, ly_do_khoa: null };
  });
}
