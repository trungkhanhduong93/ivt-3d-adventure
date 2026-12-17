# Số đo MY4 — Gộp lưới tĩnh / InstancedMesh & Bỏ cập nhật ngoài tầm nhìn

- **Card đồ họa:** `ANGLE (AMD, AMD Radeon(TM) 610M (0x00001506) Direct3D11 vs_5_0 ps_5_0, D3D11)` (`Google Inc. (AMD)`)
- **Ảnh chụp trước / sau (hồ sơ `khoe`, cùng vị trí camera sau `IVTX.teleport`):**
  - IVT: `docs/spec/anh-MY4/IVT_truoc.png` -> `docs/spec/anh-MY4/IVT_sau.png` (calls `304 -> 290`, tri `220468 -> 220892`)
  - ACC: `docs/spec/anh-MY4/ACC_truoc.png` -> `docs/spec/anh-MY4/ACC_sau.png` (calls `223 -> 145`, tri `200394 -> 182220`)
  - PMKT: `docs/spec/anh-MY4/PMKT_truoc.png` -> `docs/spec/anh-MY4/PMKT_sau.png` (calls `302 -> 132`, tri `143114 -> 117830`)

## 1. Đo trước (`do_may_yeu.py`)

| Hồ sơ | Đảo | Chế độ | FPS đứng | FPS đi | p50 đi (ms) | p95 đi (ms) | max đi (ms) | calls | tri |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| khoe | IVT | high | 49 | 49 | 19.7 | 27.1 | 99.2 | 236 | 219162 |
| khoe | ACC | ultra | 42 | 35 | 22.7 | 60.7 | 462.6 | 260 | 160340 |
| khoe | PMKT | ultra | 42 | 46 | 19.9 | 34.7 | 57.2 | 382 | 120660 |
| may_yeu | IVT | ultra | 5 | 3 | 209.6 | 1603.8 | 1603.8 | 237 | 184828 |
| may_yeu | ACC | ultra | 13 | 8 | 108.9 | 266.1 | 276.7 | 315 | 178790 |
| may_yeu | PMKT | ultra | 8 | 8 | 128.8 | 214.7 | 369.9 | 390 | 103708 |

## 2. Nguồn lệnh vẽ (quét scene trước tối ưu)

Tổng lưới trên scene trước tối ưu: `808` lưới thường + `72` `InstancedMesh`.

### Top 10 nhóm `(geometry.uuid, material.uuid)` lặp ≥ 4 lần

*(14 nhóm khớp `(geometry.uuid, material.uuid) >= 4`; các nhóm `quai_*` thuộc `public/ext/quai/**` không thuộc quyền sửa).*

| # | Số lưới | Geometry | Tris/lưới | Vật liệu | Nguồn gốc | Xử lý |
|---:|---:|---|---:|---|---|---|
| 1 | 20 | OctahedronGeometry | 8 | `#fde047` | `quai_PMKT-18-3` | Bỏ qua (`quai/**` ngoài quyền sửa) |
| 2 | 14 | OctahedronGeometry | 8 | `#34d399` | `quai_PMKT-18-2` | Bỏ qua (`quai/**` ngoài quyền sửa) |
| 3 | 10 | OctahedronGeometry | 8 | `#67e8f9` | `quai_PMKT-18-1` | Bỏ qua (`quai/**` ngoài quyền sửa) |
| 4 | 10 | OctahedronGeometry | 8 | `#67e8f9` | `quai_PMKT-19-2` | Bỏ qua (`quai/**` ngoài quyền sửa) |
| 5 | 9 | CylinderGeometry | 32 | `#0284c7` | `mo-hinh.js` (trạm IVT) | Gộp `InstancedMesh` (9 -> 1) |
| 6 | 8 | BoxGeometry | 12 | `#fefefe` | `acc/ben-cang.js` (cánh hải âu) | Gộp `InstancedMesh` (8 -> 1) |
| 7 | 7 | CylinderGeometry | 32 | `#059669` | `mo-hinh.js` (trạm ACC) | Gộp `InstancedMesh` (7 -> 1) |
| 8 | 6 | CylinderGeometry | 24 | `#92400e` | `mo-hinh.js` (cọc bến tàu 3 đảo) | Gộp chung `mergeGeometries` với sàn bến |
| 9 | 6 | OctahedronGeometry | 8 | `#67e8f9` | `quai_PMKT-19-1` | Bỏ qua (`quai/**` ngoài quyền sửa) |
| 10 | 4 | BoxGeometry | 12 | `#fefefe` | `acc/ben-cang.js` (thân hải âu) | Gộp `InstancedMesh` (4 -> 1) |

