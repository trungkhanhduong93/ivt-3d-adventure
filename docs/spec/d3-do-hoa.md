# Đợt 3: đồ hoạ đỉnh cao cho Đảo Sổ Quỹ ACC, Đảo Máy Chủ PMKT, 2 cầu

Mục tiêu: hai đảo mới và hai cầu đẹp ngang hoặc hơn Đảo Kho IVT. Người chơi bước lên đảo phải thấy một nơi sống
động có điểm nhấn từ xa, có chuyển động, có khoảnh khắc lên đảo và mở cầu. Điện thoại 390×844 vẫn ≥ 50 hình/giây.

Skill phải nạp: ponytail + ban-do-repo. Việc D3-HUD thêm viet-nhu-nguoi (chữ trên HUD).

Trum đã chốt (15/12/2026):
- Phong cách low-poly hoạt hình, màu pastel, đồng bộ Đảo Kho IVT. Không làm kiểu gần thật.
- ACC: thị trấn tài chính. PMKT: thành phố máy chủ phát sáng.
- Hiệu ứng nhiều, giữ ≥ 50 hình/giây, máy yếu tự tắt bớt.
- Chia 9 việc, 4 đợt (3a tới 3d). Chạy thẳng tới cuối, không dừng chờ xem ảnh giữa chừng (15/12/2026).
- Có: camera bay lượn lần đầu lên đảo, cầu mở có hoạt cảnh, PMKT ngả màu hoàng hôn khi đứng trên đảo.
- Sửa luôn HUD sai vùng: tên vùng, bảng nhiệm vụ, bản đồ nhỏ trên đảo mới.

## Sự thật đã tra (đừng dò lại)

- Game chạy bằng bundle viết tay `public/assets/index.js` (three.js thu gọn ở dòng 1–3838, code game 3839–5800).
  `src/` là bản cũ, không dùng, không đọc, không sửa. Code mới nằm ở `public/ext/`, nạp qua `index.html`.
- three.js trong `node_modules` KHÔNG dùng được cho `public/ext` (file tĩnh, không bundle, hai bản three lệch
  nhau làm `instanceof` sai). Chỉ dùng lớp lấy từ `IVTX.THREE`.
- Hợp đồng IVTX: `docs/cong-noi.md`. Từ D3-LOI `IVTX.THREE` có 30 lớp, danh sách và
  lớp không có ghi trong `docs/cong-noi.md`. Trước đó chỉ có Group, Mesh, BoxGeometry, CylinderGeometry,
  SphereGeometry, PlaneGeometry, ConeGeometry, MeshStandardMaterial, MeshBasicMaterial, Color, Vector3,
  CanvasTexture, Sprite, SpriteMaterial (`index.js:3913`).
- Chỗ nối trong bundle: `_initIVTX` và `_checkLand` ở `index.js:3890`, `createSky` (uniform `top`, `horizon`)
  ở `:3887`, renderer, fog, tone mapping ở `:3839`, camera bám người chơi `this.wanted.copy` ở `:4448`,
  `onLand` ở `:3974`, nhãn trạm bấm được ở `:3954`, `navigateToPoint` ở khoảng `:4056` (né `this.obstacles`
  {x,z,radius}), chế độ máy `localStorage "ivt_perf_mode"` ở `:3834`, `:4003`, `:5811` (`"ultra"` tắt bóng),
  HUD nhiệm vụ `#quest-title`, `#quest-copy`, `#quest-steps`, `#quest-nav-btn` ở `:4706`, `:4748`,
  bản đồ nhỏ `#minimap-canvas` ở `:4719`, tên vùng lấy từ danh sách vùng đảo cũ ở `:3833`, `:4728`, `:5116`.
- Toạ độ (`public/ext/ban-do.js`, chỉ đọc): ACC x130..270 × z-50..50, bến [138,-20], Đài Sát Hạch [200,0],
  Tổng Đài [150,22], cột mốc ngày 10–16: [150,-25] [180,-38] [215,-38] [245,-22] [250,15] [220,36] [180,36].
  PMKT x145..255 × z-200..-110, bến [175,-118], Đài [180,-185], Tổng Đài [230,-125], mốc 17–20: [180,-125]
  [200,-145] [220,-165] [235,-185]. Cầu cau-ivt-acc x70–130 z±2, rào [126,0]. Cầu cau-acc-pmkt x198–202
  z-110..-50, rào [200,-106]. Đảo IVT x-50..70 × z-44..44.
- Mã đảo hiện có: `public/ext/dao/` gồm `index.js` (41 dòng, gọi build, nghe `onLand`, `ivtx:toi`),
  `dia-hinh.js` (174 dòng: `addLand` ACC/PMKT, `clearFloatingScatter`, khối nhà đơn giản), `mo-hinh.js`
  (cột mốc, đài, tổng đài), `cau.js` (cầu ván cam, rào, nghe `ivtx:mo-cau`).
- Ảnh hiện trạng: `docs/anh/d1-acc.png`, `d1-pmkt.png`, `d1-cau.png`. Đảo mới là bãi cỏ phẳng, vài khối nhà,
  mép đảo là hình chữ nhật cắt thẳng xuống nước. Đảo IVT để so: `docs/anh/d2-ca1.png`.
- `ivtx:mo-cau {tu,den}` bắn lúc tải trang (save đã mở cầu) và bắn LẠI sau mỗi câu trả lời khi đảo trước đã xong
  (`public/ext/tram/cau.js`). Lúc mở cầu lần đầu, hộp câu hỏi và bảng điểm cuối đảo cũng đang mở.
