# Spec: 52 quái thú từ mô hình GLB có sẵn

Trum chốt 16/12/2026: bỏ cách ghép khối bằng code, dùng bộ **Ultimate Monsters của Quaternius** (50 con, giấy phép CC0, có cử động). Đổi màu theo nguyên tố, thêm hiệu ứng theo hạng bằng code.

Spec này thay `quai-thu-52.md` và 4 spec QT3c đến QT3f. Không giao 4 spec cũ nữa.

Mẫu thử đã duyệt: `public/quai-glb.html` (dat-D-1 Blob xanh, lua-S-1 Rồng Hoả Vương). Ảnh: `docs/anh/quai-glb-thu.png`. Code nạp: `public/ext/quai/glb.js` hàm `taiThuGlb`.

## Luật phong cách

- Hạng D, C: tròn, mềm, dễ thương. Không hiệu ứng (D) hoặc hiệu ứng rất nhẹ (C).
- Hạng B, A: dáng chiến binh, màu đậm hơn, có hạt sáng (B) và thêm vòng sáng dưới chân (A).
- Hạng S và trùm: ngầu, to, bá đạo. Mắt phát sáng, giáp hoặc sừng ánh kim, đĩa lửa sau lưng, đèn màu, 40 hạt. Trum chê bản cute của hạng S, đừng làm S dễ thương.
- Mọi con giữ cử động gốc. Cử động đứng yên: `Idle` (nhóm Blob, Big), `Flying_Idle` (nhóm Flying).

## Theo hạng

| Hạng | Cao | Hiệu ứng (đã có trong glb.js) | Tối đa lượt vẽ | Tối đa tam giác |
|---|---|---|---|---|
| D | 0.7 m | không | 5 | 3.000 |
| C | 0.9 m | không | 6 | 4.000 |
| B | 1.2 m | 12 hạt | 8 | 6.000 |
| A | 1.6 m | vòng đất + 24 hạt | 10 | 8.000 |
| S | 2.6 m | đĩa sau lưng + đèn + vòng đất + 40 hạt | 14 | 10.000 |
| Trùm | 3.2 m | như S, đĩa 2 lớp, thêm vương miện hoặc giáp ánh kim nếu mô hình có vật liệu phụ | 18 | 12.000 |

## Màu nguyên tố

Đổi màu theo tên vật liệu trong GLB. Vật liệu chính thường tên `*_Main`, phụ `*_Secondary`. Mắt là `Eye_White` và `Eye_Black`, luôn chỉnh `Eye_White` thành trắng (bản gốc xám tối). Hạng S và trùm cho `Eye_White` phát sáng màu nguyên tố.

| Nguyên tố | Chính | Phụ | Hiệu ứng mau1 / mau2 |
|---|---|---|---|
| đất | 0x84cc16 | 0xa16207 | #fef9c3 / #65a30d |
| nước | 0x38bdf8 | 0xe0f2fe | #e0f2fe / #0ea5e9 |
| lửa | 0xdc2626 | 0xf59e0b | #fef08a / #f97316 |
| gió | 0xe2e8f0 | 0x5eead4 | #f0fdfa / #14b8a6 |
| tổng (trùm TONG) | 0x7c3aed | 0xfacc15 | #fef08a / #a855f7 |

Hạng D, C nhạt hơn 15% (pha trắng). Hạng A, S, trùm đậm hơn, vật liệu phụ thêm ánh kim (`kimLoai` 0.5).

## Bảng 52 con

Nhóm trong bộ: Big (16 con dáng to), Blob (17 con tròn), Flying (17 con bay). Tên mới để khớp mô hình. Trum duyệt tên sau khi xem.

