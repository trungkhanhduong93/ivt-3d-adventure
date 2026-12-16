Việc QT6d: Dựng 4 trùm (trum-IVT, trum-ACC, trum-PMKT, trum-TONG) từ mô hình GLB, to và bá đạo nhất game.
Skill phải nạp: ponytail, webapp-testing

Đọc trước: docs/spec/quai-glb-52.md (dòng Trùm trong Theo hạng, màu "tổng", 4 dòng trum- trong Bảng 52 con). Nền đã có sau QT6a. Đối chiếu độ ngầu với lua-S-1.

## Mong muốn
1. glb.js nhánh trùm (hang "TRUM"): cao 3.2 m, đĩa sau lưng 2 lớp xoay ngược chiều, vòng đất 2 tầng, 40 hạt, đèn màu mạnh hơn S. Không ảnh hưởng hạng khác.
2. 4 dòng trum- trong quai-glb.json. Màu: trum-IVT đất (nâu vàng kim), trum-ACC nước (băng xanh, ánh bạc), trum-PMKT gió (ngọc lam, tím sét), trum-TONG màu "tổng" (tím, vàng kim). Mắt phát sáng. Vật liệu phụ ánh kim 0.6.
3. Mô hình có vật liệu sừng, giáp, vương miện thì cho vàng kim phát sáng nhẹ. Không có thì thêm 1 vương miện nhỏ bằng code gắn lên xương đầu (tìm xương tên có "Head"). Chỉ làm khi mô hình có xương đầu.
4. quai-xem.html hiện 4 trùm (lọc ?mau=trum-IVT,... chạy được).

## Quyền sửa
public/ext/quai/glb.js (chỉ thêm nhánh trùm), public/ext/data/quai-glb.json (chỉ dòng trum-), public/quai-xem.html (chỉ nếu cần để hiện trùm), docs/anh/quai-glb-QT6d.png.

## Nghiệm thu
- npm run build exit 0.
- quai-xem.html?mau=trum-IVT,trum-ACC,trum-PMKT,trum-TONG console 0 lỗi, mỗi trùm ≤ 18 lượt vẽ, ≤ 12.000 tam giác.
- quai-xem.html?mau=lua-S-1 hình không đổi so với trước việc.
- Chụp docs/anh/quai-glb-QT6d.png.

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
