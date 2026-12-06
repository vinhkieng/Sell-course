// Nhận yêu cầu của trang "Báo cáo khóa học" và "Báo cáo đánh giá" (Phần 20 mục 20.6), gọi xử lý, trả kết quả.
import * as xuLy from './quanTriBaoCao.xuLy.js';

// ==========================================
// CHỨC NĂNG: BÁO CÁO KHÓA HỌC (mục 20.3, 20.4)
// Danh sách trả { loc, trang, so_dem, tong, dong }; mở mục trả { id_khoa_hoc }.
// ==========================================
export async function danhSachBaoCaoKhoaHoc(req, res) {
  const { loc, trang } = req.validated.query;
  res.json(await xuLy.danhSachBaoCaoKhoaHoc(loc, trang));
}

export async function moMuc(req, res) {
  const { muc, den_phieu: denPhieu } = req.validated.body;
  res.json(await xuLy.moMuc(req.nguoiDung, muc, denPhieu));
}

// ==========================================
// CHỨC NĂNG: BÁO CÁO ĐÁNH GIÁ (mục 20.3, 20.5)
// Danh sách trả { loc, trang, so_dem, tong, dong }; xem chi tiết trả dữ liệu hộp chi tiết; ẩn trả { bi_an: true }.
// ==========================================
export async function danhSachBaoCaoDanhGia(req, res) {
  const { loc, trang } = req.validated.query;
  res.json(await xuLy.danhSachBaoCaoDanhGia(loc, trang));
}

export async function xemChiTietDanhGia(req, res) {
  res.json(await xuLy.xemChiTietDanhGia(req.nguoiDung, req.validated.params.id, req.validated.body.den_phieu));
}

export async function anDanhGia(req, res) {
  res.json(await xuLy.anDanhGia(req.nguoiDung, req.validated.params.id, req.validated.body.ly_do));
}
