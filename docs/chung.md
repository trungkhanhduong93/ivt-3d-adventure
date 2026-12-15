# Bộ dụng cụ vẽ `public/ext/dao/chung/`

Các hàm dùng chung cho đảo ACC, PMKT và 2 cầu. Dùng `T = ivtx.THREE` (không import `three`).

## `chung/vat-lieu.js`
- `vatLieu(T, mau, { nham = 0.85, kimLoai = 0.05, phatSang = null, trongSuot = null } = {})` -> `MeshStandardMaterial` (có bộ đệm; truyền `mau = null` để bật `vertexColors: true` cho hình từ `gopHinh`)
  Ví dụ: `const vl = vatLieu(T, 0x059669, { nham: 0.7, trongSuot: 0.8 });`
- `vatLieuPhatSang(T, mau, cuongDo = 1)` -> `MeshStandardMaterial` phát sáng theo `mau` và `cuongDo`
  Ví dụ: `const vlSang = vatLieuPhatSang(T, 0x22d3ee, 1.2);`

## `chung/lap.js`
- `lapVat(T, hinh, vl, viTri)` -> `InstancedMesh` từ mảng `{ x, y, z, ry, s }` (ở chế độ `ultra` chỉ giữ nửa số phần tử xen kẽ)
  Ví dụ: `nhom.add(lapVat(T, new T.ConeGeometry(1.2, 2.5, 6), vatLieu(T, 0x7cc35a), [{ x: 160, y: 1.2, z: -20, ry: 0.5, s: 1 }]));`

## `chung/hat.js`
- `taoHat(ivtx, { so, mau, kichCo, vung: { x, z, r, yMin, yMax }, kieu })` -> `{ group, capNhat(dt), bat(bool) }` (`kieu`: `"bay-len" | "xoay" | "vong-cung" | "roi"`; tự ẩn ở `ultra`)
  Ví dụ: `const hat = taoHat(ivtx, { so: 24, mau: 0xf59e0b, kichCo: 0.25, vung: { x: 175, z: 5, r: 4, yMin: 0.6, yMax: 4 }, kieu: "vong-cung" });`

## `chung/hoat-canh.js`
- `dangKy(dao, fn, { nang = false } = {})` -> gom vào 1 `onTick` mỗi đảo, chạy khi người chơi ở đảo hoặc cách mép `< 40`; `nang: true` tắt ở `ultra`
  Ví dụ: `dangKy("ACC", (dt) => hat.capNhat(dt), { nang: true });`

## `chung/mep-dao.js`
- `taoMepDao(ivtx, dao)` -> `Group` (viền cát uốn lượn, đá mép, vách đất, cỏ tràn mép, chừa chỗ cầu cho `"ACC"` / `"PMKT"`)
  Ví dụ: `nhom.add(taoMepDao(ivtx, "ACC"));`

## `chung/ghi-nhan.js`
- `ghiTrangTri(dao, x, z)` -> ghi toạ độ `[x, z]` vào `window.__ivtxTrangTri[dao]`
  Ví dụ: `ghiTrangTri("ACC", 200, 20);`
- `vatCan(ivtx, x, z, r)` -> gọi `ivtx.addObstacle({ x, z, radius: r })`, ghi vào `window.__ivtxVatCan` và trả `id`
  Ví dụ: `const id = vatCan(ivtx, 200, 20, 8);`

## `chung/hinh.js`
- `hinhVanh(T, R = 1, r = 0.3, n1 = 12, n2 = 24)` -> `BufferGeometry` hình vành khuyên (thay `TorusGeometry`)
  Ví dụ: `const vanh = hinhVanh(T, 3, 0.4, 10, 20);`
- `hinhNhan(T, rTrong = 0.5, rNgoai = 1, n = 24)` -> `BufferGeometry` hình nhẫn phẳng XY (thay `RingGeometry`, `rTrong = 0` thành hình tròn)
  Ví dụ: `const nhan = hinhNhan(T, 2, 4, 24);`
- `hinhOng(T, diem, r = 0.2, nVong = 12)` -> `BufferGeometry` ống theo đường cong Catmull-Rom qua mảng `[x, y, z]` (thay `TubeGeometry`)
  Ví dụ: `const ong = hinhOng(T, [[0, 0, 0], [2, 3, 0], [4, 0, 0]], 0.25, 10);`
- `hinhTien(T, diem, n = 20)` -> `BufferGeometry` hình tiện xoay quanh trục Y từ mảng `[[r, y], ...]` dưới lên trên (thay `LatheGeometry`)
  Ví dụ: `const ho = hinhTien(T, [[0, 0], [5, 0], [5, 0.8], [4.4, 0.8], [4.4, 0.2], [0, 0.2]], 20);`
- `gopHinh(T, danhSach)` -> `BufferGeometry` gộp mảng `{ hinh, x, y, z, rx, ry, rz, sx, sy, sz, mau }` có `vertexColors` để vẽ trong 1 draw call
  Ví dụ: `const gop = gopHinh(T, [{ hinh: new T.BoxGeometry(2, 4, 2), y: 2, mau: 0xfef3c7 }, { hinh: new T.ConeGeometry(2, 2, 4), y: 5, mau: 0xf59e0b }]);`

## `chung/quang-sang.js`
- `quangSang(T, mau = 0x22d3ee, kichCo = 4, doMo = 0.6)` -> `Sprite` quầng sáng `AdditiveBlending` thay cho `PointLight`, tự tắt ở `ultra`
  Ví dụ: `const q = quangSang(T, 0xf59e0b, 6, 0.7); q.position.set(200, 3, 20); nhom.add(q);`
