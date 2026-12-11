// Trang Danh sách khóa học, địa chỉ /khoa-hoc
// Phần 10, theo thiet_ke/danh_sach_khoa_hoc/ (chua_dang_nhap, da_dang_nhap, dang_loc, khong_co_ket_qua).
// Mọi lựa chọn nằm trên đường dẫn (?tu_khoa=&danh_muc=&gia=&sap_xep=&trang=) nên tải lại hoặc chia sẻ vẫn giữ.
// Dữ liệu lấy từ GET /api/khoa-hoc; danh mục của bảng lọc lấy từ khung trang công khai (useOutletContext).
// Mở trang lần đầu thì vùng thẻ khóa hiện khung chờ; đổi bộ lọc, đổi trang thì danh sách cũ hơi mờ, không bấm được
// tới khi có danh sách mới (Phần chung C9).
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { layDanhSachKhoaHoc } from '../../../api/danhSachKhoaHoc.js'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { dinhDangSo } from '../../../utils/dinhDang.js'
import {
  SO_KHOA_MOI_TRANG,
  coNutBoTuKhoa,
  docBoLoc,
  duongDanBoTuKhoa,
  taoDuongDan,
  thamSoMayChu,
  tieuDeDanhSach,
} from '../../../utils/danhSachKhoaHoc.js'
import TheKhoaHoc from '../../../components/the_khoa_hoc/TheKhoaHoc.jsx'
import BangBoLoc from './cac_phan/BangBoLoc.jsx'
import ChonSapXep from './cac_phan/ChonSapXep.jsx'
import NhanBoLoc from './cac_phan/NhanBoLoc.jsx'
import PhanTrangDanhSach from './cac_phan/PhanTrangDanhSach.jsx'
import ManChoDanhSach from './cac_phan/ManChoDanhSach.jsx'
import './TrangDanhSachKhoaHoc.css'

