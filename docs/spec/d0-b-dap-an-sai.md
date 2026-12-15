Mục tiêu: mỗi câu đề của phần mềm `<PM>` có 3 đáp án sai đủ hợp lý để làm trắc nghiệm trong game, ghi ra
`public/ext/data/dap-an-sai/<PM>.json`, Trum duyệt được qua `docs/duyet-dap-an-sai-<PM>.md`.

Phần mềm của bạn: xem dòng PM ở prompt.

Nguồn: `public/ext/data/de.json`, khoá `phan_mem.<PM>`: `thi_viet[]` và `ngay[].hoi_nhanh[]` (mỗi câu có `id`, `hoi`,
`dap_an`, câu thi có `link` GitBook), `hotline[]` (`id`, `khach_noi`, `nguyen_nhan`, `huong_xu_ly`, `link`).
Dạng file ghi: xem mục Dữ liệu trong `docs/cong-noi.md`.
- Câu TV, HN: `"<id>": ["sai 1", "sai 2", "sai 3"]`.
- Câu HL: `"<id>": { "nguyen_nhan": [3 câu sai], "huong_xu_ly": [3 câu sai] }`.

LỘ TRÌNH:
1. Đọc khoá `phan_mem.<PM>` của `de.json` (chỉ phần của bạn).
2. Viết đáp án sai theo từng nhóm: thi viết, hỏi nhanh từng ngày, hotline. Ghi file dần sau mỗi nhóm.
3. Chạy `python scripts/kiem_dap_an_sai.py <PM>`, sửa tới khi ra `DAP AN SAI <PM> OK`.
4. Soát chữ bằng skill viet-nhu-nguoi trên `docs/duyet-dap-an-sai-<PM>.md`, sửa ĐỎ trong file json rồi chạy lại bước 3.

NGHĨ SÂU VÀO:
- Câu sai phải SAI CHẮC theo đáp án đúng, không được là cách nói khác của đáp án đúng, không đúng một nửa. Ưu tiên lỗi người
  mới hay mắc: nhầm menu, nhầm thứ tự bước, nhầm gói Standard/Plus/Pro, nhầm tài khoản, nhầm chiều tăng giảm. Câu nào không chắc
  thì mở `link` của câu đó để kiểm (chỉ đọc).
- Không bịa tính năng, tên menu, tên nút không có trong `de.json` hoặc trang `link`. Thiếu dữ kiện thì đổi số liệu, thứ tự,
  đối tượng của chính đáp án đúng.
- Dài ngắn, giọng, mức chi tiết giống đáp án đúng, để không đoán được câu đúng nhờ câu dài nhất. 3 câu sai khác nhau rõ.

Phạm vi / Quyền sửa: chỉ tạo, sửa `public/ext/data/dap-an-sai/<PM>.json` và `docs/duyet-dap-an-sai-<PM>.md` (script tự sinh).
Không sửa `de.json`, không sửa script.
Nghiệm thu: `python scripts/kiem_dap_an_sai.py <PM>` in đúng `DAP AN SAI <PM> OK: N cau`, exit 0; dòng `Đã soát
duyet-dap-an-sai-<PM>.md: 0 ĐỎ, M VÀNG` trong báo xong.
Bị chặn bởi: không.
Skill phải nạp: viet-nhu-nguoi.
Hạn: 40 phút. Ghi file dần.
