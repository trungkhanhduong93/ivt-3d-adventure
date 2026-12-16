# Cổng nối `window.IVTX` (bản 2, chốt 15/12/2026)

Game gốc nằm trong `public/assets/index.js` (bản gộp, tên biến đã nén). Phần mở rộng nằm ở `public/ext/`, nạp bằng
`<script type="module" src="/ext/main.js">` sau bundle trong `index.html`. Phần mở rộng chỉ chạm game qua `window.IVTX`.
Không ai import three.js từ npm: dùng `IVTX.THREE` để mọi vật thể cùng một bản three.js với scene.

## Hợp đồng

```js
window.IVTX = {
  version: 1,                // giữ 1 để tương thích bộ kiểm cũ
  ready(cb),                 // gọi cb(IVTX) một lần khi scene, camera, player đã dựng; gọi muộn vẫn chạy cb ngay
  THREE: { ... },            // 30 lớp/hằng có trong bundle (xem danh sách dưới)
  scene, camera, player,     // Object3D thật của game; player.position là vị trí nhân vật
  addLand({ id, minX, maxX, minZ, maxZ, y }),   // vùng đất đi được thêm vào; nhân vật không rơi, không bị chặn ở đó
  addStation({ id, land, label, x, z, object3d, radius, onInteract }), // trạm bấm được: nhãn nổi, gợi ý phím E/nút tay,
                             // radius mặc định 3; onInteract() chạy khi người chơi tương tác trong bán kính
  removeStation(id),
  setStationDone(id, done),  // đổi nhãn trạm sang dạng đã xong
  addObstacle({ x, z, radius }), // đăng ký vật cản tròn vào this.obstacles (chặn cả đi phím và navigateToPoint), trả id
  removeObstacle(id),        // gỡ đúng vật cản theo id trả từ addObstacle
  diDuoc(x, z),              // true khi nhân vật đứng được ở điểm đó (trên đất, ngoài vật cản)
  openQuestion(q, onDone),   // q = { id, tag, title, prompt, options: [{ text, correct }], hint, explanation }
                             // hiện bằng hộp Ticket sẵn có (phím 1-4), onDone({ id, correct }) sau khi người chơi đóng hộp
  onTick(fn),                // fn(dt giây) mỗi khung hình
  onLand(fn),                // fn(landId) khi nhân vật bước sang vùng khác; vùng gốc tên "west", "east", "tower", "bridge"
  teleport(x, z),
  pause(on),                 // dừng, chạy lại điều khiển nhân vật (dùng khi mở màn hình phủ)
  setCameraOverride(fn|null),// fn(dt, camera) thay camera bám và khoá di chuyển; null trả camera về bám mượt 0,6 giây (không đổi pause)
  getSky(),                  // trả { top, horizon, fog, light } (hex và hệ số cường độ đèn mặt trời)
  setSky(p, giay = 2),       // chuyển dần sang { top, horizon, fog, light } trong giay giây
  dichTruoc(),               // dịch trước shader mọi vật (cả vật đang ẩn) để lần đầu thấy đảo không khựng
  dichVat(vat),              // dịch shader của một vật chưa thêm vào cảnh, trả Promise; xong mới scene.add và mới dispose
  perf(),                    // trả chế độ máy hiện tại ("smooth" | "high" | "ultra") đọc từ localStorage "ivt_perf_mode"
  info(),                    // trả { calls, triangles, geometries, textures } từ renderer.info
  toast(text),
  setHud(p),                 // p = { vung, vungPhu, nhiemVu, moTa, buoc, nutDan, onDan } hoặc null để trả HUD đảo IVT
  onMinimap(fn),             // fn(ctx, toPx) gọi sau khi vẽ nền bản đồ nhỏ; toPx(x, z) đổi toạ độ thế giới ra { x, y } pixel canvas
  save: { get(), set(obj) }, // localStorage "ivtx_save_v1", JSON; không đụng khoá cũ "aigame3d_multiplication_save"
};
```

Sự kiện trên `document`:
- `ivtx:perf`: phát khi người chơi đổi chế độ máy trong Cài đặt, `detail = { mode }`.

## `IVTX.THREE`

### Lớp có trong bundle (30)
`Group`, `Mesh`, `BoxGeometry`, `CylinderGeometry`, `SphereGeometry`, `PlaneGeometry`, `ConeGeometry`, `MeshStandardMaterial`, `MeshBasicMaterial`, `Color`, `Vector3`, `CanvasTexture`, `Sprite`, `SpriteMaterial`, `InstancedMesh`, `Object3D`, `Matrix4`, `Quaternion`, `Euler`, `Vector2`, `BufferGeometry`, `BufferAttribute`, `Float32BufferAttribute`, `ShaderMaterial`, `IcosahedronGeometry`, `DodecahedronGeometry`, `OctahedronGeometry`, `AdditiveBlending`, `DoubleSide`, `MathUtils`.

### Không có
`Points`, `PointsMaterial`, `PointLight`, `TorusGeometry`, `CircleGeometry`, `RingGeometry`, `LatheGeometry`, `TubeGeometry`, `CatmullRomCurve3`, `CapsuleGeometry`, `MeshLambertMaterial`.

## Dữ liệu

- `public/ext/data/de.json`: chép bằng `python scripts/chep_de.py`. Khoá `phan_mem.{ACC,IVT,PMKT}` có `ngay[].hoi_nhanh[]`,
  `thi_viet[]`, `hotline[]`. Mỗi câu có `id` cố định: `IVT-TV-03`, `ACC-HN-2-01`, `PMKT-HL-05`.
- `public/ext/data/dap-an-sai/<ACC|IVT|PMKT>.json`: `{ "<id câu TV hoặc HN>": ["sai 1", "sai 2", "sai 3"],
  "<id HL>": { "nguyen_nhan": [3 câu sai], "huong_xu_ly": [3 câu sai] } }`. Trum duyệt trước khi dùng.
- 90 câu cũ của game: `window.IVT_QUESTIONS` (dòng 1 bundle), giữ làm nhiệm vụ phụ ở đảo IVT.
