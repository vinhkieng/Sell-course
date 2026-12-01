// Hàm thuần của trang chi tiết khóa học (Phần 11 mục 11.3): tách ý, nhãn loại bài, ai bấm bài được, dòng nhắc.
import { dinhDangDiemTracNghiem } from './dinhDang.js'
import { dinhDangThoiLuong, LOAI_BAI } from './soanKhoaHoc.js'
import { TRANG_THAI_KHOA } from './quanLyKhoaHoc.js'

// Vai trò người xem do máy chủ trả (GET /api/khoa-hoc/:id, mục 11.6)
export const NGUOI_XEM = Object.freeze({
  KHACH: 'khach',
  HOC_VIEN_CHUA_MUA: 'hoc_vien_chua_mua',
  HOC_VIEN_CO_QUYEN_HOC: 'hoc_vien_co_quyen_hoc',
  CHU_KHOA: 'chu_khoa',
  NGUOI_CUNG_CAP_KHAC: 'nguoi_cung_cap_khac',
  ADMIN: 'admin',
})

// Mỗi dòng của ô dữ liệu là một ý (hoặc một đoạn mô tả); bỏ dòng trống, bỏ khoảng trắng hai đầu (kế hoạch câu U8)
export function tachDong(chu) {
  return (chu ?? '')
    .split(/\r?\n/)
    .map((dong) => dong.trim())
    .filter(Boolean)
}

// Mô tả ngắn ở khối đầu: đoạn đầu của mô tả
export const doanDau = (moTa) => tachDong(moTa)[0] ?? ''

// Số thứ tự hai chữ số: 1 -> "01"
export const soHaiChuSo = (so) => String(so).padStart(2, '0')

// Nhãn loại bài: "Video, 05:40", "Tài liệu", "Trắc nghiệm, 5 câu, 15 phút"; học viên đã làm bài trắc nghiệm thì
// thêm điểm cao nhất ở đầu: "8,00/10, trắc nghiệm, 5 câu, 15 phút" (mục 11.3, kế hoạch câu U9)
export function nhanLoaiBai(bai, diem) {
  if (bai.loai === LOAI_BAI.VIDEO) return `Video, ${dinhDangThoiLuong(bai.thoi_luong)}`
  if (bai.loai !== LOAI_BAI.TRAC_NGHIEM) return bai.loai
  const phan = `${bai.so_cau} câu, ${bai.thoi_gian_lam_bai} phút`
  return diem === undefined || diem === null
    ? `Trắc nghiệm, ${phan}`
    : `${dinhDangDiemTracNghiem(diem)}, trắc nghiệm, ${phan}`
}

const laChuHoacAdmin = (vaiTro) => vaiTro === NGUOI_XEM.CHU_KHOA || vaiTro === NGUOI_XEM.ADMIN

// Nhãn "Học thử miễn phí" ở bài số 1: mọi người trừ chủ khóa và admin
export const coNhanHocThu = (vaiTro, bai) => bai.so_thu_tu === 1 && !laChuHoacAdmin(vaiTro)

// Nút "Xem thử" ở bài số 1: chỉ người chưa có quyền học (không tính chủ khóa, admin)
export const coNutXemThu = (vaiTro, bai) =>
  coNhanHocThu(vaiTro, bai) && vaiTro !== NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC

// Bấm một bài thì làm gì (mục 11.3):
//   'mo'          mở trang học của bài đó (Phần 14)
//   'trac_nghiem' chủ khóa, admin mở hộp xem câu hỏi kèm đáp án
//   'nhac'        hiện dòng nhắc dưới dòng bài (bài bị khóa với người này)
//   'khong'       không bấm được (chủ khóa xem khóa bị gỡ vĩnh viễn, kế hoạch câu N1)
export function cachBamBai(vaiTro, bai, trangThaiKhoa) {
  if (laChuHoacAdmin(vaiTro)) {
    if (vaiTro === NGUOI_XEM.CHU_KHOA && trangThaiKhoa === TRANG_THAI_KHOA.BI_GO) return 'khong'
    return bai.loai === LOAI_BAI.TRAC_NGHIEM ? 'trac_nghiem' : 'mo'
  }
  if (vaiTro === NGUOI_XEM.HOC_VIEN_CO_QUYEN_HOC || bai.so_thu_tu === 1) return 'mo'
  return 'nhac'
}

// Câu dòng nhắc khi bấm bài bị khóa (mục 11.8)
export function cauDongNhac(vaiTro) {
  if (vaiTro === NGUOI_XEM.KHACH) return 'Vui lòng đăng nhập và mua khóa học để xem bài học này'
  if (vaiTro === NGUOI_XEM.NGUOI_CUNG_CAP_KHAC) return 'Bạn không thể xem nội dung khóa học của người cung cấp khác'
  return 'Bạn cần mua khóa học này để xem bài học'
}

// Trang học của một bài (Phần 14 mục 14.3)
export const duongBaiHoc = (idKhoa, idBai) => `/khoa-hoc/${idKhoa}/hoc/${idBai}`

// Nút "Đăng nhập" ở dòng nhắc: đăng nhập xong quay lại đúng trang này, giữ cả ?ref (kế hoạch câu U10)
export const duongDangNhap = (duongDanHienTai) => `/dang-nhap?quay_lai=${encodeURIComponent(duongDanHienTai)}`

// Phần trăm từng mức sao, làm tròn thành số nguyên (Phần chung C10): { 5: 72, 4: 19, ... }. Chưa có lượt nào thì 0.
export function phanTramSao(soLuotSao, tong) {
  const ketQua = {}
  for (const sao of [5, 4, 3, 2, 1]) ketQua[sao] = tong > 0 ? Math.round(((soLuotSao[sao] ?? 0) * 100) / tong) : 0
  return ketQua
}

// Phần tô màu của ngôi sao thứ viTri (1 đến 5) khi điểm trung bình là diem: 1 là đầy, 0 là rỗng, 0,7 là tô 70%
export const phanToSao = (diem, viTri) => Math.min(1, Math.max(0, diem - (viTri - 1)))

// Mã giới thiệu cần ghi nhớ khi mở trang (mục 11.5, kế hoạch câu K5), hoặc null. Chỉ ghi khi:
//   laLanMoDau: đây là trang đầu tiên hiện ra sau khi trình duyệt tải trang mới (không phải chuyển trang bên trong web);
//   trang trước (referrer) không thuộc địa chỉ website; địa chỉ có ?ref=<mã>.
export function maCanGhiNho({ search, referrer, origin, laLanMoDau }) {
  if (!laLanMoDau) return null
  const ma = (new URLSearchParams(search).get('ref') ?? '').trim()
  if (!ma) return null
  if (referrer) {
    try {
      if (new URL(referrer).origin === origin) return null
    } catch {
      // referrer hỏng thì coi như mở từ ngoài vào
    }
  }
  return ma
}
