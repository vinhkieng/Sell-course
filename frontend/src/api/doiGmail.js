// Gọi máy chủ cho trang đổi Gmail (Phần 5 mục 5.5), cùng tên thư mục backend/chuc_nang/doi_gmail.
import client from './client.js'

// Hai hàm đầu trả { buoc, da_gui_ma, gmail_che, giay_cho_gui_lai }
export const xemLuotDoiGmail = () => client.get('/ho-so/doi-gmail')
export const guiMaGmailCu = () => client.post('/ho-so/doi-gmail/gui-ma-gmail-cu')
export const xacNhanGmailCu = (ma) => client.post('/ho-so/doi-gmail/xac-nhan-gmail-cu', { ma })
export const doiGmail = (gmail) => client.post('/ho-so/doi-gmail', { gmail })
export const huyDoiGmail = () => client.delete('/ho-so/doi-gmail')
