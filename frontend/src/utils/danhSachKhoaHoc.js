// Hàm thuần của trang danh sách khóa học (Phần 10): đọc bộ lọc từ đường dẫn, ghi bộ lọc thành đường dẫn,
// đổi khoảng giá thành tham số gửi máy chủ, chữ tiêu đề và chữ nhãn bộ lọc.
// Bộ lọc: { tuKhoa, danhMuc: [id], gia, sapXep, trang }. gia là chữ trên đường dẫn: 'duoi-200', '200-500',
// 'tren-500', '<từ>-<đến>' (bỏ trống một đầu được) hoặc '' (không lọc giá).
import { dinhDangTien } from './dinhDang.js'

export const SO_KHOA_MOI_TRANG = 9
export const TU_KHOA_TOI_DA = 200
export const SAP_XEP_MAC_DINH = 'nhieu-hoc-vien'
export const KHOANG_GIA_SAI = 'Khoảng giá không hợp lệ'

export const CAC_CACH_SAP_XEP = [
  ['nhieu-hoc-vien', 'Nhiều học viên nhất'],
  ['moi-nhat', 'Mới nhất'],
  ['gia-tang', 'Giá thấp đến cao'],
  ['gia-giam', 'Giá cao đến thấp'],
  ['nhieu-bai', 'Nhiều bài nhất'],
]

// Khoảng giá có sẵn: "Dưới" là nhỏ hơn, "Trên" là lớn hơn (Phần 10 mục 10.4), giá là số nguyên đồng
export const KHOANG_GIA_CO_SAN = [
  ['duoi-200', 'Dưới 200.000đ', { den: 199999 }],
  ['200-500', '200.000đ - 500.000đ', { tu: 200000, den: 500000 }],
  ['tren-500', 'Trên 500.000đ', { tu: 500001 }],
]

const MAU_ID = /^[1-9]\d{0,9}$/
const MAU_GIA_TU_NHAP = /^(\d{0,15})-(\d{0,15})$/

// Gộp nhiều dấu cách liền nhau thành một, bỏ ở hai đầu, dài quá 200 ký tự thì cắt (kế hoạch Phần 10 câu U10)
export const chuanHoaTuKhoa = (chu) => chu.replace(/\s+/g, ' ').trim().slice(0, TU_KHOA_TOI_DA).trim()

const khoangCoSan = (gia) => KHOANG_GIA_CO_SAN.find(([ma]) => ma === gia)

// Khoảng tự nhập { tu, den } (số hoặc null), không phải khoảng tự nhập thì null
function docGiaTuNhap(gia) {
  if (khoangCoSan(gia)) return null
  const khop = MAU_GIA_TU_NHAP.exec(gia)
  if (!khop || (!khop[1] && !khop[2])) return null
  return { tu: khop[1] ? Number(khop[1]) : null, den: khop[2] ? Number(khop[2]) : null }
}

// Ghi khoảng tự nhập thành chữ trên đường dẫn. Chữ trùng mã khoảng có sẵn (ví dụ Từ 200, Đến 500 thành "200-500")
// thì thêm số 0 ở đầu để không bị đọc nhầm thành "200.000đ - 500.000đ".
export function taoGiaTuNhap(tu, den) {
  if (tu === '' && den === '') return ''
  const gia = `${tu === '' ? '' : Number(tu)}-${den === '' ? '' : Number(den)}`
  return khoangCoSan(gia) ? `0${gia}` : gia
}

// { tu, den } của bộ lọc giá đang chọn (số hoặc null), không lọc giá thì null
export function khoangGia(gia) {
  const coSan = khoangCoSan(gia)
  if (coSan) return { tu: coSan[2].tu ?? null, den: coSan[2].den ?? null }
  return docGiaTuNhap(gia)
}

export const laGiaCoSan = (gia) => Boolean(khoangCoSan(gia))

// Khoảng tự nhập có "Từ" lớn hơn "Đến"
export function laKhoangGiaSai(gia) {
  const k = docGiaTuNhap(gia)
  return Boolean(k && k.tu !== null && k.den !== null && k.tu > k.den)
}

// Đọc bộ lọc từ đường dẫn. Giá trị sai định dạng coi như không có, không báo lỗi (kế hoạch Phần 10 câu U8).
export function docBoLoc(thamSo) {
  const tuKhoa = chuanHoaTuKhoa(thamSo.get('tu_khoa') ?? '')
  const danhMuc = [
    ...new Set(
      (thamSo.get('danh_muc') ?? '')
        .split(',')
        .filter((id) => MAU_ID.test(id))
        .map(Number),
    ),
  ]
  const gia = thamSo.get('gia') ?? ''
  const sapXep = thamSo.get('sap_xep') ?? ''
  const trang = thamSo.get('trang') ?? ''
  return {
    tuKhoa,
    danhMuc,
    gia: khoangGia(gia) ? gia : '',
    sapXep: CAC_CACH_SAP_XEP.some(([ma]) => ma === sapXep) ? sapXep : SAP_XEP_MAC_DINH,
    trang: /^[1-9]\d{0,5}$/.test(trang) ? Number(trang) : 1,
  }
}

