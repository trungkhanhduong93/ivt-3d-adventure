Mục tiêu: các màn phủ của kịch bản mục 3, 5, 6, 7: màn mở đầu, chọn phần mềm, HUD thêm, bản đồ lớn, sổ tay, màn thi,
bảng điểm cuối đảo, nút xoá tiến độ.

LỘ TRÌNH:
1. Đọc `docs/spec/d1-chung.md`, kịch bản mục 3, 5, 6, 7, 8, 9. Grep `public/assets/index.css` lấy màu, bo góc, font của hộp
   kính sẵn có để màn mới cùng kiểu (đọc tối đa 200 dòng). Grep `public/assets/index.js` tìm `keydown` để không trùng phím
   (sẵn có: E, 1–4, H, Tab, WASD, mũi tên).
2. `public/ext/man-hinh/man-hinh.css` + `public/ext/man-hinh/goc.js`: lớp phủ chung (mở, đóng, Esc, `IVTX.pause(true/false)`).
3. `mo-dau.js`: màn mở đầu khi tải trang (Tiếp tục khi `lay().cau` có dữ liệu, Chơi mới hỏi xác nhận rồi `xoa()`, Thi thử,
   Cài đặt). `chon-pm.js`: 3 thẻ đảo, dải ngày, số câu xong trên tổng (hỏi nhanh + thi viết + hotline), ngày đang học
   (`ngayDangHoc(ngay(pm))`); bấm thẻ phát `ivtx:toi { pm, so: "" }`.
4. `hud.js`: góc trên phải, tên đảo đang đứng (`daoTai` theo `IVTX.player.position`, cập nhật mỗi 0,5 giây qua `onTick`) và
   ngày đang học, điểm đào tạo (`lay().diem`, cập nhật khi `ivtx:tien-do`), nút điện thoại (chấm đỏ khi `ivtx:goi-den`;
   bấm hoặc phím P phát `ivtx:nghe-goi {}` và tắt chấm), nút Bản đồ, nút Sổ tay.
5. `ban-do-lon.js` (phím M): vẽ canvas 2D từ `DAO`, `CAU`, `MOC`, `DAI_SAT_HACH`, `TONG_DAI`; cột mốc 3 màu (chưa làm, đang học,
   xong), chấm người chơi; bấm đảo hoặc cột mốc phát `ivtx:toi`. `so-tay.js` (phím J): 20 ngày, xong trên tổng, nút "Đi tới";
   cuối danh sách dòng "Nhiệm vụ phụ: 90 câu ở các trạm cũ của Đảo Kho IVT".
6. `thi.js`: nghe `ivtx:mo-thi { pm }`, nút Thi thử ở màn mở đầu cho chọn ACC, IVT, PMKT hoặc TONG. Câu lấy `thiViet(pm)`,
   dựng bằng `cauHoi(id)`, màn thi riêng (không dùng openQuestion), 1 phút mỗi câu, đồng hồ chung, không gợi ý, không báo
   đúng sai từng câu, hết giờ tự nộp. Nộp: `ghiKetQua(id, dung)` từng câu, `ghiThi(pm, phan_tram)`, phát `ivtx:thi-xong
   { pm, phan_tram, dat }`, màn kết quả có xem lại từng câu (lựa chọn của người chơi, đáp án đúng, link tài liệu mở tab mới).
   Lịch sử 5 lần gần nhất đọc từ `lay().thi[pm]`.
7. `bang-diem.js`: khi `ivtx:tien-do` làm ngày cuối của đảo xong lần đầu (cờ trong `ivtx_giao_dien_v1`), hiện bảng: câu đúng
   lần đầu trên tổng, sao hotline (`dung_dau` 3 sao, `dung` 2 sao, đang ôn lại 1 sao, chưa 0), kết quả thi đảo, 3 câu có
   `thu` lớn nhất chưa đúng lần đầu kèm link. Nút Xoá tiến độ trong màn Cài đặt, có hộp xác nhận. `index.js` gọi tất cả.
8. `scripts/kiem_man_hinh.py` rồi nghiệm thu.

NGHĨ SÂU VÀO:
- Màn phủ mở thì nhân vật không chạy theo phím; đóng thì chạy lại; hai màn không chồng nhau; trên điện thoại không che cần gạt
  khi đã đóng. Phím tắt không chạy khi đang gõ trong ô nhập.
- Đồng hồ thi không lệch khi tab bị ẩn: tính theo mốc giờ bắt đầu, không đếm số lần setInterval.

Quyền sửa: chỉ tạo, sửa `public/ext/man-hinh/*`, `scripts/kiem_man_hinh.py`.
Nghiệm thu: `python scripts/kiem_man_hinh.py` (cổng 4182) in đúng `MAN HINH OK` và exit 0 khi: (a) tải trang thấy màn mở
đầu, không lỗi console; (b) chọn thẻ ACC thì có sự kiện `ivtx:toi {pm:"ACC",so:""}`; (c) phát `ivtx:mo-thi {pm:"PMKT"}`, chọn
đáp án đúng cả 6 câu (đọc `correct` qua de.js trong trang), nộp: kết quả 100%, `lay().thi.PMKT[0].dat === true`; (d) phím M,
J mở đúng màn, Esc đóng; (e) phát `ivtx:goi-den` thấy chấm đỏ, bấm nút điện thoại thì có `ivtx:nghe-goi`; (f) chạy lại (a),
(c), (d) ở 390 × 844. Ảnh: `docs/anh/d1-mo-dau.png`, `docs/anh/d1-ban-do.png`, `docs/anh/d1-thi.png`, `docs/anh/d1-dt.png`.
Soát chữ: chạy script của viet-nhu-nguoi trên các file `.js` của bạn với `--loai giao-dien`, ghi dòng `Đã soát`.
Bị chặn bởi: đợt 0 (đã xong). Skill phải nạp: ponytail, webapp-testing, viet-nhu-nguoi. Hạn: 45 phút. Ghi file dần.
