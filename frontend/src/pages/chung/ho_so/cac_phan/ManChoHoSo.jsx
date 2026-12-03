// Phần của trang Hồ sơ cá nhân: khung chờ của cột bên phải lúc đang tải hồ sơ (mục Thông tin cá nhân, mục Đổi mật khẩu)
// Phần chung C9, dòng "Chuyển trang": khối xám đúng hình dáng các mục, không có chữ. Menu bên trái hiện ngay vì đã có
// thông tin người đang đăng nhập.
import KhoiCho from '../../../../components/hien_thi/KhoiCho.jsx'

// Một ô nhập dạng chờ: nhãn và ô cao 48px như ô nhập ở hồ sơ
function ONhapCho() {
  return (
    <div className="cot-cho">
      <KhoiCho rong="40%" cao={16} />
      <KhoiCho cao={48} bo={12} />
    </div>
  )
}

function ManChoHoSo() {
  return (
    <>
      <div className="hop cot-cho" aria-busy="true">
        <KhoiCho rong="40%" cao={30} />
        <KhoiCho rong={88} cao={88} bo="50%" />
        <div className="hs-luoi">
          {[0, 1, 2, 3].map((i) => (
            <ONhapCho key={i} />
          ))}
        </div>
      </div>
      <div className="hop cot-cho" aria-busy="true">
        <KhoiCho rong="40%" cao={30} />
        {[0, 1, 2].map((i) => (
          <ONhapCho key={i} />
        ))}
      </div>
    </>
  )
}

export default ManChoHoSo
