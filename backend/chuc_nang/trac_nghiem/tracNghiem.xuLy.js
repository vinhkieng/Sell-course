// Luật bài trắc nghiệm (Phần 15): học viên có quyền học xem trang giới thiệu, bắt đầu hoặc làm lại, lưu từng câu,
// nộp bài; chấm điểm theo câu đã lưu. Hàm chamLuot còn được Phần 8 dùng khi người cung cấp sửa bài trắc nghiệm.
import { withTransaction } from '../../database/db.js';
import { LOAI_BAI_HOC } from '../../constants/trangThai.js';
import { loi400, loi404, loi409 } from '../../lib/httpError.js';
import { SAI_CHUNG } from '../tao_khoa_hoc/taoKhoaHoc.kiemTra.js';
import { CHE_DO, xetMoBai } from '../trang_hoc/trangHoc.xuLy.js';
import * as baiHocRepo from '../../repositories/baiHocRepository.js';
import * as luotLamBaiRepo from '../../repositories/luotLamBaiRepository.js';
import * as tienDoHocRepo from '../../repositories/tienDoHocRepository.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO
// ==========================================
const LUOT_DA_HUY = 'Bài trắc nghiệm vừa được người cung cấp cập nhật, lượt làm này đã bị hủy. Vui lòng làm lại.';
const HET_GIO = 'Đã hết giờ, bài được tự nộp.';

// ==========================================
// DÙNG CHUNG: TÍNH ĐIỂM (mục 15.4)
// Điểm = số câu đúng / tổng số câu x 10, làm tròn 2 chữ số thập phân, tính bằng số nguyên để tránh sai số.
// ==========================================
export const tinhDiem = (dung, tong) => Math.round((dung * 1000) / tong) / 100;

// ==========================================
// CHỨC NĂNG: CHẤM MỘT LƯỢT LÀM BÀI (Phần 15 mục 15.4)
// Chấm theo các câu trả lời đã lưu trong luot_lam_bai.cau_tra_loi ({ "1": "A", "3": "C" }, khóa là số thứ tự câu);
// câu chưa làm tính sai. Lưu vào tien_do_hoc: học xong, điểm cao nhất. Việc xóa lượt do nơi gọi làm.
// cacCau: [{ so_thu_tu, dap_an_dung }] của đề dùng để chấm. Trả { diem, so_cau_dung, tong_so_cau }.
// hocVienNop = false khi lượt hết giờ bị chấm do người cung cấp sửa bài (Phần 8): giữ nguyên lan_mo_gan_nhat.
// ==========================================
export async function chamLuot(luot, idBaiHoc, cacCau, conn, { hocVienNop = true } = {}) {
  const traLoi = luot.cau_tra_loi ?? {};
  const soCauDung = cacCau.filter((cau) => traLoi[String(cau.so_thu_tu)] === cau.dap_an_dung).length;
  const diem = tinhDiem(soCauDung, cacCau.length);
  await tienDoHocRepo.luuKetQuaTracNghiem(luot.id_hoc_vien, idBaiHoc, diem, conn, { capNhatLanMo: hocVienNop });
  return { diem, so_cau_dung: soCauDung, tong_so_cau: cacCau.length };
}

// ==========================================
// DÙNG CHUNG: XÉT QUYỀN LÀM BÀI (mục 15.5)
// Quyền như khi mở bài ở trang học (Phần 14 mục 14.3). Chỉ học viên có quyền học, mở bài trắc nghiệm chưa xóa; còn lại
// 404 trơn (mất quyền học giữa chừng cũng vậy), trang tải lại dữ liệu trang học để đi theo Phần 14 mục 14.3.
// ==========================================
async function xetLamBai(idBai, nguoiDung) {
  const idKhoaHoc = await baiHocRepo.timIdKhoa(idBai);
  if (!idKhoaHoc) throw loi404();
  const kq = await xetMoBai(idKhoaHoc, idBai, nguoiDung);
  if (kq.cheDo !== CHE_DO.DAY_DU || kq.bai.loai !== LOAI_BAI_HOC.TRAC_NGHIEM) throw loi404();
  return kq.bai;
}

