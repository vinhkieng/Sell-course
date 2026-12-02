// Phần của trang Trang học: danh sách câu hỏi kèm đáp án trong khung trắng
// Học viên sau khi nộp (Phần 15 mục 15.3, thiet_ke/trac_nghiem/xem_dap_an.html): dòng "Điểm lần này: 6,00/10, đúng 3/5
// câu", hình tròn đúng hoặc sai trước "Câu N.", lựa chọn đúng tô xanh kèm "Đáp án đúng", lựa chọn chọn sai tô đỏ, câu bỏ
// trống có "Bạn chưa chọn", nút "Làm lại" cuối trang. Chủ khóa và admin (kế hoạch câu U2): dòng "N câu, M phút", chỉ tô
// xanh đáp án đúng, không điểm, không tô đỏ, không nút.
import { CAC_LUA_CHON, trangThaiLuaChon } from '../../../../utils/tracNghiem.js'

function DauDungSai({ dung }) {
  return dung ? (
    <span className="tn-dau dung" role="img" aria-label="Đúng">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
    </span>
  ) : (
    <span className="tn-dau sai" role="img" aria-label="Sai">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </span>
  )
}

// laHocVien: có câu trả lời của học viên để tô đỏ, hiện dấu đúng sai và "Bạn chưa chọn"
function DanhSachDapAn({ tieuDe, dongPhu, cauHoi, laHocVien, nutCuoi }) {
  return (
    <div className="tn-khung tn-noi-dung">
      <h1 className="tn-tieu-de-dap-an">{tieuDe}</h1>
      <div className="tn-dong-phu">{dongPhu}</div>
      <div className="tn-ds-cau">
        {cauHoi.map((cau) => {
          const dung = cau.lua_chon_cua_ban === cau.dap_an_dung
          return (
            <div key={cau.so_thu_tu}>
              <div className={`tn-cau-hoi${laHocVien ? (dung ? ' dung' : ' sai') : ''}`}>
                {laHocVien && <DauDungSai dung={dung} />}
                Câu {cau.so_thu_tu}. {cau.noi_dung}
              </div>
              <div className="tn-ds-lua-chon">
                {CAC_LUA_CHON.map((chu) => {
                  const trangThai = laHocVien ? trangThaiLuaChon(chu, cau) : chu === cau.dap_an_dung ? 'dung' : ''
                  return (
                    <div key={chu} className={`tn-dap-an ${trangThai}`}>
                      <span className="tn-chu-cai">{chu}.</span>
                      <span className="tn-noi-dung-chon">{cau.cac_lua_chon[chu]}</span>
                      {trangThai === 'dung' && <span className="tn-nhan-dung">Đáp án đúng</span>}
                    </div>
                  )
                })}
              </div>
              {laHocVien && !cau.lua_chon_cua_ban && <div className="tn-chua-chon">Bạn chưa chọn</div>}
            </div>
          )
        })}
      </div>
      {nutCuoi && <div className="tn-nut-cuoi">{nutCuoi}</div>}
    </div>
  )
}

export default DanhSachDapAn
