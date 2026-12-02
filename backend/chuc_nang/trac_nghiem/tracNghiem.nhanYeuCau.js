// Nhận yêu cầu làm bài trắc nghiệm của học viên (Phần 15 mục 15.5), gọi phần xử lý và trả kết quả.
import * as xuLy from './tracNghiem.xuLy.js';

// ==========================================
// CHỨC NĂNG: TRANG GIỚI THIỆU VÀ TRẠNG THÁI LƯỢT
// Trả thông tin giới thiệu kèm luot (còn giờ) hoặc ket_qua (lượt hết giờ vừa được chấm).
// ==========================================
export async function layTracNghiem(req, res) {
  res.json(await xuLy.layTracNghiem(req.validated.params.id, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: BẮT ĐẦU HOẶC LÀM LẠI
// Trả { id_luot, cau_hoi, cau_tra_loi, giay_con_lai }.
// ==========================================
export async function batDauLamBai(req, res) {
  res.json(await xuLy.batDauLamBai(req.validated.params.id, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: LƯU MỘT CÂU TRẢ LỜI
// Lượt đã hủy hoặc đã hết giờ: 409 kèm mã LUOT_DA_HUY hoặc HET_GIO.
// ==========================================
export async function luuCauTraLoi(req, res) {
  res.json(await xuLy.luuCauTraLoi(req.validated.params.id, req.validated.body, req.nguoiDung));
}

// ==========================================
// CHỨC NĂNG: NỘP BÀI
// Trả điểm, điểm cao nhất, thời gian làm, het_gio và đáp án của lần nộp.
// ==========================================
export async function nopBai(req, res) {
  res.json(await xuLy.nopBai(req.validated.params.id, req.validated.body.id_luot, req.nguoiDung));
}
