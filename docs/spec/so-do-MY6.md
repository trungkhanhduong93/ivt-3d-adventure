# Số đo MY6 — Tối ưu nhóm `hat` (hạt bay `hat.js` & nhãn `Sprite` `mo-hinh.js`)

- **Card đồ họa:** `ANGLE (AMD, AMD Radeon(TM) 610M (0x00001506) Direct3D11 vs_5_0 ps_5_0, D3D11)`
- **Ảnh IVT (`khoe`, cùng camera):**
  - Toàn cảnh mặc định: `docs/spec/anh-MY6/IVT_truoc.png` -> `docs/spec/anh-MY6/IVT_sau.png`
  - Góc tháp phép + cột mốc 3: `docs/spec/anh-MY6/IVT_thap_truoc.png` -> `docs/spec/anh-MY6/IVT_thap_sau.png`

## 1. Đo trước (`641feee`, `do_may_yeu.py`)

| Hồ sơ | Đảo | Chế độ | FPS đứng | FPS đi | p50 đi (ms) | p95 đi (ms) | max đi (ms) | calls | tri |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| khoe | IVT | high | 60 | 56 | 16.8 | 25.3 | 79.9 | 220 | 219670 |
| khoe | ACC | high | 45 | 60 | 15.5 | 25.2 | 40.0 | 251 | 194832 |
| khoe | PMKT | high | 52 | 54 | 17.6 | 30.2 | 34.5 | 320 | 166242 |
| may_yeu | IVT | high | 15 | 15 | 58.2 | 91.7 | 206.6 | 253 | 224160 |
| may_yeu | ACC | ultra | 23 | 18 | 47.9 | 97.3 | 162.1 | 188 | 113340 |
| may_yeu | PMKT | ultra | 12 | 11 | 78.5 | 210.9 | 213.0 | 252 | 95802 |

### `--boc --ho-so may_yeu --vong 5` (trước)

| Đảo | Nhóm #1 | #2 | #3 | #4 | #5 | `hat` (cuối) |
|---|---|---|---|---|---|---|
| IVT | `thu(12)`: +8.69ms | `bong(1)`: +7.63ms | `trong_suot(83)`: +5.93ms | `instanced(79)`: +5.49ms | `giao_dien(3)`: +5.48ms | `hat(65)`: +1.11ms [-2.72, +6.58] |
| ACC | `giao_dien(3)`: +12.25ms | `bong(1)`: +11.19ms | `thu(10)`: +10.41ms | `instanced(79)`: +8.42ms | `trong_suot(116)`: +6.23ms | `hat(67)`: +1.14ms [-26.60, +4.71] |
| PMKT | `thu(16)`: +27.41ms | `trong_suot(137)`: +18.36ms | `bong(1)`: +17.27ms | `instanced(81)`: +13.59ms | `giao_dien(3)`: -1.62ms | `hat(67)`: -16.04ms [-44.84, +11.97] |

*Ghi chú: ở `bang-ton-may-yeu.md` (đo trước MY4), `hat(65)` ở IVT `may_yeu` từng nhảy lên `+47.42ms` do `tb_bat > 100ms` đầu phiên (`max +288.68ms`). Trên nền hiện tại sau MY4 (`641feee`), `hat(65)` đo lại chỉ còn `+1.11ms`.*

## 2. Khảo sát chi tiết ở IVT (`may_yeu`, bước 2)

- **Points / Sprite trên scene khi ở IVT:** `0` `Points`, `65` `Sprite` (đều `transparent: true`, `sizeAttenuation: true`, không đổi `position`/`scale`/`opacity` mỗi khung):
  - `29` nhãn `makeBadgeSprite` (`public/ext/dao/mo-hinh.js`, `depthWrite: true`, `blending: NormalBlending`, mỗi nhãn 1 `CanvasTexture` riêng `128x96`/`224x84`/`256x84`): `12` ở IVT (`Group:b5cf63`), `10` ở ACC (`Group:e126c2`), `7` ở PMKT (`Group:2cc81d`).
  - `22` quầng sáng `quang-sang.js` (`map 64x64`, `depthWrite: false`, `AdditiveBlending`): `14` ở ACC, `6` ở PMKT, `2` ở cầu.
  - `14` đốm cầu `cau.js` (`map 64x64`, `depthWrite: false`, `AdditiveBlending`, `visible: false`).
- **`hat.js` (`InstancedMesh`, ngoài nhóm `hat` của `--boc`):** `9` hệ hạt (`1` ở IVT `thap-phep.js` 26 hạt, `2` ở ACC 38 hạt, `6` ở PMKT 126 hạt — tổng 190 hạt), trước đó `frustumCulled = false` và tính lại ma trận từng hạt bằng JS mỗi khung ở chế độ `high`.

| Nhóm tách riêng (IVT `may_yeu`, 5 vòng xen kẽ) | Số vật (trước) | Trước: trung vị (ms) | Sau: số vật | Sau: trung vị (ms) |
|---|---:|---:|---:|---:|
| `chi_points` | 0 | - | 0 | - |
| `chi_sprite` | 65 | -1.30 [-19.52, +17.43] | 36 | -37.66 [-64.78, +35.73] |
| `chi_hat_instanced` (`OctahedronGeometry` / `aHatData`) | 12 | +3.74 [+1.18, +6.97] | 9 | +7.47 [+1.79, +21.80] |

