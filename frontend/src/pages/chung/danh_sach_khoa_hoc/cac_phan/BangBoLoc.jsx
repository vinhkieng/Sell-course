// Phần của trang Danh sách khóa học: bảng "Bộ lọc" (danh mục, giá bán, "Áp dụng bộ lọc", "Xóa tất cả").
// Theo aside của thiet_ke/danh_sach_khoa_hoc/. Tích và chọn chỉ lọc khi bấm "Áp dụng bộ lọc" (kế hoạch Phần 10
// câu U4). Trang dựng lại bảng mỗi khi đường dẫn đổi nên bảng luôn khớp bộ lọc đang dùng.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  KHOANG_GIA_CO_SAN,
  KHOANG_GIA_SAI,
  khoangGia,
  laGiaCoSan,
  laKhoangGiaSai,
  taoGiaTuNhap,
} from '../../../../utils/danhSachKhoaHoc.js'

// Ô "Từ", "Đến" chỉ nhận chữ số (số nguyên đồng từ 0, kế hoạch Phần 10 câu U7)
const chiGiuChuSo = (chu) => chu.replace(/\D/g, '').slice(0, 15)

function BangBoLoc({ boLoc, danhMuc, duongDanXoaTatCa, onApDung }) {
  const giaTuNhap = laGiaCoSan(boLoc.gia) ? null : khoangGia(boLoc.gia)
  const [chon, setChon] = useState(boLoc.danhMuc)
  const [giaCoSan, setGiaCoSan] = useState(laGiaCoSan(boLoc.gia) ? boLoc.gia : '')
  const [tu, setTu] = useState(String(giaTuNhap?.tu ?? ''))
  const [den, setDen] = useState(String(giaTuNhap?.den ?? ''))
  // Mở đường dẫn có khoảng ngược thì cũng báo (kế hoạch Phần 10 câu U7)
  const [loiGia, setLoiGia] = useState(laKhoangGiaSai(boLoc.gia) ? KHOANG_GIA_SAI : '')

  function doiDanhMuc(id) {
    setChon(chon.includes(id) ? chon.filter((x) => x !== id) : [...chon, id])
  }

  // Chọn khoảng có sẵn thì xóa hai ô; gõ vào hai ô thì bỏ chọn khoảng có sẵn
  function chonGiaCoSan(ma) {
    setGiaCoSan(ma)
    setTu('')
    setDen('')
    setLoiGia('')
  }

  function goGia(datGiaTri) {
    return (e) => {
      datGiaTri(chiGiuChuSo(e.target.value))
      setGiaCoSan('')
      setLoiGia('')
    }
  }

  // "Từ" lớn hơn "Đến": báo dưới hai ô, không lọc giá nhưng vẫn lọc danh mục (Phần 10 mục 10.4)
  function apDung(e) {
    e.preventDefault()
    const gia = giaCoSan || taoGiaTuNhap(tu, den)
    if (laKhoangGiaSai(gia)) setLoiGia(KHOANG_GIA_SAI)
    onApDung({ danhMuc: chon, gia })
  }

  return (
    <form className="dsk-bo-loc" onSubmit={apDung}>
      <div className="dsk-bo-loc-dau">
        <h2>Bộ lọc</h2>
        <Link to={duongDanXoaTatCa}>Xóa tất cả</Link>
      </div>

      {danhMuc.length > 0 && (
        <div className="dsk-nhom-loc" role="group" aria-label="Danh mục">
          <b>Danh mục</b>
          {danhMuc.map((dm) => (
            <label key={dm.id}>
              <input type="checkbox" checked={chon.includes(dm.id)} onChange={() => doiDanhMuc(dm.id)} />
              {dm.ten}
            </label>
          ))}
        </div>
      )}

      <div className="dsk-nhom-loc" role="group" aria-label="Giá bán">
        <b>Giá bán</b>
        {KHOANG_GIA_CO_SAN.map(([ma, chu]) => (
          <label key={ma}>
            <input type="radio" name="gia" checked={giaCoSan === ma} onChange={() => chonGiaCoSan(ma)} />
            {chu}
          </label>
        ))}
        <div className="dsk-gia-tu-nhap">
          <input
            inputMode="numeric"
            placeholder="Từ"
            aria-label="Giá từ"
            value={tu}
            onChange={goGia(setTu)}
            aria-invalid={Boolean(loiGia)}
          />
          <span>-</span>
          <input
            inputMode="numeric"
            placeholder="Đến"
            aria-label="Giá đến"
            value={den}
            onChange={goGia(setDen)}
            aria-invalid={Boolean(loiGia)}
          />
        </div>
        {loiGia && <p className="dsk-loi-gia">{loiGia}</p>}
      </div>

      <button type="submit" className="dsk-nut-ap-dung">
        Áp dụng bộ lọc
      </button>
    </form>
  )
}

export default BangBoLoc
