// Luật đánh giá và báo cáo phía học viên (Phần 16): tải thêm đánh giá, viết hoặc sửa đánh giá của mình, báo cáo đánh
// giá của người khác, báo cáo phần giới thiệu khóa và các bài. Phía admin xử lý phiếu ở Phần 20.
import { withTransaction } from '../../database/db.js';
import { TRANG_THAI_KHOA_HOC } from '../../constants/trangThai.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { loi400, loi404, loi409 } from '../../lib/httpError.js';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { VAI_TRO_NGUOI_XEM as V, xetXemKhoa } from '../chi_tiet_khoa_hoc/chiTietKhoaHoc.xuLy.js';
import * as danhGiaRepo from '../../repositories/danhGiaRepository.js';
import * as baoCaoDanhGiaRepo from '../../repositories/baoCaoDanhGiaRepository.js';
import * as baoCaoKhoaHocRepo from '../../repositories/baoCaoKhoaHocRepository.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as baiHocRepo from '../../repositories/baiHocRepository.js';
import * as tienDoHocRepo from '../../repositories/tienDoHocRepository.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO (mục 16.10; trạng thái vừa đổi dùng lại câu có sẵn, kế hoạch câu U5)
// ==========================================
const MUA_DE_VIET = 'Mua khóa học này để viết đánh giá.';
const HOC_XONG_DE_VIET = 'Hãy học xong ít nhất 1 bài để viết đánh giá.';
const DANH_GIA_BI_AN = 'Đánh giá này đã bị ẩn khỏi trang khóa học.';
const DANG_CHO_XU_LY = 'Bạn đã báo cáo, đang chờ xử lý';

// ==========================================
// DÙNG CHUNG: HỌC VIÊN PHẢI CÓ QUYỀN HỌC KHÓA (Phần chung C5)
// Xét như trang chi tiết (Phần 11). Không xem được khóa, khóa không khả dụng, hoặc chưa mua thì 404 kèm cauLoi.
// ==========================================
async function canQuyenHoc(idKhoaHoc, nguoiDung, cauLoi) {
  let ketQua;
  try {
    ketQua = await xetXemKhoa(idKhoaHoc, nguoiDung);
  } catch (loi) {
    if (loi.status === 404) throw loi404(cauLoi, { ma: 'KHONG_CO_QUYEN_HOC' });
    throw loi;
  }
  if (ketQua.khongKhaDung || ketQua.vaiTro !== V.HOC_VIEN_CO_QUYEN_HOC) {
    throw loi404(cauLoi, { ma: 'KHONG_CO_QUYEN_HOC' });
  }
}

// ==========================================
// CHỨC NĂNG: TẢI THÊM ĐÁNH GIÁ (mục 16.3, 16.8, kế hoạch câu K4)
// Ai xem được trang khóa thì xem được danh sách. Học viên nhận thêm hai cờ da_bao_cao, la_cua_toi.
// Trả { danh_sach, so_danh_gia }.
// ==========================================
export async function taiThem(idKhoaHoc, { tu, so }, nguoiDung) {
  const { khongKhaDung } = await xetXemKhoa(idKhoaHoc, nguoiDung);
  if (khongKhaDung) throw loi404();
  const idHocVien = nguoiDung?.vai_tro === VAI_TRO.HOC_VIEN ? nguoiDung.id_hoc_vien : null;
  const [danhSach, thongKe] = await Promise.all([
    danhGiaRepo.layDanhSachHopLe(idKhoaHoc, tu, so, idHocVien),
    danhGiaRepo.thongKeKhoa(idKhoaHoc),
  ]);
  return { danh_sach: danhSach, so_danh_gia: thongKe.so_danh_gia };
}

// ==========================================
// CHỨC NĂNG: VIẾT HOẶC SỬA ĐÁNH GIÁ CỦA TÔI (mục 16.5, kế hoạch câu N1)
// Cần quyền học. Viết lần đầu cần đã học xong ít nhất 1 bài chưa xóa ("Hãy học xong ít nhất 1 bài để viết đánh
// giá."); sửa thì không xét. Đánh giá đã bị admin ẩn thì không sửa được. Trả { moi, danh_gia }.
// ==========================================
export async function luuDanhGia(idKhoaHoc, { so_sao: soSao, nhan_xet: nhanXet }, nguoiDung) {
  const idHocVien = nguoiDung.id_hoc_vien;

  // ==========================================
  // BƯỚC 1: KIỂM QUYỀN HỌC VÀ ĐIỀU KIỆN VIẾT
  // ==========================================
  await canQuyenHoc(idKhoaHoc, nguoiDung, MUA_DE_VIET);
  const cu = await danhGiaRepo.layCuaHocVien(idHocVien, idKhoaHoc);
  if (cu?.bi_an) throw loi409(DANH_GIA_BI_AN, { ma: 'DANH_GIA_BI_AN' });
  if (!cu) {
    const tienDo = await tienDoHocRepo.layTheoKhoa(idHocVien, idKhoaHoc);
    if (!tienDo.some((d) => d.da_hoc_xong === 1)) throw loi409(HOC_XONG_DE_VIET, { ma: 'CHUA_HOC_XONG_BAI' });
  }

  // ==========================================
  // BƯỚC 2: LƯU TRONG MỘT CÂU
  // Câu lưu không ghi đè đánh giá đã bị ẩn; đọc lại để báo nếu admin vừa ẩn trong lúc học viên gửi.
  // ==========================================
  const moi = await danhGiaRepo.luu(idHocVien, idKhoaHoc, soSao, nhanXet);
  const sau = await danhGiaRepo.layCuaHocVien(idHocVien, idKhoaHoc);
  if (sau.bi_an) throw loi409(DANH_GIA_BI_AN, { ma: 'DANH_GIA_BI_AN' });
  return { moi, danh_gia: sau };
}