| Mã | Mô hình (nhóm) | Tên mới |
|---|---|---|
| dat-D-1 | GreenBlob (Blob) | Cục Rêu Lăn |
| dat-D-2 | Mushnub (Blob) | Nấm Lùn Mập |
| dat-D-3 | GreenSpikyBlob (Blob) | Gai Rêu Tròn |
| dat-D-4 | Dog (Blob) | Cún Đất Sét |
| dat-C-1 | Cactoro (Blob) | Xương Rồng Nhí |
| dat-C-2 | Bunny (Big) | Thỏ Đồi Nâu |
| dat-C-3 | Cat (Blob) | Mèo Hang Đá |
| dat-B-1 | Mushnub_Evolved (Blob) | Nấm Chiến Binh |
| dat-B-2 | Goleling (Flying) | Tiểu Thạch Nhân |
| dat-A-1 | Cactoro (Big) | Xương Rồng Đại Tướng |
| dat-A-2 | Dino (Big) | Khủng Long Đá Khắc |
| dat-S-1 | Goleling_Evolved (Flying) | Thạch Vương Ngọc Bích |
| nuoc-D-1 | Fish (Blob) | Cá Bống Tròn |
| nuoc-D-2 | PinkBlob (Blob) | Giọt Thạch Biển |
| nuoc-D-3 | Yeti (Blob) | Tuyết Cầu Con |
| nuoc-D-4 | Glub (Flying) | Cá Bong Bóng |
| nuoc-C-1 | Squidle (Flying) | Mực Bay Nhí |
| nuoc-C-2 | Alien (Blob) | Tinh Linh Thạch Nước |
| nuoc-C-3 | Ghost (Flying) | Hồn Sương Biển |
| nuoc-B-1 | Frog (Big) | Ếch Chiến Suối Xanh |
| nuoc-B-2 | Fish (Big) | Cá Chiến Vây Gai |
| nuoc-A-1 | Glub_Evolved (Flying) | Cá Thần Bong Bóng |
| nuoc-A-2 | Dragon (Flying) | Rồng Nước Con |
| nuoc-S-1 | Dragon_Evolved (Flying) | Giao Long Thuỷ Triều |
| lua-D-1 | Chicken (Blob) | Gà Than Hồng |
| lua-D-2 | Cat (Blob) | Mèo Đốm Lửa |
| lua-D-3 | Orc (Blob) | Yêu Tinh Bếp Lò |
| lua-D-4 | Ninja (Blob) | Ninja Tàn Tro |
| lua-C-1 | Wizard (Blob) | Pháp Sư Đốm Lửa |
| lua-C-2 | Demon (Flying) | Quỷ Nhỏ Bay Lửa |
| lua-C-3 | Tribal (Flying) | Mặt Nạ Lửa Bay |
| lua-B-1 | Monkroose (Big) | Khỉ Lửa Rừng |
| lua-B-2 | Orc (Big) | Chiến Binh Dung Nham |
| lua-A-1 | Demon (Big) | Hoả Quỷ Sừng Vàng |
| lua-A-2 | Ninja (Big) | Hoả Ảnh Kiếm Sư |
| lua-S-1 | Dragon_Evolved (Flying) | Rồng Hoả Vương (đã làm thử) |
| gio-D-1 | Birb (Blob) | Chim Bông Gió |
| gio-D-2 | Pigeon (Blob) | Bồ Câu Mây |
| gio-D-3 | Hywirl (Flying) | Lốc Xoáy Nhí |
| gio-D-4 | Pigeon (Flying) | Bồ Câu Lượn |
| gio-C-1 | Armabee (Flying) | Ong Giáp Gió |
| gio-C-2 | Alpaking (Flying) | Lạc Đà Mây |
| gio-C-3 | Birb (Big) | Chim Bão Mập |
| gio-B-1 | Tribal (Big) | Thầy Mo Gió |
| gio-B-2 | Ghost_Skull (Flying) | Hồn Gió Đêm |
| gio-A-1 | Armabee_Evolved (Flying) | Ong Chúa Bão Tố |
| gio-A-2 | Alien (Big) | Sứ Giả Trời Cao |
| gio-S-1 | Alpaking_Evolved (Flying) | Lạc Vương Cánh Bão |
| trum-IVT | MushroomKing (Big) | Nấm Vương Kho Đá |
| trum-ACC | Yeti (Big) | Băng Vương Sổ Sách |
| trum-PMKT | Orc_Skull (Big) | Bão Vương Mặt Nạ Xương |
| trum-TONG | BlueDemon (Big) | Hồn Quần Đảo Bốn Mùa |

