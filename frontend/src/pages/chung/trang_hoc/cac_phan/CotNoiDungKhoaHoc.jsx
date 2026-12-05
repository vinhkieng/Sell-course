// Phần của trang Trang học: cột "Nội dung khóa học" bên phải
// Phần 14 mục 14.4, theo thiet_ke/trang_hoc/bai_video.html. Nút "Ẩn" thu cột. Phần trăm và "Đã học x/y bài" chỉ ở chế độ
// đầy đủ. Mỗi bài: số thứ tự, tên, chữ "Đang xem" hoặc "Học đến đây" (kế hoạch câu U1), nhãn loại bài, ô bên phải (dấu
// đã học xong ở chế độ đầy đủ, chấm cam ở bài đang mở, ổ khóa ở bài bị khóa khi học thử).
// Học thử: bấm bài bị khóa thì hiện dòng nhắc như Phần 11 ngay dưới dòng bài, mỗi lúc một dòng; ô nhắc nền trắng chữ xanh
// đậm để tách khỏi nền tối của cột (câu U3).
// Vào trang thì danh sách tự cuộn để bài đang mở nằm giữa khung (đặc tả 14.4, kế hoạch câu S2); chỉ cuộn bên trong cột,
// không cuộn cả trang. Cột được tạo lại mỗi lần đổi bài nên lần nào mở bài cũng cuộn.
// Cả dòng bài bấm được như bấm tên bài (sửa giao diện sau Phần 19): tên bài (liên kết, hoặc nút hiện dòng nhắc ở bài bị
// khóa) phủ một lớp trong suốt lên cả dòng nên phím Tab, Enter vẫn dùng tên bài.
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { NGUOI_XEM, cauDongNhac, duongBaiHoc, duongDangNhap, soHaiChuSo } from '../../../../utils/chiTietKhoaHoc.js'
import { CHE_DO, baiBiKhoa, chuDuoiBai, nhanLoaiBaiHoc } from '../../../../utils/trangHoc.js'
import { LOAI_BAI } from '../../../../utils/soanKhoaHoc.js'

function OBenPhai({ daXong, dangMo, biKhoa, onBam }) {
  if (daXong) {
    return (
      <span className="th-o-phai xong">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-label="Đã học xong"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
      </span>
    )
  }
  if (dangMo) {
    return (
      <span className="th-o-phai">
        <span className="th-cham-cam" />
      </span>
    )
  }
  if (biKhoa) {
    return (
      <button type="button" className="th-o-phai" onClick={onBam}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-label="Khóa"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
      </button>
    )
  }
  return <span className="th-o-phai" />
}

function CotNoiDungKhoaHoc({ duLieu, onAn }) {
  const { pathname, search } = useLocation()
  const [idBaiNhac, setIdBaiNhac] = useState(null)
  const dsRef = useRef(null)

  useEffect(() => {
    const ds = dsRef.current
    const dongDangMo = ds.querySelector('.th-bai.dang-mo')
    if (dongDangMo) ds.scrollTop = dongDangMo.offsetTop - (ds.clientHeight - dongDangMo.offsetHeight) / 2
  }, [])
  const { che_do: cheDo, khoa_hoc: khoa, bai, bai_hoc: cacBai, tien_do: tienDo, vai_tro_nguoi_xem: vaiTro } = duLieu
  const daXong = new Set(tienDo?.bai_da_xong ?? [])
  const viTri = { cheDo, idDangMo: bai.id, idHocDenDay: duLieu.id_bai_hoc_den_day }

  return (
    <aside className="th-cot">
      <div className="th-cot-trong">
        <div className="th-cot-dau">
          <b>Nội dung khóa học</b>
          <button type="button" className="th-nut-an" onClick={onAn}>
            Ẩn
          </button>
        </div>

        {cheDo === CHE_DO.DAY_DU && (
          <div className="th-cot-tien-do">
            <div className="th-cot-tien-do-chu">
              <b>{tienDo.phan_tram}%</b>
              <span>
                Đã học {tienDo.so_bai_xong}/{cacBai.length} bài
              </span>
            </div>
            <div className="th-cot-thanh">
              <div style={{ width: `${tienDo.phan_tram}%` }} />
            </div>
          </div>
        )}

        <div ref={dsRef} className="th-cot-ds">
          {cacBai.map((b) => {
            const biKhoa = baiBiKhoa(b, cheDo)
            const chu = chuDuoiBai(b, viTri)
            const hienNhac = () => setIdBaiNhac(b.id)
            return (
              <div key={b.id}>
                <div className={`th-bai${b.id === bai.id ? ' dang-mo' : ''}`}>
                  <i>{soHaiChuSo(b.so_thu_tu)}</i>
                  <div className="th-bai-giua">
                    {biKhoa ? (
                      <button type="button" className="th-bai-ten" onClick={hienNhac}>
                        {b.ten_bai_hoc}
                      </button>
                    ) : (
                      <Link className="th-bai-ten" to={duongBaiHoc(khoa.id, b.id)}>
                        {b.ten_bai_hoc}
                      </Link>
                    )}
                    {chu && <span className="th-bai-chu">{chu}</span>}
                  </div>
                  <span className={`th-nhan-loai${b.loai === LOAI_BAI.TRAC_NGHIEM ? ' dai' : ''}`}>
                    {nhanLoaiBaiHoc(b, tienDo?.diem_cao_nhat[b.id])}
                  </span>
                  <OBenPhai
                    daXong={cheDo === CHE_DO.DAY_DU && daXong.has(b.id)}
                    dangMo={b.id === bai.id}
                    biKhoa={biKhoa}
                    onBam={hienNhac}
                  />
                </div>

                {idBaiNhac === b.id && (
                  <div className="th-nhac" role="status">
                    <span className="th-nhac-dau" aria-hidden="true">!</span>
                    <div className="th-nhac-chu">
                      {cauDongNhac(vaiTro)}
                      {vaiTro === NGUOI_XEM.KHACH && (
                        <Link className="th-nhac-dang-nhap" to={duongDangNhap(pathname + search)}>
                          Đăng nhập
                        </Link>
                      )}
                    </div>
                    <button type="button" className="th-nhac-dong" aria-label="Đóng" onClick={() => setIdBaiNhac(null)}>
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}

export default CotNoiDungKhoaHoc
