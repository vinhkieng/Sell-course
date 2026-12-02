// Gọi máy chủ khi học viên làm bài trắc nghiệm (Phần 15 mục 15.5), cùng tên thư mục backend/chuc_nang/trac_nghiem.
// Chủ khóa và admin xem câu hỏi kèm đáp án bằng layTracNghiemXem trong api/chiTietKhoaHoc.js (Phần 11).
import client from './client.js'

// Thông tin giới thiệu kèm luot (lượt còn giờ) hoặc ket_qua (lượt hết giờ vừa được chấm)
export const layTracNghiem = (idBai) => client.get(`/bai-hoc/${idBai}/trac-nghiem`)

// Bắt đầu hoặc làm lại: { id_luot, cau_hoi, cau_tra_loi, giay_con_lai }
export const batDauLamBai = (idBai) => client.post(`/bai-hoc/${idBai}/lam-bai`)

// Lưu một câu; lỗi 409 mã HET_GIO hoặc LUOT_DA_HUY
export const luuCauTraLoi = (idBai, idLuot, soThuTu, luaChon) =>
  client.put(`/bai-hoc/${idBai}/lam-bai/cau-tra-loi`, { id_luot: idLuot, so_thu_tu: soThuTu, lua_chon: luaChon })

// Nộp bài: điểm, điểm cao nhất, thời gian làm, het_gio và đáp án của lần nộp
export const nopBai = (idBai, idLuot) => client.post(`/bai-hoc/${idBai}/lam-bai/nop`, { id_luot: idLuot })
