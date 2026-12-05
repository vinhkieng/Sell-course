// Phần của trang chi tiết khóa học: khối "Nội dung khóa học" (danh sách bài và dòng nhắc)
// Phần 11 mục 11.3: mọi bài chưa xóa trong khung cuộn cao tối đa 400px (kế hoạch câu U15). Bài mở được thì cả tên bài là
// liên kết sang trang học (Phần 14, kế hoạch câu U3); bài bị khóa có ổ khóa, bấm thì hiện dòng nhắc ngay dưới dòng bài,
// mỗi lúc một dòng (kế hoạch câu U10). Thiết kế vẽ dòng nhắc thành ô nổi ở góc màn hình; đặc tả ghi "ngay dưới dòng
// bài" nên làm theo đặc tả, giữ màu và chữ của ô trong thiết kế.
// Phần 16 mục 16.7: học viên có quyền học có thêm ô tích "Phần giới thiệu khóa học (tên, mô tả, ảnh bìa)" ở đầu và ô
// tích trước mỗi bài, cuối hộp là khối "Thấy nội dung vi phạm?" (KhoiBaoCaoViPham). Ô của mục đang có phiếu chờ: có
// dấu tích, mờ, kèm dòng "Bạn đã báo cáo, đang chờ xử lý"; ô phần giới thiệu khi khóa "Bị ẩn": chỉ mờ (kế hoạch Phần 16
// câu U2). Trang tải lại (baoCaoCho đổi) thì bỏ hết ô đang tích (câu U7).
// Cả dòng bài bấm được như bấm tên bài (sửa giao diện sau Phần 19): tên bài (liên kết hoặc nút) phủ một lớp trong suốt lên
// cả dòng nên phím Tab, Enter vẫn dùng tên bài; ô tích báo cáo và nút "Xem thử" nằm nổi trên lớp đó nên bấm riêng được.
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { dinhDangSo } from '../../../../utils/dinhDang.js'
import {
  NGUOI_XEM,
  cachBamBai,
  cauDongNhac,
  coNhanHocThu,
  coNutXemThu,
  duongBaiHoc,
  duongDangNhap,
  nhanLoaiBai,
  soHaiChuSo,
} from '../../../../utils/chiTietKhoaHoc.js'
import KhoiBaoCaoViPham from './hoc_vien/KhoiBaoCaoViPham.jsx'

const KHOA_BI_AN = 'Bị ẩn'
const DANG_CHO = 'Bạn đã báo cáo, đang chờ xử lý'
const CHUA_TICH = { gioiThieu: false, bai: [] }

