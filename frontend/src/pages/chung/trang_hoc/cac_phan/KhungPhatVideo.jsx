// Phần của trang Trang học: khung phát video và dòng "Lần trước bạn dừng ở mm:ss"
// Phần 14 mục 14.4, 14.5. Khung phát có sẵn của trình duyệt (kế hoạch câu U12), video lấy từ GET /api/bai-hoc/:id/video
// theo từng đoạn nên tua được; không tự phát. Có vị trí cũ thì đặt sẵn vị trí đó để bấm phát là chạy tiếp (câu U6).
// Chỉ học viên có quyền học (ghiTienDo) mới gửi vị trí: mỗi khi vị trí cách lần gửi trước từ 10 giây video, khi tua,
// khi tạm dừng (kể cả khi phát hết), khi rời bài trong web và khi thẻ trình duyệt bị ẩn (câu N1, U7). Gửi lỗi thì im lặng.
// dangRoi: học viên đã bấm sang bài khác, khung này còn hiện mờ chờ bài mới (Phần chung C9): gửi vị trí lần cuối nếu đang
// phát, dừng video, từ đó không gửi gì nữa. Quay lại đúng bài này trước khi bài mới về thì gửi lại bình thường.
import { useEffect, useRef } from 'react'
import { duongVideo, guiViTri } from '../../../../api/trangHoc.js'
import { canGuiViTri, cauLanTruoc } from '../../../../utils/trangHoc.js'

// onDaHocXong: máy chủ báo bài đã học xong sau một lần gửi, để cột bài đổi ngay dấu đã học và tiến độ (kế hoạch câu S1)
function KhungPhatVideo({ bai, viTriCu, ghiTienDo, dangRoi = false, onDaHocXong }) {
  const videoRef = useRef(null)
  const daGuiRef = useRef(viTriCu ?? 0)
  const daRoiRef = useRef(false) // đã rời bài: không gửi vị trí nữa

  const ghi = (giay) => {
    if (!ghiTienDo || daRoiRef.current) return
    daGuiRef.current = giay
    guiViTri(bai.id, giay).then(
      (kq) => kq.da_hoc_xong && onDaHocXong(),
      () => {},
    )
  }
  const viTri = (suKien) => Math.floor(suKien.currentTarget.currentTime)

  // Rời bài (chuyển bài, "Quay lại khóa học") hoặc ẩn thẻ trình duyệt khi video đang chạy thì gửi vị trí lần cuối.
  // Lần gửi này không đổi cột bài: rời bài thì bài mới tự tải lại tiến độ từ máy chủ.
  useEffect(() => {
    if (!ghiTienDo) return undefined
    const video = videoRef.current
    const guiNeuDangPhat = () => {
      if (video.paused || daRoiRef.current) return
      daGuiRef.current = Math.floor(video.currentTime)
      guiViTri(bai.id, daGuiRef.current).catch(() => {})
    }
    const khiDoiThe = () => {
      if (document.visibilityState === 'hidden') guiNeuDangPhat()
    }
    document.addEventListener('visibilitychange', khiDoiThe)
    return () => {
      document.removeEventListener('visibilitychange', khiDoiThe)
      guiNeuDangPhat()
    }
  }, [ghiTienDo, bai.id])

  // Rời bài khi bài mới còn đang tải: gửi lần cuối trước, đánh dấu đã rời rồi mới dừng để sự kiện tạm dừng không gửi thêm
  useEffect(() => {
    const video = videoRef.current
    if (!dangRoi) {
      daRoiRef.current = false
      return
    }
    if (daRoiRef.current) return
    if (ghiTienDo && !video.paused) guiViTri(bai.id, Math.floor(video.currentTime)).catch(() => {})
    daRoiRef.current = true
    video.pause()
  }, [dangRoi, ghiTienDo, bai.id])

  const lanTruoc = ghiTienDo ? cauLanTruoc(viTriCu) : null

  return (
    <div>
      <video
        ref={videoRef}
        className="th-video"
        src={duongVideo(bai.id)}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          if (viTriCu > 0) e.currentTarget.currentTime = viTriCu
        }}
        onTimeUpdate={(e) => {
          const giay = viTri(e)
          if (canGuiViTri(daGuiRef.current, giay)) ghi(giay)
        }}
        onSeeked={(e) => {
          const giay = viTri(e)
          if (giay !== daGuiRef.current) ghi(giay)
        }}
        onPause={(e) => ghi(viTri(e))}
      />
      {lanTruoc && <p className="th-lan-truoc">{lanTruoc}</p>}
    </div>
  )
}

export default KhungPhatVideo