Các nhóm UUID ≥ 4 còn lại trong `dao/` (đều đã xử lý):
- 4x `ConeGeometry` `#f59e0b` (mỏ hải âu, `acc/ben-cang.js`): gộp `InstancedMesh` (4 -> 1).
- 4x `BufferGeometry` `#ffffff` (`pmkt/cong-trinh-b.js`, đế hologram): gộp `InstancedMesh` (4 -> 1).
- 4x `BufferGeometry` `#06b6d4` (`pmkt/cong-trinh-b.js`, khung hologram): gộp `InstancedMesh` (4 -> 1).
- 4x `CylinderGeometry` `#4f46e5` (`mo-hinh.js`, trạm PMKT): gộp `InstancedMesh` (4 -> 1).

Các nhóm không gộp (và lý do sau khi grep `public/assets/index.js` & `public/ext/**`):
- 88x `IcosahedronGeometry` `#f4fcf5` (`16055541` trong `index.js`, `this.clouds`): mây trôi có cập nhật vị trí mỗi khung — bỏ qua.
- 60x `BoxGeometry` `#b5f4ed` (`11924717` trong `index.js`, `this.ripples`): gợn nước động — bỏ qua.
- `_vanTam` (`van-tam` trong `index.js`): `setBridge` bật/tắt `visible` từng ván theo tiến độ — bỏ qua.
- Các nhóm trong `dao/` có tạo `new Geometry` hoặc `material` riêng: `dia-hinh.js` (12 đường ACC `#e4cfa0`, 7 đường PMKT `#d1d5db`) -> **đã gộp** `mergeGeometries` (19 -> 2); `acc/thap-sach.js` (6 trang bay `#fef9eb`) -> **đã gộp** `InstancedMesh` (6 -> 1). Còn lại `cau.js` (đèn từng đoạn sáng độc lập theo tiến độ), biển báo khác texture, và 5 thác `DAO_BAY` cách xa ~100m -> giữ nguyên để giữ frustum culling / logic đèn.

### Top 10 nhóm con trực tiếp của scene có nhiều lưới thường nhất (trước tối ưu)

| # | Con scene | Vị trí | Lưới thường | InstancedMesh | Tổng lưới | Tam giác |
|---:|---|---|---:|---:|---:|---:|
| 1 | `(unnamed_247)` (ACC) | `[0, 0, 0]` | 49 | 23 | 72 | 36760 |
| 2 | `quai_PMKT-18-3` | `[196.9, 0, -150.7]` | 46 | 2 | 48 | 8010 |
| 3 | `(unnamed_248)` (PMKT) | `[0, 0, 0]` | 41 | 22 | 63 | 21484 |
| 4 | `quai_PMKT-18-2` | `[196, 0, -138.6]` | 40 | 0 | 40 | 5632 |
| 5 | `(unnamed_186)` (`index.js`) | `[0, 0, 0]` | 36 | 0 | 36 | 432 |
| 6 | `(unnamed_249)` (IVT) | `[0, 0, 0]` | 36 | 13 | 49 | 60424 |
| 7 | `quai_PMKT-18-1` | `[206.5, 0, -144.8]` | 35 | 0 | 35 | 6830 |
| 8 | `quai_PMKT-19-2` | `[212.9, 0, -162.7]` | 33 | 0 | 33 | 4638 |
| 9 | `quai_PMKT-19-1` | `[226.5, 0, -165]` | 30 | 0 | 30 | 3922 |
| 10 | `(unnamed_246)` (`dia-hinh.js`) | `[0, 0, 0]` | 19 | 0 | 19 | 228 |

## 3. Nhật ký từng bước tối ưu

