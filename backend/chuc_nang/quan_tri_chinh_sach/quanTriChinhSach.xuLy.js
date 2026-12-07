// Luật của khu quản trị Chính sách (Phần 24): đọc, thêm, sửa, xóa, đổi thứ tự điều và lịch sử thay đổi.
// Nội dung và lịch sử nằm trong hai file chinh_sach.json, lich_su_chinh_sach.json; không đụng database (trừ đọc tên người).
import config from '../../config.js';
import { loi400, loi404, loi409 } from '../../lib/httpError.js';
import { ghiJsonAnToan, xepHang } from '../../lib/ghiFileJson.js';
import { gioVietNamHienTai, themDong, docTrang } from '../../lib/lichSuNoiDung.js';
import { docFileChinhSach, coSoDieu } from '../chinh_sach/chinhSach.xuLy.js';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { SO_DIEU_TOI_DA } from '../../constants/nghiepVu.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO VÀ DỮ LIỆU TRẢ VỀ
// ==========================================
const CAU_DA_DOI = 'Chính sách vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang.';

const traVe = (duLieu) => ({
  cac_dieu: coSoDieu(duLieu.cac_dieu),
  phien_ban: duLieu.phien_ban,
  cap_nhat_luc: duLieu.cap_nhat_luc,
});

// Điều số so phải có, không thì 404
function layDieu(cacDieu, so) {
  if (so > cacDieu.length) throw loi404();
  return cacDieu[so - 1];
}

// ==========================================
// DÙNG CHUNG: MỘT LẦN THAY ĐỔI (mục 24.5)
// Làm lần lượt trong hàng đợi của file chinh_sach.json. phien_ban khác số trong file thì 409, không ghi gì.
// lamViec sửa danh sách điều và trả chữ hành động cho lịch sử (hoặc báo 400, 404). Thành công: tăng phien_ban,
// cập nhật ngày, ghi file nội dung rồi ghi dòng lịch sử (kế hoạch câu K1), trả toàn bộ chính sách mới.
// ==========================================
function thayDoi(nguoiDung, phienBan, lamViec) {
  return xepHang(config.duongDanChinhSach, async () => {
    const duLieu = await docFileChinhSach();
    if (duLieu.phien_ban !== phienBan) throw loi409(CAU_DA_DOI);
    const hanhDong = lamViec(duLieu.cac_dieu);
    const moi = { phien_ban: phienBan + 1, cap_nhat_luc: gioVietNamHienTai(), cac_dieu: duLieu.cac_dieu };
    await ghiJsonAnToan(config.duongDanChinhSach, moi);
    await themDong(config.duongDanLichSuChinhSach, nguoiDung.id, hanhDong);
    return traVe(moi);
  });
}

// ==========================================
// CHỨC NĂNG: ĐỌC CHÍNH SÁCH (mục 24.5)
// Trả { cac_dieu: [{ so, ten, noi_dung }], phien_ban, cap_nhat_luc }.
// ==========================================
export async function doc() {
  return traVe(await docFileChinhSach());
}

// ==========================================
// CHỨC NĂNG: THÊM ĐIỀU (mục 24.3, 24.5)
// Thêm vào cuối. Đã có 50 điều thì 400 mã QUA_SO_DIEU.
// ==========================================
export function them(nguoiDung, { ten, noi_dung: noiDung, phien_ban: phienBan }) {
  return thayDoi(nguoiDung, phienBan, (cacDieu) => {
    if (cacDieu.length >= SO_DIEU_TOI_DA) throw loi400(SAI_CHUNG, { ma: 'QUA_SO_DIEU' });
    cacDieu.push({ ten, noi_dung: noiDung });
    return `Thêm Điều ${cacDieu.length}. ${ten}`;
  });
}

// ==========================================
// CHỨC NĂNG: SỬA ĐIỀU (mục 24.3, 24.5)
// Không có điều đó thì 404. Lịch sử ghi tên sau khi sửa.
// ==========================================
export function sua(nguoiDung, so, { ten, noi_dung: noiDung, phien_ban: phienBan }) {
  return thayDoi(nguoiDung, phienBan, (cacDieu) => {
    layDieu(cacDieu, so);
    cacDieu[so - 1] = { ten, noi_dung: noiDung };
    return `Sửa Điều ${so}. ${ten}`;
  });
}

// ==========================================
// CHỨC NĂNG: XÓA ĐIỀU (mục 24.3, 24.5)
// Không có điều đó thì 404; chỉ còn 1 điều thì 400 mã CON_MOT_DIEU. Các điều sau tự đánh lại số.
// ==========================================
export function xoa(nguoiDung, so, phienBan) {
  return thayDoi(nguoiDung, phienBan, (cacDieu) => {
    const dieu = layDieu(cacDieu, so);
    if (cacDieu.length === 1) throw loi400(SAI_CHUNG, { ma: 'CON_MOT_DIEU' });
    cacDieu.splice(so - 1, 1);
    return `Xóa Điều ${so}. ${dieu.ten}`;
  });
}

// ==========================================
// CHỨC NĂNG: ĐỔI THỨ TỰ (mục 24.3, 24.5)
// Đổi chỗ với điều ngay trên ("len") hoặc ngay dưới ("xuong"). Điều đầu không lên, điều cuối không xuống (400).
// ==========================================
export function doiThuTu(nguoiDung, so, { huong, phien_ban: phienBan }) {
  return thayDoi(nguoiDung, phienBan, (cacDieu) => {
    const dieu = layDieu(cacDieu, so);
    const soMoi = huong === 'len' ? so - 1 : so + 1;
    if (soMoi < 1 || soMoi > cacDieu.length) throw loi400(SAI_CHUNG);
    [cacDieu[so - 1], cacDieu[soMoi - 1]] = [cacDieu[soMoi - 1], dieu];
    return `Chuyển Điều ${so}. ${dieu.ten} ${huong === 'len' ? 'lên' : 'xuống'} Điều ${soMoi}`;
  });
}

// ==========================================
// CHỨC NĂNG: LỊCH SỬ THAY ĐỔI (mục 24.3, 24.5)
// Trả { tong, trang, lich_su: [{ thoi_diem, nguoi_thuc_hien, hanh_dong }] }, 20 dòng mỗi trang, mới nhất ở trên.
// ==========================================
export function lichSu(trang) {
  return docTrang(config.duongDanLichSuChinhSach, config.duongDanChinhSach, trang);
}
