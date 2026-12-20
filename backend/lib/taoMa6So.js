// Tạo mã 6 chữ số ngẫu nhiên gửi qua Gmail: mã xác nhận đăng nhập (Phần 3), mã đặt lại mật khẩu (Phần 4) và mã đổi Gmail (Phần 5).
import { randomInt } from 'node:crypto';

export const taoMa6So = () => String(randomInt(0, 1000000)).padStart(6, '0');
