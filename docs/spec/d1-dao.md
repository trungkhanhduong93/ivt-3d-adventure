Mục tiêu: dựng Đảo Sổ Quỹ ACC, Đảo Máy Chủ PMKT, 2 cầu, bến tàu và mô hình cột mốc, Đài Sát Hạch, Tổng Đài trên cả
3 đảo, đúng toạ độ `public/ext/ban-do.js`, người chơi đi lại được.

LỘ TRÌNH:
1. Đọc `docs/spec/d1-chung.md`, kịch bản mục 2, `ban-do.js`.
2. `public/ext/dao/dia-hinh.js`: với ACC, PMKT gọi `IVTX.addLand` theo `DAO`, `id` là `"ACC"`, `"PMKT"` (dải cầu dùng `id` trong `CAU`), dựng mặt đất (cỏ, viền cát), đường đi nối các
   cột mốc theo thứ tự ngày, cảnh theo kịch bản mục 2 bằng khối đơn giản (`IVTX.THREE`, ít đa giác, dùng chung vật liệu).
   Có nước dưới các đảo mới nếu nước sẵn có không phủ tới x 270, z -200.
3. `public/ext/dao/mo-hinh.js`: mô hình cột mốc (trụ + bảng số ngày), Đài Sát Hạch, Tổng Đài (bốt điện thoại), bến tàu,
   đặt ở `MOC`, `DAI_SAT_HACH`, `TONG_DAI`, `DAO[pm].ben` của cả 3 đảo. Không đè vật thể sẵn có của Đảo Kho IVT: điểm nào đè
   thì sửa số trong `ban-do.js` (lệch tối đa 6), ghi lại điểm đã dời trong báo xong.
4. `public/ext/dao/cau.js`: mô hình 2 cầu theo `CAU` hiện ngay; `IVTX.addLand` cho dải cầu chỉ khi nhận `ivtx:mo-cau`
   `{ tu, den }` đúng cặp (nhận nhiều lần thì bỏ qua lần sau). Trước đó đặt `IVTX.addStation` ở `rao`, nhãn "Cầu đang đóng",
   `onInteract` gọi `IVTX.toast("Xong ngày cuối của <đảo tu> để mở cầu, hoặc chọn đảo ở màn chọn phần mềm")`; mở cầu thì
   `removeStation` và gỡ mô hình rào.
5. `public/ext/dao/index.js`: gọi 3 file trên; nghe `ivtx:toi` `{ pm, so }`: `so` rỗng thì `teleport` tới bến, có `so` thì
   tới cạnh cột mốc (lệch 2.5 để không đứng trong trụ). `IVTX.onLand` sang đảo khác thì `toast` tên đảo.
6. `scripts/kiem_dao.py` rồi nghiệm thu.

NGHĨ SÂU VÀO:
- Hiệu năng điện thoại: game gốc khoá 60 khung hình. Gộp hình học, tối đa khoảng 150 mesh mới cho cả 2 đảo, không bóng đổ
  cho vật nhỏ, không đèn mới.
- Đi qua mép đảo, mép cầu không được rơi, không kẹt; cầu chưa mở thì không bước lên được.

Quyền sửa: chỉ tạo, sửa `public/ext/dao/*`, `scripts/kiem_dao.py`; sửa số trong `public/ext/ban-do.js`.
Nghiệm thu: `python scripts/kiem_dao.py` (cổng 4181) in đúng `DAO OK` và exit 0 khi: (a) không lỗi console; (b) phát
`ivtx:toi {pm:"ACC",so:""}`, sau 2 giây nhân vật ở Đảo Sổ Quỹ, y lệch < 0.5; tương tự PMKT ngày 19; (c) trước `ivtx:mo-cau`
đứng ở x 128 z 0 rồi đi về tây 4 giây: nhân vật không ra khỏi đảo ACC; sau `ivtx:mo-cau {tu:"IVT",den:"ACC"}` đi được tới x 60;
(d) đo khung hình 5 giây trên Đảo Sổ Quỹ ở 390 × 844, in số. Lưu ảnh `docs/anh/d1-acc.png`, `docs/anh/d1-pmkt.png`,
`docs/anh/d1-cau.png`.
Bị chặn bởi: đợt 0 (đã xong). Skill phải nạp: ponytail, webapp-testing. Hạn: 40 phút. Ghi file dần.