Dùng chung mô hình: Cat (dat-C-3, lua-D-2), Dragon_Evolved (lua-S-1, nuoc-S-1). Hai con khác màu và khác hiệu ứng. 48 file GLB cần tải.

## Cách tải GLB

Drive của Quaternius báo "Quota exceeded" khi tải ẩn danh. Tải từ poly.pizza (cùng tác giả, cùng giấy phép):

1. Tìm: `curl -sL "https://poly.pizza/search/<Tên có dấu cách>"`. Tên ghép tách theo chữ hoa: `GreenSpikyBlob` → `Green Spiky Blob`, `Orc_Skull` → `Orc Skull`. Lấy các link `/m/<id>` có `alt` trùng tên.
2. Mở trang `https://poly.pizza/m/<id>`, đọc JSON `window.__SERVER_APP_STATE__` → `initialData.model`. Chỉ nhận khi `Creator.Username == "Quaternius"` và `Licence == "CC0 1.0"`.
3. File: `https://static.poly.pizza/<ResourceID>.glb`.
4. Một tên có nhiều bản (Alien 7, Dog 12, Cat 9…). Chọn bản đúng nhóm: Flying có cử động `Flying_Idle`. Big có dáng đứng hai chân, tam giác nhiều hơn bản Blob cùng tên. Blob tròn, thấp. Không chắc thì mở ảnh `https://static.poly.pizza/<ResourceID>.webp` xem.
5. Bẫy: `urllib` của Python bị poly.pizza ngắt kết nối, dùng `curl`. Tệp sinh trên Windows có `\r` cuối dòng, nhớ `tr -d '\r'`.

Đã dò sẵn 53 bản hợp lệ (Quaternius, CC0) cho 38 trên 40 tên: `docs/spec/quai-glb-ung-vien.tsv` (tên, id poly.pizza, link GLB, số tam giác). Tên còn thiếu tự dò theo các bước trên.

Hai file đã có: `public/ext/quai/glb/blob-xanh.glb` (GreenBlob), `rong-tien-hoa.glb` (Dragon_Evolved). Đổi tên theo quy ước bên dưới.

Ghi script `scripts/tai_quai_glb.cjs` (node, gọi curl) đọc bảng kê, tải vào `public/ext/quai/glb/<Mô hình>_<Nhóm>.glb`, ví dụ `Cat_Blob.glb`, `Tribal_Flying.glb`. Ghi bảng kê `public/ext/data/quai-glb.json`:

```json
{ "nguon": "Quaternius Ultimate Monsters, CC0, qua poly.pizza",
  "mau": { "dat-D-1": { "mo_hinh": "GreenBlob", "nhom": "Blob", "file": "GreenBlob_Blob.glb", "poly": "y4kJh8EeYS", "cu_dong": "Idle" } } }
```

Tổng dung lượng 48 file ≤ 12 MB. File nào > 600 KB thì báo.

## Code

