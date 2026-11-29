// Điểm khởi động của frontend: nạp CSS chung rồi vẽ App vào thẻ có id "root" trong index.html.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/variables.css'
import './styles/base.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