### Bước 3: Gộp lưới & `InstancedMesh` trong `dao/**`
1. `public/ext/dao/mo-hinh.js`: đổi 20 cột mốc (`IVT` 9, `ACC` 7, `PMKT` 4) sang `InstancedMesh` (giữ đủ 100% ở chế độ `ultra`), gộp `dock` + `p1` + `p2` mỗi đảo bằng `mergeGeometries` (3 -> 1 mỗi đảo).
2. `public/ext/dao/dia-hinh.js`: gộp 12 đoạn đường ACC (`0xe4cfa0`) và 7 đoạn đường PMKT (`0xd1d5db`) bằng `mergeGeometries` (19 -> 2).
3. `public/ext/dao/acc/ben-cang.js`: gộp 4 hải âu (4 thân, 4 mỏ, 8 cánh = 16 lưới) thành 3 `InstancedMesh`.
4. `public/ext/dao/pmkt/cong-trinh-b.js`: gộp 4 đế hologram và 4 khung hologram thành 2 `InstancedMesh`.
5. `public/ext/dao/acc/thap-sach.js`: gộp 6 trang sách bay thành 1 `InstancedMesh`.

Đo sau Bước 3 (`may_yeu` & `quet_luoi`):
- Scene: lưới thường `808 -> 632`, `InstancedMesh` `72 -> 81`, nhóm `(geometry.uuid, material.uuid) >= 4` trong `dao/**` còn **0** (chỉ còn 2 nhóm `quai_PMKT-*`).
- Tam giác nhóm đảo `ACC` giữ nguyên `36760 -> 36760`, `PMKT` giữ nguyên `21484 -> 21484`, `IVT` giữ nguyên `60424 -> 60424`.
- `may_yeu` sau Bước 3: IVT `dung 5->9fps / di 3->5fps` (calls 342, chế độ `ultra`), ACC `dung 13->20fps / di 8->10fps` (calls `315 -> 308`), PMKT `dung 8->9fps / di 8->10fps` (calls `390 -> 358`).

### Bước 4: Bỏ qua cập nhật cử động khi bị ẩn (`xa-gan` / `visible`)
1. `public/ext/dao/xa-gan.js`: thêm `dangHien(dao)` trả cờ `nhom.visible`.
2. `public/ext/dao/chung/hoat-canh.js`: bỏ qua `onTick` khi `!dangHien(dao)`.
3. `public/ext/dao/chung/hat.js`: thêm kiểm `!group.visible` trong `capNhat`.
4. `public/ext/dao/cau.js`: thêm kiểm `cauData.group.visible` trước `cauData.capNhat(dt)`.

## 4. Đo sau cuối cùng (`do_may_yeu.py` + `quet_luoi.py`)

| Hồ sơ | Đảo | Chế độ | FPS đứng | FPS đi | p50 đi (ms) | p95 đi (ms) | max đi (ms) | calls | tri |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| khoe | IVT | high | 46 | 50 | 19.2 | 29.2 | 85.3 | 238 | 219846 |
| khoe | ACC | high | 54 | 57 | 15.6 | 30.9 | 76.5 | 318 | 194424 |
| khoe | PMKT | high | 52 | 51 | 19.3 | 24.7 | 35.7 | 424 | 166762 |
| may_yeu | IVT | high | 16 | 17 | 56.5 | 76.1 | 122.0 | 255 | 223332 |
| may_yeu | ACC | ultra | 20 | 17 | 48.5 | 104.5 | 124.1 | 251 | 123494 |
| may_yeu | PMKT | ultra | 19 | 20 | 47.6 | 70.7 | 76.9 | 357 | 97344 |

*(Ghi chú: ở hồ sơ `khoe` trước tối ưu, ACC và PMKT bị auto-perf hạ xuống `ultra` vì FPS thấp; sau tối ưu cả 3 đảo giữ nguyên `high` ở 50–57 FPS nên `calls`/`tri` đo cuối của `do_may_yeu` không giảm theo số tuyệt đối so với `ultra` cũ. Đo ở cùng góc camera cố định `quet_luoi.py`: IVT `304 -> 290`, ACC `223 -> 145`, PMKT `302 -> 132`; trên `may_yeu`, FPS đi tăng mạnh: IVT `3 -> 17`, ACC `8 -> 17`, PMKT `8 -> 20`, ACC calls `315 -> 251`, PMKT calls `390 -> 357`).*

## 5. Nghiệm thu
- `npm.cmd run build`: exit 0 (`built in 434ms`).
- `python scripts/kiem_dao.py`: `DAO OK`, exit 0 (`FPS_390x844_ACC=98.3`).
- `python scripts/kiem_song.py`: `SONG OK`, exit 0.
- `python scripts/kiem_cong_noi.py`: `CONG NOI OK`, exit 0.
- `python scripts/kiem_man_hinh.py`: `MAN HINH OK`, exit 0.
- `pageerror`: `[]` ở cả `khoe`, `may_yeu`, `quet_luoi`.
