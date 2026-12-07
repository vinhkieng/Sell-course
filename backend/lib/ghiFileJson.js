// Đọc file JSON, ghi file JSON an toàn và xếp hàng ghi lần lượt theo từng file (Phần 24 mục 24.5; Phần 25 dùng lại).
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

// Đuôi của file tạm khi ghi; kiểm thử dùng để xem còn file tạm sót không
export const DUOI_FILE_TAM = '.tam';

export async function docJson(duongDan) {
  return JSON.parse(await fs.readFile(duongDan, 'utf8'));
}

// Ghi ra file tạm cùng thư mục rồi đổi tên đè lên: máy tắt giữa chừng thì file cũ vẫn nguyên, không bị ghi dở.
export async function ghiJsonAnToan(duongDan, duLieu) {
  const fileTam = path.join(path.dirname(duongDan), `.${path.basename(duongDan)}.${randomUUID()}${DUOI_FILE_TAM}`);
  await fs.writeFile(fileTam, JSON.stringify(duLieu, null, 2));
  try {
    await fs.rename(fileTam, duongDan);
  } catch (loi) {
    await fs.rm(fileTam, { force: true });
    throw loi;
  }
}

// Hàng đợi theo khóa (đường dẫn file nội dung): việc sau chỉ bắt đầu khi việc trước xong, kể cả khi việc trước lỗi.
const cacHang = new Map();

export function xepHang(khoa, viec) {
  const ketQua = (cacHang.get(khoa) ?? Promise.resolve()).then(viec);
  cacHang.set(
    khoa,
    ketQua.catch(() => {}),
  );
  return ketQua;
}
