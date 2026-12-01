// Bộ chuyển trang dạng createBrowserRouter để dùng được useBlocker (hỏi lại khi rời trang, Phần 7).
// Mọi đường dẫn vẫn khai báo trong AppRouter.jsx, gắn dưới một đường "*".
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthProvider.jsx'
import { ThongBaoProvider } from './contexts/ThongBaoProvider.jsx'
import { GioHangProvider } from './contexts/GioHangProvider.jsx'
import AppRouter from './router/AppRouter.jsx'
import TuCuonTrang from './components/he_thong/TuCuonTrang.jsx'
import BatLoiTrang from './components/he_thong/BatLoiTrang.jsx'

function Goc() {
  return (
    <>
      <TuCuonTrang />
      <AuthProvider>
        <ThongBaoProvider>
          <GioHangProvider>
            <BatLoiTrang>
              <AppRouter />
            </BatLoiTrang>
          </GioHangProvider>
        </ThongBaoProvider>
      </AuthProvider>
    </>
  )
}

const boChuyenTrang = createBrowserRouter([{ path: '*', element: <Goc /> }])

function App() {
  return <RouterProvider router={boChuyenTrang} />
}

export default App
