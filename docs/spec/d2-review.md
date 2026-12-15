Mục tiêu: review chéo phần mở rộng Quần đảo iPOS, CHỈ ĐỌC, ra danh sách lỗi có `file:dòng` và mức ĐỎ/VÀNG.

Phạm vi đọc: `git diff 9a2255d -- public/ext index.html public/assets/index.js` (code mới so với trước khi mở rộng).
Đọc trước: `docs/kich-ban-the-gioi.md` (mục 9: chỗ nối), `docs/cong-noi.md`, `docs/spec/d1-*.md`.

LỘ TRÌNH:
1. Soát chỗ nối giữa 3 thư mục `public/ext/dao`, `man-hinh`, `tram`: mọi sự kiện mục 9 có nơi phát và nơi nghe, tên và
   `detail` khớp từng chữ. Ghi bảng: sự kiện | file phát:dòng | file nghe:dòng | khớp/lệch.
2. Soát luồng chính đọc theo code: mở trang → màn mở đầu → chọn đảo → cột mốc ngày → câu hỏi → tiến độ → mở cầu → đài thi →
   bảng điểm. Mỗi bước: chỗ nào có thể hỏng (null, chưa `napDe`, gọi trước `IVTX.ready`, hai màn chồng, ghi tiến độ trùng).
3. Soát phần sửa trong `public/assets/index.js`: luồng cũ (nhiệm vụ, cầu dữ liệu, EXP, lưu `aigame3d_multiplication_save`)
   có bị đổi hành vi không.
4. Soát hiệu năng: vòng `onTick` có cấp phát mỗi khung, DOM cập nhật mỗi khung, số mesh mới.
5. Soát chữ người chơi thấy: đúng tiếng Việt, không lẫn tiếng Anh, khớp kịch bản.

Không sửa file nào. Không chạy build. Được chạy `npx vite --port 4185 --strictPort` để xem.
Báo xong (worker_done, tối đa 25 dòng): "Kết luận: XANH | VÀNG | ĐỎ", rồi từng lỗi một dòng: `ĐỎ|VÀNG file:dòng — lỗi gì —
sửa thế nào`. ĐỎ là làm hỏng luồng chính, mất tiến độ, lỗi console, hỏng game cũ. Không có lỗi thì ghi rõ "0 lỗi".
Skill phải nạp: pre-push-qa. Hạn: 30 phút.
