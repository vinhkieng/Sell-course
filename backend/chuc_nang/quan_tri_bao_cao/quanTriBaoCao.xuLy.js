// Luật của trang "Báo cáo khóa học" và "Báo cáo đánh giá" (Phần 20): gom phiếu thành dòng, mở xem là coi như
// "Không vi phạm" (chỉ các phiếu admin đang thấy trên dòng), ẩn đánh giá. Ẩn hoặc gỡ khóa làm ở trang chi tiết khóa (Phần 19).
import { withTransaction } from '../../database/db.js';
import { loi404, loi409 } from '../../lib/httpError.js';
import { SO_DONG_QUAN_TRI_MOI_TRANG as SO_DONG } from '../../constants/nghiepVu.js';
import * as baoCaoKhoaHocRepo from '../../repositories/baoCaoKhoaHocRepository.js';
import * as baoCaoDanhGiaRepo from '../../repositories/baoCaoDanhGiaRepository.js';
import * as danhGiaRepo from '../../repositories/danhGiaRepository.js';

// ==========================================
// DÙNG CHUNG: CÂU BÁO VÀ SỐ ĐẾM
// ==========================================
const DA_BI_AN = 'Đánh giá này đã bị ẩn.';

// so_dem có ba trường tat_ca, chua_xu_ly, da_xu_ly; tong là số dòng của lựa chọn đang xem
const tongCuaLoc = (soDem, loc) => soDem[loc.replaceAll('-', '_')];

// ==========================================
// CHỨC NĂNG: DANH SÁCH BÁO CÁO KHÓA HỌC (mục 20.3, 20.4)
// Ba số đếm, một trang 20 dòng và phiếu của các dòng đọc trong cùng một giao dịch nên cùng một ảnh chụp dữ liệu, số
// luôn khớp nhau dù có phiếu mới gửi tới giữa chừng. Mỗi dòng kèm mọi phiếu của nó cho hộp "Các báo cáo (N)".
// ==========================================
const khoaNhom = (idBai, idKhoa, bienPhap) => `${idBai ?? ''}|${idKhoa ?? ''}|${bienPhap ?? ''}`;

export async function danhSachBaoCaoKhoaHoc(loc, trang) {
  return withTransaction(async (conn) => {
    const soDem = await baoCaoKhoaHocRepo.demDongQuanTri(conn);
    const cacDong = await baoCaoKhoaHocRepo.layTrangQuanTri(loc, SO_DONG, (trang - 1) * SO_DONG, conn);
    const cacPhieu = await baoCaoKhoaHocRepo.layPhieuCuaCacMuc(
      cacDong.filter((d) => d.id_bai_hoc).map((d) => d.id_bai_hoc),
      cacDong.filter((d) => d.id_khoa_gioi_thieu).map((d) => d.id_khoa_gioi_thieu),
      conn,
    );
    const phieuTheoNhom = Map.groupBy(cacPhieu, (p) => khoaNhom(p.id_bai_hoc, p.id_khoa_hoc, p.bien_phap_xu_ly));

    const dong = cacDong.map((d) => ({
      loai: d.id_bai_hoc ? 'bai' : 'gioi_thieu',
      id_muc: d.id_bai_hoc ?? d.id_khoa_gioi_thieu,
      id_khoa_hoc: d.id_khoa_hoc,
      ten_khoa_hoc: d.ten_khoa_hoc,
      khoa_da_xoa: d.khoa_da_xoa === 1,
      bai: d.id_bai_hoc ? { so_thu_tu: d.so_thu_tu, ten_bai_hoc: d.ten_bai_hoc, da_xoa: d.bai_da_xoa === 1 } : null,
      ly_do: d.ly_do,
      ghi_chu: d.ghi_chu,
      ngay_gui: d.ngay_gui,
      bien_phap_xu_ly: d.bien_phap_xu_ly,
      nguoi_xu_ly: d.nguoi_xu_ly,
      so_bao_cao: d.so_bao_cao,
      den_phieu: d.den_phieu,
      cac_phieu: (phieuTheoNhom.get(khoaNhom(d.id_bai_hoc, d.id_khoa_gioi_thieu, d.bien_phap_xu_ly)) ?? []).map(
        (p) => ({
          id: p.id,
          nguoi_bao_cao: p.nguoi_bao_cao,
          ly_do: p.ly_do,
          ghi_chu: p.ghi_chu,
          ngay_gui: p.ngay_gui,
          nguoi_xu_ly: p.nguoi_xu_ly,
        }),
      ),
    }));
    return { loc, trang, so_dem: soDem, tong: tongCuaLoc(soDem, loc), dong };
  });
}