- 4 bài kiểm `kiem_tong.py`, `kiem_dao.py`, `kiem_tram.py`, `kiem_cong_noi.py` có teleport, sẽ kẹt nếu camera lên đảo
  chạy. Cờ bỏ qua: `canh_dao_ACC`, `canh_dao_PMKT`, `canh_cau_IVT-ACC`, `canh_cau_ACC-PMKT` = true, đặt qua
  `IVTX.save.set` trước khi teleport.
- FPS đo bằng Chrome trên máy Trum ở khung 390×844, không phải điện thoại thật.
- Bài kiểm có sẵn, phải còn xanh sau mọi việc: `scripts/kiem_tong.py` (6/6), `kiem_dao.py`, `kiem_tram.py`,
  `kiem_man_hinh.py`, `kiem_cong_noi.py`. Mỗi việc chạy vite trên cổng riêng ghi trong việc. Không chạy
  `npm run build` song song với việc khác: chỉ việc nào ghi "được build" mới build.

## Chuẩn chất lượng chung (mọi việc vẽ đều phải đạt)

1. Bảng màu cố định. Chung: cỏ #9ed36a / #7cc35a, cát #f4e1b5, đá #b8b2a7, gỗ #b7794b, nước theo đảo IVT.
   ACC: ngọc #059669, vàng #f59e0b, kem #fef3c7, đỏ son #b91c1c (điểm xuyết). PMKT: chàm #4f46e5,
   xanh lơ phát sáng #22d3ee, tím #a855f7, than #1e293b, hồng #fb7185 (đèn báo).
2. Low-poly: khối có cạnh vát (đa giác ít mặt), không texture ảnh. Chữ, số trên bảng dùng `CanvasTexture`.
3. Mỗi đảo có 3 tầng: nền chi tiết (đường lát, thảm hoa, đá mép bờ, bãi cát), công trình giữa, tầng trời
   (hạt bay, cột sáng, chim, khinh khí cầu hoặc drone). Có một công trình mốc cao ≥ 20 đơn vị nhìn thấy từ
   giữa cầu dẫn tới.
4. Mép đảo không còn là cạnh chữ nhật: viền cát uốn lượn, đá lởm chởm, cỏ tràn mép, vách đất dưới mép cỏ.
   Ranh `addLand` vẫn giữ hình chữ nhật cũ, chỉ phần trang trí uốn.
5. Không có ô 20×20 nào trong đảo để trống (trừ đường đi và vòng trống bán kính 6 quanh trạm). Kiểm bằng
   danh sách vị trí trang trí mỗi đảo trả ra (xem D3-CHUNG).
6. Chừa vòng trống bán kính 6 quanh mỗi cột mốc, đài, tổng đài, bến. Công trình chắn đường đăng ký vật cản
   qua `IVTX.addObstacle`. Không vật cản nào cách tâm trạm < 5.
7. Hiệu năng mỗi đảo (đứng giữa đảo, nhìn toàn cảnh): thêm ≤ 150 draw call, ≤ 80.000 tam giác so với số đo
   gốc D3-LOI ghi, FPS ở 390×844 ≥ 50. Dùng `InstancedMesh` cho vật lặp ≥ 8 lần (cây, đèn, rack, đồng xu, đá). Dùng chung vật
   liệu qua bộ đệm của D3-CHUNG. Chỉ công trình lớn đổ bóng.
8. Chế độ `ultra` (máy yếu): tắt hạt, tắt đèn điểm, giảm nửa số vật lặp, giữ nguyên công trình mốc.
9. Hoạt cảnh chỉ chạy khi người chơi ở đảo đó hoặc cách mép đảo < 40. Một vòng `onTick` mỗi đảo, không
   `setInterval`.

## Chia việc

| Việc | Ra được gì | Bị chặn bởi | Cổng vite |
|---|---|---|---|
| D3-LOI | Móc mới trong bundle, số đo gốc, script kiểm đồ hoạ | không | 4191 |
| D3-CHUNG | Bộ dụng cụ vẽ dùng chung, mép đảo uốn lượn | D3-LOI | 4192 |
| D3-HUD | Tên vùng, bảng nhiệm vụ, bản đồ nhỏ đúng đảo | D3-LOI | 4193 |
| D3-ACC-A | Quảng trường, ngân hàng, két sắt, đài phun đồng xu | D3-CHUNG | 4194 |
| D3-PMKT-A | Vòm dữ liệu, dãy rack, cáp phát sáng, hoàng hôn | D3-CHUNG | 4195 |
| D3-CAU-A | Hình 2 cầu, rào khoá, sóng biển | D3-CHUNG | 4196 |
| D3-ACC-B | Tháp sách, phố đèn lồng, bến cảng, bảng số, cây cối | D3-ACC-A | 4194 |
| D3-PMKT-B | Ăng-ten, luồng dữ liệu, hologram, tháp làm mát, nền | D3-PMKT-A | 4195 |
| D3-CAU-B | Hoạt cảnh mở cầu, camera lên đảo | D3-CAU-A, D3-HUD | 4196 |

Đợt 3a: D3-LOI. Đợt 3b: D3-CHUNG + D3-HUD. Đợt 3c: ba việc A. Đợt 3d: ba việc B. Mỗi đợt tối đa 3 anti, không
việc nào cùng đợt sửa chung file. `kiem_tong.py` và `npm run build` ở đợt 3b, 3c, 3d do coordinator chạy sau khi cả
đợt xong, worker không chạy.

---