// Ghi bộ lọc thành đường dẫn /khoa-hoc?..., bỏ các mục trống và giá trị mặc định
export function taoDuongDan({ tuKhoa = '', danhMuc = [], gia = '', sapXep = SAP_XEP_MAC_DINH, trang = 1 }) {
  const thamSo = new URLSearchParams()
  if (tuKhoa) thamSo.set('tu_khoa', tuKhoa)
  if (danhMuc.length) thamSo.set('danh_muc', danhMuc.join(','))
  if (gia) thamSo.set('gia', gia)
  if (sapXep !== SAP_XEP_MAC_DINH) thamSo.set('sap_xep', sapXep)
  if (trang > 1) thamSo.set('trang', String(trang))
  const chuoi = thamSo.toString()
  return chuoi ? `/khoa-hoc?${chuoi}` : '/khoa-hoc'
}

// Tham số gửi GET /api/khoa-hoc (Phần 10 mục 10.5). Khoảng ngược vẫn gửi đủ, máy chủ tự bỏ lọc giá.
export function thamSoMayChu({ tuKhoa, danhMuc, gia, sapXep, trang }) {
  const thamSo = { sap_xep: sapXep, trang }
  if (tuKhoa) thamSo.tu_khoa = tuKhoa
  if (danhMuc.length) thamSo.danh_muc = danhMuc.join(',')
  const k = khoangGia(gia)
  if (k?.tu !== null && k?.tu !== undefined) thamSo.gia_tu = k.tu
  if (k?.den !== null && k?.den !== undefined) thamSo.gia_den = k.den
  return thamSo
}

// Tiêu đề lớn (kế hoạch Phần 10 câu U1): từ khóa, rồi đúng 1 danh mục, rồi "Mới nhất" khi không lọc
export function tieuDeDanhSach({ tuKhoa, danhMuc, gia, sapXep }, cacDanhMuc) {
  if (tuKhoa) return `Kết quả cho "${tuKhoa}"`
  if (danhMuc.length === 1) {
    const dm = cacDanhMuc.find((d) => d.id === danhMuc[0])
    if (dm) return dm.ten
  }
  if (sapXep === 'moi-nhat' && !danhMuc.length && !gia) return 'Khóa học mới nhất'
  return 'Khóa học nổi bật'
}

// Chữ nhãn giá dưới tiêu đề (kế hoạch Phần 10 câu U5); khoảng ngược không lọc nên không có nhãn
export function nhanGia(gia) {
  const coSan = khoangCoSan(gia)
  if (coSan) return `Giá: ${coSan[1]}`
  const k = docGiaTuNhap(gia)
  if (!k || laKhoangGiaSai(gia)) return null
  if (k.tu === null) return `Giá: Đến ${dinhDangTien(k.den)}`
  if (k.den === null) return `Giá: Từ ${dinhDangTien(k.tu)}`
  return `Giá: ${dinhDangTien(k.tu)} - ${dinhDangTien(k.den)}`
}

// Bỏ từ khóa, giữ danh mục, giá, cách sắp, về trang 1 (nút ✕ của nhãn từ khóa và nút "Bỏ từ khóa, giữ bộ lọc")
export const duongDanBoTuKhoa = (boLoc) => taoDuongDan({ ...boLoc, tuKhoa: '', trang: 1 })

// Hàng nhãn bộ lọc đang dùng dưới tiêu đề: từ khóa đứng đầu, rồi từng danh mục, rồi giá. Mỗi nhãn { khoa, chu, bo },
// bo là đường dẫn khi bấm ✕ (bỏ đúng mục đó, về trang 1). Id danh mục không có trong danh sách thì không có nhãn.
export function cacNhanBoLoc(boLoc, cacDanhMuc) {
  const cacNhan = []
  if (boLoc.tuKhoa) cacNhan.push({ khoa: 'tu-khoa', chu: `Từ khóa: ${boLoc.tuKhoa}`, bo: duongDanBoTuKhoa(boLoc) })
  for (const id of boLoc.danhMuc) {
    const dm = cacDanhMuc.find((d) => d.id === id)
    if (dm) {
      const conLai = boLoc.danhMuc.filter((khac) => khac !== id)
      cacNhan.push({ khoa: `dm${id}`, chu: `Danh mục: ${dm.ten}`, bo: taoDuongDan({ ...boLoc, danhMuc: conLai, trang: 1 }) })
    }
  }
  const chuGia = nhanGia(boLoc.gia)
  if (chuGia) cacNhan.push({ khoa: 'gia', chu: chuGia, bo: taoDuongDan({ ...boLoc, gia: '', trang: 1 }) })
  return cacNhan
}

// Màn không có kết quả có nút "Bỏ từ khóa, giữ bộ lọc" khi có từ khóa và đang lọc danh mục hoặc khoảng giá hợp lệ
export const coNutBoTuKhoa = ({ tuKhoa, danhMuc, gia }) => Boolean(tuKhoa) && (danhMuc.length > 0 || nhanGia(gia) !== null)
