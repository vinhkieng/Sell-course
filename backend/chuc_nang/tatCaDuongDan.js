// Gom địa chỉ API của mọi chức năng vào một chỗ; app.js gắn file này sau /api.
// Mỗi chức năng có file backend/chuc_nang/<tên>/<tênChứcNăng>.duongDan.js ghi đủ địa chỉ của nó.
// Làm chức năng mới thì import file .duongDan.js của chức năng đó rồi thêm một dòng router.use ở cuối file này.
import { Router } from 'express';
import { canDangNhap, canVaiTro } from '../middleware/auth.js';
import { VAI_TRO } from '../constants/vaiTro.js';
import khungTrang from './khung_trang/khungTrang.duongDan.js';
import chinhSach from './chinh_sach/chinhSach.duongDan.js';
import dangKy from './dang_ky/dangKy.duongDan.js';
import dangNhap from './dang_nhap/dangNhap.duongDan.js';
import dangXuat from './dang_xuat/dangXuat.duongDan.js';
import quenMatKhau from './quen_mat_khau/quenMatKhau.duongDan.js';
import hoSo from './ho_so/hoSo.duongDan.js';
import doiMatKhau from './doi_mat_khau/doiMatKhau.duongDan.js';
import doiGmail from './doi_gmail/doiGmail.duongDan.js';
import layAnh from './lay_anh/layAnh.duongDan.js';
import quanTriDanhMuc from './quan_tri_danh_muc/quanTriDanhMuc.duongDan.js';
import taoKhoaHoc from './tao_khoa_hoc/taoKhoaHoc.duongDan.js';
import quanLyKhoaHoc from './quan_ly_khoa_hoc/quanLyKhoaHoc.duongDan.js';
import trangChu from './trang_chu/trangChu.duongDan.js';
import danhSachKhoaHoc from './danh_sach_khoa_hoc/danhSachKhoaHoc.duongDan.js';
import chiTietKhoaHoc from './chi_tiet_khoa_hoc/chiTietKhoaHoc.duongDan.js';
import gioiThieu from './gioi_thieu/gioiThieu.duongDan.js';
import gioHang from './gio_hang/gioHang.duongDan.js';
import datHang from './dat_hang/datHang.duongDan.js';
import thanhToan from './thanh_toan/thanhToan.duongDan.js';
import donHang from './don_hang/donHang.duongDan.js';
import trangHoc from './trang_hoc/trangHoc.duongDan.js';
import tracNghiem from './trac_nghiem/tracNghiem.duongDan.js';
import danhGiaBaoCao from './danh_gia_bao_cao/danhGiaBaoCao.duongDan.js';
import viRutTien from './vi_rut_tien/viRutTien.duongDan.js';
import thongBao from './thong_bao/thongBao.duongDan.js';
import quanTriKhoaHoc from './quan_tri_khoa_hoc/quanTriKhoaHoc.duongDan.js';
import quanTriBaoCao from './quan_tri_bao_cao/quanTriBaoCao.duongDan.js';
import quanTriNguoiDung from './quan_tri_nguoi_dung/quanTriNguoiDung.duongDan.js';
import quanTriDonHang from './quan_tri_don_hang/quanTriDonHang.duongDan.js';
import quanTriRutTien from './quan_tri_rut_tien/quanTriRutTien.duongDan.js';
import quanTriChinhSach from './quan_tri_chinh_sach/quanTriChinhSach.duongDan.js';
import quanTriBanner from './quan_tri_banner/quanTriBanner.duongDan.js';

const router = Router();

// Chặn theo nhóm địa chỉ (Phần chung C5). Đặt trước mọi chức năng nên chặn cả địa chỉ gõ sai trong nhóm:
// chưa đăng nhập thì 401, sai vai trò thì 403.
router.use('/quan-tri', canVaiTro(VAI_TRO.ADMIN));
router.use('/nguoi-cung-cap', canVaiTro(VAI_TRO.NGUOI_CUNG_CAP));
router.use('/ho-so', canDangNhap);
// Đặt hàng, đơn hàng của học viên (Phần 13 mục 13.11); hai đường VNPay gọi về nằm ở nhóm /thanh-toan, không chặn
router.use('/dat-hang', canVaiTro(VAI_TRO.HOC_VIEN));
router.use('/don-hang', canVaiTro(VAI_TRO.HOC_VIEN));
// Khóa học của tôi, tiến độ học của học viên (Phần 14 mục 14.8)
router.use('/hoc-vien', canVaiTro(VAI_TRO.HOC_VIEN));
// Chuông và trang Thông báo chỉ của người cung cấp (Phần 18 mục 18.5)
router.use('/thong-bao', canVaiTro(VAI_TRO.NGUOI_CUNG_CAP));

router.use(khungTrang);
router.use(chinhSach);
router.use(dangKy);
router.use(dangNhap);
router.use(dangXuat);
router.use(quenMatKhau);
router.use(hoSo);
router.use(doiMatKhau);
router.use(doiGmail);
router.use(layAnh);
router.use(quanTriDanhMuc);
router.use(taoKhoaHoc);
router.use(quanLyKhoaHoc);
router.use(trangChu);
router.use(danhSachKhoaHoc);
router.use(chiTietKhoaHoc);
router.use(gioiThieu);
router.use(gioHang);
router.use(datHang);
router.use(thanhToan);
router.use(donHang);
router.use(trangHoc);
router.use(tracNghiem);
router.use(danhGiaBaoCao);
router.use(viRutTien);
router.use(thongBao);
router.use(quanTriKhoaHoc);
router.use(quanTriBaoCao);
router.use(quanTriNguoiDung);
router.use(quanTriDonHang);
router.use(quanTriRutTien);
router.use(quanTriChinhSach);
router.use(quanTriBanner);

export default router;
