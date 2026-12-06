// Luật của khu quản trị khóa học (Phần 19): danh sách, chi tiết, admin xem bài, ẩn, gỡ vĩnh viễn, lịch sử thay đổi và
// file cũ trong kho lưu trữ. Hàm gỡ vĩnh viễn trong giao dịch dùng chung cho Phần 21 (khóa tài khoản người cung cấp).
import path from 'node:path';
import { withTransaction } from '../../database/db.js';
import { loi400, loi404, loi409 } from '../../lib/httpError.js';
import {
  TRANG_THAI_KHOA_HOC,
  BI_AN_BOI,
  LOAI_BAI_HOC,
  LOAI_THONG_BAO,
  BIEN_PHAP_BAO_CAO_KHOA_HOC,
  HANH_DONG_LICH_SU as HANH_DONG,
} from '../../constants/trangThai.js';
import { SO_DONG_QUAN_TRI_MOI_TRANG as SO_DONG } from '../../constants/nghiepVu.js';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { taoThongBao, cauAdminAnKhoa, cauGoKhoa } from '../thong_bao/thongBao.xuLy.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as baiHocRepo from '../../repositories/baiHocRepository.js';
import * as baoCaoKhoaHocRepo from '../../repositories/baoCaoKhoaHocRepository.js';
import * as lichSuKhoaHocRepo from '../../repositories/lichSuKhoaHocRepository.js';

const { DANG_BAN, BI_AN, BI_GO_VINH_VIEN } = TRANG_THAI_KHOA_HOC;

// ==========================================
// DÙNG CHUNG: CÂU BÁO
// ==========================================
const loiTrangThai = () => loi409('Trạng thái khóa học vừa thay đổi, vui lòng tải lại trang.', { ma: 'TRANG_THAI_DA_DOI' });

// ==========================================
// DÙNG CHUNG: CHỮ TRẠNG THÁI VÀ NÚT ĐƯỢC BẤM
// Chữ trạng thái theo Phần chung C11, ghi vào giá trị cũ, mới của lịch sử. Nút theo bảng mục 19.4: ẩn được khi đang
// bán hoặc tự ẩn (ẩn đè); gỡ được khi chưa bị gỡ.
// ==========================================
const CHU_BI_AN_BOI = {
  [BI_AN_BOI.TU_AN]: 'tự ẩn',
  [BI_AN_BOI.ADMIN_AN]: 'admin ẩn',
  [BI_AN_BOI.HE_THONG_KHOA_TAI_KHOAN]: 'hệ thống - khóa tài khoản',
};
export const chuTrangThai = (trangThai, biAnBoi) =>
  trangThai === BI_AN ? `Bị ẩn (${CHU_BI_AN_BOI[biAnBoi]})` : trangThai;

const anDuoc = (khoa) => khoa.trang_thai === DANG_BAN || khoa.bi_an_boi === BI_AN_BOI.TU_AN;
const goDuoc = (khoa) => khoa.trang_thai !== BI_GO_VINH_VIEN;

// ==========================================
// CHỨC NĂNG: DANH SÁCH KHÓA HỌC (mục 19.3)
// Khóa chưa xóa, mới nhất ở trên, 20 dòng mỗi trang, kèm số đếm của bốn lựa chọn lọc và tổng của lựa chọn đang xem.
// ==========================================
const LOC = { 'tat-ca': null, 'dang-ban': DANG_BAN, 'bi-an': BI_AN, 'bi-go': BI_GO_VINH_VIEN };

