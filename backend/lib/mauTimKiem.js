// Mẫu tìm "chứa chữ" dùng chung cho câu LIKE của ô tìm khóa học (Phần 10 mục 10.4) và ô tìm người dùng (Phần 21).
// So sau khi bỏ mọi dấu cách ở cả hai bên, nên "laptrinh" khớp "Lập trình" (chấp nhận khớp xuyên chỗ nối hai chữ).
// cot là tên cột viết cố định trong code, không bao giờ lấy từ người dùng.
import { NHOM_TU_DONG_NGHIA, SO_BIEN_THE_TOI_DA } from '../constants/tuDongNghia.js';

// Cột đã bỏ dấu cách thường (cột dùng utf8mb4_0900_ai_ci, đã tự coi "đ" bằng "d")
export const sqlBoDauCach = (cot) => `REPLACE(${cot}, ' ', '')`;

// Cột dùng utf8mb4_unicode_ci (nguoi_dung.ho_ten): collation này coi "đ" khác "d" nên đổi thêm "đ", "Đ" thành "d"
export const sqlBoDauCachDoiD = (cot) => `REPLACE(REPLACE(${sqlBoDauCach(cot)}, 'đ', 'd'), 'Đ', 'd')`;

// Mẫu %...% của từ khóa: bỏ mọi khoảng trắng, đổi "đ", "Đ" thành "d" (khớp cả hai loại cột trên), thoát %, _ và \
// để chữ gõ vào được tìm đúng như chữ
export const mauChua = (tuKhoa) => `%${tuKhoa.replace(/\s/g, '').replace(/[đĐ]/g, 'd').replace(/[\\%_]/g, '\\$&')}%`;

// ==========================================
// DÙNG CHUNG: TỪ ĐỒNG NGHĨA CỦA Ô TÌM KHÓA HỌC
// Chữ đem so: chữ thường, bỏ dấu, "đ" thành "d", bỏ mọi khoảng trắng ("Chụp hình" thành "chuphinh").
// ==========================================
const chuanHoa = (chu) =>
  chu
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s/g, '');

const CAC_NHOM = NHOM_TU_DONG_NGHIA.map((nhom) => nhom.map(chuanHoa));
// Mọi cụm kèm nhóm của nó, cụm dài đứng trước để cùng một chỗ thì chọn cụm dài nhất ("congnghethongtin" trước "congnghe")
const CAC_CUM = CAC_NHOM.flatMap((nhom) => nhom.map((cum) => ({ cum, nhom }))).sort((a, b) => b.cum.length - a.cum.length);

// Các cách viết của từ khóa để tìm (Phần 10 mục 10.4): từ khóa gốc đứng đầu, rồi các cách thay mỗi chỗ chứa một cụm
// bằng từng cụm cùng nhóm, phần còn lại giữ nguyên. Ví dụ "chụp hình cơ bản" thêm "nhiepanhcoban", "chupanhcoban",
// "photographycoban". Quét từ trái sang phải, các chỗ khớp không chồng nhau; tổng số cách viết quá SO_BIEN_THE_TOI_DA
// thì các chỗ khớp phía sau giữ nguyên. Không chứa cụm nào thì chỉ còn từ khóa gốc.
export function moRongTuKhoa(tuKhoa) {
  const chu = chuanHoa(tuKhoa);
  let cacCach = ['']; // các phần đầu đã ghép xong
  let doan = ''; // chữ thường chưa ghép kể từ chỗ khớp gần nhất
  let i = 0;
  while (i < chu.length) {
    const khop = CAC_CUM.find(({ cum }) => chu.startsWith(cum, i));
    if (!khop) {
      doan += chu[i];
      i += 1;
    } else {
      if (cacCach.length * khop.nhom.length <= SO_BIEN_THE_TOI_DA) {
        cacCach = cacCach.flatMap((dau) => khop.nhom.map((cum) => dau + doan + cum));
        doan = '';
      } else {
        doan += khop.cum;
      }
      i += khop.cum.length;
    }
  }
  const cacBienThe = cacCach.map((dau) => dau + doan).filter((cach) => cach !== chu);
  return [tuKhoa, ...cacBienThe];
}
