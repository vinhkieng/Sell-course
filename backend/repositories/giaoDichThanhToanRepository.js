// Câu SQL của bảng giao_dich_thanh_toan: sổ kết quả thanh toán, chỉ thêm, không sửa, không xóa (Phần 13 mục 13.6).
import pool from '../database/db.js';

// dong: { id_don_hang, ma_don_cong_gui_ve, nguon_den, ma_ket_qua, so_tien, ma_giao_dich_cong, chu_ky_hop_le, du_lieu_goc }
// đã làm sạch ở phần luật; cổng mặc định id = 1. Trả id dòng vừa thêm.
export async function them(dong, conn = pool) {
  const [kq] = await conn.query(
    `INSERT INTO giao_dich_thanh_toan
       (id_cong_thanh_toan, id_don_hang, ma_don_cong_gui_ve, nguon_den, ma_ket_qua, so_tien, ma_giao_dich_cong,
        chu_ky_hop_le, du_lieu_goc)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      dong.id_don_hang,
      dong.ma_don_cong_gui_ve,
      dong.nguon_den,
      dong.ma_ket_qua,
      dong.so_tien,
      dong.ma_giao_dich_cong,
      dong.chu_ky_hop_le,
      dong.du_lieu_goc,
    ],
  );
  return kq.insertId;
}
