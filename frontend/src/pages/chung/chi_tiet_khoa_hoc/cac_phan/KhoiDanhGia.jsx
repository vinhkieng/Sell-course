// Phần của trang chi tiết khóa học: khối "Đánh giá khóa học" (chỉ xem)
// Phần 11 mục 11.6 và Phần 16 mục 16.3: điểm trung bình, "N đánh giá", 5 thanh sao kèm phần trăm, 3 đánh giá đầu và dòng
// "Hiển thị 3 trên N đánh giá". Chưa có đánh giá hợp lệ thì hiện "Chưa có đánh giá" và ẩn phân bố sao.
// Phần 16 thêm nút "Xem thêm đánh giá", nút "Báo cáo", khối "Đánh giá của bạn" (kế hoạch Phần 11 câu U4).
import { useId } from 'react'
import { dinhDangDiemTrungBinh, dinhDangNgay, dinhDangSo, layChuCaiDau, tenCongKhai } from '../../../../utils/dinhDang.js'
import { phanToSao, phanTramSao } from '../../../../utils/chiTietKhoaHoc.js'

const DUONG_SAO = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'

// Một ngôi sao tô màu theo tỉ lệ to (0 đến 1); phần không tô là nền trắng như thiết kế
function NgoiSao({ to, coChu }) {
  // Mã của useId có ký tự đặc biệt, bỏ đi để dùng được trong url(#...) của SVG
  const idTo = `sao${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg width={coChu} height={coChu} viewBox="0 0 24 24" className="ctk-ngoi-sao" aria-hidden="true">
      <defs>
        <linearGradient id={idTo}>
          <stop offset={`${to * 100}%`} style={{ stopColor: 'currentColor' }} />
          <stop offset={`${to * 100}%`} style={{ stopColor: 'var(--mau-trang)' }} />
        </linearGradient>
      </defs>
      <path d={DUONG_SAO} fill={`url(#${idTo})`} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

function HangSao({ diem, coChu }) {
  return (
    <span className="ctk-hang-sao" role="img" aria-label={`${dinhDangDiemTrungBinh(diem)} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((viTri) => (
        <NgoiSao key={viTri} to={phanToSao(diem, viTri)} coChu={coChu} />
      ))}
    </span>
  )
}

function KhoiDanhGia({ danhGia }) {
  const { diem_trung_binh: diem, so_danh_gia: tong, so_luot_sao: soLuotSao, danh_sach: danhSach } = danhGia
  const phanTram = phanTramSao(soLuotSao, tong)

  return (
    <div className="hop ctk-danh-gia">
      <h2>Đánh giá khóa học</h2>
      {tong === 0 ? (
        <p className="ctk-chua-danh-gia">Chưa có đánh giá</p>
      ) : (
        <>
          <div className="ctk-tong-ket">
            <div className="ctk-diem-lon">
              <div className="ctk-diem-so">{dinhDangDiemTrungBinh(diem)}</div>
              <HangSao diem={diem} coChu={22} />
              <div className="ctk-diem-luot">{dinhDangSo(tong)} đánh giá</div>
            </div>
            <div className="ctk-phan-bo">
              {[5, 4, 3, 2, 1].map((sao) => (
                <div key={sao} className="ctk-phan-bo-dong">
                  <span className="ctk-phan-bo-ten">{sao} sao</span>
                  <div className="ctk-phan-bo-thanh">
                    <div style={{ width: `${phanTram[sao]}%` }} />
                  </div>
                  <span className="ctk-phan-bo-so">{phanTram[sao]}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="ctk-ds-danh-gia">
            <h3>Đánh giá của học viên</h3>
            {danhSach.map((dg) => {
              const ten = tenCongKhai(dg.ho_ten)
              return (
                <div key={dg.id} className="ctk-mot-danh-gia">
                  <span className="ctk-chu-cai" aria-hidden="true">
                    {layChuCaiDau(ten)}
                  </span>
                  <div className="ctk-mot-danh-gia-than">
                    <div className="ctk-mot-danh-gia-dau">
                      <b>{ten}</b>
                      <HangSao diem={dg.so_sao} coChu={16} />
                      <span className="ctk-ngay-viet">{dinhDangNgay(dg.ngay_tao)}</span>
                    </div>
                    {dg.nhan_xet && <p>{dg.nhan_xet}</p>}
                  </div>
                </div>
              )
            })}
            <div className="ctk-hien-thi-danh-gia">
              Hiển thị {dinhDangSo(danhSach.length)} trên {dinhDangSo(tong)} đánh giá
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default KhoiDanhGia