// ==========================================
// DÙNG CHUNG: GIỜ CỦA LƯỢT (mục 15.4)
// Giây còn lại = thời gian làm bài x 60 trừ số giây đã qua (máy chủ tính bằng NOW()), nhỏ nhất 0; còn 0 là hết giờ.
// Thời gian làm không vượt quá thời gian làm bài.
// ==========================================
const tongGiay = (bai) => bai.thoi_gian_lam_bai * 60;
const giayConLai = (luot, bai) => Math.max(0, tongGiay(bai) - luot.giay_da_qua);
const cacLuaChon = (c) => ({ A: c.lua_chon_a, B: c.lua_chon_b, C: c.lua_chon_c, D: c.lua_chon_d });

// Lượt còn giờ gửi về trang: câu hỏi không có đáp án đúng
async function thongTinLuot(luot, bai, conn) {
  const cauHoi = await baiHocRepo.layCauHoiLamBai(bai.id, conn);
  return {
    id_luot: luot.id,
    cau_hoi: cauHoi.map((c) => ({ so_thu_tu: c.so_thu_tu, noi_dung: c.noi_dung, cac_lua_chon: cacLuaChon(c) })),
    cau_tra_loi: luot.cau_tra_loi ?? {},
    giay_con_lai: giayConLai(luot, bai),
  };
}

// ==========================================
// DÙNG CHUNG: CHẤM VÀ XÓA LƯỢT (mục 15.4)
// Chạy trong giao dịch đã khóa dòng lượt: chấm, cập nhật tien_do_hoc (lan_mo_gan_nhat = NOW()), xóa lượt. Trả kết quả
// kèm đáp án của lần nộp này (chỉ gửi sau khi đã chấm).
// ==========================================
async function chamVaXoa(luot, bai, conn) {
  const de = await baiHocRepo.layCauHoi([bai.id], conn);
  const kq = await chamLuot(luot, bai.id, de, conn);
  await luotLamBaiRepo.xoa(luot.id, conn);
  const traLoi = luot.cau_tra_loi ?? {};
  return {
    ...kq,
    diem_cao_nhat: await tienDoHocRepo.layDiemCaoNhat(luot.id_hoc_vien, bai.id, conn),
    thoi_gian_lam_giay: Math.min(luot.giay_da_qua, tongGiay(bai)),
    het_gio: giayConLai(luot, bai) === 0,
    dap_an: de.map((c) => ({
      so_thu_tu: c.so_thu_tu,
      noi_dung: c.noi_dung,
      cac_lua_chon: cacLuaChon(c),
      dap_an_dung: c.dap_an_dung,
      lua_chon_cua_ban: traLoi[String(c.so_thu_tu)] ?? null,
    })),
  };
}

// Lượt trang đang làm không còn, hoặc lượt đang có đã là lượt khác (nộp, làm lại ở thẻ khác, người cung cấp sửa bài)
function kiemLuotDangLam(luot, idLuot) {
  if (!luot || luot.id !== idLuot) throw loi409(LUOT_DA_HUY, { ma: 'LUOT_DA_HUY' });
}

// ==========================================
// CHỨC NĂNG: TRANG GIỚI THIỆU VÀ TRẠNG THÁI LƯỢT (mục 15.3, 15.5)
// Trả thông tin giới thiệu kèm luot (lượt còn giờ) hoặc ket_qua (lượt hết giờ vừa được chấm), không có thì cả hai null.
// ==========================================
export async function layTracNghiem(idBai, nguoiDung) {
  // ==========================================
  // BƯỚC 1: XÉT QUYỀN
  // ==========================================
  const bai = await xetLamBai(idBai, nguoiDung);
  const idHocVien = nguoiDung.id_hoc_vien;

  // ==========================================
  // BƯỚC 2: XEM LƯỢT ĐANG CÓ
  // Lượt còn giờ: trả câu hỏi, câu đã chọn, số giây còn lại. Lượt đã hết giờ: chấm theo câu đã lưu rồi xóa.
  // ==========================================
  const { luot, ketQua } = await withTransaction(async (conn) => {
    const dong = await luotLamBaiRepo.khoaLuot(idHocVien, bai.id, conn);
    if (!dong) return {};
    if (giayConLai(dong, bai) > 0) return { luot: await thongTinLuot(dong, bai, conn) };
    return { ketQua: await chamVaXoa(dong, bai, conn) };
  });

  // ==========================================
  // BƯỚC 3: GHÉP THÔNG TIN GIỚI THIỆU
  // ==========================================
  const [[demCau], diemCaoNhat] = await Promise.all([
    baiHocRepo.demCauHoi([bai.id]),
    tienDoHocRepo.layDiemCaoNhat(idHocVien, bai.id),
  ]);
  return {
    so_thu_tu: bai.so_thu_tu,
    ten_bai_hoc: bai.ten_bai_hoc,
    so_cau: demCau?.so_cau ?? 0,
    thoi_gian_lam_bai: bai.thoi_gian_lam_bai,
    diem_cao_nhat: diemCaoNhat,
    luot: luot ?? null,
    ket_qua: ketQua ?? null,
  };
}

