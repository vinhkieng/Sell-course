// Phần của trang Hồ sơ cá nhân: mục Ví (chỉ người cung cấp thấy)
// Phần 17 mục 17.3, theo thiet_ke/ho_so/ho_so_nguoi_cung_cap.html (#wallet). Bốn thẻ "Có thể rút", "Đang tạm giữ",
// "Đang chờ duyệt rút", "Đã rút" và bảng "Doanh thu gần đây" 5 lượt mỗi trang (không có tên học viên). Có lượt bán thì
// luôn hiện dòng "Hiển thị a-b trên N lượt bán" và nút phân trang (kế hoạch câu U5). Dưới 768px mỗi lượt một thẻ (câu U6).
// Tải lần đầu: khung chờ; đổi trang bảng: giữ nội dung cũ mờ tới khi có trang mới (Phần chung C9).
import { useEffect, useRef, useState } from 'react'
import { useThongBao } from '../../../../../../hooks/useThongBao.js'
import { layVi } from '../../../../../../api/viRutTien.js'
import { dinhDangNgay, dinhDangTien } from '../../../../../../utils/dinhDang.js'
import { chuBanNhan } from '../../../../../../utils/viRutTien.js'
import NhanNguonBan from '../../../../../../components/nhan/NhanNguonBan.jsx'
import PhanTrang from '../../../../../../components/dieu_huong/PhanTrang.jsx'
import KhoiCho from '../../../../../../components/cho_tai/KhoiCho.jsx'
import './MucVi.css'

const SO_LUOT_MOI_TRANG = 5

const BON_THE = [
  ['co_the_rut', 'Có thể rút', 'co-the-rut'],
  ['dang_tam_giu', 'Đang tạm giữ', 'tam-giu'],
  ['dang_cho_duyet_rut', 'Đang chờ duyệt rút', 'cho-duyet'],
  ['da_rut', 'Đã rút', 'da-rut'],
]

// Khung chờ đúng hình dáng: bốn thẻ và vài dòng bảng
function ManChoVi() {
  return (
    <div className="cot-cho" aria-busy="true">
      <div className="vi-bon-the">
        {BON_THE.map(([khoa]) => (
          <KhoiCho key={khoa} cao={92} bo={20} />
        ))}
      </div>
      <KhoiCho rong={180} cao={20} className="vi-cho-tieu-de" />
      {[0, 1, 2, 3, 4].map((i) => (
        <KhoiCho key={i} cao={40} />
      ))}
    </div>
  )
}

// lanTaiLai: trang hồ sơ tăng lên khi vừa gửi yêu cầu rút, mục này tải lại cùng trang bảng
function MucVi({ lanTaiLai = 0 }) {
  const hienThongBao = useThongBao()
  const [trang, setTrang] = useState(1)
  // null: đang tải lần đầu; false: tải lỗi
  const [duLieu, setDuLieu] = useState(null)
  const dangTaiMoi = Boolean(duLieu) && duLieu.trang !== trang
  // Trang bảng đang hiện; tải trang mới lỗi thì quay về trang này để bảng hết mờ
  const trangDaHien = useRef(null)

  useEffect(() => {
    // Bấm đổi trang liên tiếp: bỏ kết quả của lần gọi cũ về sau
    let boQua = false
    layVi(trang).then(
      (kq) => {
        if (boQua) return
        trangDaHien.current = kq.trang
        setDuLieu(kq)
      },
      (loi) => {
        if (boQua) return
        setDuLieu((cu) => cu ?? false)
        if (trangDaHien.current !== null) setTrang(trangDaHien.current)
        hienThongBao(loi.message, 'loi')
      },
    )
    return () => {
      boQua = true
    }
  }, [trang, lanTaiLai, hienThongBao])

  return (
    <section id="vi" className="hop ho-so-muc">
      <h2>Ví</h2>
      {duLieu === null && <ManChoVi />}
      {duLieu && (
        <div className="hien-dan">
          <div className="vi-bon-the">
            {BON_THE.map(([khoa, nhan, kieu]) => (
              <div key={khoa} className={`vi-the ${kieu}`}>
                <div className="vi-the-nhan">{nhan}</div>
                <div className="vi-the-so">{dinhDangTien(duLieu[khoa])}</div>
              </div>
            ))}
          </div>

          <div className="vi-doanh-thu">
            <b>Doanh thu gần đây</b>
            <div className={dangTaiMoi ? 'dang-tai-moi' : undefined} inert={dangTaiMoi}>
              <table className="vi-bang">
                <thead>
                  <tr>
                    <th>Ngày</th>
                    <th>Khóa học</th>
                    <th>Giá bán</th>
                    <th>Nguồn</th>
                    <th>Mức chia</th>
                    <th>Bạn nhận</th>
                  </tr>
                </thead>
                <tbody>
                  {duLieu.tong === 0 ? (
                    <tr>
                      <td colSpan={6} className="vi-trong">
                        Chưa có lượt bán nào.
                      </td>
                    </tr>
                  ) : (
                    duLieu.doanh_thu.map((luot) => (
                      <tr key={luot.id}>
                        <td className="vi-ngay" data-nhan="Ngày">
                          {dinhDangNgay(luot.ngay_thanh_toan)}
                        </td>
                        <td className="vi-khoa">{luot.ten_khoa_hoc}</td>
                        <td className="vi-gia" data-nhan="Giá bán">
                          {dinhDangTien(luot.gia)}
                        </td>
                        <td className="vi-nguon">
                          <NhanNguonBan nguonBan={luot.nguon_ban} />
                        </td>
                        <td className="vi-muc-chia" data-nhan="Mức chia">
                          {luot.ti_le_chia}%
                        </td>
                        <td className={`vi-nhan${luot.da_hoan_tien ? ' da-hoan' : ''}`} data-nhan="Bạn nhận">
                          {chuBanNhan(luot)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              {duLieu.tong > 0 && (
                <div className="vi-phan-trang">
                  <PhanTrang
                    trang={duLieu.trang}
                    tong={duLieu.tong}
                    soDongMoiTrang={SO_LUOT_MOI_TRANG}
                    donVi="lượt bán"
                    ghiSoDong={false}
                    onDoiTrang={setTrang}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default MucVi
