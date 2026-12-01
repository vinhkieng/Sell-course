// Nhận yêu cầu của trang chi tiết khóa học (Phần 11 mục 11.6) và trả kết quả.
import * as xuLy from './chiTietKhoaHoc.xuLy.js';

// ==========================================
// CHỨC NĂNG: CHI TIẾT KHÓA HỌC (Phần 11)
// Trả dữ liệu trang theo người đang xem, { khong_kha_dung: true }, hoặc 404 khi người này không được xem khóa.
// ==========================================
export async function chiTiet(req, res) {
  res.json(await xuLy.layChiTiet(req.validated.params.id, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: XEM CÂU HỎI BÀI TRẮC NGHIỆM (Phần 11)
// Chủ khóa và admin xem câu hỏi kèm đáp án đúng; không phải khóa của mình thì 404.
// ==========================================
export async function xemTracNghiem(req, res) {
  const { id, idBai } = req.validated.params;
  res.json(await xuLy.layTracNghiemXem(id, idBai, req.nguoiDung));
}
