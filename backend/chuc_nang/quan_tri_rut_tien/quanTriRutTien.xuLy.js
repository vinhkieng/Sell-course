// Luật của khu quản trị yêu cầu rút tiền (Phần 23): danh sách kèm số đếm bốn lựa chọn, "Đã chuyển" và "Từ chối".
// Ví không có bảng riêng nên không phải sửa: yêu cầu đổi trạng thái thì ví tự tính lại (Phần 17 mục 17.3).
import { withTransaction } from '../../database/db.js';
import { loi404, loi409 } from '../../lib/httpError.js';
import { TRANG_THAI_RUT_TIEN, LOAI_THONG_BAO } from '../../constants/trangThai.js';
import { SO_DONG_QUAN_TRI_MOI_TRANG as SO_DONG } from '../../constants/nghiepVu.js';
import { taoThongBao, cauDaChuyenTien, cauTuChoiRutTien } from '../thong_bao/thongBao.xuLy.js';
import * as yeuCauRutTienRepo from '../../repositories/yeuCauRutTienRepository.js';
import * as nguoiCungCapRepo from '../../repositories/nguoiCungCapRepository.js';

const { CHO_DUYET, DA_CHUYEN, TU_CHOI } = TRANG_THAI_RUT_TIEN;

// ==========================================
// DÙNG CHUNG: CÂU BÁO (mục 23.4, 23.7; kế hoạch câu K3)
// ==========================================
const loiDaXuLy = () => loi409('Yêu cầu này đã được xử lý.', { ma: 'YEU_CAU_DA_XU_LY' });

// ==========================================
// CHỨC NĂNG: DANH SÁCH YÊU CẦU RÚT TIỀN (mục 23.3)
// Bốn số đếm và một trang 20 dòng, mới nhất ở trên. Trang vượt quá thì danh sách rỗng, trang tự về trang cuối theo
// tong (như Phần 19, 21, 22).
// ==========================================
const LOC = { 'tat-ca': null, 'cho-duyet': CHO_DUYET, 'da-chuyen': DA_CHUYEN, 'tu-choi': TU_CHOI };

export async function danhSach({ trang_thai: trangThai, trang }) {
  const [soDem, cacYeuCau] = await Promise.all([
    yeuCauRutTienRepo.demQuanTri(),
    yeuCauRutTienRepo.layTrangQuanTri(LOC[trangThai], SO_DONG, (trang - 1) * SO_DONG),
  ]);
  return { so_dem: soDem, tong: soDem[trangThai.replaceAll('-', '_')], trang, yeu_cau: cacYeuCau };
}

// ==========================================
// DÙNG CHUNG: XỬ LÝ MỘT YÊU CẦU (mục 23.4; kế hoạch câu K2)
// Một giao dịch: khóa dòng người cung cấp rồi dòng yêu cầu (cùng thứ tự Phần 17, 21, 22 nên không kẹt chéo), ghi kết
// quả bằng câu cập nhật có điều kiện 'Chờ duyệt', tạo thông báo trong cùng giao dịch. Hai admin bấm cùng lúc: yêu cầu
// sau chờ khóa dòng rồi thấy đã xử lý, nhận 409 "Yêu cầu này đã được xử lý.", chỉ có một thông báo.
// cach: { trangThai, loai, ghi(conn), cau(soTien) }. Trả { id, trang_thai }.
// ==========================================
async function xuLyYeuCau(idYeuCau, cach) {
  // BƯỚC 1: TÌM NGƯỜI CUNG CẤP CỦA YÊU CẦU (không có yêu cầu: 404)
  const idNguoiCungCap = await yeuCauRutTienRepo.docNguoiCungCap(idYeuCau);
  if (idNguoiCungCap === null) throw loi404();

  return withTransaction(async (conn) => {
    // BƯỚC 2: KHÓA DÒNG NGƯỜI CUNG CẤP RỒI DÒNG YÊU CẦU, KIỂM CÒN CHỜ DUYỆT
    await nguoiCungCapRepo.khoaDong(idNguoiCungCap, conn);
    const yeuCau = await yeuCauRutTienRepo.khoaDong(idYeuCau, conn);
    if (yeuCau.trang_thai !== CHO_DUYET) throw loiDaXuLy();

    // BƯỚC 3: GHI KẾT QUẢ (không dòng nào đổi thì cũng là đã xử lý)
    if ((await cach.ghi(conn)) === 0) throw loiDaXuLy();

    // BƯỚC 4: THÔNG BÁO CHO NGƯỜI CUNG CẤP
    await taoThongBao(conn, idNguoiCungCap, cach.loai, { idYeuCauRutTien: idYeuCau }, cach.cau(yeuCau.so_tien));
    return { id: idYeuCau, trang_thai: cach.trangThai };
  });
}

// ==========================================
// CHỨC NĂNG: ĐÃ CHUYỂN (mục 23.4)
// Ghi mã giao dịch (null khi bỏ trống), thông báo 'Đã chuyển tiền'; tiền tự sang "Đã rút" trong ví.
// ==========================================
export function daChuyen(quanTri, idYeuCau, maGiaoDich) {
  return xuLyYeuCau(idYeuCau, {
    trangThai: DA_CHUYEN,
    loai: LOAI_THONG_BAO.DA_CHUYEN_TIEN,
    ghi: (conn) => yeuCauRutTienRepo.daChuyen(idYeuCau, maGiaoDich, quanTri.id_quan_tri_vien, conn),
    cau: (soTien) => cauDaChuyenTien(soTien, maGiaoDich),
  });
}

// ==========================================
// CHỨC NĂNG: TỪ CHỐI (mục 23.4)
// Ghi lý do, thông báo 'Từ chối rút tiền'; tiền tự quay lại "Có thể rút".
// ==========================================
export function tuChoi(quanTri, idYeuCau, lyDo) {
  return xuLyYeuCau(idYeuCau, {
    trangThai: TU_CHOI,
    loai: LOAI_THONG_BAO.TU_CHOI_RUT_TIEN,
    ghi: (conn) => yeuCauRutTienRepo.tuChoi(idYeuCau, lyDo, quanTri.id_quan_tri_vien, conn),
    cau: (soTien) => cauTuChoiRutTien(soTien, lyDo),
  });
}
