// Luật quản lý khóa học của người cung cấp (Phần 8 mục 8.4, 8.5): danh sách khóa, chi tiết để sửa, đăng thay đổi,
// tự ẩn, đăng lại, xóa khóa. Dùng lại phần file tạm và danh mục của Phần 7 (tao_khoa_hoc).
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import config from '../../config.js';
import { withTransaction } from '../../database/db.js';
import { loi400, loi404, loi409 } from '../../lib/httpError.js';
import { TRANG_THAI_KHOA_HOC, BI_AN_BOI, LOAI_BAI_HOC, HANH_DONG_LICH_SU as HANH_DONG } from '../../constants/trangThai.js';
import { DOI_GIA_CACH_GIO, DON_CHUA_XONG_CHAN_XOA_GIO } from '../../constants/nghiepVu.js';
import { SAI_CHUNG, LOAI_FILE_TAM } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import {
  THIEU_HO_SO,
  docFileTam,
  duongDanChinhThuc,
  layDanhMuc,
  loiFileTam,
  loiTrungFile,
} from '../tao_khoa_hoc/taoKhoaHoc.xuLy.js';
import { chamLuot } from '../trac_nghiem/tracNghiem.xuLy.js';
import * as khoaHocRepo from '../../repositories/khoaHocRepository.js';
import * as baiHocRepo from '../../repositories/baiHocRepository.js';
import * as danhMucRepo from '../../repositories/danhMucRepository.js';
import * as donHangRepo from '../../repositories/donHangRepository.js';
import * as gioHangRepo from '../../repositories/gioHangRepository.js';
import * as baoCaoKhoaHocRepo from '../../repositories/baoCaoKhoaHocRepository.js';
import * as tienDoHocRepo from '../../repositories/tienDoHocRepository.js';
import * as luotLamBaiRepo from '../../repositories/luotLamBaiRepository.js';
import * as lichSuKhoaHocRepo from '../../repositories/lichSuKhoaHocRepository.js';

const { DANG_BAN, BI_AN, BI_GO_VINH_VIEN } = TRANG_THAI_KHOA_HOC;

// ==========================================
// DÙNG CHUNG: CÂU BÁO
// "Khóa học vừa bị quản trị viên ẩn hoặc gỡ...", "Trạng thái khóa học vừa thay đổi, vui lòng tải lại trang."
// (câu của Phần 19, kế hoạch Phần 8 câu T14), ba câu không xóa được khóa, "Vui lòng nhập lý do",
// "Giá chỉ được đổi 1 lần mỗi 24 giờ."
// ==========================================
const VUA_BI_AN_GO =
  'Khóa học vừa bị quản trị viên ẩn hoặc gỡ nên thay đổi chưa được lưu. Vui lòng xem lý do ở mục Quản lý khóa học.';
const loiTrangThai = () => loi409('Trạng thái khóa học vừa thay đổi, vui lòng tải lại trang.', { ma: 'TRANG_THAI_DA_DOI' });
const KHONG_XOA_DUOC = {
  CO_NGUOI_MUA: 'Khóa đã có người mua chỉ được ẩn.',
  CO_DON_CHO: 'Khóa đang có đơn chờ thanh toán, vui lòng thử lại sau.',
  CO_BAO_CAO: 'Khóa đang có báo cáo vi phạm chưa được xử lý, chưa xóa được.',
};
const THIEU_LY_DO = 'Vui lòng nhập lý do';
const GIA_QUA_SOM = 'Giá chỉ được đổi 1 lần mỗi 24 giờ.';

// ==========================================
// DÙNG CHUNG: ĐỌC KHÓA CỦA CHÍNH MÌNH VÀ ĐƯỜNG DẪN FILE
// Khóa của người khác hoặc đã xóa trả 404 (mục 8.5). Đường dẫn trong database tính từ luu_tru (Phần chung C12);
// file cũ vào kho lưu trữ với tên ngẫu nhiên mới (mục 8.4).
// ==========================================
async function khoaCuaMinh(idKhoaHoc, idNguoiCungCap, conn, khoaDong = false) {
  const khoa = await khoaHocRepo.timCuaNguoiCungCap(idKhoaHoc, idNguoiCungCap, conn, khoaDong);
  if (!khoa) throw loi404();
  return khoa;
}

