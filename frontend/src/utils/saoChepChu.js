// Chép một đoạn chữ vào bộ nhớ tạm của máy (nút "Sao chép link giới thiệu", Phần 8 mục 8.3).
// navigator.clipboard chỉ có khi mở web bằng https hoặc localhost; mở qua wifi bằng http (Phần chung C4)
// thì dùng cách cũ: chọn chữ trong một ô ẩn rồi ra lệnh chép. Trả true khi chép được.
export async function saoChepChu(chu) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(chu)
      return true
    }
  } catch {
    // thử cách cũ bên dưới
  }
  const o = document.createElement('textarea')
  o.value = chu
  o.setAttribute('readonly', '')
  o.style.position = 'fixed'
  o.style.opacity = '0'
  document.body.appendChild(o)
  o.select()
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    o.remove()
  }
}