1. `public/ext/lib/three/`: chép `three.module.min.js`, `three.core.min.js` từ `node_modules/three/build/`, và `GLTFLoader.js`, `utils/SkeletonUtils.js`, `utils/BufferGeometryUtils.js` từ `examples/jsm/`. Sửa `from "three"` thành đường dẫn tương đối tới `three.module.min.js`. Lõi game (`public/assets/index.js`) chỉ có một phần three, không có GLTFLoader và AnimationMixer, nên phải chép. Không sửa `index.js`.
2. `public/ext/quai/glb.js`: thêm bộ đệm theo file (tải một lần, `SkeletonUtils.clone` cho mỗi con), thêm tham số trùm (cao 3.2, đĩa 2 lớp). Giữ `taiThuGlb`.
3. `public/ext/quai/hinh.js`: `dungThu(T, ma, tuyChon)` vẫn trả `Group` ngay. Nạp GLB bất đồng bộ rồi gắn vào group. Màu và hiệu ứng tự lấy từ nguyên tố và hạng của mã, ghi đè riêng từng con trong bảng kê nếu cần. `T` phải là bản three đầy đủ ở mục 1. `capNhat(t)`, `huy()` giữ tên cũ.
4. `public/ext/quai/khung.js`: dùng three ở mục 1 thay cho `ivtx.THREE`. Khung có renderer riêng, không đụng cảnh đảo.
5. `public/quai-xem.html`: lưới 52 ô từ bảng kê, `?mau=a,b` vẫn lọc được. `public/quai-glb.html` xoá sau khi quai-xem chạy được.
6. `public/ext/data/thu.json` mục `mau` và `docs/quai-thu.md`: đổi tên theo bảng trên.
7. `mau-chung.js`, `mau-dat.js`, `mau-nuoc.js`, `mau-lua.js`, `mau-gio.js`: giữ nguyên ở việc này. Xoá ở việc dọn sau khi Trum duyệt 52 con.

Ngoài phạm vi: thú trên đảo (QT4). Cảnh đảo dùng three của lõi, không trộn được với bản ở mục 1. Hỏi Trum cách vẽ thú trên đảo khi làm QT4.

## Chia việc anti

Prompt giao sẵn: `docs/spec/QT6a-glb-nen.md`, `QT6b-glb-dat-nuoc.md`, `QT6c-glb-lua-gio.md`, `QT6d-glb-trum.md` (đã kèm LUẬT CẤM).

| Việc | Làm gì | File sở hữu | Chờ |
|---|---|---|---|
| QT6a | Mục Code 1 đến 5, script tải, bảng kê đủ 52 dòng, tải 48 file, chạy được 4 con mẫu (dat-D-1, nuoc-C-1, gio-B-1, lua-S-1) | lib/three/, glb.js, hinh.js, khung.js, quai-xem.html, quai-glb.html, scripts/tai_quai_glb.cjs, data/quai-glb.json, quai/glb/ | không |
| QT6b | Chỉnh màu, cử động, ghi đè cho 24 con đất + nước. Đổi tên trong thu.json, quai-thu.md phần đất, nước | data/quai-glb.json (dòng dat-, nuoc-), data/thu.json, docs/quai-thu.md | QT6a |
| QT6c | Như QT6b cho 24 con lửa + gió | data/quai-glb.json (dòng lua-, gio-) | QT6a, chạy sau QT6b vì cùng file thu.json; hoặc QT6b đổi tên cả 52 |
| QT6d | 4 trùm: cao 3.2 m, đĩa 2 lớp, vương miện hoặc giáp ánh kim | glb.js (nhánh trùm), data/quai-glb.json (dòng trum-) | QT6a |

Khuyên: QT6b làm luôn phần đổi tên cả 52 con, để QT6c và QT6d chạy song song với QT6b mà không đụng `thu.json`.

## Nghiệm thu mỗi việc

- `npm run build` exit 0.
- `http://localhost:3000/quai-xem.html` hiện đủ ô của việc đó, console 0 lỗi, mỗi con in "N lượt vẽ, M tam giác", không vượt bảng Theo hạng.
- Mỗi con đứng trên đế (chân chạm y = 0), không lơ lửng trừ nhóm Flying, cử động chạy.
- `python scripts/kiem_quai.py` exit 0: mở câu hỏi có thú, khung 2 cột hiện thú GLB.
- Chụp 1 ảnh lưới vào `docs/anh/quai-glb-<việc>.png`.
