// Luật của khu quản trị Banner (Phần 25): đọc danh sách, thêm, xóa banner trang chủ và lịch sử thay đổi.
// Danh sách nằm trong banner.json, ảnh trong luu_tru/anh_banner, lịch sử trong lich_su_banner.json; không đụng database
// (trừ đọc tên người). Banner nhận diện bằng tên file ảnh (uuid), không bằng số thứ tự (mục 25.4).
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import config from '../../config.js';
import logger from '../../lib/logger.js';
import { loi400, loi404, loi409 } from '../../lib/httpError.js';
import { loaiFile } from '../../lib/loaiFile.js';
import { ghiJsonAnToan, xepHang } from '../../lib/ghiFileJson.js';
import { themDong, docTrang } from '../../lib/lichSuNoiDung.js';
import { docFileBanner, locBannerHopLe } from '../trang_chu/trangChu.xuLy.js';
import { MAU_TEN_ANH } from '../lay_anh/layAnh.nhanYeuCau.js';
import { ANH_SAI } from '../ho_so/hoSo.xuLy.js';
import { oMoTaBanner } from './quanTriBanner.kiemTra.js';
import { SO_BANNER_TOI_THIEU, SO_BANNER_TOI_DA } from '../../constants/nghiepVu.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO VÀ DỮ LIỆU TRẢ VỀ
// ==========================================
const CAU_DA_DOI = 'Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng tải lại trang.';
const DUONG_DAN_BANNER_MOI = '/khoa-hoc';

const traVe = (hopLe) => ({
  cac_banner: hopLe.map((b) => ({
    ten_anh: path.basename(b.anh),
    anh: `/api/anh/${b.anh}`,
    chu_thay_the: b.chu_thay_the,
  })),
  so_toi_thieu: SO_BANNER_TOI_THIEU,
  so_toi_da: SO_BANNER_TOI_DA,
});

// ==========================================
// DÙNG CHUNG: MỘT LẦN THAY ĐỔI (mục 25.5)
// Làm lần lượt trong hàng đợi của file banner.json (đọc, kiểm số banner, ghi file, ghi lịch sử trong cùng một lượt).
// banner.json hỏng thì đọc báo lỗi, bộ xử lý lỗi trả 500, không ghi gì.
// ==========================================
function thayDoi(viec) {
  return xepHang(config.duongDanBanner, async () => {
    const duLieu = await docFileBanner();
    return viec(duLieu, locBannerHopLe(duLieu.cac_banner));
  });
}

// ==========================================
// CHỨC NĂNG: ĐỌC DANH SÁCH BANNER (mục 25.5)
// Các banner hợp lệ theo thứ tự trang chủ đang hiện; mục sai trong file không hiện (như Phần 9).
// ==========================================
export async function doc() {
  const { cac_banner: cacBanner } = await docFileBanner();
  return traVe(locBannerHopLe(cacBanner));
}

