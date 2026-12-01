// Điểm khởi động backend: chuẩn bị thư mục lưu file, thử kết nối MySQL rồi bật máy chủ.
// Việc chạy định kỳ (Phần chung C13) cũng đặt ở file này, không đặt ở app.js:
// - mỗi phút chuyển đơn "Chờ thanh toán" quá 30 phút sang "Hết hạn" (Phần 13);
// - mỗi giờ xóa file tạm quá 24 giờ trong luu_tru/tam (Phần 7 làm).
import config from './config.js';
import app from './app.js';
import { kiemTraKetNoiCsdl } from './repositories/heThongRepository.js';
import { taoThuMucLuuTru, chepChinhSachMacDinh, chepBannerMacDinh } from './lib/khoiDong.js';
import { donFileTamQuaHan } from './chuc_nang/tao_khoa_hoc/taoKhoaHoc.xuLy.js';
import { chuyenDonQuaHan } from './chuc_nang/don_hang/donHang.xuLy.js';
import logger from './lib/logger.js';

await taoThuMucLuuTru();
await chepChinhSachMacDinh();
await chepBannerMacDinh();

try {
  await kiemTraKetNoiCsdl();
  logger.info(`Đã kết nối MySQL, database "${config.db.database}"`);
} catch (loi) {
  logger.error(
    'Không kết nối được MySQL. Kiểm tra Laragon đã bấm Start All chưa và các dòng DB_ trong file .env.',
    loi.message,
  );
}

app.listen(config.port, (loi) => {
  if (loi) {
    // Hay gặp nhất: còn một cửa sổ npm run dev cũ đang chạy, hoặc chương trình khác dùng cổng này
    logger.error(
      `Không bật được backend ở cổng ${config.port}. Có thể cổng đang bị chương trình khác dùng (ví dụ một cửa sổ npm run dev cũ chưa tắt).`,
      loi.message,
    );
    process.exit(1);
  }
  logger.info(`Backend đang chạy tại http://localhost:${config.port}`);
});

// Mỗi giờ xóa file tạm (và file mô tả) quá 24 giờ trong luu_tru/tam (Phần chung C13). Chạy luôn một lần
// lúc khởi động để dọn file còn sót khi máy chủ tắt lâu.
async function donFileTam() {
  try {
    const soFile = await donFileTamQuaHan();
    if (soFile > 0) logger.info(`Đã xóa ${soFile} file tạm quá 24 giờ`);
  } catch (loi) {
    logger.error('Dọn file tạm thất bại', loi.message);
  }
}
donFileTam();
setInterval(donFileTam, 60 * 60 * 1000);

// Mỗi phút chuyển mọi đơn "Chờ thanh toán" quá 30 phút sang "Hết hạn" (Phần chung C13, Phần 13 mục 13.9).
// Chạy luôn một lần lúc khởi động.
async function chuyenDonHetHan() {
  try {
    const soDon = await chuyenDonQuaHan();
    if (soDon > 0) logger.info(`Đã chuyển ${soDon} đơn quá 30 phút sang Hết hạn`);
  } catch (loi) {
    logger.error('Chuyển đơn hết hạn thất bại', loi.message);
  }
}
chuyenDonHetHan();
setInterval(chuyenDonHetHan, 60 * 1000);