const tuyetDoi = (duongDan) => path.join(config.thuMucLuuTru, duongDan);
const duongDanKho = (duongDanCu) => `kho_luu_tru/${randomUUID()}${path.extname(duongDanCu)}`;

// Tiền trong lịch sử dạng "349.000đ" (kế hoạch Phần 8 câu T15)
export const dinhDangTien = (so) => `${String(so).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
// "Bài 05 CSS: màu sắc và bố cục" trong noi_dung_thay_doi (mục 8.4)
const tenBai = (so, ten) => `Bài ${String(so).padStart(2, '0')} ${ten}`;

// ==========================================
// CHỨC NĂNG: DANH SÁCH KHÓA CỦA TÔI (Phần 8 mục 8.3, 8.5)
// Khóa chưa xóa của chính mình, mới tạo ở trên. Khóa "Đang bán" có link giới thiệu
// <địa chỉ website>/khoa-hoc/<id>?ref=<mã giới thiệu>. co_du_ho_so: đã có họ tên và số điện thoại chưa.
// ==========================================
export async function danhSachKhoaCuaToi(nguoiDung) {
  const cacKhoa = await khoaHocRepo.layCuaNguoiCungCap(nguoiDung.id_nguoi_cung_cap);
  return {
    co_du_ho_so: Boolean(nguoiDung.ho_ten && nguoiDung.so_dien_thoai),
    khoa_hoc: cacKhoa.map((kh) => ({
      ...kh,
      link_gioi_thieu:
        kh.trang_thai === DANG_BAN ? `${config.clientOrigin}/khoa-hoc/${kh.id}?ref=${nguoiDung.ma_gioi_thieu}` : null,
    })),
  };
}

// ==========================================
// CHỨC NĂNG: CHI TIẾT KHÓA ĐỂ SỬA (Phần 8 mục 8.5)
// Thông tin khóa, các bài chưa xóa theo số thứ tự (bài trắc nghiệm kèm câu hỏi và đáp án) và các cờ cho trang:
// có người mua, có đơn chưa thanh toán trong 24 giờ, có báo cáo chưa xử lý, có đổi giá được không.
// Không trả đường dẫn file và mã băm. Dung lượng ảnh bìa đọc từ file (kế hoạch Phần 8 câu T4).
// ==========================================
export async function chiTietKhoa(nguoiDung, idKhoaHoc) {
  const khoa = await khoaCuaMinh(idKhoaHoc, nguoiDung.id_nguoi_cung_cap);
  const cacBai = await baiHocRepo.layTheoKhoa(idKhoaHoc);
  const cauHoi = await baiHocRepo.layCauHoi(
    cacBai.filter((b) => b.loai === LOAI_BAI_HOC.TRAC_NGHIEM).map((b) => b.id),
  );
  const [coNguoiMua, coDon, coBaoCao, doiGia, dungLuongAnh] = await Promise.all([
    donHangRepo.khoaCoNguoiMua(idKhoaHoc),
    donHangRepo.khoaCoDonChuaXong(idKhoaHoc, DON_CHUA_XONG_CHAN_XOA_GIO),
    baoCaoKhoaHocRepo.coPhieuChuaXuLy(idKhoaHoc),
    lichSuKhoaHocRepo.kiemDoiGia(idKhoaHoc, DOI_GIA_CACH_GIO),
    khoa.anh_bia ? fs.stat(tuyetDoi(khoa.anh_bia)).then((t) => t.size, () => null) : null,
  ]);
  return {
    ...khoa,
    anh_bia_dung_luong: dungLuongAnh,
    bai_hoc: cacBai.map((b) => ({
      id: b.id,
      ten_bai_hoc: b.ten_bai_hoc,
      so_thu_tu: b.so_thu_tu,
      loai: b.loai,
      ten_file: b.ten_file,
      dung_luong: b.dung_luong,
      thoi_luong: b.thoi_luong,
      thoi_gian_lam_bai: b.thoi_gian_lam_bai,
      cau_hoi:
        b.loai === LOAI_BAI_HOC.TRAC_NGHIEM
          ? cauHoi.filter((c) => c.id_bai_hoc === b.id).map(({ id_bai_hoc: _id, ...c }) => c)
          : undefined,
    })),
    co_nguoi_mua: coNguoiMua,
    co_don_chua_thanh_toan_24h: coDon,
    co_bao_cao_chua_xu_ly: coBaoCao,
    ...doiGia,
  };
}

// ==========================================
// CHỨC NĂNG: TỰ ẨN KHÓA (Phần 8 mục 8.4)
// Chỉ khi "Đang bán": 'Bị ẩn' + 'Tự ẩn', lý do trống, ghi 'Người cung cấp ẩn'. Không tạo thông báo,
// không tính vào luật hai lần. Trạng thái khác trả 409.
// ==========================================
export async function tuAnKhoa(nguoiDung, idKhoaHoc) {
  await withTransaction(async (conn) => {
    const khoa = await khoaCuaMinh(idKhoaHoc, nguoiDung.id_nguoi_cung_cap, conn, true);
    if (khoa.trang_thai !== DANG_BAN) throw loiTrangThai();
    await khoaHocRepo.capNhat(idKhoaHoc, { trang_thai: BI_AN, bi_an_boi: BI_AN_BOI.TU_AN, ly_do_an: null }, conn);
    await lichSuKhoaHocRepo.ghiLichSu(
      [{ idKhoaHoc, idNguoiDung: nguoiDung.id, hanhDong: HANH_DONG.NGUOI_CUNG_CAP_AN }],
      conn,
    );
  });
}

// ==========================================
// CHỨC NĂNG: ĐĂNG LẠI KHÓA TỰ ẨN (Phần 8 mục 8.4)
// Chỉ khi 'Bị ẩn' + 'Tự ẩn' (khóa admin ẩn phải sửa rồi bấm "Đăng" ở bước 2): về "Đang bán",
// ghi 'Người cung cấp đăng lại'. Trạng thái khác trả 409.
// ==========================================
export async function dangLaiKhoa(nguoiDung, idKhoaHoc) {
  await withTransaction(async (conn) => {
    const khoa = await khoaCuaMinh(idKhoaHoc, nguoiDung.id_nguoi_cung_cap, conn, true);
    if (khoa.trang_thai !== BI_AN || khoa.bi_an_boi !== BI_AN_BOI.TU_AN) throw loiTrangThai();
    await khoaHocRepo.capNhat(idKhoaHoc, { trang_thai: DANG_BAN, bi_an_boi: null, ly_do_an: null }, conn);
    await lichSuKhoaHocRepo.ghiLichSu(
      [{ idKhoaHoc, idNguoiDung: nguoiDung.id, hanhDong: HANH_DONG.NGUOI_CUNG_CAP_DANG_LAI }],
      conn,
    );
  });
}

// ==========================================
// CHỨC NĂNG: XÓA KHÓA HỌC (Phần 8 mục 8.4)
// Kiểm lại điều kiện trong giao dịch (chưa có người mua, không có đơn chưa xong trong 24 giờ, không còn phiếu báo cáo
// chưa xử lý), không đủ trả 409 kèm câu tương ứng. Đủ thì xóa mềm khóa và mọi bài, xóa khỏi giỏ hàng, ghi lịch sử;
// giao dịch xong mới xóa hẳn file video, PDF đang dùng và ảnh bìa hiện tại. Kho lưu trữ giữ nguyên.
// Khóa bị gỡ vĩnh viễn trả 409.
// ==========================================
export async function xoaKhoa(nguoiDung, idKhoaHoc) {
  const cacFile = await withTransaction(async (conn) => {
    const khoa = await khoaCuaMinh(idKhoaHoc, nguoiDung.id_nguoi_cung_cap, conn, true);
    if (khoa.trang_thai === BI_GO_VINH_VIEN) throw loiTrangThai();

    let ma = null;
    if (await donHangRepo.khoaCoNguoiMua(idKhoaHoc, conn)) ma = 'CO_NGUOI_MUA';
    else if (await donHangRepo.khoaCoDonChuaXong(idKhoaHoc, DON_CHUA_XONG_CHAN_XOA_GIO, conn)) ma = 'CO_DON_CHO';
    else if (await baoCaoKhoaHocRepo.coPhieuChuaXuLy(idKhoaHoc, conn)) ma = 'CO_BAO_CAO';
    if (ma) throw loi409(KHONG_XOA_DUOC[ma], { ma });

    const cacBai = await baiHocRepo.layTheoKhoa(idKhoaHoc, conn, true);
    await khoaHocRepo.capNhat(idKhoaHoc, { da_xoa: 1 }, conn);
    await baiHocRepo.xoaMem(cacBai.map((b) => b.id), conn);
    await gioHangRepo.xoaTheoKhoaHoc(idKhoaHoc, conn);
    await lichSuKhoaHocRepo.ghiLichSu(
      [{ idKhoaHoc, idNguoiDung: nguoiDung.id, hanhDong: HANH_DONG.NGUOI_CUNG_CAP_XOA_KHOA_HOC }],
      conn,
    );
    return [khoa.anh_bia, ...cacBai.map((b) => b.duong_dan_file)].filter(Boolean);
  });
  for (const duongDan of cacFile) await fs.rm(tuyetDoi(duongDan), { force: true });
}

// ==========================================
// CHỨC NĂNG: ĐĂNG THAY ĐỔI (Phần 8 mục 8.4, 8.5)
// bai_hoc là danh sách bài mong muốn sau khi sửa (bài cũ có id), bai_xoa là các bài bị xóa. Máy chủ so với dữ liệu
// hiện tại để biết đổi gì, áp dụng mọi thay đổi và ghi lịch sử trong một giao dịch, rồi chuyển file (file tạm sang
// chỗ chính thức, file cũ vào kho lưu trữ); lỗi thì trả file về chỗ cũ. Khóa đang ẩn (tự ẩn, admin ẩn) về "Đang bán".
// ==========================================

// Các ô ghi 'Sửa thông tin khóa', mỗi ô một dòng "Sửa thông tin khóa - <nhãn>"
const O_THONG_TIN = [
  ['ten_khoa_hoc', 'Tên khóa học'],
  ['mo_ta', 'Mô tả'],
  ['hoc_duoc_gi', 'Bạn sẽ học được gì'],
  ['yeu_cau', 'Yêu cầu trước khi học'],
  ['danh_cho_ai', 'Dành cho ai'],
];
const O_CAU_HOI = ['noi_dung', 'lua_chon_a', 'lua_chon_b', 'lua_chon_c', 'lua_chon_d', 'dap_an_dung'];
const giongDe = (deCu, deMoi) =>
  deCu.length === deMoi.length && deCu.every((cau, i) => O_CAU_HOI.every((o) => cau[o] === deMoi[i][o]));

export async function dangThayDoi(nguoiDung, idKhoaHoc, duLieu) {
  const { thong_tin: thongTin, bai_xoa: baiXoa, trang_thai_luc_mo: lucMo } = duLieu;
  const idNguoiCungCap = nguoiDung.id_nguoi_cung_cap;

  // ==========================================
  // BƯỚC 1: KIỂM HỒ SƠ ĐỦ HỌ TÊN, SỐ ĐIỆN THOẠI (kế hoạch Phần 8 câu N4)
  // ==========================================
  if (!nguoiDung.ho_ten || !nguoiDung.so_dien_thoai) throw loi400(THIEU_HO_SO, { ma: 'THIEU_HO_SO' });

  // ==========================================
  // BƯỚC 2: ĐỌC CÁC FILE TẠM (BÀI MỚI, BÀI THAY FILE, ẢNH BÌA MỚI)
  // ==========================================
  const cacBai = [...duLieu.bai_hoc].sort((a, b) => a.so_thu_tu - b.so_thu_tu);
  const fileMoi = new Map(); // số thứ tự bài -> file tạm
  for (const bai of cacBai) {
    if (!bai.ma_file_tam) continue;
    const file = await docFileTam(idNguoiCungCap, bai.ma_file_tam);
    if (!file || file.loai !== bai.loai) throw loiFileTam(bai.so_thu_tu);
    fileMoi.set(bai.so_thu_tu, file);
  }
  let anhMoi = null;
  if (thongTin.ma_file_tam_anh_bia) {
    anhMoi = await docFileTam(idNguoiCungCap, thongTin.ma_file_tam_anh_bia);
    if (!anhMoi || anhMoi.loai !== LOAI_FILE_TAM.ANH_BIA) throw loiFileTam(null);
  }

  const cacChuyen = []; // { tu, den, moTa }: file sẽ chuyển chỗ (đường dẫn tuyệt đối); moTa là file mô tả của file tạm
  const daChuyen = [];
  const chuanBiFileTam = (file) => {
    const duongDan = duongDanChinhThuc(file);
    cacChuyen.push({ tu: file.duongDan, den: tuyetDoi(duongDan), moTa: path.join(path.dirname(file.duongDan), `${file.ma}.json`) });
    return duongDan;
  };
  const chuanBiVaoKho = (duongDanCu) => {
    const duongDan = duongDanKho(duongDanCu);
    cacChuyen.push({ tu: tuyetDoi(duongDanCu), den: tuyetDoi(duongDan) });
    return duongDan;
  };
  // Có người vừa đăng cùng file sau lúc kiểm: ràng buộc không trùng của MySQL chặn đúng bài này
  const ghiBai = async (soThuTu, viec) => {
    try {
      return await viec();
    } catch (loi) {
      if (loi.code === 'ER_DUP_ENTRY' && loi.message.includes('ma_bam_dang_dung')) throw loiTrungFile(soThuTu);
      throw loi;
    }
  };

  try {
    await withTransaction(async (conn) => {
      // ==========================================
      // BƯỚC 3: KHÓA DÒNG VÀ KIỂM TRẠNG THÁI
      // Khóa đang 'Admin ẩn' hoặc 'Bị gỡ vĩnh viễn' mà khác lúc mở trang: không lưu gì, trả 409 (mục 8.4).
      // Khóa bị gỡ vĩnh viễn từ trước: máy chủ từ chối mọi thao tác.
      // ==========================================
      const khoa = await khoaCuaMinh(idKhoaHoc, idNguoiCungCap, conn, true);
      const khacLucMo = khoa.trang_thai !== lucMo.trang_thai || khoa.bi_an_boi !== lucMo.bi_an_boi;
      const biAdminAnHoacGo = khoa.trang_thai === BI_GO_VINH_VIEN || khoa.bi_an_boi === BI_AN_BOI.ADMIN_AN;
      if (biAdminAnHoacGo && khacLucMo) throw loi409(VUA_BI_AN_GO, { ma: 'KHOA_VUA_BI_AN_GO' });
      if (khoa.trang_thai === BI_GO_VINH_VIEN || khoa.bi_an_boi === BI_AN_BOI.HE_THONG_KHOA_TAI_KHOAN) {
        throw loiTrangThai();
      }

      // ==========================================
      // BƯỚC 4: SO DANH SÁCH BÀI GỬI LÊN VỚI BÀI HIỆN CÓ
      // Mỗi bài hiện có phải nằm đúng một lần trong bai_hoc hoặc bai_xoa; không khớp (sửa ở nơi khác) trả 409.
      // Không đổi được loại bài.
      // ==========================================
      const baiCu = await baiHocRepo.layTheoKhoa(idKhoaHoc, conn, true);
      const theoId = new Map(baiCu.map((b) => [b.id, b]));
      const idGui = [...cacBai.filter((b) => b.id).map((b) => b.id), ...baiXoa.map((b) => b.id)];
      if (idGui.length !== baiCu.length || idGui.some((id) => !theoId.has(id))) throw loiTrangThai();
      if (cacBai.some((b) => b.id && theoId.get(b.id).loai !== b.loai)) throw loi400(SAI_CHUNG);

      // ==========================================
      // BƯỚC 5: KIỂM LÝ DO XÓA BÀI, GIÁ 24 GIỜ, FILE TRÙNG
      // Khóa đã có người mua thì mỗi bài xóa phải có lý do. File mới không được trùng bài khác trên AVA (bài chờ xóa
      // của chính lần đăng này không tính, kế hoạch Phần 8 câu T17) và không trùng nhau.
      // ==========================================
      if (baiXoa.length > 0 && (await donHangRepo.khoaCoNguoiMua(idKhoaHoc, conn))) {
        const i = baiXoa.findIndex((b) => !b.ly_do_xoa);
        if (i >= 0) throw loi400(THIEU_LY_DO, { ma: 'THIEU_LY_DO', cacO: { [`bai_xoa.${i}.ly_do_xoa`]: THIEU_LY_DO } });
      }
      const doiGia = thongTin.gia_ban !== khoa.gia_ban;
      if (doiGia && !(await lichSuKhoaHocRepo.kiemDoiGia(idKhoaHoc, DOI_GIA_CACH_GIO, conn)).co_the_doi_gia) {
        throw loi400(GIA_QUA_SOM, { ma: 'DOI_GIA_QUA_SOM', cacO: { 'thong_tin.gia_ban': GIA_QUA_SOM } });
      }
      const idsXoa = baiXoa.map((b) => b.id);
      const daGap = new Set();
      for (const bai of cacBai) {
        const file = fileMoi.get(bai.so_thu_tu);
        if (!file) continue;
        if (daGap.has(file.ma_bam) || (await baiHocRepo.coMaBamDangDung(file.ma_bam, conn, idsXoa))) {
          throw loiTrungFile(bai.so_thu_tu);
        }
        daGap.add(file.ma_bam);
      }

      const lichSu = [];
      const ghi = (hanhDong, them = {}) => lichSu.push({ idKhoaHoc, idNguoiDung: nguoiDung.id, hanhDong, ...them });

      // ==========================================
      // BƯỚC 6: XÓA BÀI
      // Xóa mềm, file vào kho lưu trữ; bài trắc nghiệm thì xóa luôn các lượt làm dở, không chấm (câu N5).
      // Làm trước khi ghi file mới để file của bài bị xóa không chặn bài khác dùng lại.
      // ==========================================
      for (const xoa of baiXoa) {
        const bai = theoId.get(xoa.id);
        const fileCu = bai.duong_dan_file ? chuanBiVaoKho(bai.duong_dan_file) : null;
        if (bai.loai === LOAI_BAI_HOC.TRAC_NGHIEM) await luotLamBaiRepo.xoaTheoBai(bai.id, conn);
        ghi(HANH_DONG.XOA_BAI, {
          idBaiHoc: bai.id,
          noiDung: `Xóa bài - ${tenBai(bai.so_thu_tu, bai.ten_bai_hoc)}`,
          duongDanFileCu: fileCu,
          ghiChu: xoa.ly_do_xoa,
        });
      }
      await baiHocRepo.xoaMem(idsXoa, conn);

      // ==========================================
      // BƯỚC 7: SỬA CÁC BÀI CŨ: THAY FILE, ĐỔI TÊN, SỬA TRẮC NGHIỆM, ĐỔI SỐ THỨ TỰ
      // Thay video: học viên chưa xong bài đó xem lại từ đầu. Sửa trắc nghiệm (câu hỏi, đáp án hoặc thời gian thật sự
      // khác, câu N3): chấm các lượt đã hết giờ theo đề cũ (giữ nguyên lan_mo_gan_nhat vì học viên không mở bài),
      // xóa mọi lượt dở, rồi mới thay câu hỏi.
      // 'Đổi thứ tự bài' chỉ ghi cho bài người cung cấp chủ động đổi số.
      // ==========================================
      const deCuCuaBai = await baiHocRepo.layCauHoi(
        cacBai.filter((b) => b.id && b.loai === LOAI_BAI_HOC.TRAC_NGHIEM).map((b) => b.id),
        conn,
      );
      for (const bai of cacBai.filter((b) => b.id)) {
        const cu = theoId.get(bai.id);
        const ten = tenBai(bai.so_thu_tu, bai.ten_bai_hoc);
        const cot = {};

        const file = fileMoi.get(bai.so_thu_tu);
        if (file) {
          Object.assign(cot, {
            duong_dan_file: chuanBiFileTam(file),
            ten_file: file.ten_file,
            dung_luong: file.dung_luong,
            thoi_luong: file.thoi_luong,
            ma_bam_file: file.ma_bam,
          });
          ghi(HANH_DONG.THAY_FILE, {
            idBaiHoc: cu.id,
            noiDung: `Thay file - ${ten}`,
            giaTriCu: cu.ten_file,
            giaTriMoi: file.ten_file,
            duongDanFileCu: chuanBiVaoKho(cu.duong_dan_file),
          });
          if (cu.loai === LOAI_BAI_HOC.VIDEO) await tienDoHocRepo.datLaiViTriVideo(cu.id, conn);
        }

        if (bai.ten_bai_hoc !== cu.ten_bai_hoc) {
          cot.ten_bai_hoc = bai.ten_bai_hoc;
          ghi(HANH_DONG.SUA_BAI, { idBaiHoc: cu.id, noiDung: `Sửa bài - ${ten}`, giaTriCu: cu.ten_bai_hoc, giaTriMoi: bai.ten_bai_hoc });
        }

        if (cu.loai === LOAI_BAI_HOC.TRAC_NGHIEM) {
          const deCu = deCuCuaBai.filter((c) => c.id_bai_hoc === cu.id);
          if (bai.thoi_gian_lam_bai !== cu.thoi_gian_lam_bai || !giongDe(deCu, bai.cau_hoi)) {
            const cacLuot = await luotLamBaiRepo.layTheoBai(cu.id, conn);
            for (const luot of cacLuot.filter((l) => l.het_gio === 1)) {
              await chamLuot(luot, cu.id, deCu, conn, { hocVienNop: false });
            }
            await luotLamBaiRepo.xoaTheoBai(cu.id, conn);
            await baiHocRepo.xoaCauHoi(cu.id, conn);
            await baiHocRepo.themCauHoi(cu.id, bai.cau_hoi, conn);
            cot.thoi_gian_lam_bai = bai.thoi_gian_lam_bai;
            ghi(HANH_DONG.SUA_BAI, {
              idBaiHoc: cu.id,
              noiDung: `Sửa bài - ${ten}`,
              giaTriCu: `${deCu.length} câu, ${cu.thoi_gian_lam_bai} phút`,
              giaTriMoi: `${bai.cau_hoi.length} câu, ${bai.thoi_gian_lam_bai} phút`,
            });
          }
        }

        if (bai.so_thu_tu !== cu.so_thu_tu) {
          cot.so_thu_tu = bai.so_thu_tu;
          if (bai.doi_so_thu_tu) {
            ghi(HANH_DONG.DOI_THU_TU_BAI, {
              idBaiHoc: cu.id,
              noiDung: `Đổi thứ tự bài - ${ten}`,
              giaTriCu: String(cu.so_thu_tu),
              giaTriMoi: String(bai.so_thu_tu),
            });
          }
        }

        if (Object.keys(cot).length > 0) await ghiBai(bai.so_thu_tu, () => baiHocRepo.capNhat(cu.id, cot, conn));
      }

      // ==========================================
      // BƯỚC 8: THÊM BÀI MỚI
      // ==========================================
      for (const bai of cacBai.filter((b) => !b.id)) {
        const file = fileMoi.get(bai.so_thu_tu);
        const idBai = await ghiBai(bai.so_thu_tu, () =>
          baiHocRepo.them(
            {
              idKhoaHoc,
              ten: bai.ten_bai_hoc,
              soThuTu: bai.so_thu_tu,
              loai: bai.loai,
              duongDanFile: file ? chuanBiFileTam(file) : null,
              tenFile: file?.ten_file,
              dungLuong: file?.dung_luong,
              thoiLuong: file?.thoi_luong,
              maBam: file?.ma_bam,
              thoiGianLamBai: bai.thoi_gian_lam_bai,
            },
            conn,
          ),
        );
        if (bai.loai === LOAI_BAI_HOC.TRAC_NGHIEM) await baiHocRepo.themCauHoi(idBai, bai.cau_hoi, conn);
        ghi(HANH_DONG.THEM_BAI, {
          idBaiHoc: idBai,
          noiDung: `Thêm bài - ${tenBai(bai.so_thu_tu, bai.ten_bai_hoc)}`,
          giaTriMoi: bai.ten_bai_hoc,
        });
      }

      // ==========================================
      // BƯỚC 9: SỬA THÔNG TIN, GIÁ, DANH MỤC, ẢNH BÌA; ĐƯA KHÓA ĐANG ẨN VỀ "ĐANG BÁN"
      // Giá mới áp dụng ngay; đơn đã tạo giữ giá cũ vì giá đã chép vào chi_tiet_don_hang.
      // ==========================================
      const cotKhoa = {};
      for (const [o, nhan] of O_THONG_TIN) {
        const moi = thongTin[o] ?? null;
        if (moi !== (khoa[o] ?? null)) {
          cotKhoa[o] = moi;
          ghi(HANH_DONG.SUA_THONG_TIN_KHOA, { noiDung: `Sửa thông tin khóa - ${nhan}`, giaTriCu: khoa[o], giaTriMoi: moi });
        }
      }
      if (doiGia) {
        cotKhoa.gia_ban = thongTin.gia_ban;
        ghi(HANH_DONG.DOI_GIA, { giaTriCu: dinhDangTien(khoa.gia_ban), giaTriMoi: dinhDangTien(thongTin.gia_ban) });
      }
      const idDanhMuc = await layDanhMuc(thongTin, conn);
      if (idDanhMuc !== khoa.id_danh_muc) {
        const [danhMucMoi] = await danhMucRepo.khoaTheoIds([idDanhMuc], conn);
        cotKhoa.id_danh_muc = idDanhMuc;
        ghi(HANH_DONG.DOI_DANH_MUC, { giaTriCu: khoa.ten_danh_muc, giaTriMoi: danhMucMoi.ten });
      }
      if (anhMoi || (thongTin.xoa_anh_bia && khoa.anh_bia)) {
        cotKhoa.anh_bia = anhMoi ? chuanBiFileTam(anhMoi) : null;
        ghi(HANH_DONG.DOI_ANH_BIA, { duongDanFileCu: khoa.anh_bia ? chuanBiVaoKho(khoa.anh_bia) : null });
      }
      if (khoa.trang_thai === BI_AN) {
        Object.assign(cotKhoa, { trang_thai: DANG_BAN, bi_an_boi: null, ly_do_an: null });
        ghi(HANH_DONG.NGUOI_CUNG_CAP_DANG_LAI);
      }
      if (Object.keys(cotKhoa).length > 0) await khoaHocRepo.capNhat(idKhoaHoc, cotKhoa, conn);
      await lichSuKhoaHocRepo.ghiLichSu(lichSu, conn);

      // ==========================================
      // BƯỚC 10: CHUYỂN FILE TRƯỚC KHI GIAO DỊCH XONG
      // Có lỗi thì khối catch bên dưới trả file về chỗ cũ, giao dịch tự hoàn tác.
      // ==========================================
      for (const f of cacChuyen) {
        await fs.rename(f.tu, f.den);
        daChuyen.push(f);
      }
    });
  } catch (loi) {
    for (const f of daChuyen.reverse()) await fs.rename(f.den, f.tu).catch(() => {});
    throw loi;
  }

  // ==========================================
  // BƯỚC 11: ĐĂNG XONG, XÓA FILE MÔ TẢ CỦA CÁC FILE TẠM ĐÃ CHUYỂN
  // ==========================================
  for (const f of cacChuyen) if (f.moTa) await fs.rm(f.moTa, { force: true });
  return { id: idKhoaHoc };
}
