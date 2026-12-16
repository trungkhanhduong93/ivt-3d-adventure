Việc QT6c: Chỉnh 24 con Lửa và Gió dùng mô hình GLB.
Skill phải nạp: ponytail, webapp-testing

Đọc trước: docs/spec/quai-glb-52.md (Luật phong cách, Theo hạng, Màu nguyên tố, Bảng 52 con). Nền đã có sau QT6a. lua-S-1 đã duyệt, giữ nguyên.

## Mong muốn
1. 24 dòng lua-*, gio-* trong public/ext/data/quai-glb.json: chỉnh trường "mau" (tên vật liệu thật trong GLB → màu) cho đúng nguyên tố. D và C nhạt dễ thương, A và S đậm, vật liệu phụ ánh kim. Chọn cu_dong đứng yên đẹp nhất.
2. lua-D-2 (Cat, Blob) khác hẳn dat-C-3: cam than hồng, mắt hổ phách.
3. gio-S-1 (Alpaking_Evolved) ngầu ngang lua-S-1: mắt phát sáng ngọc lam, vật liệu phụ ánh kim.
4. Chân chạm đế (y = 0), trừ nhóm Flying.

## Quyền sửa
public/ext/data/quai-glb.json (chỉ dòng lua-, gio-), docs/anh/quai-glb-QT6c.png.
Không sửa glb.js, thu.json (QT6b đổi tên). Cần thêm tham số trong glb.js thì ask.

## Nghiệm thu
- npm run build exit 0.
- quai-xem.html?mau=<24 mã> console 0 lỗi, mỗi con không vượt bảng Theo hạng.
- Chụp docs/anh/quai-glb-QT6c.png lưới 24 con.

LUẬT CẤM:
- Không git commit, push, reset, stash, rebase, checkout sang nhánh khác.
- Không sửa, không xoá file ngoài danh sách Quyền sửa.
- Không đụng database, môi trường production, file .env, file chứa khoá.
- Không in giá trị biến môi trường.
- Không cài package mới, trừ khi spec cho phép.
- Chỗ nào không rõ: hỏi coordinator bằng lệnh ask trong preamble. Không đoán.
- Không đọc nguyên file trên 20 KB: dùng bản đồ repo hoặc đọc có giới hạn, tối đa 400 dòng mỗi lần.
- Đi đúng spec, lệnh đầu tiên trong 60 giây.
- Ngoài khúc spec chỉ ra, mở thêm tối đa 3 khúc. Mỗi khúc ghi một dòng "Mở thêm: file:a-b — lý do". Cần khúc thứ 4 thì ask.
- Kẹt một bước quá 3 phút thì ask, không tự dò rộng. Không làm thứ spec không xin.
- Không thêm khoá, trường, prop mà không chỗ nào đọc tới.
- Trước khi báo xong: đọc lại diff của chính mình, dò từng ý trong Mong muốn và Nghiệm thu. Ý nào thiếu thì làm nốt. Thứ spec không xin thì gỡ ra.
- Khi xong, gửi worker_done kèm: dòng đầu "Trạng thái: Xong" hoặc "Trạng thái: Xong nhưng lo: <chỗ còn nghi>" hoặc "Trạng thái: Thiếu ngữ cảnh: <thiếu gì>" hoặc "Trạng thái: Kẹt: <kẹt ở đâu>". Dòng hai "Đã nạp: <tên skill>", dòng ba "Khớp spec" hoặc "Thiếu: …/Thừa: …", các dòng "Mở thêm: …" (không mở thì ghi "Mở thêm: 0"), danh sách file đã sửa, lệnh nghiệm thu đã chạy, kết quả. Tối đa 10 dòng. Không dán code, không dán log dài.