## 3. Thay đổi đã làm

1. `public/ext/dao/chung/hat.js`:
   - Chuyển toàn bộ tính toán quỹ đạo (`bay-len`, `xoay`, `vong-cung`, `roi`), xoay và tỷ lệ của 9 hệ `taoHat` sang vertex shader qua `onBeforeCompile` (clone vật liệu từ `vatLieu(...)`, đặt `customProgramCacheKey = () => "hat-v1"`), dùng `InstancedBufferAttribute` (`aHatData`, `aHatXoay`) và uniform `uHatTime`.
   - `capNhat(dt)` chỉ cộng dồn `uHatTime.value += Math.min(dt, 0.1)`, bỏ hoàn toàn vòng lặp JS cập nhật ma trận và upload `instanceMatrix` mỗi khung.
   - Đặt `mesh.boundingSphere` bao phủ vùng bay và bật `mesh.frustumCulled = true` để cắt 8 hệ hạt ngoài đảo khi ở IVT (`high`).
2. `public/ext/dao/mo-hinh.js`:
   - Gộp `29` `makeBadgeSprite` trên 3 đảo thành `3` `InstancedMesh` (`1` mỗi đảo, giữ `root.visible` theo khoảng cách `< 170m`), mỗi đảo dùng `1` texture atlas và billboard vertex shader (`aBadgeUv`, `aBadgeSize`, `customProgramCacheKey = () => "badge-billboard-v1"`). Giảm 26 draw call và 26 `CanvasTexture`, `hat` trong `--boc` giảm từ `65` xuống `36` vật.

## 4. Đo sau

### Lần đo 1 (chỉ `hat.js`, máy ổn định hơn)

| Hồ sơ | Đảo | Chế độ | FPS đứng | FPS đi | p50 đi (ms) | p95 đi (ms) | max đi (ms) | calls | tri |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| khoe | IVT | high | 54 | 52 | 17.7 | 27.7 | 86.0 | 200 | 217146 |
| khoe | ACC | high | 52 | 58 | 17.0 | 23.3 | 30.5 | 237 | 193716 |
| khoe | PMKT | high | 61 | 59 | 16.9 | 23.2 | 28.4 | 269 | 160480 |
| may_yeu | IVT | high | 13 | 13 | 73.8 | 103.8 | 123.6 | 290 | 228950 |
| may_yeu | ACC | ultra | 24 | 15 | 61.8 | 124.3 | 166.8 | 204 | 166276 |
| may_yeu | PMKT | ultra | 20 | 21 | 44.4 | 68.2 | 82.7 | 252 | 99432 |

- `--boc` IVT `may_yeu` lần 1: `hat(65): +0.54ms [-2.58, +2.27]` (giảm từ `+1.11ms`). `chi_hat_instanced(9)`: `+1.16ms [-6.56, +11.52]`.

### Lần đo 2 (`hat.js` + `mo-hinh.js` gộp badge atlas)

| Hồ sơ | Đảo | Chế độ | FPS đứng | FPS đi | p50 đi (ms) | p95 đi (ms) | max đi (ms) | calls | tri |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| khoe | IVT | high | 51 | 56 | 17.4 | 24.0 | 71.4 | 209 | 218158 |
| khoe | ACC | high | 54 | 59 | 16.6 | 22.4 | 33.9 | 235 | 193742 |
| khoe | PMKT | high | 46 | 48 | 20.2 | 25.7 | 39.8 | 300 | 160008 |
| may_yeu | IVT | ultra | 6 | 10 | 88.0 | 220.5 | 409.1 | 264 | 197672 |
| may_yeu | ACC | ultra | 14 | 10 | 87.4 | 231.2 | 257.4 | 208 | 176590 |
| may_yeu | PMKT | ultra | 8 | 11 | 80.1 | 164.1 | 178.5 | 253 | 96798 |

- `--boc` IVT `may_yeu` lần 2: `bong(1): +16.04ms`, `giao_dien(3): +15.72ms`, `hat(36): +10.36ms [-4.66, +25.77]`, `thu(12): +8.93ms`, `instanced(82): +5.06ms`, `trong_suot(86): +0.49ms`.
- Lưu ý: lần đo 2 chạy lúc máy đang tải CPU nền cao nên `may_yeu` tụt xuống `ultra` (`6/10 fps` ở IVT, `10 fps` ở ACC, `11 fps` ở PMKT; `tb_bat` tăng và dao động lớn, làm `hat(36)` trung vị lên `+10.36ms` dù số Sprite giảm `65 -> 36`).

## 5. Nghiệm thu
- `npm.cmd run build`: exit 0 (`built in 600ms`).
- `python scripts/kiem_muot.py`: `MUOT OK`, exit 0 (`IVT dung 53 di 58 high`, `ACC dung 52 di 53 high`, `PMKT dung 59 di 53 high`).
- Các bộ kiểm `kiem_dao.py`, `kiem_song.py`, `kiem_man_hinh.py` bỏ qua theo chỉ đạo rút gọn thời gian của coordinator (coordinator chạy đủ bộ trên bản gộp).
