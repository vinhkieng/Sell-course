// Các nhóm từ đồng nghĩa của ô tìm khóa học (Phần 10 mục 10.4): các cụm trong một nhóm được coi như nhau khi tìm.
// Viết cố định trong code, không có bảng, không có trang quản trị; theo danh mục thật của website (kế hoạch tìm kiếm câu U6).
export const NHOM_TU_DONG_NGHIA = [
  ['nhiếp ảnh', 'chụp hình', 'chụp ảnh', 'photography'],
  ['lập trình', 'code', 'coding', 'viết phần mềm'],
  ['công nghệ', 'tin học', 'công nghệ thông tin'],
  ['thiết kế', 'design', 'đồ họa'],
  ['kinh tế', 'kinh doanh', 'bán hàng', 'buôn bán'],
  ['nấu ăn', 'ẩm thực', 'nấu nướng', 'làm bếp'],
  ['ngôn ngữ', 'ngoại ngữ'],
  ['tiếng anh', 'anh văn', 'english'],
  ['giao tiếp', 'nói chuyện', 'thuyết trình'],
  ['marketing', 'tiếp thị'],
];

// Một từ khóa mở rộng ra tối đa 20 cách viết (kể cả cách gốc) để câu SQL không phình to (kế hoạch tìm kiếm câu K2)
export const SO_BIEN_THE_TOI_DA = 20;
