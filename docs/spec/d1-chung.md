Phần chung của 3 spec đợt 1. Đọc hết file này trước spec riêng.

Repo `D:\trum\ivt-3d-adventure`. Game gốc: `public/assets/index.js` (bundle, KHÔNG sửa). Phần mở rộng ở `public/ext/`,
nạp qua `public/ext/main.js` (đã có, KHÔNG sửa), main.js import `./dao/index.js`, `./man-hinh/index.js`, `./tram/index.js`.
`src/` là bản cũ không chạy: không đọc, không sửa.

Đọc trước, chỉ đọc (không sửa):
- `docs/kich-ban-the-gioi.md`: kịch bản đã duyệt. Mục 9 là chỗ nối giữa 3 thư mục: tên sự kiện và `detail` dùng đúng từng chữ.
- `docs/cong-noi.md`: hợp đồng `window.IVTX`. Mọi thứ chạm game đi qua `IVTX`, vật thể 3D dựng bằng `IVTX.THREE`.
  Mọi module bắt đầu bằng `window.IVTX.ready(() => { ... })`.
- `public/ext/ban-do.js` (toạ độ), `public/ext/tien-do.js` (đọc, ghi tiến độ), `public/ext/de.js` (nạp đề, dựng câu
  4 lựa chọn): import bằng đường dẫn tương đối, ví dụ `import { MOC } from "../ban-do.js"`. Gọi `await napDe()` trước khi
  dùng hàm khác của de.js.
- `public/ext/thu.js`, `scripts/kiem_cong_noi.py`: mẫu dùng IVTX và mẫu script Playwright.

Chạy thử: `npx vite --port <cổng của bạn> --strictPort` (dev server, không cần build). KHÔNG chạy `npm run build`
(3 anti chạy cùng lúc, build ghi chung `dist/`). Mỗi anti một cổng: đảo 4181, màn hình 4182, trạm 4183.
Chưa có module của anti khác thì giả lập bằng cách phát sự kiện trong script kiểm (`document.dispatchEvent`).

Ràng buộc: JS thuần, ES module, không cài package, không thư viện ngoài. Không tạo khoá localStorage mới ngoài
`IVTX.save` (riêng màn hình được thêm một khoá `ivtx_giao_dien_v1` cho cờ giao diện). Chữ người chơi thấy là tiếng Việt,
ngắn, không emoji trang trí. Chạy được ở 390 × 844 và 1280 × 720, không lỗi console.
Không sửa file của thư mục khác, không sửa ban-do.js, tien-do.js, de.js (anti đảo được sửa số toạ độ trong ban-do.js,
xem spec đảo). Cần thêm gì ở file chung: ask coordinator.