function TrangDanhSachKhoaHoc() {
  const { danhMuc } = useOutletContext()
  const { search, key } = useLocation()
  const navigate = useNavigate()
  const hienThongBao = useThongBao()
  const { nguoiDung } = useAuth()
  const idNguoiXem = nguoiDung?.id ?? null
  const boLoc = useMemo(() => docBoLoc(new URLSearchParams(search)), [search])
  // { khoa_hoc, tong, boLoc } của lần tải gần nhất; đang tải lần mới thì vẫn hiện danh sách cũ (kế hoạch Phần 10 câu U11).
  // null: đang tải lần đầu (khung chờ); false: tải lỗi
  const [ketQua, setKetQua] = useState(null)
  const dangTaiMoi = Boolean(ketQua) && ketQua.boLoc !== boLoc
  // Màn hẹp: bảng lọc mặc định gập, bấm nút "Bộ lọc" thì mở (kế hoạch Phần 10 câu U3)
  const [moBoLoc, setMoBoLoc] = useState(false)

  useEffect(() => {
    // Bộ lọc đổi khi lần tải trước chưa xong thì bỏ kết quả cũ
    let conDung = true
    layDanhSachKhoaHoc(thamSoMayChu(boLoc)).then(
      (kq) => {
        if (!conDung) return
        const soTrang = Math.ceil(kq.tong / SO_KHOA_MOI_TRANG)
        // Trang vượt số trang thì chuyển về trang cuối (kế hoạch Phần 10 câu U8)
        if (kq.tong > 0 && boLoc.trang > soTrang) {
          navigate(taoDuongDan({ ...boLoc, trang: soTrang }), { replace: true })
          return
        }
        setKetQua({ ...kq, boLoc })
      },
      (loi) => {
        if (!conDung) return
        setKetQua(false)
        hienThongBao(loi.message, 'loi')
      },
    )
    return () => {
      conDung = false
    }
    // Đăng nhập, đăng xuất ngay tại trang thì tải lại để nhãn trên thẻ đúng người xem
  }, [boLoc, navigate, hienThongBao, idNguoiXem])

  // Đổi cách lọc hoặc cách sắp thì về trang 1 (kế hoạch Phần 10 câu U4)
  function apDungBoLoc({ danhMuc: idsDanhMuc, gia }) {
    setMoBoLoc(false)
    navigate(taoDuongDan({ ...boLoc, danhMuc: idsDanhMuc, gia, trang: 1 }))
  }

  const soTrang = ketQua ? Math.max(1, Math.ceil(ketQua.tong / SO_KHOA_MOI_TRANG)) : 1

  return (
    <main className="trang-dsk">
      <section className="dsk-dau">
        <div className="dsk-vi-tri">
          <Link to="/">Trang chủ</Link> / <b>Khóa học nổi bật</b>
        </div>
        <h1>{tieuDeDanhSach(boLoc, danhMuc)}</h1>
        <NhanBoLoc boLoc={boLoc} danhMuc={danhMuc} />
      </section>

      <section className="dsk-than">
        <button
          type="button"
          className={`dsk-nut-mo-bo-loc${moBoLoc ? ' mo' : ''}`}
          aria-expanded={moBoLoc}
          onClick={() => setMoBoLoc(!moBoLoc)}
        >
          Bộ lọc
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>

        <aside className={`dsk-bang${moBoLoc ? ' mo' : ''}`}>
          {/* Dựng lại bảng mỗi lần chuyển trang (kể cả bấm lại đúng đường dẫn đang mở) để bỏ lựa chọn chưa áp dụng */}
          <BangBoLoc
            key={key}
            boLoc={boLoc}
            danhMuc={danhMuc}
            duongDanXoaTatCa={taoDuongDan({ ...boLoc, danhMuc: [], gia: '', trang: 1 })}
            onApDung={apDungBoLoc}
          />
        </aside>

        <div className={`dsk-chinh${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
          {ketQua === null && <ManChoDanhSach />}
          {ketQua && (
            <div className="hien-dan">
              <div className="dsk-thanh">
                <span className="dsk-dem">
                  Hiển thị <b>{dinhDangSo(ketQua.tong)}</b> khóa học
                </span>
                {ketQua.tong > 0 && (
                  <ChonSapXep
                    giaTri={boLoc.sapXep}
                    onChon={(sapXep) => navigate(taoDuongDan({ ...boLoc, sapXep, trang: 1 }))}
                  />
                )}
              </div>

              {ketQua.tong > 0 ? (
                <>
                  <div className="dsk-luoi">
                    {ketQua.khoa_hoc.map((khoa) => (
                      <TheKhoaHoc key={khoa.id} khoa={khoa} />
                    ))}
                  </div>
                  <PhanTrangDanhSach
                    trang={boLoc.trang}
                    soTrang={soTrang}
                    duongDanTrang={(so) => taoDuongDan({ ...boLoc, trang: so })}
                  />
                </>
              ) : (
                <div className="dsk-trong">
                  <div className="dsk-trong-hinh">
                    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
                  </div>
                  <b>Không tìm thấy khóa học phù hợp</b>
                  <span>Hãy thử đổi từ khóa hoặc bỏ bớt bộ lọc</span>
                  <div className="dsk-trong-nut">
                    {/* Bỏ cả từ khóa, danh mục và giá, giữ cách sắp (kế hoạch Phần 10 câu U6) */}
                    <Link to={taoDuongDan({ sapXep: boLoc.sapXep })} className="nut-dam">
                      Xóa bộ lọc
                    </Link>
                    {/* Chỉ bỏ từ khóa khi đang lọc thêm danh mục hoặc giá (kế hoạch tìm kiếm câu U3) */}
                    {coNutBoTuKhoa(ketQua.boLoc) && (
                      <Link to={duongDanBoTuKhoa(ketQua.boLoc)} className="nut-vien">
                        Bỏ từ khóa, giữ bộ lọc
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default TrangDanhSachKhoaHoc
