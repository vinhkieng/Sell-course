// Trang Trang chủ, địa chỉ /
// Phần 9 mục 9.3, theo thiet_ke/trang_chu/trang_chu.html; khối mở đầu thay bằng khối banner (KhoiBanner, tải riêng).
// Khối ba con số, danh mục, khóa nổi bật, khóa mới nhất, chuyên gia lấy từ GET /api/trang-chu. Khối không có dữ liệu
// thì ẩn cả khối; không tải được thì hiện ô thông báo nhỏ với câu lỗi, các khối dữ liệu để trống.
// Đang tải lần đầu thì hiện khung chờ (cac_phan/ManChoTrangChu.jsx), có dữ liệu thì các khối hiện mờ dần (Phần chung C9).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { layTrangChu } from '../../../api/trangChu.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { dinhDangSo, tenCongKhai } from '../../../utils/dinhDang.js'
import TheKhoaHoc from '../../../components/khoa_hoc/TheKhoaHoc.jsx'
import AnhDaiDien from '../../../components/hien_thi/AnhDaiDien.jsx'
import KhoiBanner from './cac_phan/KhoiBanner.jsx'
import ManChoTrangChu from './cac_phan/ManChoTrangChu.jsx'
import './TrangChu.css'

function TrangChu() {
  const [duLieu, setDuLieu] = useState(null) // null: đang tải lần đầu; false: tải lỗi
  const hienThongBao = useThongBao()
  const { nguoiDung } = useAuth()
  const idNguoiXem = nguoiDung?.id ?? null

  // Đăng nhập, đăng xuất ngay tại trang chủ thì tải lại để nhãn "Đã sở hữu", "Khóa học của tôi" đúng người xem
  useEffect(() => {
    layTrangChu().then(setDuLieu, (loi) => {
      setDuLieu((cu) => cu || false)
      hienThongBao(loi.message, 'loi')
    })
  }, [hienThongBao, idNguoiXem])

  return (
    <main className="trang-chu">
      <KhoiBanner />
      {duLieu === null && <ManChoTrangChu />}
      {duLieu && (
        <div className="hien-dan">
          <section className="tc-khoi tc-so-lieu">
            <div className="tc-so-lieu-luoi">
              {[
                [duLieu.so_lieu.hoc_vien, 'Học viên'],
                [duLieu.so_lieu.khoa_hoc, 'Khóa học'],
                [duLieu.so_lieu.nguoi_cung_cap, 'Người cung cấp khóa học'],
              ].map(([so, nhan]) => (
                <div key={nhan}>
                  <div className="tc-so">{dinhDangSo(so)}</div>
                  <div className="tc-so-nhan">{nhan}</div>
                </div>
              ))}
            </div>
          </section>

          {duLieu.danh_muc.length > 0 && (
            <section className="tc-khoi tc-danh-muc">
              <h2 className="tc-tieu-de-lon">Khám phá các khóa học trực tuyến</h2>
              <div className="tc-danh-muc-hang">
                {duLieu.danh_muc.map((dm, i) => (
                  <Link key={dm.id} to={`/khoa-hoc?danh_muc=${dm.id}`} className={`tc-o-danh-muc mau-${i % 6}`}>
                    <b>{dm.ten}</b>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {duLieu.khoa_noi_bat.length > 0 && (
            <section className="tc-khoi">
              <div className="tc-dau-khoi">
                <h2>Khóa học nổi bật</h2>
                <Link to="/khoa-hoc">Xem tất cả</Link>
              </div>
              <div className="tc-luoi-doc">
                {duLieu.khoa_noi_bat.map((khoa) => (
                  <TheKhoaHoc key={khoa.id} khoa={khoa} />
                ))}
              </div>
            </section>
          )}

          {duLieu.khoa_moi_nhat.length > 0 && (
            <section className="tc-khoi">
              <div className="tc-dau-khoi">
                <h2>Khóa học mới nhất</h2>
                <Link to="/khoa-hoc?sap_xep=moi-nhat">Xem tất cả</Link>
              </div>
              <div className="tc-luoi-ngang">
                {duLieu.khoa_moi_nhat.map((khoa) => (
                  <TheKhoaHoc key={khoa.id} khoa={khoa} kieu="ngang" />
                ))}
              </div>
            </section>
          )}

          {duLieu.chuyen_gia.length > 0 && (
            <section className="tc-khoi">
              <h2 className="tc-tieu-de-chuyen-gia">Học hỏi và gặp gỡ cùng những chuyên gia</h2>
              <p className="tc-gioi-thieu-chuyen-gia">
                Người cung cấp trên AVA là những người làm nghề thật, luôn hào hứng chia sẻ công cụ, kỹ thuật và hành
                trình chuyên môn của họ với bạn
              </p>
              <div className="tc-luoi-chuyen-gia">
                {duLieu.chuyen_gia.map((ng) => {
                  const ten = tenCongKhai(ng.ho_ten)
                  return (
                    <div key={ng.id} className="tc-chuyen-gia">
                      <AnhDaiDien nguoiDung={{ ho_ten: ten, anh_dai_dien: ng.anh_dai_dien }} co={120} />
                      {/* Họ tên một dòng riêng ở trên, "N học viên" một dòng riêng ở dưới (mục 9.3) */}
                      <div className="tc-chuyen-gia-dong">
                        <b>{ten}</b>
                        <span>{dinhDangSo(ng.tong_hoc_vien)} học viên</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  )
}

export default TrangChu