// ==========================================
// CHỨC NĂNG: THÊM BANNER (mục 25.3, 25.4, 25.5)
// Báo "Vui lòng chọn ảnh", "Ảnh phải là jpg hoặc png, tối đa 2MB", "Vui lòng nhập mô tả ảnh", "Nội dung quá dài."
// dưới ô; đã có 5 banner thì 400 mã QUA_SO_BANNER. Banner mới đứng cuối, mở /khoa-hoc.
// ==========================================
export async function them(nguoiDung, file, chuThayThe) {
  // ==========================================
  // BƯỚC 1: KIỂM ẢNH VÀ MÔ TẢ
  // Ảnh đã chặn quá 2MB ở bước nhận file; ở đây kiểm có file và loại thật theo byte đầu.
  // ==========================================
  const cacO = {};
  const loai = file ? loaiFile(file.buffer) : null;
  if (!file) cacO.anh = 'Vui lòng chọn ảnh';
  else if (loai !== 'jpg' && loai !== 'png') cacO.anh = ANH_SAI;
  const moTa = oMoTaBanner.safeParse(chuThayThe);
  if (!moTa.success) cacO.chu_thay_the = moTa.error.issues[0].message;
  if (Object.keys(cacO).length > 0) throw loi400(Object.values(cacO)[0], { cacO });

  return thayDoi(async (duLieu, hopLe) => {
    // ==========================================
    // BƯỚC 2: KIỂM SỐ BANNER RỒI MỚI LƯU ẢNH
    // Lưu ảnh sau khi kiểm để yêu cầu bị từ chối không để lại file.
    // ==========================================
    if (hopLe.length >= SO_BANNER_TOI_DA) throw loi400('Chỉ được có tối đa 5 banner.', { ma: 'QUA_SO_BANNER' });
    const duongDanAnh = `anh_banner/${randomUUID()}.${loai}`;
    const fileAnh = path.join(config.thuMucLuuTru, duongDanAnh);
    await fs.writeFile(fileAnh, file.buffer);

    // ==========================================
    // BƯỚC 3: GHI BANNER.JSON (ghi lỗi thì xóa ảnh vừa lưu, không ghi lịch sử)
    // Mục sai trong file được giữ nguyên.
    // ==========================================
    const moi = {
      anh: duongDanAnh,
      duong_dan: DUONG_DAN_BANNER_MOI,
      thu_tu: hopLe.length > 0 ? hopLe[hopLe.length - 1].thu_tu + 1 : 1,
      chu_thay_the: moTa.data,
    };
    duLieu.cac_banner.push(moi);
    try {
      await ghiJsonAnToan(config.duongDanBanner, duLieu);
    } catch (loi) {
      await fs.rm(fileAnh, { force: true });
      throw loi;
    }

    // ==========================================
    // BƯỚC 4: GHI LỊCH SỬ, TRẢ DANH SÁCH MỚI
    // ==========================================
    await themDong(config.duongDanLichSuBanner, nguoiDung.id, `Thêm Banner ${hopLe.length + 1}: ${moTa.data}`);
    return traVe([...hopLe, moi]);
  });
}

// ==========================================
// CHỨC NĂNG: XÓA BANNER (mục 25.3, 25.4, 25.5)
// Tên sai mẫu thì 404; không còn banner đó thì 409 "Danh sách banner vừa được quản trị viên khác thay đổi. Vui lòng
// tải lại trang."; chỉ còn 1 banner thì 400 mã CON_MOT_BANNER. Ghi banner.json trước, xóa hẳn file ảnh sau.
// ==========================================
export function xoa(nguoiDung, tenAnh) {
  if (!MAU_TEN_ANH.test(tenAnh)) throw loi404();
  const duongDanAnh = `anh_banner/${tenAnh}`;

  return thayDoi(async (duLieu, hopLe) => {
    const viTri = hopLe.findIndex((b) => b.anh === duongDanAnh);
    if (viTri < 0) throw loi409(CAU_DA_DOI);
    if (hopLe.length <= SO_BANNER_TOI_THIEU) {
      throw loi400('Phải còn ít nhất 1 banner.', { ma: 'CON_MOT_BANNER' });
    }
    const bannerXoa = hopLe[viTri];
    duLieu.cac_banner = duLieu.cac_banner.filter((b) => b !== bannerXoa.goc);
    await ghiJsonAnToan(config.duongDanBanner, duLieu);

    // Xóa file lỗi thì chỉ ghi nhật ký, việc xóa banner vẫn thành công
    try {
      await fs.rm(path.join(config.thuMucLuuTru, duongDanAnh), { force: true });
    } catch (loi) {
      logger.error(`Không xóa được ảnh banner ${tenAnh}`, loi.message);
    }

    await themDong(config.duongDanLichSuBanner, nguoiDung.id, `Xóa Banner ${viTri + 1}: ${bannerXoa.chu_thay_the}`);
    return traVe(hopLe.filter((b) => b !== bannerXoa));
  });
}

// ==========================================
// CHỨC NĂNG: LỊCH SỬ THAY ĐỔI (mục 25.3, 25.5)
// Trả { tong, trang, lich_su: [{ thoi_diem, nguoi_thuc_hien, hanh_dong }] }, 20 dòng mỗi trang, mới nhất ở trên.
// ==========================================
export function lichSu(trang) {
  return docTrang(config.duongDanLichSuBanner, config.duongDanBanner, trang);
}
