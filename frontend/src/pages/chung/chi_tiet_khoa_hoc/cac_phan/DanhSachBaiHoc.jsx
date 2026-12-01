// Phần của trang chi tiết khóa học: khối "Nội dung khóa học" (danh sách bài và dòng nhắc)
// Phần 11 mục 11.3: mọi bài chưa xóa trong khung cuộn cao tối đa 400px (kế hoạch câu U15). Bài mở được thì cả tên bài là
// liên kết sang trang học (Phần 14, kế hoạch câu U3); bài bị khóa có ổ khóa, bấm thì hiện dòng nhắc ngay dưới dòng bài,
// mỗi lúc một dòng (kế hoạch câu U10). Thiết kế vẽ dòng nhắc thành ô nổi ở góc màn hình; đặc tả ghi "ngay dưới dòng
// bài" nên làm theo đặc tả, giữ màu và chữ của ô trong thiết kế.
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

// onXemTracNghiem(bai): chủ khóa, admin bấm bài trắc nghiệm
function DanhSachBaiHoc({ khoa, baiHoc, vaiTro, tienDo, onXemTracNghiem }) {
  const { pathname, search } = useLocation()
  const [idBaiNhac, setIdBaiNhac] = useState(null)
  const daXong = new Set(tienDo?.bai_da_xong ?? [])

  return (
    <div className="hop ctk-noi-dung">
      <h2>Nội dung khóa học</h2>
      <p className="ctk-so-bai">{dinhDangSo(baiHoc.length)} bài</p>
      <div className="ctk-ds-bai">
        {baiHoc.map((bai) => {
          const cach = cachBamBai(vaiTro, bai, khoa.trang_thai)
          return (
            <div key={bai.id} className="ctk-bai-khung">
              <div className="ctk-bai">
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
    </div>
  )
}

export default DanhSachBaiHoc
