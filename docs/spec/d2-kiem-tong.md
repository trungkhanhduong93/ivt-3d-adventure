Mục tiêu: script Playwright kiểm cả game trên bản build, chạy như người chơi thật, báo lỗi có bước tái hiện. Chỉ viết
script kiểm, không sửa code game.

Bối cảnh: đọc `docs/kich-ban-the-gioi.md`, `docs/cong-noi.md`; mẫu script: `scripts/kiem_cong_noi.py`, `scripts/kiem_tram.py`,
`scripts/kiem_man_hinh.py`, `scripts/kiem_dao.py`.

LỘ TRÌNH:
1. `scripts/kiem_tong.py`: chạy `npm.cmd run build`, rồi `npx vite preview --port 4186 --strictPort`, mở trang bằng Chromium.
2. Ca 1 máy tính 1280 × 720, người mới: màn mở đầu → Chơi mới → chọn IVT → tới cột mốc ngày 1 bằng `ivtx:toi` → tương tác →
   trả lời đúng 3 câu bằng bấm chuột vào lựa chọn đúng (tìm theo `correct` của de.js trong trang) → HUD điểm 30, ngày đang
   học thành 2 → tải lại trang → Tiếp tục → tiến độ còn.
3. Ca 2: ghi xong mọi câu hỏi nhanh IVT qua `tien-do.js` trong trang → cầu IVT–ACC mở → đi bộ (giữ phím) từ x 60 z 0 sang
   đông 12 giây → nhân vật trên Đảo Sổ Quỹ ACC, HUD đổi tên đảo → có bảng điểm cuối đảo IVT.
4. Ca 3: Đài Sát Hạch ACC → màn thi 12 câu, trả lời đúng 10 → nộp → 83%, đạt, đài đổi dạng đã xong, huy hiệu ACC.
5. Ca 4: Tổng Đài PMKT → 2 bước hotline đúng → toast 3 sao. Bản đồ lớn (M), sổ tay (J) mở, đóng bằng Esc.
6. Ca 5 điện thoại 390 × 844 có cảm ứng: chạy lại ca 1 bằng chạm, kiểm nút không bị che (dùng `elementFromPoint`), đo khung
   hình 5 giây trên Đảo Sổ Quỹ và Đảo Kho IVT.
7. Ca 6 game cũ: không qua màn mới (Tiếp tục ngay), làm 1 nhiệm vụ cũ ở Làng Khởi Đầu như `kiem_cong_noi.py`, EXP cũ tăng.
8. Mỗi ca in `CA <n> DAT` hoặc `CA <n> LOI: <bước> — <thấy gì> — <mong đợi>`, gom lỗi console. Cuối in `TONG: x/6 DAT`.
   Ảnh mỗi ca vào `docs/anh/d2-ca<n>.png`.

NGHĨ SÂU VÀO: script phải đỏ vì lỗi thật của game, không đỏ vì script chờ thiếu (chờ theo điều kiện, không `sleep` cứng
trừ đo khung hình). Ca nào script không làm được vì thiếu cách bấm thì ghi `CA <n> KHONG KIEM DUOC: lý do`, không giả đạt.

Quyền sửa: chỉ tạo `scripts/kiem_tong.py`, ảnh `docs/anh/d2-*.png`. Không sửa code game.
Nghiệm thu: script chạy hết, exit 0 khi 6/6 đạt, exit 1 khi có lỗi; báo xong dán nguyên các dòng `CA` và `TONG`.
Skill phải nạp: webapp-testing. Hạn: 35 phút.