// ==========================================
// CHỨC NĂNG: BÁO CÁO ĐÁNH GIÁ (mục 16.6)
// Đánh giá phải đang hợp lệ; học viên có quyền học khóa đó; không phải đánh giá của chính mình; chưa từng báo cáo
// đánh giá này (kể cả phiếu đã xử lý). Lưu phiếu "Chưa xử lý", chụp số sao và nhận xét lúc báo cáo.
// ==========================================
export async function baoCaoDanhGia(idDanhGia, { ly_do: lyDo, ghi_chu: ghiChu }, nguoiDung) {
  const idHocVien = nguoiDung.id_hoc_vien;
  const danhGia = await danhGiaRepo.timHopLe(idDanhGia);
  if (!danhGia) throw loi404(SAI_CHUNG, { ma: 'KHONG_TIM_THAY' });
  await canQuyenHoc(danhGia.id_khoa_hoc, nguoiDung, SAI_CHUNG);
  if (danhGia.id_hoc_vien === idHocVien) throw loi400(SAI_CHUNG, { ma: 'LA_DANH_GIA_CUA_MINH' });
  let soPhieu;
  try {
    soPhieu = await baoCaoDanhGiaRepo.themPhieu({ idDanhGia, idHocVien, lyDo, ghiChu });
  } catch (loi) {
    if (loi.code === 'ER_DUP_ENTRY') throw loi409(SAI_CHUNG, { ma: 'DA_BAO_CAO' });
    throw loi;
  }
  // Admin vừa ẩn đánh giá sau bước kiểm ở trên: coi như đánh giá không còn hợp lệ (kế hoạch Phần 20 câu K2)
  if (soPhieu === 0) throw loi404(SAI_CHUNG, { ma: 'KHONG_TIM_THAY' });
  return { da_bao_cao: true };
}

// ==========================================
// CHỨC NĂNG: BÁO CÁO KHÓA HỌC (mục 16.7, 16.8)
// Mỗi mục đã tích một phiếu, cùng lý do và ghi chú, tất cả trong một giao dịch: một mục sai thì không thêm phiếu nào.
// Trả { bao_cao_cho } là các mục học viên đang có phiếu chờ sau khi gửi.
// ==========================================
export async function baoCaoKhoaHoc(idKhoaHoc, du, nguoiDung) {
  const idHocVien = nguoiDung.id_hoc_vien;
  await canQuyenHoc(idKhoaHoc, nguoiDung, SAI_CHUNG);

  return withTransaction(async (conn) => {
    // ==========================================
    // BƯỚC 1: KHÓA ĐỌC KHÓA VÀ CÁC BÀI
    // Khóa vừa bị gỡ hoặc xóa: 404. Tích phần giới thiệu khi khóa đang 'Bị ẩn': 409. Bài không thuộc khóa hoặc đã
    // xóa: 404.
    // ==========================================
    const khoa = await khoaHocRepo.khoaDocTrangThai(idKhoaHoc, conn);
    if (!khoa || khoa.da_xoa || khoa.trang_thai === TRANG_THAI_KHOA_HOC.BI_GO_VINH_VIEN) {
      throw loi404(SAI_CHUNG, { ma: 'KHONG_CO_QUYEN_HOC' });
    }
    if (du.gioi_thieu && khoa.trang_thai === TRANG_THAI_KHOA_HOC.BI_AN) throw loi409(SAI_CHUNG, { ma: 'KHOA_BI_AN' });
    const baiHopLe = await baiHocRepo.khoaDocBaiChuaXoa(du.bai, idKhoaHoc, conn);
    if (baiHopLe.length !== du.bai.length) throw loi404(SAI_CHUNG, { ma: 'KHONG_TIM_THAY' });

    // ==========================================
    // BƯỚC 2: MỤC ĐANG CÓ PHIẾU CHỜ
    // Đọc trước để báo rõ; hai thẻ gửi cùng lúc thì khóa không trùng của hai cột tự tính chặn lần sau ở bước 3.
    // ==========================================
    const dangCho = await baoCaoKhoaHocRepo.layMucDangCho(idHocVien, idKhoaHoc, conn);
    if ((du.gioi_thieu && dangCho.gioi_thieu) || du.bai.some((id) => dangCho.bai.includes(id))) {
      throw loi409(DANG_CHO_XU_LY, { ma: 'DANG_CHO_XU_LY' });
    }

    // ==========================================
    // BƯỚC 3: THÊM MỌI PHIẾU BẰNG MỘT CÂU
    // ==========================================
    const cacMuc = [...(du.gioi_thieu ? [{ idKhoaHoc }] : []), ...du.bai.map((idBaiHoc) => ({ idBaiHoc }))];
    try {
      await baoCaoKhoaHocRepo.themNhieuPhieu({ idHocVien, cacMuc, lyDo: du.ly_do, ghiChu: du.ghi_chu }, conn);
    } catch (loi) {
      if (loi.code === 'ER_DUP_ENTRY') throw loi409(DANG_CHO_XU_LY, { ma: 'DANG_CHO_XU_LY' });
      throw loi;
    }
    return { bao_cao_cho: await baoCaoKhoaHocRepo.layMucDangCho(idHocVien, idKhoaHoc, conn) };
  });
}
