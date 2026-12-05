// Phần của trang Chi tiết khóa học (quản trị): cột trái của tab "Nội dung"
// Mục 19.4: ảnh bìa (GET /api/anh/anh_bia/<tên>), khối "Thông tin khóa học" (Danh mục, Giá bán, Mô tả), ba khối "Bạn sẽ
// học được gì", "Yêu cầu trước khi học", "Dành cho ai" (mỗi khối một hàng rộng hết cột, xếp từ trên xuống; mỗi dòng của ô
// dữ liệu là một ý, các ý chia 2 cột trên máy tính, 1 cột trên điện thoại; ô trống thì không hiện khối đó như trang chi
// tiết khóa học Phần 11), khối "Danh sách bài học" ("N bài học", STT, Nội dung bài học, Loại, nút "Xem"). Bấm vào bất kỳ
// chỗ nào trên dòng bài cũng mở hộp xem bài như nút "Xem"; bàn phím dùng nút "Xem".
import { dinhDangTien } from '../../../../utils/dinhDang.js'
import { soHaiChuSo, tachDong } from '../../../../utils/chiTietKhoaHoc.js'
import { duongAnhBia } from '../../../../utils/quanLyKhoaHoc.js'
import AnhGiuCho from '../../../../components/anh/AnhGiuCho.jsx'

function KhoiCacY({ tieuDe, chu }) {
  const cacY = tachDong(chu)
  if (cacY.length === 0) return null
  return (
    <div className="hop qtct-khoi-y">
      <h3>{tieuDe}</h3>
      <div className="qtct-cac-y">
        {cacY.map((y, i) => (
          <div key={i} className="qtct-y">
            {y}
          </div>
        ))}
      </div>
    </div>
  )
}

function KhoiNoiDungKhoa({ khoa, onXemBai }) {
  return (
    <div className="qtct-cot-trai">
      <div className="hop qtct-khoi-anh">
        {khoa.anh_bia ? (
          <AnhGiuCho className="qtct-anh-bia" src={duongAnhBia(khoa.anh_bia)} alt="" />
        ) : (
          <div className={`qtct-anh-bia mac-dinh kieu-${khoa.id % 4}`} aria-hidden="true" />
        )}
      </div>

      <div className="hop qtct-thong-tin">
        <h2>Thông tin khóa học</h2>
        <div className="qtct-luoi">
          <div>
            <div className="qtct-nhan-o">Danh mục</div>
            <b>{khoa.ten_danh_muc}</b>
          </div>
          <div>
            <div className="qtct-nhan-o">Giá bán</div>
            <b className="qtct-gia">{dinhDangTien(khoa.gia_ban)}</b>
          </div>
        </div>
        <div className="qtct-mo-ta">
          <h3>Mô tả</h3>
          {tachDong(khoa.mo_ta).map((doan, i) => (
            <p key={i}>{doan}</p>
          ))}
        </div>
      </div>

      <KhoiCacY tieuDe="Bạn sẽ học được gì" chu={khoa.hoc_duoc_gi} />
      <KhoiCacY tieuDe="Yêu cầu trước khi học" chu={khoa.yeu_cau} />
      <KhoiCacY tieuDe="Dành cho ai" chu={khoa.danh_cho_ai} />

      <div className="hop qtct-bai-hoc">
        <h2>Danh sách bài học</h2>
        <p>{khoa.bai_hoc.length} bài học</p>
        <div className="qtct-cuon-ngang">
          <table className="bang-qt qtct-bang-bai">
            <colgroup>
              <col className="qtct-cot-stt" />
              <col />
              <col className="qtct-cot-loai" />
              <col className="qtct-cot-xem" />
            </colgroup>
            <thead>
              <tr>
                <th>STT</th>
                <th>Nội dung bài học</th>
                <th>Loại</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {khoa.bai_hoc.map((bai) => (
                <tr key={bai.id} className="qtct-dong-bai" onClick={() => onXemBai(bai)}>
                  <td className="qtct-stt">{soHaiChuSo(bai.so_thu_tu)}</td>
                  <td className="qtct-ten-bai">{bai.ten_bai_hoc}</td>
                  <td>
                    <span className="nhan qtct-nhan-loai">{bai.loai}</span>
                  </td>
                  <td>
                    {/* Bấm nút thì sự kiện lan lên dòng, dòng mở hộp; nút giữ để dùng phím Tab, Enter */}
                    <button type="button" className="nut-bang-qt">
                      Xem
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default KhoiNoiDungKhoa