// onXemTracNghiem(bai): chủ khóa, admin bấm bài trắc nghiệm. baoCaoCho: { gioi_thieu, bai } các mục học viên có quyền
// học đang có phiếu chờ (null với người xem khác). onTaiLai: tải lại trang khi máy chủ báo trạng thái vừa đổi.
function DanhSachBaiHoc({ khoa, baiHoc, vaiTro, tienDo, baoCaoCho, onXemTracNghiem, onTaiLai }) {
  const { pathname, search } = useLocation()
  const [idBaiNhac, setIdBaiNhac] = useState(null)
  const daXong = new Set(tienDo?.bai_da_xong ?? [])

  // Báo cáo khóa học: chỉ học viên có quyền học (máy chủ trả baoCaoCho)
  const coBaoCao = Boolean(baoCaoCho)
  const [nguonCho, setNguonCho] = useState(baoCaoCho)
  const [dangCho, setDangCho] = useState(baoCaoCho)
  const [tich, setTich] = useState(CHUA_TICH)
  const [daGui, setDaGui] = useState(false)
  if (nguonCho !== baoCaoCho) {
    setNguonCho(baoCaoCho)
    setDangCho(baoCaoCho)
    setTich(CHUA_TICH)
    setDaGui(false)
  }
  const choGioiThieu = Boolean(dangCho?.gioi_thieu)
  const choBai = (id) => Boolean(dangCho?.bai.includes(id))

  function doiTichBai(id) {
    setTich((t) => ({ ...t, bai: t.bai.includes(id) ? t.bai.filter((x) => x !== id) : [...t.bai, id] }))
    setDaGui(false)
  }

  function daGuiBaoCao(choMoi) {
    setDangCho(choMoi)
    setTich(CHUA_TICH)
    setDaGui(true)
  }

  return (
    <div className="hop ctk-noi-dung">
      <h2>Nội dung khóa học</h2>
      <p className="ctk-so-bai">{dinhDangSo(baiHoc.length)} bài</p>
      <div className="ctk-ds-bai">
        {coBaoCao && (
          <div className="ctk-bai-khung">
            <label className="ctk-bai">
              <input
                type="checkbox"
                className="ctk-o-tich"
                checked={choGioiThieu || tich.gioiThieu}
                disabled={choGioiThieu || khoa.trang_thai === KHOA_BI_AN}
                onChange={() => {
                  setTich((t) => ({ ...t, gioiThieu: !t.gioiThieu }))
                  setDaGui(false)
                }}
              />
              <b className="ctk-bai-ten ctk-gioi-thieu">Phần giới thiệu khóa học (tên, mô tả, ảnh bìa)</b>
            </label>
            {choGioiThieu && <div className="ctk-dang-cho">{DANG_CHO}</div>}
          </div>
        )}
        {baiHoc.map((bai) => {
          const cach = cachBamBai(vaiTro, bai, khoa.trang_thai)
          return (
            <div key={bai.id} className="ctk-bai-khung">
              <div className={`ctk-bai${cach === 'khong' ? '' : ' bam-duoc'}`}>
                {coBaoCao && (
                  <input
                    type="checkbox"
                    className="ctk-o-tich"
                    aria-label={`Chọn bài ${soHaiChuSo(bai.so_thu_tu)} để báo cáo`}
                    checked={choBai(bai.id) || tich.bai.includes(bai.id)}
                    disabled={choBai(bai.id)}
                    onChange={() => doiTichBai(bai.id)}
                  />
                )}
                <i>{soHaiChuSo(bai.so_thu_tu)}</i>
                {cach === 'mo' && (
                  <Link className="ctk-bai-ten" to={duongBaiHoc(khoa.id, bai.id)}>
                    {bai.ten_bai_hoc}
                  </Link>
                )}
                {cach === 'nhac' && (
                  <button type="button" className="ctk-bai-ten" onClick={() => setIdBaiNhac(bai.id)}>
                    {bai.ten_bai_hoc}
                  </button>
                )}
                {cach === 'trac_nghiem' && (
                  <button type="button" className="ctk-bai-ten" onClick={() => onXemTracNghiem?.(bai)}>
                    {bai.ten_bai_hoc}
                  </button>
                )}
                {cach === 'khong' && <span className="ctk-bai-ten khong-bam">{bai.ten_bai_hoc}</span>}
                {cach === 'nhac' && (
                  <svg className="ctk-o-khoa" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Khóa"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                )}
                <div className="ctk-bai-nhan">
                  {coNhanHocThu(vaiTro, bai) && <b className="ctk-nhan-hoc-thu">Học thử miễn phí</b>}
                  {daXong.has(bai.id) && <span className="ctk-nhan-da-hoc">Đã học</span>}
                  <span className="ctk-nhan-loai">{nhanLoaiBai(bai, tienDo?.diem_cao_nhat[bai.id])}</span>
                  {coNutXemThu(vaiTro, bai) && (
                    <Link className="ctk-nut-xem-thu" to={duongBaiHoc(khoa.id, bai.id)}>
                      Xem thử
                    </Link>
                  )}
                </div>
              </div>

              {coBaoCao && choBai(bai.id) && <div className="ctk-dang-cho">{DANG_CHO}</div>}

              {idBaiNhac === bai.id && (
                <div className="ctk-nhac" role="status">
                  <span className="ctk-nhac-dau" aria-hidden="true">!</span>
                  <div className="ctk-nhac-chu">
                    {cauDongNhac(vaiTro)}
                    {vaiTro === NGUOI_XEM.KHACH && (
                      <Link className="ctk-nhac-dang-nhap" to={duongDangNhap(pathname + search)}>
                        Đăng nhập
                      </Link>
                    )}
                  </div>
                  <button type="button" className="ctk-nhac-dong" aria-label="Đóng" onClick={() => setIdBaiNhac(null)}>
                    ✕
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {coBaoCao && (
        <KhoiBaoCaoViPham
          idKhoa={khoa.id}
          gioiThieu={tich.gioiThieu}
          cacBai={tich.bai}
          daGui={daGui}
          onDaGui={daGuiBaoCao}
          onDoiLyDo={() => setDaGui(false)}
          onTaiLai={onTaiLai}
        />
      )}
    </div>
  )
}

export default DanhSachBaiHoc