## Việc D3-LOI: móc mới trong bundle

Vị trí: `public/assets/index.js:3913` (khối THREE của IVTX), `:3890` (`_initIVTX`), `:3887` (`createSky`),
`:3839` (renderer, fog), `:4448` (camera bám), `:3834`/`:4003`/`:5811` (perf mode); `docs/cong-noi.md`.
Hiện trạng: IVTX chỉ có 14 lớp three, không điều khiển được camera, trời, vật cản, không đọc được số draw call.
Mong muốn:
1. `IVTX.THREE` thêm các lớp sau nếu bundle có (tra tên rút gọn trong khúc three 1–3838, lớp nào bundle không có
   thì bỏ, ghi tên vào `docs/cong-noi.md` mục "Không có"): InstancedMesh, Object3D, Matrix4, Quaternion, Euler,
   Vector2, BufferGeometry, BufferAttribute, Float32BufferAttribute, Points, PointsMaterial, ShaderMaterial,
   PointLight, TorusGeometry, IcosahedronGeometry, DodecahedronGeometry, OctahedronGeometry, CircleGeometry,
   RingGeometry, LatheGeometry, TubeGeometry, CatmullRomCurve3, CapsuleGeometry, MeshLambertMaterial,
   AdditiveBlending, DoubleSide, MathUtils.
2. `IVTX.addObstacle({x,z,radius})` trả id, `IVTX.removeObstacle(id)`. Dùng chung mảng `this.obstacles` mà
   `navigateToPoint` và va chạm khi đi bộ đang dùng. Đi bộ bằng phím cũng không xuyên qua vật cản.
3. `IVTX.setCameraOverride(fn|null)`: khi có `fn(dt, camera)`, vòng animate gọi `fn` thay cho đoạn camera bám
   người chơi, đồng thời khoá di chuyển (giống `pause`). `null` trả camera về bám mượt (lerp 0,6 giây, không giật).
4. `IVTX.getSky()` trả `{top, horizon, fog, light}` (mã màu hex, `light` là hệ số cường độ đèn mặt trời).
   `IVTX.setSky(p, giay)` chuyển dần sang giá trị mới trong `giay` giây (mặc định 2). Gọi lại với `getSky()` ban
   đầu để trả về.
5. `IVTX.perf()` trả chế độ máy hiện tại (đọc `ivt_perf_mode`), phát `ivtx:perf {mode}` trên `document` khi
   người chơi đổi trong Cài đặt.
6. `IVTX.info()` trả `{calls, triangles, geometries, textures}` từ `renderer.info`.
7. `docs/cong-noi.md` lên v2: ghi đủ móc mới, danh sách lớp có, lớp "Không có".
8. `scripts/kiem_do_hoa.py` (vite `--port 4191` hoặc tham số `--port`): `--dao IVT|ACC|PMKT|CAU1|CAU2`.
   Vào game qua Chơi mới, đặt 4 cờ bỏ qua hoạt cảnh, teleport tới tâm đảo (cầu: giữa cầu), chụp 3 góc vào `docs/anh/d3-<dao>-{1,2,3}.png`
   (1280×720), in `CALLS=`, `TRIS=`, đo FPS 5 giây ở 390×844 in `FPS=`. `--goc` ghi số đo vào
   `docs/anh/d3-goc.json` (không kèm `--dao` thì đo cả 5). Có `--kiem` thì so với `d3-goc.json` theo chuẩn mục 7 và in `DO HOA <dao> OK`
   hoặc `DO HOA <dao> LOI: <lý do>`, exit 1 khi lỗi. Ngoài ra kiểm chuẩn 5 và 6 nếu đảo đó có
   `window.__ivtxTrangTri?.[dao]` (mảng `[x,z]`) và `window.__ivtxVatCan` (D3-CHUNG cung cấp).
Nghiệm thu:
- `python scripts/kiem_cong_noi.py` in `CONG NOI OK`, exit 0.
- Trong trang: `Object.keys(IVTX.THREE).length` ≥ 30; `IVTX.addObstacle({x:60,z:0,radius:3})` xong, giữ phím
  ArrowRight từ (50,0) 3 giây, `IVTX.player.position.x` < 57.
- `IVTX.setCameraOverride((dt,c)=>c.position.set(0,80,0))`: sau 0,5 giây camera y = 80, giữ phím W 1 giây người
  chơi không đổi vị trí; `setCameraOverride(null)` sau 1 giây camera về sau lưng người chơi.
- `IVTX.setSky({top:"#312e81"},0.1)` sau 0,3 giây `IVTX.getSky().top` = `"#312e81"`.
- `python scripts/kiem_do_hoa.py --goc` ghi `docs/anh/d3-goc.json` có đủ 5 khoá IVT, ACC, PMKT, CAU1, CAU2.
- `python scripts/kiem_tong.py` in `TONG: 6/6 DAT`. Việc này được build.
Không đụng: luật chơi, đề, điểm, khoá lưu, 90 câu cũ, hình đảo IVT, HUD.
Bị chặn bởi: không.
Quyền sửa: `public/assets/index.js`, `docs/cong-noi.md`, `scripts/kiem_do_hoa.py`, `docs/anh/d3-*`.

## Việc D3-CHUNG: bộ dụng cụ vẽ và khung file

