// Lệnh npm run thong-bao-mau và npm run xoa-thong-bao-mau: tạo hoặc xóa thông báo mẫu để bấm tay chuông và trang
// Thông báo khi Phần 19, 21, 23 chưa có nút thật (kế hoạch Phần 18 câu K7). Chạy trên database ghi trong backend/.env.
// Tạo: mỗi người cung cấp có ít nhất một khóa chưa xóa nhận 12 thông báo khóa học dùng tên khóa thật của họ, rải từ
// 5 phút tới 30 ngày trước, 3 cái mới nhất chưa đọc. Người cung cấp chưa có khóa không nhận gì (để thử "Chưa có thông báo
// nào."). Đã có thông báo mẫu thì bỏ qua người đó. Không tạo thông báo rút tiền mẫu: mỗi yêu cầu chỉ được một thông báo,
// tạo mẫu sẽ chặn thông báo thật của Phần 23.
// Xóa: chỉ xóa các dòng có lý do mẫu dưới đây; thông báo thật không bị đụng tới.
import pool, { withTransaction } from '../database/db.js';
import { LOAI_THONG_BAO } from '../constants/trangThai.js';
import { taoThongBao, cauAdminAnKhoa, cauGoKhoa } from '../chuc_nang/thong_bao/thongBao.xuLy.js';

const LY_DO_MAU = 'Thông báo mẫu để thử chuông';
const DAU_HIEU_MAU = `%Lý do: ${LY_DO_MAU}.%`;
// Thời điểm tạo của 12 thông báo, tính bằng phút trước lúc chạy lệnh: 5 phút, 2 giờ, hôm qua, 3 ngày, 8 ngày trở đi
const PHUT_TRUOC = [5, 120, 26 * 60, 3 * 1440, 8 * 1440, 9 * 1440, 10 * 1440, 12 * 1440, 15 * 1440, 20 * 1440, 25 * 1440, 30 * 1440];
const SO_CHUA_DOC = 3;

async function taoMau() {
  const [cacKhoa] = await pool.query(
    `SELECT kh.id, kh.ten_khoa_hoc, kh.id_nguoi_cung_cap, nd.ten_dang_nhap
       FROM khoa_hoc kh
       JOIN nguoi_cung_cap ncc ON ncc.id = kh.id_nguoi_cung_cap
       JOIN nguoi_dung nd ON nd.id = ncc.id_nguoi_dung
      WHERE kh.da_xoa = 0
      ORDER BY kh.id_nguoi_cung_cap, kh.id`,
  );
  const theoNguoi = Map.groupBy(cacKhoa, (k) => k.id_nguoi_cung_cap);
  if (theoNguoi.size === 0) {
    console.log('Chưa có người cung cấp nào có khóa học, không tạo thông báo mẫu nào.');
    return;
  }

  for (const [idNguoiCungCap, khoaCuaNguoi] of theoNguoi) {
    const tenDangNhap = khoaCuaNguoi[0].ten_dang_nhap;
    const [[daCo]] = await pool.query(
      'SELECT COUNT(*) AS so FROM thong_bao WHERE id_nguoi_cung_cap = ? AND noi_dung LIKE ?',
      [idNguoiCungCap, DAU_HIEU_MAU],
    );
    if (daCo.so > 0) {
      console.log(`Bỏ qua ${tenDangNhap}: đã có thông báo mẫu (chạy npm run xoa-thong-bao-mau rồi chạy lại nếu muốn tạo mới).`);
      continue;
    }
    await withTransaction(async (conn) => {
      for (const [i, phut] of PHUT_TRUOC.entries()) {
        const khoa = khoaCuaNguoi[i % khoaCuaNguoi.length];
        // Xen kẽ hai loại: ẩn khóa và gỡ vĩnh viễn
        const laGo = i % 3 === 0;
        const id = await taoThongBao(
          conn,
          idNguoiCungCap,
          laGo ? LOAI_THONG_BAO.KHOA_HOC_BI_GO_VINH_VIEN : LOAI_THONG_BAO.KHOA_HOC_BI_AN,
          { idKhoaHoc: khoa.id },
          laGo ? cauGoKhoa(khoa.ten_khoa_hoc, LY_DO_MAU) : cauAdminAnKhoa(khoa.ten_khoa_hoc, LY_DO_MAU),
        );
        await conn.query('UPDATE thong_bao SET ngay_tao = NOW() - INTERVAL ? MINUTE, da_doc = ? WHERE id = ?', [
          phut,
          i < SO_CHUA_DOC ? 0 : 1,
          id,
        ]);
      }
    });
    console.log(`Đã tạo ${PHUT_TRUOC.length} thông báo mẫu (${SO_CHUA_DOC} chưa đọc) cho ${tenDangNhap}.`);
  }
}

async function xoaMau() {
  const [kq] = await pool.query('DELETE FROM thong_bao WHERE noi_dung LIKE ?', [DAU_HIEU_MAU]);
  console.log(`Đã xóa ${kq.affectedRows} thông báo mẫu.`);
}

try {
  await (process.argv[2] === 'xoa' ? xoaMau() : taoMau());
} catch (loi) {
  console.error('Lệnh thông báo mẫu thất bại:', loi.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