export async function danhSach(trangThai, trang) {
  const [soDem, cacKhoa] = await Promise.all([
    khoaHocRepo.demQuanTri(),
    khoaHocRepo.layTrangQuanTri(LOC[trangThai], SO_DONG, (trang - 1) * SO_DONG),
  ]);
  return { so_dem: soDem, tong: soDem[trangThai.replace('-', '_')], trang, khoa_hoc: cacKhoa };
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT KHÓA HỌC CHO ADMIN (mục 19.4)
// Thông tin khóa, bài chưa xóa (không có đường dẫn file, mã băm), trạng thái, lý do, người xử lý (người đã ẩn hoặc gỡ,
// null nếu không có), số dòng lịch sử. Khóa đã xóa: 404.
// ==========================================
export async function chiTiet(idKhoaHoc) {
  const khoa = await khoaHocRepo.timChoQuanTri(idKhoaHoc);
  if (!khoa) throw loi404();
  const cacBai = await baiHocRepo.layTheoKhoa(idKhoaHoc);
  const [demCau, soDongLichSu, nguoiXuLy] = await Promise.all([
    baiHocRepo.demCauHoi(cacBai.filter((b) => b.loai === LOAI_BAI_HOC.TRAC_NGHIEM).map((b) => b.id)),
    lichSuKhoaHocRepo.demTheoKhoa(idKhoaHoc),
    lichSuKhoaHocRepo.timNguoiXuLy(idKhoaHoc),
  ]);
  const soCau = new Map(demCau.map((d) => [d.id_bai_hoc, d.so_cau]));
  const { id_nguoi_cung_cap: _ncc, ...thongTin } = khoa;
  return {
    ...thongTin,
    nguoi_xu_ly: nguoiXuLy,
    so_dong_lich_su: soDongLichSu,
    bai_hoc: cacBai.map((b) => ({
      id: b.id,
      so_thu_tu: b.so_thu_tu,
      ten_bai_hoc: b.ten_bai_hoc,
      loai: b.loai,
      ten_file: b.ten_file,
      dung_luong: b.dung_luong,
      thoi_luong: b.thoi_luong,
      thoi_gian_lam_bai: b.thoi_gian_lam_bai,
      so_cau: b.loai === LOAI_BAI_HOC.TRAC_NGHIEM ? (soCau.get(b.id) ?? 0) : null,
    })),
  };
}

// ==========================================
// CHỨC NĂNG: ADMIN XEM BÀI (mục 19.4, 19.8)
// Bài chưa xóa của khóa chưa xóa, ở mọi trạng thái khóa (kể cả bị gỡ vĩnh viễn). Không có hoặc sai loại: 404.
// Video và tài liệu trả đường dẫn trong luu_tru để nhanYeuCau gửi file; trắc nghiệm trả câu hỏi kèm đáp án đúng.
// ==========================================
async function baiChoAdmin(idBai, loai) {
  const bai = await baiHocRepo.timChoQuanTri(idBai);
  if (!bai || bai.loai !== loai) throw loi404();
  return bai;
}

export async function layFileBai(idBai, loai) {
  return (await baiChoAdmin(idBai, loai)).duong_dan_file;
}

export async function layTracNghiem(idBai) {
  const bai = await baiChoAdmin(idBai, LOAI_BAI_HOC.TRAC_NGHIEM);
  const cauHoi = await baiHocRepo.layCauHoi([bai.id]);
  return {
    id: bai.id,
    so_thu_tu: bai.so_thu_tu,
    ten_bai_hoc: bai.ten_bai_hoc,
    thoi_gian_lam_bai: bai.thoi_gian_lam_bai,
    cau_hoi: cauHoi.map(({ id_bai_hoc: _id, ...c }) => c),
  };
}

// ==========================================
// DÙNG CHUNG: GỠ VĨNH VIỄN TRONG GIAO DỊCH ĐANG MỞ (mục 19.5; Phần 21 gọi lại khi khóa tài khoản ở lần ẩn thứ hai)
// ketNoi là kết nối của giao dịch đã khóa dòng khóa học. khoa: { id, id_nguoi_cung_cap, ten_khoa_hoc }.
// Đổi trạng thái, mọi bài (kể cả đã xóa) không còn chặn mã băm, ghi một dòng lịch sử, tạo thông báo gỡ, đổi phiếu báo
// cáo sang 'Gỡ vĩnh viễn'. File để nguyên chỗ cũ. phieu: { idQuanTriVien, muc } (muc null khi không mở từ báo cáo).
// ==========================================
export async function goVinhVienTrongGiaoDich(ketNoi, khoa, { lyDo, idNguoiDung, hanhDong, giaTriCu, phieu }) {
  await khoaHocRepo.capNhat(khoa.id, { trang_thai: BI_GO_VINH_VIEN, bi_an_boi: null, ly_do_an: lyDo }, ketNoi);
  await baiHocRepo.datKhongChanMaBam(khoa.id, ketNoi);
  await lichSuKhoaHocRepo.ghiLichSu(
    [{ idKhoaHoc: khoa.id, idNguoiDung, hanhDong, giaTriCu, giaTriMoi: BI_GO_VINH_VIEN, ghiChu: lyDo }],
    ketNoi,
  );
  await taoThongBao(
    ketNoi,
    khoa.id_nguoi_cung_cap,
    LOAI_THONG_BAO.KHOA_HOC_BI_GO_VINH_VIEN,
    { idKhoaHoc: khoa.id },
    cauGoKhoa(khoa.ten_khoa_hoc, lyDo),
  );
  await baoCaoKhoaHocRepo.doiKetQuaKhiXuLyKhoa(ketNoi, {
    idKhoaHoc: khoa.id,
    bienPhap: BIEN_PHAP_BAO_CAO_KHOA_HOC.GO_VINH_VIEN,
    ...phieu,
  });
}

// ==========================================
// CHỨC NĂNG: ẨN KHÓA HỌC VÀ GỠ VĨNH VIỄN (mục 19.5, 19.6)
// Mọi việc trong một giao dịch, lỗi ở bước nào cũng hủy hết. Trạng thái không cho phép theo bảng 19.4 hoặc khác lúc admin
// mở trang (kế hoạch câu N1): 409 "Trạng thái khóa học vừa thay đổi, vui lòng tải lại trang.". Trả trạng thái mới.
// ==========================================
export const anKhoa = (nguoiDung, idKhoaHoc, duLieu) => xuLyKhoa(nguoiDung, idKhoaHoc, duLieu, true);
export const goKhoa = (nguoiDung, idKhoaHoc, duLieu) => xuLyKhoa(nguoiDung, idKhoaHoc, duLieu, false);

async function xuLyKhoa(nguoiDung, idKhoaHoc, { ly_do: lyDo, muc, trang_thai_luc_mo: lucMo }, laAn) {
  return withTransaction(async (conn) => {
    // ==========================================
    // BƯỚC 1: KHÓA DÒNG VÀ KIỂM TRẠNG THÁI
    // Admin khác hoặc người cung cấp đang làm cùng khóa thì phải chờ bên kia xong rồi mới đọc được trạng thái mới.
    // ==========================================
    const khoa = await khoaHocRepo.timChoQuanTri(idKhoaHoc, conn, true);
    if (!khoa) throw loi404();
    const khacLucMo = khoa.trang_thai !== lucMo.trang_thai || khoa.bi_an_boi !== lucMo.bi_an_boi;
    if (khacLucMo || !(laAn ? anDuoc(khoa) : goDuoc(khoa))) throw loiTrangThai();

    // ==========================================
    // BƯỚC 2: MỤC MỞ TỪ TRANG BÁO CÁO (mục 19.6)
    // "bai-<id>" phải là bài (kể cả đã xóa) của khóa này, sai thì 400 và không đổi gì (kế hoạch câu K5).
    // ==========================================
    let mucBaoCao = null;
    if (muc === 'gioi-thieu') mucBaoCao = { idKhoaHoc };
    else if (muc) {
      const idBaiHoc = Number(muc.slice('bai-'.length));
      if (!(await baiHocRepo.thuocKhoa(idBaiHoc, idKhoaHoc, conn))) throw loi400(SAI_CHUNG);
      mucBaoCao = { idBaiHoc };
    }
    const phieu = { idQuanTriVien: nguoiDung.id_quan_tri_vien, muc: mucBaoCao };
    const chuCu = chuTrangThai(khoa.trang_thai, khoa.bi_an_boi);

    // ==========================================
    // BƯỚC 3: GỠ VĨNH VIỄN DO ADMIN BẤM
    // ==========================================
    const go = (hanhDong, giaTriCu) =>
      goVinhVienTrongGiaoDich(conn, khoa, { lyDo, idNguoiDung: nguoiDung.id, hanhDong, giaTriCu, phieu });
    if (!laAn) {
      await go(HANH_DONG.QUAN_TRI_VIEN_GO_VINH_VIEN, chuCu);
      return { trang_thai: BI_GO_VINH_VIEN, bi_an_boi: null };
    }

    // ==========================================
    // BƯỚC 4: ẨN
    // Đếm lần ẩn trong lịch sử sau khi đã khóa dòng (Phần chung C15). Chưa có lần nào: ẩn, thông báo ẩn, phiếu 'Ẩn khóa'.
    // Đã có: lần thứ hai, ghi dòng ẩn rồi gỡ vĩnh viễn ('Hệ thống gỡ vĩnh viễn'), chỉ một thông báo gỡ.
    // ==========================================
    const lanAnTruoc = await lichSuKhoaHocRepo.demLanAn(idKhoaHoc, conn);
    const chuAdminAn = chuTrangThai(BI_AN, BI_AN_BOI.ADMIN_AN);
    await lichSuKhoaHocRepo.ghiLichSu(
      [
        {
          idKhoaHoc,
          idNguoiDung: nguoiDung.id,
          hanhDong: HANH_DONG.QUAN_TRI_VIEN_AN_KHOA,
          giaTriCu: chuCu,
          giaTriMoi: chuAdminAn,
          ghiChu: lyDo,
        },
      ],
      conn,
    );
    if (lanAnTruoc > 0) {
      await go(HANH_DONG.HE_THONG_GO_VINH_VIEN, chuAdminAn);
      return { trang_thai: BI_GO_VINH_VIEN, bi_an_boi: null };
    }
    await khoaHocRepo.capNhat(idKhoaHoc, { trang_thai: BI_AN, bi_an_boi: BI_AN_BOI.ADMIN_AN, ly_do_an: lyDo }, conn);
    await taoThongBao(
      conn,
      khoa.id_nguoi_cung_cap,
      LOAI_THONG_BAO.KHOA_HOC_BI_AN,
      { idKhoaHoc },
      cauAdminAnKhoa(khoa.ten_khoa_hoc, lyDo),
    );
    await baoCaoKhoaHocRepo.doiKetQuaKhiXuLyKhoa(conn, {
      idKhoaHoc,
      bienPhap: BIEN_PHAP_BAO_CAO_KHOA_HOC.AN_KHOA,
      ...phieu,
    });
    return { trang_thai: BI_AN, bi_an_boi: BI_AN_BOI.ADMIN_AN };
  });
}

// ==========================================
// CHỨC NĂNG: LỊCH SỬ THAY ĐỔI (mục 19.7)
// 20 dòng mỗi trang, mới nhất ở trên. Hành động là noi_dung_thay_doi, không có thì hanh_dong. Không trả đường dẫn kho,
// chỉ cho biết có file cũ và loại file để trang chọn khung xem (kế hoạch câu K6). Khóa đã xóa: 404.
// ==========================================
const LOAI_THEO_DUOI = { '.mp4': 'video', '.pdf': 'tai_lieu', '.jpg': 'anh', '.jpeg': 'anh', '.png': 'anh' };

export async function lichSu(idKhoaHoc, trang) {
  if (!(await khoaHocRepo.timChoQuanTri(idKhoaHoc))) throw loi404();
  const [tong, cacDong] = await Promise.all([
    lichSuKhoaHocRepo.demTheoKhoa(idKhoaHoc),
    lichSuKhoaHocRepo.layTrang(idKhoaHoc, SO_DONG, (trang - 1) * SO_DONG),
  ]);
  return {
    tong,
    trang,
    lich_su: cacDong.map((d) => ({
      id: d.id,
      ngay_tao: d.ngay_tao,
      nguoi_thuc_hien: d.nguoi_thuc_hien,
      hanh_dong: d.noi_dung_thay_doi ?? d.hanh_dong,
      gia_tri_cu: d.gia_tri_cu,
      gia_tri_moi: d.gia_tri_moi,
      ghi_chu: d.ghi_chu,
      co_file_cu: d.duong_dan_file_cu !== null,
      loai_file_cu: d.duong_dan_file_cu ? (LOAI_THEO_DUOI[path.extname(d.duong_dan_file_cu).toLowerCase()] ?? null) : null,
    })),
  };
}

// ==========================================
// CHỨC NĂNG: FILE CŨ CỦA MỘT DÒNG LỊCH SỬ (mục 19.7, 19.8)
// Chỉ lấy đường dẫn từ database theo id dòng, không nhận đường dẫn từ trình duyệt. Đường dẫn phải là file trong kho lưu
// trữ (kho_luu_tru/<uuid>.<đuôi>, Phần 8). Không có dòng, không có file, khóa đã xóa: 404.
// ==========================================
const DUONG_DAN_KHO = /^kho_luu_tru\/[0-9a-f-]{36}\.[a-z0-9]+$/i;

export async function layFileCu(idDong) {
  const duongDan = await lichSuKhoaHocRepo.timFileCu(idDong);
  if (!duongDan || !DUONG_DAN_KHO.test(duongDan)) throw loi404();
  return duongDan;
}
