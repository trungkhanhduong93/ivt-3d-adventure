Mục tiêu: trạm chơi của kịch bản mục 4: cột mốc ngày, Đài Sát Hạch, Tổng Đài, cuộc gọi bất chợt, mở cầu, ghi tiến độ.

LỘ TRÌNH:
1. Đọc `docs/spec/d1-chung.md`, kịch bản mục 4, 9, `ban-do.js`, `tien-do.js`, `de.js`.
2. `public/ext/tram/moc.js`: với mỗi pm, mỗi ngày của `ngay(pm)`: `IVTX.addStation({ id: "moc-<pm>-<so>", label:
   "Ngày <so>", x, z theo MOC, object3d: null, onInteract })` (không truyền `land`: IVTX tự tính theo khoảng cách). onInteract: `IVTX.toast` chủ đề ngày (nối các `chu_de`), rồi
   mở lần lượt bằng `IVTX.openQuestion(cauHoi(id), cb)` các câu chưa `xong` của ngày (ngày đã xong thì mở lại cả ngày để ôn).
   cb: `ghiKetQua(id, correct)`, nghỉ 400 ms rồi mở câu kế. Ngày xong thì `setStationDone`. Lúc tải: đánh dấu ngày đã xong.
3. `dai.js`: trạm `dai-<pm>` ở `DAI_SAT_HACH`, nhãn "Đài Sát Hạch", onInteract phát `ivtx:mo-thi { pm }`. Nghe `ivtx:thi-xong`
   có `dat` thì `setStationDone`; lúc tải đánh dấu theo `lay().huy_hieu[pm]`.
4. `tong-dai.js`: trạm `tong-dai-<pm>` ở `TONG_DAI`, nhãn "Tổng Đài". Mở cuộc gọi: lấy hotline đầu tiên chưa `xong` của đảo
   (hết thì lấy cái `thu` ít nhất); bước 1 `openQuestion(cauHotline(id, "nguyen_nhan"))`, xong bước 1 mới mở bước 2
   `cauHotline(id, "huong_xu_ly")`; sau bước 2 `ghiKetQua(id, đúng cả hai)`, `toast` số sao (đúng cả hai lần thử đầu 3 sao,
   đúng cả hai 2 sao, sai một bước 1 sao).
5. `goi-den.js`: đếm sự kiện `ivtx:tien-do` có `dung: true` (bỏ id hotline); đủ 3 thì chọn hotline chưa xong của đảo đang
   đứng (`daoTai` theo `IVTX.player.position`), phát `ivtx:goi-den { id }`, đặt đếm về 0. Nghe `ivtx:nghe-goi`: mở cuộc gọi đang
   chờ như bước 4; không có thì mở cuộc gọi kế của đảo đang đứng; không đứng trên đảo nào thì `toast("Không có cuộc gọi")`.
6. `cau.js`: lúc tải và sau mỗi `ivtx:tien-do`, với mỗi `CAU`: đảo `tu` có `ngayDangHoc(ngay(tu)) === null` thì phát
   `ivtx:mo-cau { tu, den }` (phát lại nhiều lần được, đảo tự bỏ qua). `index.js`: `await napDe()` rồi gọi các file trên.
7. `scripts/kiem_tram.py` rồi nghiệm thu.

NGHĨ SÂU VÀO:
- Chuỗi câu của một cột mốc: người chơi đóng hộp giữa chừng hoặc đi khỏi trạm thì dừng chuỗi, không mở tiếp câu, không ghi
  trùng kết quả. Đang mở hộp thì cuộc gọi bất chợt chỉ báo chấm đỏ, không mở chồng.
- Hai bước hotline là một câu trong tiến độ: chỉ ghi một lần sau bước 2; bỏ ngang ở bước 1 thì không ghi.

Quyền sửa: chỉ tạo, sửa `public/ext/tram/*`, `scripts/kiem_tram.py`.
Nghiệm thu: `python scripts/kiem_tram.py` (cổng 4183) in đúng `TRAM OK` và exit 0 khi: (a) không lỗi console, có đủ trạm
20 cột mốc, 3 đài, 3 tổng đài; (b) teleport tới `MOC.IVT[1]`, tương tác, chọn đáp án đúng cả 3 câu: `trangThai` 3 câu là
`xong`, trạm ngày 1 đã xong, `lay().diem === 30`; (c) tương tác Tổng Đài IVT, chọn đúng 2 bước: hotline đó `xong`, có toast
3 sao; (d) sau 3 câu đúng có `ivtx:goi-den`; (e) đánh dấu xong mọi câu hỏi nhanh IVT bằng `ghiKetQua` thì có `ivtx:mo-cau
{tu:"IVT",den:"ACC"}`; (f) Đài Sát Hạch phát `ivtx:mo-thi {pm:"IVT"}`. Ảnh `docs/anh/d1-moc.png`, `docs/anh/d1-tong-dai.png`.
Soát chữ: script của viet-nhu-nguoi trên các file `.js` của bạn với `--loai giao-dien`, ghi dòng `Đã soát`.
Bị chặn bởi: đợt 0 (đã xong). Skill phải nạp: ponytail, webapp-testing, viet-nhu-nguoi. Hạn: 40 phút. Ghi file dần.