// ==========================================
// CHỨC NĂNG: MỞ MỤC BÁO CÁO KHÓA HỌC (mục 20.4)
// Trang chỉ gọi khi bấm "Mở khóa học" ở dòng "Chưa xử lý". Các phiếu đang chờ của mục có id không lớn hơn den_phieu
// (các phiếu admin đang thấy) thành 'Không vi phạm'; phiếu tới sau vẫn chờ. Mục chưa có phiếu nào: 404.
// ==========================================
export async function moMuc(nguoiDung, muc, denPhieu) {
  const idKhoaHoc = await baoCaoKhoaHocRepo.timKhoaCuaMuc(muc);
  if (idKhoaHoc === null) throw loi404();
  await baoCaoKhoaHocRepo.doiChoThanhKhongViPham(muc, denPhieu, nguoiDung.id_quan_tri_vien);
  return { id_khoa_hoc: idKhoaHoc };
}

// ==========================================
// CHỨC NĂNG: DANH SÁCH BÁO CÁO ĐÁNH GIÁ (mục 20.3, 20.5)
// Như danh sách báo cáo khóa học, gom theo đánh giá. Mỗi dòng có nội dung lúc bị báo cáo của phiếu mới nhất và cờ
// da_sua (nội dung hiện tại khác bản đó).
// ==========================================
export async function danhSachBaoCaoDanhGia(loc, trang) {
  return withTransaction(async (conn) => {
    const soDem = await baoCaoDanhGiaRepo.demDongQuanTri(conn);
    const dong = await baoCaoDanhGiaRepo.layTrangQuanTri(loc, SO_DONG, (trang - 1) * SO_DONG, conn);
    return { loc, trang, so_dem: soDem, tong: tongCuaLoc(soDem, loc), dong };
  });
}

// ==========================================
// CHỨC NĂNG: XEM CHI TIẾT ĐÁNH GIÁ BỊ BÁO CÁO (mục 20.5)
// Có den_phieu (bấm ở dòng "Chưa xử lý"): các phiếu đang chờ tới id đó thành 'Không vi phạm'. Không có (dòng đã xử
// lý): không đổi phiếu nào. Trả đánh giá hiện tại và mọi phiếu (kèm người xử lý); da_sua bật khi có ít nhất một phiếu
// có nội dung lúc báo cáo khác hiện tại (kế hoạch câu U6); đánh giá đã bị ẩn thì kèm người ẩn và lý do ẩn (chỉ đường
// này của admin trả hai trường đó). Đánh giá chưa có phiếu nào: 404.
// ==========================================
export async function xemChiTietDanhGia(nguoiDung, idDanhGia, denPhieu) {
  const danhGia = await danhGiaRepo.timChoQuanTri(idDanhGia);
  if (!danhGia || !(await baoCaoDanhGiaRepo.coPhieu(idDanhGia))) throw loi404();
  if (denPhieu) await baoCaoDanhGiaRepo.doiChoThanhKhongViPham(idDanhGia, denPhieu, nguoiDung.id_quan_tri_vien);

  const cacPhieu = await baoCaoDanhGiaRepo.layCuaDanhGia(idDanhGia);
  return {
    id: danhGia.id,
    ten_khoa_hoc: danhGia.ten_khoa_hoc,
    nguoi_viet: danhGia.nguoi_viet,
    danh_gia: {
      so_sao: danhGia.so_sao,
      nhan_xet: danhGia.nhan_xet,
      ngay_tao: danhGia.ngay_tao,
      bi_an: danhGia.bi_an,
      nguoi_an: danhGia.bi_an ? danhGia.nguoi_an : null,
      ly_do_an: danhGia.bi_an ? danhGia.ly_do_an : null,
      da_sua: cacPhieu.some((p) => p.khac_hien_tai),
    },
    cac_phieu: cacPhieu,
  };
}

// ==========================================
// CHỨC NĂNG: ẨN ĐÁNH GIÁ (mục 20.5)
// Một giao dịch: khóa dòng đánh giá, kiểm còn có phiếu và chưa bị ẩn (admin khác vừa ẩn thì 409 "Đánh giá này đã bị
// ẩn."), ghi bi_an, lý do, admin, rồi mọi phiếu của đánh giá thành 'Ẩn đánh giá'. Điểm trung bình tự tính lại vì câu
// "đánh giá hợp lệ" (Phần 16) đã bỏ đánh giá bị ẩn. Người viết không được thông báo.
// ==========================================
export async function anDanhGia(nguoiDung, idDanhGia, lyDo) {
  return withTransaction(async (conn) => {
    const danhGia = await danhGiaRepo.timChoQuanTri(idDanhGia, conn, true);
    if (!danhGia || !(await baoCaoDanhGiaRepo.coPhieu(idDanhGia, conn))) throw loi404();
    if (danhGia.bi_an) throw loi409(DA_BI_AN, { ma: 'TRANG_THAI_DA_DOI' });

    await danhGiaRepo.an(idDanhGia, lyDo, nguoiDung.id_quan_tri_vien, conn);
    await baoCaoDanhGiaRepo.doiTatCaThanhAn(idDanhGia, nguoiDung.id_quan_tri_vien, conn);
    return { bi_an: true };
  });
}
