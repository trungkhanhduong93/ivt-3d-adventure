# TT: 52 thần thú dựng bằng code (thay bộ GLB)

Trum chốt 16/12/2026: tự code thú theo style đồ hoạ game, dùng con giáp, cung hoàng đạo, tứ linh, thú thần thoại Bắc Âu và phương Tây.
Hạng D cũng không được tầm thường, phải có nét đẹp riêng. Hạng càng cao càng đẹp.
**Hạng D, C, B cũng phải trau chuốt hiệu ứng như A, S.** Khác nhau ở độ lớn, độ uy, số lớp hiệu ứng, không phải có hay không có hiệu ứng.

## Hợp đồng code

- File của mỗi hệ: `public/ext/quai/than-thu/thu-<he>.js`, export `THU_<HE>` là mảng `{ ma, ten, hang, nt, dung }`.
  - `hang`: `"D" | "C" | "B" | "A" | "S" | "TRUM"`. `nt`: `"dat" | "nuoc" | "lua" | "gio"`.
  - `dung(T, goc, boVL, dsDong)`: thêm mesh vào `goc`, đẩy cử động vào `dsDong`. Không return gì.
  - Không tự gọi `taoBoVatLieu`, `dongGoiThu`: `index.js` lo.
- Import được: helper ở `../mau-chung.js` và `texDoc`, `matThanThanh`, `thanNgang`, `vongDat`, `texVayCa` ở `./mau-thu.js`.
- Mẫu để học (đọc, bắt chước cách làm):
  - D: `dungCunTuat`, `mau-thu.js:311-358`.
  - C: `dungCaChep`, `mau-thu.js:360-407`.
  - B: `dungKimNguu`, `mau-thu.js:409-468`.
  - S: `dungPhuongHoang` + `matThanThanh`, `mau-thu.js:23-255`.
  - Cử động có sẵn trong `dongGoiThu` (`mau-chung.js:229-330`): `tho`, `bay`, `vayX`, `vayY`, `vayZ`, `xoayY`, `xoayZ`, `hat`, `nhapNhay`, `chopMat`, `nhipSang`, `hatBay`.
  - Hiệu ứng hệ cũ để học cách làm (chỉ đọc, không import): `mau-dat.js`, `mau-nuoc.js`, `mau-lua.js` (`themDuoiLua`), `mau-gio.js`.
- Trục: mặt thú nhìn `+Z`, `Y` hướng lên, chân chạm `y = 0`, tâm thú ở `x = 0, z = 0`.

## Bảng mã

| Hệ | Mã | Tên | Ghi chú |
|---|---|---|---|
| Đất | dat-D-1 | Dê Mùi con | |
| | dat-D-2 | Cún Tuất | xong, ở mau-thu.js |
| | dat-D-3 | Sóc Ratatoskr | sóc Bắc Âu chạy trên cây thế giới |
| | dat-D-4 | Bê Đồng | bê con, lớn lên thành Kim Ngưu |
| | dat-C-1 | Trâu Sửu | |
| | dat-C-2 | Dê Sấm Tanngrisnir | dê kéo xe thần Thor, tia sét |
| | dat-C-3 | Tỳ Hưu Chiêu Tài | tỳ hưu mũm mĩm, một sừng, cánh nhỏ |
| | dat-B-1 | Kim Ngưu Giáp Vàng | xong, ở mau-thu.js |
| | dat-B-2 | Gấu Đá | gấu có giáp đá, rêu |
| | dat-A-1 | Voi Thần Trắng | voi trắng ngà vàng, yên gấm |
| | dat-A-2 | Tê Giác Giáp Núi | |
| | dat-S-1 | Kỳ Lân (Lân) | Lân Á Đông, tứ linh |
| | trum-IVT | Sói Fenrir xích vàng | trùm |
| Nước | nuoc-D-1 | Chuột Tý | |
| | nuoc-D-2 | Heo Hợi | |
| | nuoc-D-3 | Song Ngư | cặp cá bơi vòng quanh nhau |
| | nuoc-D-4 | Cua Con | lớn lên thành Cự Giải |
| | nuoc-C-1 | Cá Chép Vàng | xong, ở mau-thu.js |
| | nuoc-C-2 | Rùa Con | lớn lên thành Huyền Quy |
| | nuoc-C-3 | Bọ Cạp Nước | |
| | nuoc-B-1 | Cự Giải Vương | |
| | nuoc-B-2 | Ngựa Nước Kelpie | bờm rong biển |
| | nuoc-A-1 | Chép Hoá Long | cá chép đang hoá rồng |
| | nuoc-A-2 | Hải Xà | |
| | nuoc-S-1 | Huyền Quy (Quy) | rùa thần, tứ linh |
| | trum-ACC | Rắn Biển Jörmungandr | trùm |
| Lửa | lua-D-1 | Gà Con Lửa | lớn lên thành Phượng |
| | lua-D-2 | Rắn Tỵ | |
| | lua-D-3 | Cừu Bạch Dương | sừng xoắn vàng |
| | lua-D-4 | Kỳ Nhông Lửa | Salamander |
| | lua-C-1 | Ngựa Ngọ | lớn lên thành Ngựa Lửa |
| | lua-C-2 | Sư Tử Con | lớn lên thành Sư Tử Lửa |
| | lua-C-3 | Gà Trống Lửa | |
| | lua-B-1 | Sư Tử Lửa | |
| | lua-B-2 | Ngựa Lửa Bờm Cháy | |
| | lua-A-1 | Chimera | sư tử, đầu dê nhỏ trên lưng, đuôi rắn |
| | lua-A-2 | Hoả Long | rồng lửa phương Tây có cánh |
| | lua-S-1 | Phượng Hoàng | xong, ở mau-thu.js |
| Gió | gio-D-1 | Mèo Mão | |
| | gio-D-2 | Thỏ Ngọc | |
| | gio-D-3 | Khỉ Thân con | |
| | gio-D-4 | Quạ Huginn | quạ của thần Odin |
| | gio-C-1 | Hổ Con Dần | lớn lên thành Bạch Hổ |
| | gio-C-2 | Khỉ Mây | khỉ cưỡi mây |
| | gio-C-3 | Đại Bàng Non | |
| | gio-B-1 | Bạch Hổ Gió | |
| | gio-B-2 | Ngựa Bay Pegasus | |
| | gio-A-1 | Griffin | đầu, cánh đại bàng, thân sư tử |
| | gio-A-2 | Kỳ Lân Một Sừng | Unicorn |
| | gio-S-1 | Đại Bàng Gió Hræsvelgr | đại bàng huy hiệu, bay đập cánh |
| | trum-PMKT | Thanh Long (Long) | trùm, rồng Á Đông, tứ linh |
| Tổng | trum-TONG | Bạch Trạch Kim Giáp | trùm tổng |

