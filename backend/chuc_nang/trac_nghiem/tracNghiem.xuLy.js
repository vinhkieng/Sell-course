// Luật chấm bài trắc nghiệm (Phần 15 mục 15.4). Phần 8 dùng khi người cung cấp sửa bài trắc nghiệm;
// Phần 15 thêm phần làm bài, nộp bài vào thư mục này.
import * as tienDoHocRepo from '../../repositories/tienDoHocRepository.js';

// ==========================================
// CHỨC NĂNG: CHẤM MỘT LƯỢT LÀM BÀI (Phần 15 mục 15.4)
// Chấm theo các câu trả lời đã lưu trong luot_lam_bai.cau_tra_loi ({ "1": "A", "3": "C" }, khóa là số thứ tự câu);
// câu chưa làm tính sai. Điểm = số câu đúng / tổng số câu x 10, làm tròn 2 chữ số thập phân, tính bằng số nguyên
// để tránh sai số. Lưu vào tien_do_hoc: học xong, điểm cao nhất. Việc xóa lượt do nơi gọi làm.
// cacCau: [{ so_thu_tu, dap_an_dung }] của đề dùng để chấm. Trả { diem, so_cau_dung, tong_so_cau }.
// hocVienNop = false khi lượt hết giờ bị chấm do người cung cấp sửa bài (Phần 8): giữ nguyên lan_mo_gan_nhat.
// ==========================================
export async function chamLuot(luot, idBaiHoc, cacCau, conn, { hocVienNop = true } = {}) {
  const traLoi = luot.cau_tra_loi ?? {};
  const soCauDung = cacCau.filter((cau) => traLoi[String(cau.so_thu_tu)] === cau.dap_an_dung).length;
  const diem = Math.round((soCauDung * 1000) / cacCau.length) / 100;
  await tienDoHocRepo.luuKetQuaTracNghiem(luot.id_hoc_vien, idBaiHoc, diem, conn, { capNhatLanMo: hocVienNop });
  return { diem, so_cau_dung: soCauDung, tong_so_cau: cacCau.length };
}
