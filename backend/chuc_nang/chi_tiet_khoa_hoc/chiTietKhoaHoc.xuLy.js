// Luật của trang chi tiết khóa học (Phần 11): ai xem được khóa nào, vai trò người xem, dữ liệu từng khối,
// và hộp xem câu hỏi trắc nghiệm của chủ khóa, admin.
import config from '../../config.js';
import { VAI_TRO } from '../../constants/vaiTro.js';
import { TRANG_THAI_KHOA_HOC, LOAI_BAI_HOC } from '../../constants/trangThai.js';
import { SO_DANH_GIA_DAU_TIEN, SO_KHOA_CUNG_DANH_MUC } from '../../constants/nghiepVu.js';
import { loi404 } from '../../lib/httpError.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as baiHocRepo from '../../repositories/baiHocRepository.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';
import * as gioHangRepo from '../../repositories/gioHangRepository.js';
import * as tienDoHocRepo from '../../repositories/tienDoHocRepository.js';
import * as danhGiaRepo from '../../repositories/danhGiaRepository.js';
import * as baoCaoKhoaHocRepo from '../../repositories/baoCaoKhoaHocRepository.js';

// Vai trò người xem đối với khóa (mục 11.6)
export const VAI_TRO_NGUOI_XEM = Object.freeze({
  KHACH: 'khach',
  HOC_VIEN_CHUA_MUA: 'hoc_vien_chua_mua',
  HOC_VIEN_CO_QUYEN_HOC: 'hoc_vien_co_quyen_hoc',
  CHU_KHOA: 'chu_khoa',
  NGUOI_CUNG_CAP_KHAC: 'nguoi_cung_cap_khac',
  ADMIN: 'admin',
});
const V = VAI_TRO_NGUOI_XEM;
const { DANG_BAN, BI_AN, BI_GO_VINH_VIEN } = TRANG_THAI_KHOA_HOC;

// ==========================================
// DÙNG CHUNG: VAI TRÒ NGƯỜI XEM
// Học viên tạm xếp "chưa mua"; daMua cho biết đã mua (Phần chung C5) để xét quyền xem ở bước sau.
// ==========================================
async function xetNguoiXem(khoa, nguoiDung) {
  if (!nguoiDung) return { vaiTro: V.KHACH, daMua: false };
  if (nguoiDung.vai_tro === VAI_TRO.ADMIN) return { vaiTro: V.ADMIN, daMua: false };
  if (nguoiDung.vai_tro === VAI_TRO.NGUOI_CUNG_CAP) {
    const laChu = nguoiDung.id_nguoi_cung_cap === khoa.id_nguoi_cung_cap;
    return { vaiTro: laChu ? V.CHU_KHOA : V.NGUOI_CUNG_CAP_KHAC, daMua: false };
  }
  const daMua = await donHangRepo.hocVienDaMuaKhoa(nguoiDung.id_hoc_vien, khoa.id);
  return { vaiTro: V.HOC_VIEN_CHUA_MUA, daMua };
}

