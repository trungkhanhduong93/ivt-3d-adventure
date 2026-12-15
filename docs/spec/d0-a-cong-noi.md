Mục tiêu: game gốc mở ra cổng nối `window.IVTX` đúng hợp đồng ở `docs/cong-noi.md`, game cũ chạy y như trước.

Bối cảnh: repo `D:\trum\ivt-3d-adventure`. Trang chạy `index.html` → `public/assets/index.js` (bundle 779 KB, three.js nén
ở dòng 1–3838, code game dòng ~3839–5779, nhiều chỗ đã vá tay bằng script). Thư mục `src/` là bản cũ, trang KHÔNG dùng:
không sửa, không đọc. Không build lại bundle từ `src/`.

Mốc đã dò sẵn trong `public/assets/index.js`:
- 3862: class engine, `scene=new Wh; camera=new Wt(...); player=new ut` (Wh là Scene, Wt là PerspectiveCamera).
- 3890: `groundHeight(e,t)` dùng `fe.west.minX` — biên đất đi được nằm ở object `fe`.
- 3940, 4040: `this.scene.add(g)` lúc dựng thế giới.
- 4738–4775: `getWestStationsStatus`, `getStationQuestionPool(ws, role)`, `Yr()` mở hộp câu hỏi cho `window._currentStation`.
- 4932: `handleStationClick`. 4976: `QUEST_JOURNEY`. 5690: `_projStations` (nhãn nổi trạm).
- localStorage cũ: `aigame3d_multiplication_save`.

LỘ TRÌNH:
1. Đọc `docs/cong-noi.md` (hợp đồng, không đổi được).
2. `index.js:3862` và quanh đó — tìm chỗ engine dựng xong scene, cuối constructor gắn `window.IVTX` + gọi hàng chờ `ready`.
3. Lập `IVTX.THREE`: lấy class nén thật theo cờ prototype (`isMesh`, `isGroup`, `isBufferGeometry` + tên `type`), không đoán tên.
4. `index.js:3890` — `addLand`: thêm vùng vào chỗ `groundHeight` và va chạm biên đọc (`fe`), để nhân vật đi được trên đất mới.
5. `index.js:4738–4975, 5690` — `addStation`, `removeStation`, `setStationDone`, `openQuestion`: dùng lại đường trạm và hộp Ticket
   sẵn có (nhãn nổi, nút tay, phím E, phím 1–4, hint, explanation). `openQuestion` phải chạy được với câu không nằm trong `IVT_QUESTIONS`.
6. `onTick` gắn vào vòng animate, `onLand` gắn vào chỗ đổi vùng, `teleport`, `pause`, `toast`, `save`.
7. Tạo `public/ext/main.js` nạp 3 module `./dao/index.js`, `./man-hinh/index.js`, `./tram/index.js` (mỗi file stub `export {}`),
   và `public/ext/thu.js` chạy khi URL có `?thu=1`: `addLand` một bãi 20×20 ở x 400 z 0, một trạm, bấm trạm mở một câu thử,
   đi lên bãi thì `onLand` báo id. Thêm `<script type="module" src="/ext/main.js">` sau bundle trong `index.html`.
8. Nghiệm thu bên dưới.

NGHĨ SÂU VÀO:
- Tên class nén trùng nhau ở các scope (`class At` có ở dòng 2 và 41). Lấy class từ instance thật (`scene.children`, `player.children`)
  rồi `constructor`, không dò theo tên.
- `groundHeight` và va chạm hiện tính theo 3 vùng cố định: thêm vùng mới không được làm nhân vật rơi hay kẹt ở vùng cũ.
- Hộp Ticket đang gắn vào `window._currentStation`, `_isReviewMode`, chấm điểm, EXP: câu từ `openQuestion` không được ghi vào tiến độ cũ.

Phạm vi / Quyền sửa: chỉ sửa `public/assets/index.js`, `index.html`; tạo mới `public/ext/main.js`, `public/ext/thu.js`,
`public/ext/dao/index.js`, `public/ext/man-hinh/index.js`, `public/ext/tram/index.js`, `scripts/kiem_cong_noi.py`.
Ràng buộc: sửa targeted, giữ style bundle; không đổi chữ, giao diện, luồng nhiệm vụ cũ; không cài package.

Nghiệm thu:
- `npm run build` → exit 0.
- `scripts/kiem_cong_noi.py` (Playwright Python, chạy `npx vite preview --port 4179` rồi mở trang): (a) không `?thu`: không có lỗi
  console, `window.IVTX.version === 1`, đủ mọi khoá trong hợp đồng; (b) `?thu=1`: teleport lên bãi, `onLand` ra id bãi, nhân vật
  đứng yên không rơi sau 3 giây (y lệch < 0.5), gọi tương tác trạm thì hộp câu hỏi hiện, chọn đáp án thì `onDone` có `correct`;
  (c) đổi vai kỹ thuật vẫn chạy. In đúng `CONG NOI OK` và exit 0. Lưu 2 ảnh `docs/anh/d0-goc.png`, `docs/anh/d0-thu.png`.
- Ở màn hình 390×844 (điện thoại) chạy lại (a), không lỗi console.
Bị chặn bởi: không.
Skill phải nạp: ponytail, webapp-testing.
Hạn: 35 phút. Ghi file dần. Cách làm: thay đổi nhỏ nhất chạy đủ.
