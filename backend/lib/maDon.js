// Mã đơn hiển thị AVA-yymmdd-nnnn (Phần chung C10) và mã gửi VNPay bỏ gạch nối AVAyymmddnnnn (Phần 13 mục 13.5).
// Mã đơn không lưu thành cột: ghép từ don_hang.id và phần ngày yymmdd của ngay_tao (lấy bằng DATE_FORMAT của MySQL).

// id 12, '261201' -> 'AVA-261201-0012'; id vượt 9999 thì để nguyên số chữ số
export function dungMaDon(id, ngayMaDon) {
  return `AVA-${ngayMaDon}-${String(id).padStart(4, '0')}`;
}

// 'AVA-261201-0012' -> 'AVA2612010012' (tài liệu VNPay ghi vnp_TxnRef chỉ gồm chữ và số)
export function maGuiVnpay(maDon) {
  return maDon.replaceAll('-', '');
}

// Mã đơn admin gõ để tìm (Phần 22 mục 22.3): 'AVA-261201-0012' (không phân biệt hoa thường, kế hoạch câu U4) ->
// { id: 12, ngay: '261201' }; sai dạng thì null. Nơi gọi tìm đơn theo id rồi so phần ngày với ngay_tao (Phần chung C10).
export function tachMaDon(ma) {
  const khop = /^AVA-(\d{6})-(\d{4,10})$/i.exec(ma);
  if (!khop) return null;
  const id = Number(khop[2]);
  return id >= 1 && id <= 2147483647 ? { id, ngay: khop[1] } : null;
}

// Mã VNPay gửi về 'AVA2612010012' -> id đơn 12; sai dạng thì null. Nơi gọi tìm đơn theo id rồi dựng lại mã gửi
// từ đơn đó và so nguyên chuỗi, nhờ vậy phần ngày yymmdd cũng được so với ngay_tao (Phần 13 mục 13.6).
export function tachMaGuiVnpay(ma) {
  const khop = typeof ma === 'string' ? /^AVA\d{6}(\d{4,10})$/.exec(ma) : null;
  if (!khop) return null;
  const id = Number(khop[1]);
  return id >= 1 && id <= 2147483647 ? id : null;
}