Vị trí: `public/ext/dao/dia-hinh.js:34` (`buildDiaHinh`), mới `public/ext/dao/chung/`, `public/ext/dao/acc/`,
`public/ext/dao/pmkt/`.
Hiện trạng: mỗi file tự tạo vật liệu, không có hạt, không có vòng hoạt cảnh chung; đồ ACC, PMKT nằm lẫn trong
`dia-hinh.js`.
Mong muốn:
1. `chung/vat-lieu.js`: `vatLieu(T, mau, {nham=0.85, kimLoai=0.05, phatSang=null, trongSuot=null})` có bộ đệm
   theo khoá; `vatLieuPhatSang(T, mau, cuongDo)`.
2. `chung/lap.js`: `lapVat(T, hinh, vl, viTri[])` dựng một `InstancedMesh` từ mảng `{x,y,z,ry,s}`, trả mesh;
   ở chế độ `ultra` chỉ lấy nửa số phần tử (bỏ xen kẽ).
3. `chung/hat.js`: `taoHat(ivtx, {so, mau, kichCo, vung:{x,z,r,yMin,yMax}, kieu:"bay-len"|"xoay"|"vong-cung"|"roi"})`
   trả `{group, capNhat(dt), bat(bool)}`; dựng bằng `InstancedMesh`, không tạo đối tượng mới mỗi khung.
4. `chung/hoat-canh.js`: `dangKy(dao, fn, {nang})` gom mọi hoạt cảnh của đảo vào một `onTick`; chỉ chạy khi người
   chơi ở đảo đó hoặc cách mép < 40; `nang:true` tắt ở `ultra`. Nghe `ivtx:perf`.
5. `chung/mep-dao.js`: `taoMepDao(ivtx, dao)` dựng viền cát uốn lượn, đá mép, vách đất, cỏ tràn mép quanh ranh
   chữ nhật (chuẩn 4). Dùng cho cả ACC và PMKT.
6. `chung/ghi-nhan.js`: `ghiTrangTri(dao, x, z)` đẩy vào `window.__ivtxTrangTri[dao]`, `vatCan(ivtx, x, z, r)`
   gọi `IVTX.addObstacle` và đẩy vào `window.__ivtxVatCan`. Hai mảng này chỉ cho `kiem_do_hoa.py` đọc.
7. `chung/hinh.js`: bundle không có Torus, Ring, Circle, Tube, Lathe, Points, PointLight, nên tự dựng bằng `BufferGeometry`
   (có normal, uv): `hinhVanh(T, R, r, n1, n2)`, `hinhNhan(T, rTrong, rNgoai, n)`, `hinhOng(T, diem[], r, nVong)` đi theo đường cong
   Catmull-Rom qua các điểm `[x,y,z]`, `hinhTien(T, [[r,y],...], n)`, `gopHinh(T, [{hinh, x,y,z,rx,ry,rz,sx,sy,sz, mau}])` gộp nhiều hình
   thành một hình có màu theo đỉnh (`vertexColors`) để cả công trình chỉ tốn 1 draw call. `chung/quang-sang.js`:
   `quangSang(T, mau, kichCo, doMo)` trả Sprite quầng sáng cộng màu (`AdditiveBlending`), thay cho đèn điểm; tắt ở `ultra`.
8. `docs/chung.md`: mỗi hàm trong `chung/` một dòng chữ ký và một ví dụ gọi. Ba anti đợt sau chỉ đọc file này.
9. `acc/index.js` xuất `buildAcc(ivtx)`, gọi `taoMepDao`, rồi `dungKhuA(ivtx, nhom)` từ `acc/khu-a.js` và
   `dungKhuB(ivtx, nhom)` từ `acc/khu-b.js`. `pmkt/` y hệt với `buildPmkt(ivtx)`. Bốn file khu lúc này là hàm rỗng. `dia-hinh.js` giữ `addLand` + `clearFloatingScatter`, bỏ khối nhà cũ của ACC, PMKT, gọi hai hàm trên.
Nghiệm thu:
- `python scripts/kiem_dao.py` in `DAO OK`, exit 0.
- `python scripts/kiem_do_hoa.py --dao ACC` và `--dao PMKT` chụp được ảnh, thấy viền cát và đá quanh đảo, in số
  `CALLS=` không quá gốc + 40.
- Trong trang ở chế độ `ultra`, `lapVat` với 10 vị trí trả mesh có `count` = 5.
- Trong trang: gọi đủ 5 hàm của `hinh.js`, `gopHinh` 20 hộp khác màu, đặt vào cảnh: `IVTX.info().calls` tăng ≤ 5, console không lỗi,
  mặt ngoài sáng đúng chiều (normal hướng ra).
Không đụng: `mo-hinh.js`, `cau.js`, `index.js` của dao, bundle.
Bị chặn bởi: D3-LOI.
Quyền sửa: `public/ext/dao/dia-hinh.js`, `public/ext/dao/chung/*`, `public/ext/dao/acc/*`,
`public/ext/dao/pmkt/*`, `docs/chung.md`, `docs/anh/d3-ACC-*`, `docs/anh/d3-PMKT-*`.

## Việc D3-HUD: tên vùng, bảng nhiệm vụ, bản đồ nhỏ

Vị trí: bundle `index.js:3833`, `:4728`, `:5116` (vùng), `:4706`, `:4748` (bảng nhiệm vụ), `:4719` và hàm vẽ
`#minimap-canvas`; `public/ext/man-hinh/hud.js:106` (`onTick`), `:119`.
Hiện trạng: đứng trên ACC, PMKT mà thẻ trên cùng ghi "Tháp Chẩn Đoán Ticket", bảng nhiệm vụ ghi "Một cây cầu,
ngàn niềm vui", bản đồ nhỏ toàn màu xanh (`docs/anh/d1-acc.png`).
Mong muốn:
1. Bundle thêm `IVTX.setHud(p|null)`: `p = {vung, vungPhu, nhiemVu, moTa, buoc:[bool], nutDan, onDan}`. Khi có `p`,
   thẻ vùng trên cùng, `#quest-title`, `#quest-copy`, `#quest-steps`, `#quest-nav-btn` hiện theo `p`; `null` trả về
   HUD đảo IVT như cũ.
