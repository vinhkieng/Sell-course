// Khối "Lịch sử thay đổi" ba cột của hai trang Chính sách (Phần 24 mục 24.3) và Banner (Phần 25) ở khu quản trị.
// Theo mục 24.3: dòng "Mọi thay đổi đều được ghi lại. Mới nhất ở trên.", bảng ba cột Thời điểm, Người thực hiện, Hành động;
// Hành động dài thì cắt một dòng, CSS tự thêm dấu ba chấm, rê chuột thấy đủ. 20 dòng mỗi trang, chưa có dòng nào thì
// "Chưa có thay đổi nào.". layTrang(trang) là hàm gọi máy chủ; lanTai tăng (trang vừa lưu, thêm, xóa, đổi thứ tự) thì
// khối về trang 1 và đọc lại.
import { useEffect, useState } from 'react'
import { useThongBao } from '../../../hooks/useThongBao.js'
import { dinhDangNgayGio } from '../../../utils/dinhDang.js'
import PhanTrang from '../../dieu_huong/PhanTrang.jsx'
import KhoiCho from '../../cho_tai/KhoiCho.jsx'
import './MucLichSuQuanTri.css'

const SO_DONG_MOI_TRANG = 20 // Phần chung C16

function MucLichSuQuanTri({ layTrang, lanTai }) {
  const hienThongBao = useThongBao()
  const [trang, setTrang] = useState(1)
  const [lanDaDoc, setLanDaDoc] = useState(lanTai)
  const [ketQua, setKetQua] = useState(null) // { tong, trang, lich_su } của lần tải gần nhất
  const dangTaiMoi = Boolean(ketQua) && ketQua.trang !== trang

  // Trang vừa thay đổi chính sách: về trang 1 (đổi ngay lúc vẽ để chỉ gọi máy chủ một lần)
  if (lanTai !== lanDaDoc) {
    setLanDaDoc(lanTai)
    setTrang(1)
  }

  useEffect(() => {
    let conDung = true
    layTrang(trang).then(
      (kq) => conDung && setKetQua(kq),
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [layTrang, trang, lanTai, hienThongBao])

  let than
  if (ketQua === null) {
    than = (
      <div className="cot-cho" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <KhoiCho key={i} rong="100%" cao={40} bo={8} />
        ))}
      </div>
    )
  } else if (ketQua.tong === 0) {
    than = <p className="lstd-trong hien-dan">Chưa có thay đổi nào.</p>
  } else {
    than = (
      <div className={`lstd-than hien-dan${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
        <div className="khung-bang-qt">
          <table className="bang-qt lstd-bang">
            <colgroup>
              <col className="lstd-cot-thoi-diem" />
              <col className="lstd-cot-nguoi" />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th>Thời điểm</th>
                <th>Người thực hiện</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {ketQua.lich_su.map((dong, i) => (
                <tr key={`${ketQua.trang}-${i}`}>
                  <td>{dinhDangNgayGio(dong.thoi_diem)}</td>
                  <td className="lstd-o-nguoi">{dong.nguoi_thuc_hien}</td>
                  <td className="lstd-o-cat" title={dong.hanh_dong}>
                    {dong.hanh_dong}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PhanTrang
          trang={ketQua.trang}
          tong={ketQua.tong}
          soDongMoiTrang={SO_DONG_MOI_TRANG}
          donVi="thay đổi"
          ghiSoDong={false}
          onDoiTrang={setTrang}
        />
      </div>
    )
  }

  return (
    <section className="hop lstd">
      <div>
        <h2>Lịch sử thay đổi</h2>
        <p>Mọi thay đổi đều được ghi lại. Mới nhất ở trên.</p>
      </div>
      {than}
    </section>
  )
}

export default MucLichSuQuanTri
