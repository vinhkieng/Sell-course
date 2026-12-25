// Hàm tính của khối chuyên gia ở trang chủ (Phần 9 mục 9.3): số người hiện cùng lúc và chỗ đứng của từng người khi trượt

// Số người hiện cùng lúc theo bề rộng màn hình (px); mốc 600 trùng với CSS của khối
export function soNguoiHienCungLuc(rongManHinh) {
  if (rongManHinh <= 600) return 2
  if (rongManHinh < 732) return 3
  if (rongManHinh < 910) return 4
  if (rongManHinh < 1088) return 5
  return 6
}

// Danh sách ngắn thì lặp lại cho đủ 3 khung (khung đang hiện và một khung dự trữ mỗi bên), để bấm nút liên tục
// vẫn luôn có người ở hai đầu, không bị hở chỗ
export function lapDanhSach(ds, soHien) {
  return Array(Math.ceil((3 * soHien) / ds.length))
    .fill(ds)
    .flat()
}

// Chỗ đứng của người thứ i khi người thứ dau đứng đầu khung: 0 đến soHien - 1 là trong khung, số âm là bên trái khung.
// tong là số người của danh sách đã lặp; dau tăng giảm tự do (kể cả âm), quá cuối danh sách thì nối vòng lại đầu.
export function choDung(i, dau, tong, soHien) {
  const lech = i - dau + soHien
  return (((lech % tong) + tong) % tong) - soHien
}