2. Bundle thêm `IVTX.onMinimap(fn(ctx, toPx))`: hàm vẽ bản đồ nhỏ gọi `fn` sau khi vẽ nền; `toPx(x,z)` đổi toạ độ
   thế giới ra pixel canvas.
3. `hud.js`: khi người chơi ở ACC hoặc PMKT: `vung` = tên đảo (`DAO[pm].ten`), `vungPhu` = "Ngày N · <tên ngày>",
   `nhiemVu` = "Ngày N: <tên ngày>", `moTa` = số câu còn lại của ngày, `buoc` = trạng thái từng câu hỏi nhanh,
   `nutDan` = "Tự dẫn đường: Cột mốc ngày N", `onDan` dẫn tới mốc qua nhãn trạm. Về đảo IVT: `setHud(null)`.
4. Bản đồ nhỏ khi ở ACC, PMKT: vẽ hình đảo (màu cỏ), viền cát, đường nối các mốc, chấm mốc (xanh lá đã xong, cam
   đang học, xám chưa mở), chấm đài, tổng đài, mũi tên người chơi.
Nghiệm thu:
- Teleport (200,0): thẻ vùng chứa "Đảo Sổ Quỹ ACC", `#quest-title` bắt đầu bằng "Ngày 10", không còn chữ
  "Tháp Chẩn Đoán Ticket" và "Một cây cầu" trên màn. Teleport (200,-150): thẻ vùng chứa "Đảo Máy Chủ PMKT".
  Teleport (0,0): HUD về như cũ, `#quest-title` = "Một cây cầu, ngàn niềm vui" khi save mới.
- Ở (200,0): đếm pixel không phải màu nền xanh trên `#minimap-canvas` ≥ 15%.
- Teleport (165,-15), bấm `#quest-nav-btn`: sau 15 giây người chơi cách mốc ngày 10 [150,-25] < 4.
- Chụp `docs/anh/d3-hud-acc.png`, `d3-hud-pmkt.png`. `python scripts/kiem_man_hinh.py` in `MAN HINH OK`.
- Soát chữ mới bằng `kiem_van.py --loai giao-dien`, ghi dòng `Đã soát`.
Không đụng: HUD khi ở đảo IVT, logic nhiệm vụ đảo IVT, các phần bundle D3-LOI vừa thêm (chỉ thêm, không sửa).
Bị chặn bởi: D3-LOI.
Quyền sửa: `public/assets/index.js` (chỉ khúc HUD, minimap, thêm 2 móc), `public/ext/man-hinh/hud.js`,
`docs/cong-noi.md` (thêm mục 2 móc), `docs/anh/d3-hud-*`.

## Việc D3-ACC-A: trung tâm thị trấn tài chính

Vị trí: `public/ext/dao/acc/khu-a.js` (thêm file con cạnh nó).
Hiện trạng: `docs/anh/d1-acc.png`, bãi cỏ trống quanh Đài Sát Hạch.
Mong muốn:
1. **Quảng trường** quanh [200,0]: nền lát đá hai màu kem, xám, bán kính 16, chừa vòng 6 quanh đài.
2. **Ngân hàng cột đá** tâm [200,20], rộng 18, sâu 10: bậc thềm 3 tầng, 6 cột tròn kem, mái tam giác viền vàng, đồng xu
   vàng trên đỉnh xoay 1 vòng/6 giây, cao ≥ 20. Đây là công trình mốc của đảo. Có vật cản.
3. **Két sắt khổng lồ** tâm [235,-5], cao 10: thép xanh xám vát góc, cửa tròn hé mở, vô lăng xoay 1 vòng/8 giây, ánh
   vàng phát ra từ khe cửa, chồng thỏi vàng và 5 túi tiền trước cửa. Có vật cản.
4. **Đài phun nước đồng xu** tâm [175,5]: hồ tròn 2 tầng bán kính 5, mặt nước nhấp nhô, 24 đồng xu bắn vòng cung rơi
   lại hồ (`taoHat` kiểu `vong-cung`). Có vật cản.
Nghiệm thu:
- `python scripts/kiem_do_hoa.py --port 4194 --dao ACC`: `CALLS=` ≤ gốc + 90, `TRIS=` ≤ gốc + 45.000, `FPS=` ≥ 50.
- Ảnh `docs/anh/d3-ACC-1..3.png` thấy ngân hàng, két sắt, đài phun. Worker mở từng ảnh, ghi mỗi ảnh thấy gì.
- Chụp 2 ảnh cách nhau 1 giây ở đài phun: vị trí đồng xu khác nhau. Chế độ `ultra`: không còn đồng xu bay.
- Từ [185,0] giữ phím đi về [200,20]: người chơi dừng trước ngân hàng, không xuyên tường.
- `python scripts/kiem_dao.py` in `DAO OK`; `python scripts/kiem_tram.py` in `TRAM OK`.
Không đụng: `khu-b.js`, `acc/index.js`, `chung/`, cột mốc, đài, tổng đài (`mo-hinh.js`), cầu.
Bị chặn bởi: D3-CHUNG.
Quyền sửa: `public/ext/dao/acc/*` trừ `index.js`, `khu-b.js`; `docs/anh/d3-ACC-*`.

