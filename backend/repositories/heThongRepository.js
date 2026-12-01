// Câu SQL kiểm tra hệ thống
import pool from '../database/db.js';

// Kiểm tra backend kết nối được MySQL (ném lỗi nếu không kết nối được)
// Ngày (yyyy-mm-dd) có trước hôm nay theo đồng hồ MySQL không (Phần chung C10)
export async function truocHomNay(ngay) {
  const [[dong]] = await pool.query('SELECT ? < CURDATE() AS truoc', [ngay]);
  return dong.truoc === 1;
}

// Giờ MySQL hiện tại và mốc soGio giờ trước, cùng dạng 'yyyy-mm-dd HH:mm:ss' để so trực tiếp với nhau
// (ghi nhớ link giới thiệu, Phần 11 mục 11.5 và Phần 13 mục 13.4)
export async function layGioVaMoc(soGio) {
  const [[dong]] = await pool.query(
    `SELECT DATE_FORMAT(NOW(), '%Y-%m-%d %H:%i:%s') AS bay_gio,
            DATE_FORMAT(NOW() - INTERVAL ? HOUR, '%Y-%m-%d %H:%i:%s') AS moc`,
    [soGio],
  );
  return dong;
}

// Giờ MySQL hiện tại dạng yyyyMMddHHmmss, dùng cho vnp_CreateDate của yêu cầu tra cứu VNPay (Phần 13 mục 13.8)
export async function layGioDangVnpay() {
  const [[dong]] = await pool.query("SELECT DATE_FORMAT(NOW(), '%Y%m%d%H%i%s') AS bay_gio");
  return dong.bay_gio;
}

export async function kiemTraKetNoiCsdl() {
  await pool.query('SELECT 1');
}