// ==========================================
// DÙNG CHUNG: AI XEM ĐƯỢC KHÓA (mục 11.4; trang học Phần 14 dùng lại)
// Khóa đã xóa: không ai xem được, kể cả admin. Người cung cấp bị khóa tài khoản: admin xem, học viên đã mua thấy
// "không khả dụng". Bị gỡ: admin và chủ khóa xem, học viên đã mua thấy "không khả dụng". Bị ẩn: admin, chủ khóa,
// học viên đã mua xem. Người khác 404. Trả { khoa, vaiTro, khongKhaDung }.
// ==========================================
export async function xetXemKhoa(idKhoaHoc, nguoiDung) {
  const khoa = await khoaHocRepo.timChiTiet(idKhoaHoc);
  if (!khoa || khoa.da_xoa) throw loi404();
  let { vaiTro, daMua } = await xetNguoiXem(khoa, nguoiDung);
  const laAdmin = vaiTro === V.ADMIN;
  const laChu = vaiTro === V.CHU_KHOA;

  if (khoa.nguoi_cung_cap_bi_khoa || khoa.trang_thai === BI_GO_VINH_VIEN) {
    const duocXem = laAdmin || (laChu && !khoa.nguoi_cung_cap_bi_khoa);
    if (!duocXem) {
      if (daMua) return { khoa, vaiTro, khongKhaDung: true };
      throw loi404();
    }
  } else if (khoa.trang_thai === BI_AN && !(laAdmin || laChu || daMua)) {
    throw loi404();
  }
  // Tới đây khóa không bị gỡ và người cung cấp không bị khóa, nên học viên đã mua là có quyền học (Phần chung C5)
  if (daMua) vaiTro = V.HOC_VIEN_CO_QUYEN_HOC;
  return { khoa, vaiTro, khongKhaDung: false };
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT KHÓA HỌC (Phần 11 mục 11.3, 11.4, 11.6)
// Trả dữ liệu trang theo người xem. Không được xem thì 404; học viên đã mua khóa bị gỡ vĩnh viễn hoặc khóa của
// người cung cấp bị khóa tài khoản thì trả { khong_kha_dung: true }.
// ==========================================
export async function layChiTiet(idKhoaHoc, nguoiDung) {
  // ==========================================
  // BƯỚC 1: TÌM KHÓA VÀ XÉT QUYỀN XEM (mục 11.4)
  // ==========================================
  const { khoa, vaiTro, khongKhaDung } = await xetXemKhoa(idKhoaHoc, nguoiDung);
  if (khongKhaDung) return { khong_kha_dung: true };
  const laHocVien = vaiTro === V.HOC_VIEN_CHUA_MUA || vaiTro === V.HOC_VIEN_CO_QUYEN_HOC;

  // ==========================================
  // BƯỚC 2: LẤY DỮ LIỆU CÁC KHỐI CÙNG LÚC
  // Khối cùng danh mục: lấy 5 khóa nhiều học viên nhất rồi bỏ khóa đang xem, giữ 4 (kế hoạch câu K8).
  // ==========================================
  // Đánh giá của tôi và các mục đang có phiếu chờ chỉ học viên có quyền học mới có (Phần 16 mục 16.5, 16.7)
  const idHocVien = laHocVien ? nguoiDung.id_hoc_vien : null;
  const coQuyenHoc = vaiTro === V.HOC_VIEN_CO_QUYEN_HOC;
  const [cacBai, coTrongGio, tienDo, thongKe, danhGiaDau, cungDanhMuc, cuaToi, baoCaoCho] = await Promise.all([
    baiHocRepo.layTheoKhoa(khoa.id),
    laHocVien ? gioHangRepo.coTrongGio(idHocVien, khoa.id) : false,
    coQuyenHoc ? tienDoHocRepo.layTheoKhoa(idHocVien, khoa.id) : null,
    danhGiaRepo.thongKeKhoa(khoa.id),
    danhGiaRepo.layDanhSachHopLe(khoa.id, 0, SO_DANH_GIA_DAU_TIEN, idHocVien),
    khoaHocRepo.layTheKhoaHoc({
      boLoc: { danhMuc: [khoa.id_danh_muc] },
      sapXep: 'nhieu-hoc-vien',
      soKhoa: SO_KHOA_CUNG_DANH_MUC + 1,
      idHocVien,
      idNguoiCungCap: nguoiDung?.id_nguoi_cung_cap ?? null,
    }),
    coQuyenHoc ? danhGiaRepo.layCuaHocVien(idHocVien, khoa.id) : null,
    coQuyenHoc ? baoCaoKhoaHocRepo.layMucDangCho(idHocVien, khoa.id) : null,
  ]);
  const idsTracNghiem = cacBai.filter((b) => b.loai === LOAI_BAI_HOC.TRAC_NGHIEM).map((b) => b.id);
  const soCau = new Map((await baiHocRepo.demCauHoi(idsTracNghiem)).map((d) => [d.id_bai_hoc, d.so_cau]));

  // ==========================================
  // BƯỚC 3: GHÉP KẾT QUẢ
  // Bài không kèm đường dẫn file. Tiến độ chỉ có với học viên có quyền học: phần trăm = số bài chưa xóa đã học xong
  // chia tổng số bài chưa xóa, làm tròn xuống (Phần 14 mục 14.5). Link chia sẻ chỉ khi khóa 'Đang bán': khách link
  // thường, học viên và người cung cấp khác kèm mã của chính mình, chủ khóa và admin không có.
  // ==========================================
  return {
    vai_tro_nguoi_xem: vaiTro,
    khoa_hoc: {
      id: khoa.id,
      ten_khoa_hoc: khoa.ten_khoa_hoc,
      mo_ta: khoa.mo_ta,
      anh_bia: khoa.anh_bia,
      gia_ban: khoa.gia_ban,
      hoc_duoc_gi: khoa.hoc_duoc_gi,
      yeu_cau: khoa.yeu_cau,
      danh_cho_ai: khoa.danh_cho_ai,
      trang_thai: khoa.trang_thai,
      id_danh_muc: khoa.id_danh_muc,
      ten_danh_muc: khoa.ten_danh_muc,
      ho_ten_nguoi_cung_cap: khoa.ho_ten_nguoi_cung_cap,
      so_bai: khoa.so_bai,
      so_hoc_vien: khoa.so_hoc_vien,
    },
    bai_hoc: cacBai.map((b) => ({
      id: b.id,
      so_thu_tu: b.so_thu_tu,
      ten_bai_hoc: b.ten_bai_hoc,
      loai: b.loai,
      thoi_luong: b.thoi_luong,
      thoi_gian_lam_bai: b.thoi_gian_lam_bai,
      so_cau: b.loai === LOAI_BAI_HOC.TRAC_NGHIEM ? (soCau.get(b.id) ?? 0) : null,
    })),
    co_trong_gio: coTrongGio,
    tien_do: tienDo && tinhTienDo(tienDo, cacBai.length),
    link_chia_se: taoLinkChiaSe(khoa, vaiTro, nguoiDung),
    // cua_toi: đánh giá của học viên có quyền học, kể cả đã bị ẩn (bi_an), chưa có thì null (Phần 16 mục 16.5)
    danh_gia: { ...thongKe, danh_sach: danhGiaDau, cua_toi: cuaToi },
    // Các mục học viên có quyền học đang có phiếu chờ: { gioi_thieu, bai: [id] }; người xem khác null (mục 16.7)
    bao_cao_cho: baoCaoCho,
    khoa_cung_danh_muc: cungDanhMuc.filter((k) => k.id !== khoa.id).slice(0, SO_KHOA_CUNG_DANH_MUC),
  };
}

// ==========================================
// DÙNG CHUNG: TIẾN ĐỘ VÀ LINK CHIA SẺ (tinhTienDo dùng lại ở trang học, Phần 14)
// ==========================================
export function tinhTienDo(cacDong, tongBai) {
  const baiDaXong = cacDong.filter((d) => d.da_hoc_xong === 1).map((d) => d.id_bai_hoc);
  const diemCaoNhat = {};
  for (const d of cacDong) if (d.diem_cao_nhat !== null) diemCaoNhat[d.id_bai_hoc] = Number(d.diem_cao_nhat);
  return {
    bai_da_xong: baiDaXong,
    diem_cao_nhat: diemCaoNhat,
    so_bai_xong: baiDaXong.length,
    phan_tram: tongBai === 0 ? 0 : Math.floor((baiDaXong.length * 100) / tongBai),
  };
}

function taoLinkChiaSe(khoa, vaiTro, nguoiDung) {
  if (khoa.trang_thai !== DANG_BAN || vaiTro === V.CHU_KHOA || vaiTro === V.ADMIN) return null;
  const link = `${config.clientOrigin}/khoa-hoc/${khoa.id}`;
  return vaiTro === V.KHACH ? link : `${link}?ref=${nguoiDung.ma_gioi_thieu}`;
}

// ==========================================
// CHỨC NĂNG: XEM CÂU HỎI BÀI TRẮC NGHIỆM (Phần 11 mục 11.3, 11.6)
// Chỉ chủ khóa và admin (đường đã chặn vai trò khác). Khóa đã xóa, không phải khóa của mình, bài đã xóa, bài không
// thuộc khóa hoặc không phải trắc nghiệm: 404. Chủ khóa của khóa bị gỡ vĩnh viễn: 404 (kế hoạch câu N1).
// ==========================================
export async function layTracNghiemXem(idKhoaHoc, idBai, nguoiDung) {
  const khoa = await khoaHocRepo.timChiTiet(idKhoaHoc);
  if (!khoa || khoa.da_xoa) throw loi404();
  if (nguoiDung.vai_tro === VAI_TRO.NGUOI_CUNG_CAP) {
    const laChu = nguoiDung.id_nguoi_cung_cap === khoa.id_nguoi_cung_cap;
    if (!laChu || khoa.trang_thai === BI_GO_VINH_VIEN) throw loi404();
  }
  const bai = (await baiHocRepo.layTheoKhoa(khoa.id)).find((b) => b.id === idBai);
  if (!bai || bai.loai !== LOAI_BAI_HOC.TRAC_NGHIEM) throw loi404();
  const cauHoi = await baiHocRepo.layCauHoi([bai.id]);
  return {
    so_thu_tu: bai.so_thu_tu,
    ten_bai_hoc: bai.ten_bai_hoc,
    thoi_gian_lam_bai: bai.thoi_gian_lam_bai,
    cau_hoi: cauHoi.map((c) => ({
      so_thu_tu: c.so_thu_tu,
      noi_dung: c.noi_dung,
      lua_chon_a: c.lua_chon_a,
      lua_chon_b: c.lua_chon_b,
      lua_chon_c: c.lua_chon_c,
      lua_chon_d: c.lua_chon_d,
      dap_an_dung: c.dap_an_dung,
    })),
  };
}