## Việc D3-ACC-B: phố, bến cảng và cây cối

Vị trí: `public/ext/dao/acc/khu-b.js` (thêm file con cạnh nó).
Hiện trạng: sau D3-ACC-A, trung tâm đã có công trình, phần còn lại của đảo vẫn trống.
Mong muốn:
1. **Tháp sổ cái**: 3 tháp ở [255,-40], [262,-28], [262,-8], mỗi tháp 8–14 cuốn sách xếp lệch, màu ngọc, đỏ son, kem,
   vàng, gáy sọc vàng, cuốn trên cùng mở, trang bay phấp phới. Có vật cản.
2. **Phố đèn lồng**: dây đèn lồng đỏ son và vàng dọc đường nối mốc ngày 10 tới 16, đung đưa ±5 độ, phát sáng nhẹ
   (`ultra` tắt sáng). Hai bên đường có ghế đá, cột đèn gang, bồn hoa, 3 xe hàng rong.
3. **Bến cảng** cạnh bến [138,-20]: cầu tàu gỗ vươn ra nước 12 đơn vị về phía tây, 2 thuyền chở thùng dập dềnh, cần cẩu
   gỗ, chồng thùng in chữ "₫", 4 hải âu bay vòng. Chừa vòng 6 quanh bến.
4. **Bảng số chạy** ở [142,32], cạnh Tổng Đài: bảng đèn vẽ bằng CanvasTexture, đổi số 1 lần/giây. Chỉ có số và cột biểu
   đồ, không ghi tên chỉ tiêu nào.
5. Cây tán tròn, tán nón kiểu đảo IVT, hàng rào thấp, thảm hoa, đá rải, lấp hết ô trống theo chuẩn 5.
Nghiệm thu:
- `python scripts/kiem_do_hoa.py --port 4194 --dao ACC --kiem` in `DO HOA ACC OK`, exit 0 (tính cả khu A).
- Ảnh `docs/anh/d3-ACC-1..3.png` và `d3-ACC-ben.png` thấy tháp sách, đèn lồng, bến, bảng số. Ghi mỗi ảnh thấy gì.
- Đi phím từ bến [138,-20] tới mốc ngày 10 [150,-25] trong 10 giây, không bị vật cản chặn.
- `python scripts/kiem_dao.py` in `DAO OK`; `python scripts/kiem_tram.py` in `TRAM OK`.
Không đụng: file của khu A, `acc/index.js`, `chung/`, `mo-hinh.js`, cầu.
Bị chặn bởi: D3-ACC-A.
Quyền sửa: `public/ext/dao/acc/khu-b.js` và file con mới của khu B; `docs/anh/d3-ACC-*`.

## Việc D3-PMKT-A: trung tâm dữ liệu và hoàng hôn

Vị trí: `public/ext/dao/pmkt/khu-a.js` (thêm file con cạnh nó).
Hiện trạng: `docs/anh/d1-pmkt.png`, bãi cỏ trống, trời sáng như đảo IVT.
Mong muốn:
1. **Vòm trung tâm dữ liệu** tâm [203,-180], bán kính 11, đỉnh cột sáng cao ≥ 22: nửa cầu kính xanh lơ trong suốt trên
   đế than, lõi tím phát sáng, 3 vành xoay quanh 3 trục khác nhau, cột sáng bắn thẳng lên trời. Công trình mốc của đảo.
   Có vật cản.
2. **Dãy tủ rack**: 4 dãy × 6 tủ trong vùng x150..172, z-162..-138, thân than, mặt trước có dải LED xanh lơ, hồng nhấp
   nháy lệch pha. Dùng `InstancedMesh`, không tạo vật liệu mỗi khung hình. Giữa các dãy có lối đi rộng 3. Có vật cản.
3. **Cáp phát sáng** trên mặt đất nối rack, vòm, mốc 17 tới 20: vệt sáng chạy dọc cáp về phía vòm.
4. **Hoàng hôn**: vào PMKT gọi `IVTX.setSky({top:"#312e81", horizon:"#fb923c", fog:"#c2708a", light:0.32}, 2)`, rời đảo
   trả về giá trị `getSky()` lưu lúc tải trang. Vật phát sáng của khu A tăng sáng 30% khi trời hoàng hôn.
Nghiệm thu:
- `python scripts/kiem_do_hoa.py --port 4195 --dao PMKT`: `CALLS=` ≤ gốc + 90, `TRIS=` ≤ gốc + 45.000, `FPS=` ≥ 50.
- Teleport (200,-150), sau 3 giây `IVTX.getSky().top` = `"#312e81"`. Teleport (0,0), sau 3 giây bằng giá trị ban đầu.
  Teleport qua lại 2 lần trong 1 giây rồi đứng ở (0,0): sau 3 giây vẫn bằng giá trị ban đầu.
- Ảnh `docs/anh/d3-PMKT-1..3.png` thấy vòm, rack, cáp sáng, trời tím cam, chữ nhãn mốc vẫn đọc được. Ghi từng ảnh.
- `python scripts/kiem_dao.py` in `DAO OK`; `python scripts/kiem_tram.py` in `TRAM OK`.
Không đụng: `khu-b.js`, `pmkt/index.js`, `chung/`, `mo-hinh.js`, cầu.
Bị chặn bởi: D3-CHUNG.
Quyền sửa: `public/ext/dao/pmkt/*` trừ `index.js`, `khu-b.js`; `docs/anh/d3-PMKT-*`.

