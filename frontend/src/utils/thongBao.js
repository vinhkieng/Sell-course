// Hàm thuần cho chuông và trang Thông báo của người cung cấp (Phần 18).

// Câu thông báo lưu sẵn thành một chuỗi (mục 18.4); phần in đậm như thiết kế là tên khóa kèm ngoặc kép hoặc số tiền.
// Trả [phần trước, phần đậm, phần sau]; câu không khớp mẫu thì null (hiện cả câu không đậm, kế hoạch câu K4).
const MAU_IN_DAM = [/^(Khóa học )(".*?")( đã bị [\s\S]*)$/, /^(Yêu cầu rút tiền )([\d.]+đ)( [\s\S]*)$/]

export function tachPhanDam(noiDung) {
  for (const mau of MAU_IN_DAM) {
    const khop = mau.exec(noiDung)
    if (khop) return khop.slice(1)
  }
  return null
}

// Số trang trên địa chỉ /thong-bao?trang=2; thiếu hoặc sai dạng thì trang 1 (kế hoạch câu U5)
export function docSoTrang(chu) {
  return /^[1-9]\d{0,5}$/.test(chu ?? '') ? Number(chu) : 1
}