## Luật phong cách

- Đồ hoạ game: khối tròn mềm, low-poly mịn, màu sạch, tươi. Không gai nhọn lởm chởm, không răng nanh lộ, không vẻ dữ tợn, không máu me.
- Mọi hạng đều dễ thương. A, S, trùm thêm vẻ ngầu, oai, bá đạo, nhưng mặt vẫn thân thiện.
- **Mắt (Trum chê "ghê" 2 lần):** cấm con ngươi khe dọc, cấm mắt đỏ, cấm mắt nhỏ ti hí, cấm `matCute(T, "ngau")`.
  - D, C, B: `matCute(T, "cute", ...)`, mắt to long lanh, có má hồng.
  - A: `matCute` cute, hoặc `matThanThanh` nếu hợp hơn.
  - S, trùm: `matThanThanh` (tròng vàng sáng, tia sao).
- Mỗi con có một nét riêng nhận ra ngay khi nhìn bóng (sừng xoắn, tai dài, đuôi cá, mào...). Hai con cùng loài thú (Hổ Con và Bạch Hổ) phải khác rõ về dáng và độ lớn.
- Bảng màu theo hệ, mỗi con chọn 1 màu chính, 1 màu phụ, 1 màu sáng:
  - Đất: nâu caramel, kem, xanh lá non, ngọc bích, vàng kim.
  - Nước: xanh biển, xanh ngọc, trắng ngà, bạc, hồng san hô.
  - Lửa: đỏ son, cam, vàng, kem, chút tím than.
  - Gió: xanh bạc hà, trắng, xanh trời, tím nhạt, bạc.

## Hiệu ứng theo hạng (bắt buộc, đếm được)

Mọi hạng, kể cả D:
- Ít nhất 1 chi tiết phát sáng theo hệ có cử động `nhipSang` (ngọc, đầu sừng, chóp đuôi, bờm).
- `vongDat` dưới chân theo màu hệ.
- `themHatSang` bay quanh.
- Hiệu ứng hệ gắn trên thân: đất là lá, mầm, đá ngọc; nước là bong bóng, giọt, vây trong; lửa là ngọn lửa ở đuôi, bờm; gió là dải lụa, lông bay, mây.
- Từ 3 cử động trở lên: thở (`tho`) + chớp mắt (`chopMat`) + ít nhất 1 bộ phận vẫy (đuôi, tai, cánh, vây).

| Hạng | Cao (m) | Hạt sáng | Thêm so với hạng dưới | Lượt vẽ tối đa | Tam giác tối đa |
|---|---|---|---|---|---|
| D | 0.9–1.1 | 6 | 1 phụ kiện sáng (vòng cổ, chuông, ngọc) | 40 | 5k |
| C | 1.1–1.3 | 8 | hoa văn trên thân (texture canvas), phụ kiện thứ hai | 45 | 6k |
| B | 1.3–1.6 | 10 | giáp hoặc sừng lớn, đuôi/bờm có hiệu ứng hệ, vongDat 2 vòng | 55 | 7k |
| A | 1.7–2.1 | 14 | cánh hoặc bờm lớn, viền sáng theo hệ, hào quang 1 lớp (`themHaoQuang`) | 70 | 8k |
| S | 2.6–3.0 | 20 | hào quang 2 lớp (`nhieuLop: true`), nhiều lớp hiệu ứng, dáng uy nghi | 90 | 10k |
| Trùm | 3.2–3.8 | 24 | vương miện vàng, hào quang 2 lớp, vòng đất 2 tầng | 115 | 12k |

- Ngưỡng lượt vẽ đã tính phần hiệu ứng bắt buộc (hào quang, hạt sáng, vòng đất chiếm 10–60 lượt). Không cắt hiệu ứng để lọt ngưỡng.
- Lượt vẽ cao thì gộp: gọi `gopTheoVatLieu(nhom)` cho nhóm không có cử động. Không gộp nhóm đã đẩy vào `dsDong`.
- Không dùng `MeshPhysicalMaterial`, đèn riêng (PointLight), bóng đổ riêng trong thú.

## Nghiệm thu

Dev server chạy ở `http://localhost:3000` (đã có sẵn, không tự bật).

```bash
python scripts/chup_than_thu.py <anh.png> nt=<he>
```

- Phải ra `exit 0`, dòng `LOI: khong`.
- Mỗi con in đúng mã, lượt vẽ và tam giác trong ngưỡng, cao trong khoảng của hạng.
- Mở ảnh xem bằng mắt: thú đứng trên đế, mặt hướng chéo về camera, không mảnh nào bay lơ lửng sai chỗ, không xuyên khối lộ.
- Mỗi hạng xong thì chụp và xem lại một lần trước khi làm hạng tiếp.