## Việc D3-PMKT-B: tầng trời và nền thành phố

Vị trí: `public/ext/dao/pmkt/khu-b.js` (thêm file con cạnh nó).
Hiện trạng: sau D3-PMKT-A, có vòm và rack, phần còn lại của đảo vẫn là cỏ.
Mong muốn:
1. **Cột ăng-ten** ở [158,-192] và [248,-114]: khung lưới tam giác cao 16, chảo xoay 1 vòng/10 giây, đèn đỏ trên đỉnh
   nháy 1 lần/giây. Có vật cản.
2. **Luồng dữ liệu**: khối vuông nhỏ bay lên từ rack và vòm (`taoHat` kiểu `bay-len`), xanh lơ và tím, mờ dần.
3. **Bảng hologram**: 4 tấm lơ lửng cạnh mốc 17 tới 20, cách mốc 7 đơn vị, vẽ cột biểu đồ và vạch sáng bằng
   CanvasTexture, không ghi chữ, nhấp nhô ±0,4.
4. **Tháp làm mát**: 2 tháp nón cụt ở [244,-150] và [244,-162], hơi nước trắng bốc lên. Có vật cản.
5. **Nền**: gạch vân mạch điện (CanvasTexture lặp) ở lối đi và quanh vòm, cỏ #6fae4f, đèn đường dạng thanh phát sáng,
   cây tán nón, bụi thấp, lấp hết ô trống theo chuẩn 5. Thêm 3 drone bay vòng.
6. **Màu phát sáng**: lõi, vành, cột sáng, cáp của khu A đang cháy thành gần trắng (tone mapping). Hạ cường độ, dùng màu đậm hơn để lên
   đúng xanh lơ #22d3ee, tím #a855f7, hồng #fb7185; thêm quầng sáng quanh tủ rack để nhìn từ xa thấy phố rực đèn trong hoàng hôn.
Nghiệm thu:
- `python scripts/kiem_do_hoa.py --port 4195 --dao PMKT --kiem` in `DO HOA PMKT OK`, exit 0 (tính cả khu A).
- Ảnh `docs/anh/d3-PMKT-1..3.png` thấy ăng-ten, hologram, hơi nước, nền mạch điện. Ghi mỗi ảnh thấy gì.
- Chế độ `ultra`: không còn luồng dữ liệu, hơi nước; ăng-ten và tháp vẫn còn.
- `python scripts/kiem_dao.py` in `DAO OK`; `python scripts/kiem_tram.py` in `TRAM OK`.
Không đụng: file của khu A, `pmkt/index.js`, `chung/`, `mo-hinh.js`, cầu.
Bị chặn bởi: D3-PMKT-A.
Quyền sửa: `public/ext/dao/pmkt/khu-b.js` và file con mới của khu B; `public/ext/dao/pmkt/khu-a.js` (chỉ màu, độ sáng vật phát sáng); `docs/anh/d3-PMKT-*`.

## Việc D3-CAU-A: hình 2 cầu, rào khoá, sóng biển

Vị trí: `public/ext/dao/cau.js:3` (`makeBridgeMesh`), `:56` (`makeBarrierMesh`), `:77` (`buildCau`); mới
`public/ext/dao/bien.js`; `public/ext/dao/index.js` (gọi `bien.js`).
Hiện trạng: cầu là tấm ván cam phẳng, rào là thanh đỏ (`docs/anh/d1-cau.png`), nước quanh đảo mới đứng yên.
Mong muốn:
1. **Cầu treo IVT–ACC** (x70..130, z±2): 2 trụ tháp đá kem cao 14 mái vàng, cáp võng và dây treo đứng, ván gỗ từng tấm
   (`InstancedMesh`), lan can, đèn lồng mỗi 10 đơn vị.
2. **Cầu ánh sáng ACC–PMKT** (x198..202, z-110..-50): mặt kính xanh lơ mờ trên dầm than, dải đèn hai mép chạy về phía
   PMKT, cổng vòm phát sáng ở đầu PMKT.
3. **Rào khoá**: cổng chắn, ổ khoá xoay chậm, biển "Xong ngày 9 để mở" (cầu 1), "Xong ngày 16 để mở" (cầu 2).
4. `buildCau` trả thêm cho mỗi cầu `{id, rao, datDen(i, sang), soDoan}`: `datDen` bật sáng đoạn thứ `i`, D3-CAU-B dùng.
5. **Bờ nước**: nhìn từ trên cao (`docs/anh/d3-ACC-2.png`, góc phải), mặt nước quanh đảo mới bị cắt thành đường thẳng sát đồi
   xanh. Làm bờ phía ngoài uốn lượn tự nhiên, có cát và đá, không còn cạnh thẳng nào quanh ACC, PMKT.
6. **Sóng biển**: vòng bọt trắng quanh mép 2 đảo phập phồng, lưới gợn sóng thưa quanh đảo, 6 phao. `ultra`: bọt đứng yên,
   bỏ lưới gợn.
Nghiệm thu:
- `python scripts/kiem_do_hoa.py --port 4196 --dao CAU1 --kiem` in `DO HOA CAU1 OK`; `--dao CAU2 --kiem` in `DO HOA CAU2 OK`.
- Save mới: đi phím từ (115,0) sang đông 5 giây, người chơi không qua x=126. Phát `ivtx:mo-cau {tu:"IVT",den:"ACC"}`
  rồi đi tiếp 5 giây, x > 130.
