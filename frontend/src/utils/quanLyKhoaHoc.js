// Hàm thuần của trang quản lý khóa học và mục "Quản lý khóa học" ở hồ sơ (Phần 8 mục 8.3, 8.7).
// Giá trị trạng thái chép đúng file SQL (khoa_hoc.trang_thai, bi_an_boi).
import { LOAI_BAI, docGia, dinhDangGiaKhiGo, kiemTraBuoc1, suaBai, taoDuLieuDang } from './soanKhoaHoc.js'

export const TRANG_THAI_KHOA = Object.freeze({ DANG_BAN: 'Đang bán', BI_AN: 'Bị ẩn', BI_GO: 'Bị gỡ vĩnh viễn' })
export const TU_AN = 'Tự ẩn'

export const laDangBan = (khoa) => khoa.trang_thai === TRANG_THAI_KHOA.DANG_BAN
export const laTuAn = (khoa) => khoa.trang_thai === TRANG_THAI_KHOA.BI_AN && khoa.bi_an_boi === TU_AN
export const laBiGo = (khoa) => khoa.trang_thai === TRANG_THAI_KHOA.BI_GO

// Câu hiện dưới nút "Xóa khóa học" khi nút mờ; '' khi xóa được (mục 8.3). Khóa bị gỡ vĩnh viễn thì nút mờ,
// không có câu (thiet_ke/quan_ly_khoa_hoc/buoc_1_bi_go_chi_xem.html), nên hàm này không xét trạng thái.
export function lyDoKhongXoa(khoa) {
  if (khoa.co_nguoi_mua) return 'Khóa đã có người mua chỉ được ẩn.'
  if (khoa.co_don_chua_thanh_toan_24h) return 'Khóa đang có đơn chờ thanh toán, vui lòng thử lại sau.'
  if (khoa.co_bao_cao_chua_xu_ly) return 'Khóa đang có báo cáo vi phạm chưa được xử lý, chưa xóa được.'
  return ''
}

// Đường ảnh bìa lưu trong database (anh_bia/<uuid>.jpg) đổi sang đường lấy ảnh /api/anh/anh_bia/<uuid>.jpg (Phần chung C12)
export const duongAnhBia = (duongDan) => (duongDan ? `/api/anh/${duongDan}` : null)

// Các ô bước 1 (dạng chữ như trang tạo khóa) từ chi tiết khóa máy chủ trả
export function thongTinTuMayChu(ct) {
  return {
    ten_khoa_hoc: ct.ten_khoa_hoc,
    mo_ta: ct.mo_ta,
    id_danh_muc: String(ct.id_danh_muc),
    ten_danh_muc_moi: '',
    gia_ban: dinhDangGiaKhiGo(String(ct.gia_ban)),
    hoc_duoc_gi: ct.hoc_duoc_gi ?? '',
    yeu_cau: ct.yeu_cau ?? '',
    danh_cho_ai: ct.danh_cho_ai ?? '',
  }
}

// Ảnh bìa đang có của khóa cho ô "Ảnh bìa": chỉ có ảnh và dung lượng, không có tên file (kế hoạch Phần 8 câu T4)
export function anhBiaTuMayChu(ct) {
  if (!ct.anh_bia) return null
  return { ten_file: null, dung_luong: ct.anh_bia_dung_luong, xemTruoc: duongAnhBia(ct.anh_bia), ma_file_tam: null }
}

// Bài đã có trên AVA đổi sang dạng bài trên trang (như trang tạo khóa): khoa riêng trong trang, id của bài,
// file đang dùng (không có mã file tạm), câu trắc nghiệm kèm khóa riêng
export function baiTuMayChu(b) {
  const laTracNghiem = b.loai === LOAI_BAI.TRAC_NGHIEM
  return {
    khoa: `bai-${b.id}`,
    id: b.id,
    ten_bai_hoc: b.ten_bai_hoc,
    loai: b.loai,
    file: laTracNghiem ? null : { ma_file_tam: null, ten_file: b.ten_file, dung_luong: b.dung_luong, thoi_luong: b.thoi_luong },
    thoi_gian_lam_bai: b.thoi_gian_lam_bai,
    cau_hoi: laTracNghiem
      ? b.cau_hoi.map(({ so_thu_tu: so, ...cau }) => ({ khoa: `cau-${b.id}-${so}`, ...cau }))
      : undefined,
  }
}

export const GIA_QUA_SOM = 'Giá chỉ được đổi 1 lần mỗi 24 giờ.'

// Kiểm bước 1 như trang tạo khóa, thêm luật giá chỉ đổi 1 lần mỗi 24 giờ (mục 8.4; máy chủ kiểm lại lúc "Đăng")
export function kiemTraBuoc1Sua(tt, danhMuc, khoa) {
  const loi = kiemTraBuoc1(tt, danhMuc)
  if (!loi.gia_ban && docGia(tt.gia_ban) !== khoa.gia_ban && !khoa.co_the_doi_gia) loi.gia_ban = GIA_QUA_SOM
  return loi
}

// Câu cảnh báo ở trang "Sửa bài học" khi số thứ tự vừa gõ làm bài học thử (bài số 1) đổi sang bài khác (mục 8.3).
// Bài trắc nghiệm lên số 1 thì không cảnh báo vì "Lưu bài học" sẽ báo "Bài số 1 phải là bài video hoặc tài liệu.".
export function canhBaoBaiHocThu(ds, khoaBai, chuSo, ten) {
  const bai = ds.find((b) => b.khoa === khoaBai)
  const moi = suaBai(ds, { ...bai, ten_bai_hoc: ten.trim() || bai.ten_bai_hoc }, chuSo)
  if (moi[0].khoa === ds[0].khoa || moi[0].loai === LOAI_BAI.TRAC_NGHIEM) return ''
  const tenCu = ds[0].khoa === khoaBai ? bai.ten_bai_hoc : ds[0].ten_bai_hoc
  return `Đổi số thứ tự này sẽ làm bài học thử đổi từ "${tenCu}" sang "${moi[0].ten_bai_hoc}".`
}

// Dữ liệu gửi PUT /api/nguoi-cung-cap/khoa-hoc/:id (mục 8.5): như lúc đăng khóa, thêm id bài cũ, doi_so_thu_tu,
// xoa_anh_bia (bấm "Xóa ảnh" mà không chọn ảnh mới), bai_xoa và trạng thái khóa lúc mở trang
export function taoDuLieuSua({ thongTin, anhBia, baiHoc, baiXoa, khoa }) {
  const duLieu = taoDuLieuDang(thongTin, anhBia, baiHoc)
  return {
    ...duLieu,
    thong_tin: { ...duLieu.thong_tin, xoa_anh_bia: anhBia === null },
    bai_hoc: duLieu.bai_hoc.map((b, i) => ({
      ...b,
      ...(baiHoc[i].id ? { id: baiHoc[i].id } : {}),
      doi_so_thu_tu: Boolean(baiHoc[i].doiSo),
    })),
    bai_xoa: baiXoa,
    trang_thai_luc_mo: { trang_thai: khoa.trang_thai, bi_an_boi: khoa.bi_an_boi },
  }
}
