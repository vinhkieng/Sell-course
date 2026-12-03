import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Proxy: mọi đường dẫn bắt đầu bằng /api được chuyển sang backend (http://localhost:8000), Phần chung C2.
// Nhờ vậy trình duyệt coi frontend và backend như cùng một địa chỉ: cookie đăng nhập,
// video và ảnh từ backend chạy bình thường, không phải ghi cứng địa chỉ backend trong code.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Cổng 5173 đang bận thì báo lỗi, không tự đổi sang cổng khác
    // (đổi cổng thì backend chặn yêu cầu ghi dữ liệu vì khác CLIENT_ORIGIN)
    strictPort: true,
    // Mở cho máy khác trong cùng mạng wifi (mạng LAN), để thử bằng điện thoại (Phần chung C4)
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        // Chuyển kèm địa chỉ thật của máy gửi yêu cầu (tiêu đề X-Forwarded-For), Phần chung C4
        xfwd: true,
      },
    },
  },
  // npm run preview (chạy thử bản dựng thật) dùng cùng cổng 5173 để khớp CLIENT_ORIGIN, nếu không backend chặn mọi thao
  // tác ghi dữ liệu (Phần chung C6). Chuyển /api sang backend và mở cho máy cùng wifi thì preview tự lấy theo server ở trên.
  // Tắt npm run dev trước khi chạy preview vì hai lệnh cùng cổng.
  preview: {
    port: 5173,
  },
  build: {
    rolldownOptions: {
      output: {
        // Chia nhỏ code (việc riêng "Chuyển trang mượt", đợt 3): các thư viện (react, react-dom, react-router, axios) ít đổi
        // nên tách thành một gói riêng "thu-vien", trình duyệt giữ lâu được. Trừ pdfjs-dist: chỉ tải khi mở bài tài liệu.
        codeSplitting: {
          groups: [{ name: 'thu-vien', test: /node_modules[\\/](?!pdfjs-dist[\\/])/ }],
        },
      },
    },
  },
  test: {
    // Kiểm thử frontend chỉ kiểm hàm thuần tính toán và định dạng (Phần chung C2), đặt cạnh file hàm, đuôi .test.js
    include: ['src/**/*.test.js'],
  },
})
