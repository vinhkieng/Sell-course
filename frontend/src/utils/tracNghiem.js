// Hàm thuần của bài trắc nghiệm trên trang học (Phần 15): chữ trên trang, đồng hồ, màu từng lựa chọn ở màn đáp án,
// cập nhật tiến độ cột bài sau khi chấm.
import { dinhDangThoiLuong } from './soanKhoaHoc.js'
import { dinhDangDiemTracNghiem } from './dinhDang.js'
import { themBaiDaXong } from './trangHoc.js'

export const CAC_LUA_CHON = ['A', 'B', 'C', 'D']

// Tự nộp khi hết giờ: đồng hồ về 00:00 thì chờ thêm 1 giây rồi mới gửi lệnh nộp, để máy chủ (tính theo giây tròn) chắc
// chắn thấy đã hết giờ (kế hoạch Phần 15 câu K6)
export const CHO_TU_NOP_MS = 1000

// "5 câu, 10 phút" (thiết kế ngăn bằng dấu chấm giữa, đổi thành dấu phẩy theo C18)
export const chuSoCauThoiGian = (soCau, phut) => `${soCau} câu, ${phut} phút`

// Đồng hồ "Còn lại" và "Thời gian làm": dưới 1 giờ "08:42", từ 1 giờ "1:05:30" (kế hoạch câu U3)
export const dinhDangDongHo = (giay) => dinhDangThoiLuong(Math.max(0, giay))

// Số giây còn lại tới hạn chót (mili giây), làm tròn lên để đồng hồ chỉ về 00:00 khi thật sự hết giờ
export const giayConLai = (hanChot, bayGio) => Math.max(0, Math.ceil((hanChot - bayGio) / 1000))

// Số câu đã chọn trong các câu của bài
export const demDaLam = (cauTraLoi, cauHoi) => cauHoi.filter((c) => cauTraLoi[c.so_thu_tu]).length

// Câu hỏi hộp nộp bài khi còn câu chưa làm
export const cauHoiNop = (soChuaLam) => `Bạn còn ${soChuaLam} câu chưa làm. Câu chưa làm sẽ tính là sai. Nộp bài?`

// Màn đáp án: lựa chọn đúng "dung" (tô xanh, nhãn "Đáp án đúng"), lựa chọn học viên chọn sai "sai" (tô đỏ), còn lại ""
export function trangThaiLuaChon(chu, cau) {
  if (chu === cau.dap_an_dung) return 'dung'
  if (chu === cau.lua_chon_cua_ban) return 'sai'
  return ''
}

// Đổi câu hỏi của đường xem Phần 11 (lua_chon_a đến lua_chon_d) sang dạng cac_lua_chon dùng chung ở màn đáp án
export const doiCauHoiXem = (cau) => ({
  so_thu_tu: cau.so_thu_tu,
  noi_dung: cau.noi_dung,
  dap_an_dung: cau.dap_an_dung,
  cac_lua_chon: { A: cau.lua_chon_a, B: cau.lua_chon_b, C: cau.lua_chon_c, D: cau.lua_chon_d },
})

// Đọc câu trả lời của GET /api/bai-hoc/:id/trac-nghiem lúc mở bài. Đường này có việc phụ: lượt đã hết giờ thì máy chủ
// chấm rồi xóa ngay, nên chỉ đúng một lần gọi nhận được ket_qua. Khi trang gửi hai lần gần như cùng lúc (React chạy
// thử hai lần ở chế độ phát triển, hoặc trang vừa tải lại), lần mang ket_qua có thể là lần cũ; bỏ nó đi là mất luôn
// hộp kết quả và dòng "Đã hết giờ". Vì vậy câu trả lời cũ vẫn được dùng nếu có ket_qua, còn lại chỉ dùng câu mới nhất.
// Trả null khi bỏ qua; ngược lại { gioiThieu, man, luot, ketQua }.
export function docTraLoiMoBai(kq, laMoiNhat) {
  if (kq.ket_qua) return { gioiThieu: kq, man: 'gioi_thieu', luot: null, ketQua: kq.ket_qua }
  if (!laMoiNhat) return null
  if (kq.luot) return { gioiThieu: kq, man: 'lam_bai', luot: kq.luot, ketQua: null }
  return { gioiThieu: kq, man: 'gioi_thieu', luot: null, ketQua: null }
}

// Chữ trong hộp "Hoàn thành bài tập" (mục 15.3): dòng hết giờ chỉ khi bài được tự nộp do hết giờ
export function chuHopKetQua(kq) {
  return {
    hetGio: kq.het_gio ? 'Đã hết giờ, bài được tự nộp.' : null,
    diemLanNay: `Điểm lần này: ${dinhDangDiemTracNghiem(kq.diem)}`,
    cacDong: [
      `Đúng ${kq.so_cau_dung}/${kq.tong_so_cau} câu`,
      `Điểm cao nhất: ${dinhDangDiemTracNghiem(kq.diem_cao_nhat)}`,
      `Thời gian làm: ${dinhDangDongHo(kq.thoi_gian_lam_giay)}`,
    ],
  }
}

// Sau khi chấm (kế hoạch câu U7): bài thành đã học xong, điểm cao nhất của bài đổi ngay ở cột bài và khối "Bài tiếp theo"
export function ghiDiemVaoTienDo(tienDo, idBai, diemCaoNhat, tongBai) {
  const moi = themBaiDaXong(tienDo, idBai, tongBai)
  return { ...moi, diem_cao_nhat: { ...moi.diem_cao_nhat, [idBai]: diemCaoNhat } }
}