// ==========================================
// CHỨC NĂNG: BẮT ĐẦU HOẶC LÀM LẠI (mục 15.4)
// Chưa có lượt thì tạo; đang có lượt còn giờ thì trả lại lượt đó; có lượt đã hết giờ thì chấm lượt đó trước rồi tạo
// lượt mới (mã lượt mới khác mã cũ). Trả id_luot, câu hỏi không có đáp án, câu đã chọn, số giây còn lại.
// ==========================================
export async function batDauLamBai(idBai, nguoiDung) {
  const bai = await xetLamBai(idBai, nguoiDung);
  const idHocVien = nguoiDung.id_hoc_vien;
  return withTransaction(async (conn) => {
    await luotLamBaiRepo.taoNeuChuaCo(idHocVien, bai.id, conn);
    let luot = await luotLamBaiRepo.khoaLuot(idHocVien, bai.id, conn);
    if (giayConLai(luot, bai) === 0) {
      await chamVaXoa(luot, bai, conn);
      await luotLamBaiRepo.taoNeuChuaCo(idHocVien, bai.id, conn);
      luot = await luotLamBaiRepo.khoaLuot(idHocVien, bai.id, conn);
    }
    return thongTinLuot(luot, bai, conn);
  });
}

// ==========================================
// CHỨC NĂNG: LƯU MỘT CÂU TRẢ LỜI (mục 15.3, 15.4)
// Câu không có trong bài: 400. Lượt không còn hoặc đã là lượt khác: 409 LUOT_DA_HUY. Đã hết giờ: 409 HET_GIO
// "Đã hết giờ, bài được tự nộp.", không chấm ở đây, trang tự gửi lệnh nộp.
// ==========================================
export async function luuCauTraLoi(idBai, { id_luot: idLuot, so_thu_tu: soThuTu, lua_chon: luaChon }, nguoiDung) {
  const bai = await xetLamBai(idBai, nguoiDung);
  const [demCau] = await baiHocRepo.demCauHoi([bai.id]);
  if (soThuTu > (demCau?.so_cau ?? 0)) throw loi400(SAI_CHUNG);

  await withTransaction(async (conn) => {
    const luot = await luotLamBaiRepo.khoaLuot(nguoiDung.id_hoc_vien, bai.id, conn);
    kiemLuotDangLam(luot, idLuot);
    if (giayConLai(luot, bai) === 0) throw loi409(HET_GIO, { ma: 'HET_GIO' });
    await luotLamBaiRepo.luuMotCau(luot.id, soThuTu, luaChon, conn);
  });
  return { da_luu: true };
}

// ==========================================
// CHỨC NĂNG: NỘP BÀI (mục 15.4, 15.5)
// Chấm theo câu đã lưu (lệnh nộp không mang đáp án), cập nhật tiến độ, xóa lượt, trong một giao dịch. Nộp khi đã hết
// giờ vẫn chấm, het_gio true. Lượt không còn hoặc đã là lượt khác: 409 LUOT_DA_HUY.
// ==========================================
export async function nopBai(idBai, idLuot, nguoiDung) {
  const bai = await xetLamBai(idBai, nguoiDung);
  return withTransaction(async (conn) => {
    const luot = await luotLamBaiRepo.khoaLuot(nguoiDung.id_hoc_vien, bai.id, conn);
    kiemLuotDangLam(luot, idLuot);
    return chamVaXoa(luot, bai, conn);
  });
}
