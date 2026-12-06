// Phần của trang Chi tiết khóa học (quản trị): tab "Lịch sử thay đổi"
// Mục 19.7, theo thiet_ke/quan_tri_khoa_hoc/lich_su_thay_doi.html: dòng "Mọi thay đổi của khóa học đều được ghi lại. Mới
// nhất ở trên.", bảng Thời điểm, Người thực hiện (tên đăng nhập), Hành động, Giá trị cũ, Giá trị mới, Ghi chú, File cũ;
// ô trống hiện "-". Giá trị cũ, mới dài thì cắt một dòng, CSS tự thêm dấu ba chấm, rê chuột thấy đủ (câu U6).
// 20 dòng mỗi trang, dòng "Hiển thị 21-25 trên 25 thay đổi" (câu U5). Không sửa, không xóa được lịch sử.
// Lần đầu hiện khung chờ; đổi trang thì bảng cũ hơi mờ tới khi có bảng mới (Phần chung C9).
import { useEffect, useState } from 'react'
import { layLichSuKhoa } from '../../../../api/quanTriKhoaHoc.js'
import { useThongBao } from '../../../../hooks/useThongBao.js'
import { dinhDangNgayGio } from '../../../../utils/dinhDang.js'
import { oLichSu } from '../../../../utils/quanTriKhoaHoc.js'
import PhanTrang from '../../../../components/dieu_huong/PhanTrang.jsx'
import KhoiCho from '../../../../components/cho_tai/KhoiCho.jsx'

const SO_DONG_MOI_TRANG = 20 // Phần chung C16

// Ô cắt một dòng: rê chuột thấy đủ chữ qua ô chú thích của trình duyệt
function OCat({ chu }) {
  const hien = oLichSu(chu)
  return (
    <td className="qtct-o-cat" title={hien === '-' ? undefined : hien}>
      {hien}
    </td>
  )
}

function MucLichSuThayDoi({ idKhoa, onXemFileCu }) {
  const hienThongBao = useThongBao()
  const [trang, setTrang] = useState(1)
  const [ketQua, setKetQua] = useState(null) // { tong, trang, lich_su } của lần tải gần nhất
  const dangTaiMoi = Boolean(ketQua) && ketQua.trang !== trang

  useEffect(() => {
    let conDung = true
    layLichSuKhoa(idKhoa, trang).then(
      (kq) => conDung && setKetQua(kq),
      (loi) => conDung && hienThongBao(loi.message, 'loi'),
    )
    return () => {
      conDung = false
    }
  }, [idKhoa, trang, hienThongBao])

  return (
    <div className="hop qtct-lich-su">
      <div>
        <h2>Lịch sử thay đổi</h2>
        <p>Mọi thay đổi của khóa học đều được ghi lại. Mới nhất ở trên.</p>
      </div>
      {ketQua === null ? (
        <div className="cot-cho" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <KhoiCho key={i} rong="100%" cao={40} bo={8} />
          ))}
        </div>
      ) : (
        <div className={`qtct-lich-su-than hien-dan${dangTaiMoi ? ' dang-tai-moi' : ''}`} inert={dangTaiMoi}>
          <div className="qtct-cuon-ngang">
            <table className="bang-qt gon qtct-bang-lich-su">
              <colgroup>
                <col className="qtct-cot-thoi-diem" />
                <col className="qtct-cot-nguoi" />
                <col className="qtct-cot-hanh-dong" />
                <col className="qtct-cot-cu" />
                <col className="qtct-cot-moi" />
                <col className="qtct-cot-ghi-chu" />
                <col className="qtct-cot-file" />
              </colgroup>
              <thead>
                <tr>
                  <th>Thời điểm</th>
                  <th>Người thực hiện</th>
                  <th>Hành động</th>
                  <th>Giá trị cũ</th>
                  <th>Giá trị mới</th>
                  <th>Ghi chú</th>
                  <th>File cũ</th>
                </tr>
              </thead>
              <tbody>
                {ketQua.lich_su.map((dong) => (
                  <tr key={dong.id}>
                    <td>{dinhDangNgayGio(dong.ngay_tao)}</td>
                    <td className="qtct-o-xuong-dong">{dong.nguoi_thuc_hien}</td>
                    <td className="qtct-o-xuong-dong">{dong.hanh_dong}</td>
                    <OCat chu={dong.gia_tri_cu} />
                    <OCat chu={dong.gia_tri_moi} />
                    <td className="qtct-o-xuong-dong">{oLichSu(dong.ghi_chu)}</td>
                    <td>
                      {dong.co_file_cu && dong.loai_file_cu ? (
                        <button type="button" className="qtct-file-cu" onClick={() => onXemFileCu(dong)}>
                          File cũ
                        </button>
                      ) : (
                        '-'
                      )}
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
      )}
    </div>
  )
}

export default MucLichSuThayDoi