- Ảnh `docs/anh/d3-CAU1-1..3.png`, `d3-CAU2-1..3.png` thấy trụ, cáp, rào có chữ đọc được, bọt nước. Ghi từng ảnh.
- `python scripts/kiem_dao.py` in `DAO OK`.
Không đụng: ranh đi được của cầu, luật mở cầu (`public/ext/tram/cau.js`), `acc/`, `pmkt/`, `chung/`.
Bị chặn bởi: D3-CHUNG.
Quyền sửa: `public/ext/dao/cau.js`, `public/ext/dao/bien.js`, `public/ext/dao/index.js`, `public/ext/dao/dia-hinh.js` (chỉ phần mặt nước),
`docs/anh/d3-CAU*`.

## Việc D3-CAU-B: hoạt cảnh mở cầu và camera lên đảo

Vị trí: `public/ext/dao/cau.js:112` (nghe `ivtx:mo-cau`), `public/ext/dao/index.js:22` (`onLand`), `:30` (`ivtx:toi`); mới
`public/ext/dao/canh-cau.js`, `public/ext/dao/canh-den.js`.
Hiện trạng: mở cầu chỉ mất rào, lên đảo không có gì xảy ra.
Mong muốn:
1. **Mở cầu**: chạy khi cầu chuyển từ đóng sang mở trong lúc đang chơi. Sự kiện bắn lúc tải trang thì dựng cầu mở sẵn,
   không chạy cảnh. Đợi hộp câu hỏi và bảng điểm cuối đảo đóng hết rồi mới chạy. Cảnh dài 3,5 giây: camera nhìn dọc cầu,
   rào tan thành 60 hạt, đèn từng đoạn sáng lần lượt bằng `datDen`, pháo giấy ở đầu bên kia. Lưu cờ `canh_cau_<tu>-<den>`.
2. **Lên đảo**: lần đầu đứng trên ACC hoặc PMKT (đi bộ hay teleport), đợi hết màn phủ, camera bay nửa vòng quanh tâm đảo
   trong 4 giây, cao 60, bán kính 90, rồi hạ về sau lưng người chơi. Giữa màn hiện tên đảo (`DAO[pm].ten`) và dòng phụ
   "Ngày 10–16" hoặc "Ngày 17–20", mờ dần. Lưu cờ `canh_dao_<PM>`.
3. Cả hai cảnh: bấm chuột, chạm hoặc phím bất kỳ thì dừng ngay, trả camera, trả di chuyển. Hai cảnh tới cùng lúc thì chạy
   lần lượt. Máy bật giảm chuyển động (`prefers-reduced-motion`): bỏ phần camera bay, chỉ hiện chữ.
4. 4 bài kiểm có teleport đặt cờ bỏ qua hoạt cảnh trước khi teleport. Chỉ thêm bước đặt cờ, không sửa phép so nào.
Nghiệm thu (viết thành `scripts/kiem_canh.py`, cổng 4196, in `CANH OK`, exit 0):
- Save mới, đang ở (0,0), phát `ivtx:mo-cau {tu:"IVT",den:"ACC"}`: sau 1 giây `IVTX.camera.position` cách người chơi > 40.
  Sau 5 giây cách người chơi như trước khi phát (lệch < 2), giữ phím W 1 giây người chơi đổi vị trí. Phát lần hai: camera
  không rời người chơi.
- Phát `ivtx:mo-cau` khi `#dialog` đang mở: camera không đổi cho tới khi đóng hộp.
- Tải lại trang với save đã xong đảo IVT: cầu 1 mở sẵn, không chạy cảnh.
- Save mới, teleport (200,0): trong 1 giây hiện chữ "Đảo Sổ Quỹ ACC". Nhấn Space, sau 0,3 giây chữ mất. Teleport (0,0) rồi
  (200,0): chữ không hiện lại.
- `kiem_dao.py` in `DAO OK`, `kiem_tram.py` in `TRAM OK`, `kiem_cong_noi.py` in `CONG NOI OK`.
- Ảnh `docs/anh/d3-mo-cau.png`, `d3-len-dao.png` chụp giữa cảnh.
Không đụng: luật mở cầu, `acc/`, `pmkt/`, `chung/`, hình cầu D3-CAU-A đã dựng.
Bị chặn bởi: D3-CAU-A, D3-HUD.
Quyền sửa: `public/ext/dao/cau.js`, `public/ext/dao/index.js`, `public/ext/dao/canh-cau.js`, `public/ext/dao/canh-den.js`,
`scripts/kiem_canh.py`, `scripts/kiem_tong.py`, `scripts/kiem_dao.py`, `scripts/kiem_tram.py`, `scripts/kiem_cong_noi.py`,
`docs/anh/d3-mo-cau.png`, `docs/anh/d3-len-dao.png`.

---

Ràng buộc chung: giữ style file hiện có (ES module, tên tiếng Việt không dấu, 2 khoảng trắng). Không thêm package.
Không sửa `src/`. Không đổi khoá lưu `aigame3d_multiplication_save`, `ivtx_save_v1` (chỉ thêm khoá con).
Nghiệm thu chung sau đợt 3d (coordinator chạy): `kiem_tong.py` 6/6, `kiem_dao.py`, `kiem_tram.py`, `kiem_man_hinh.py`,
`kiem_cong_noi.py`, `kiem_canh.py` OK, `kiem_do_hoa.py --kiem` OK cả 5 khoá, `npm run build` exit 0.
Cách làm: làm thay đổi nhỏ nhất chạy đủ, nhưng không hạ chuẩn chất lượng ở trên.
