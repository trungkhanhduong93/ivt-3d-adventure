# Sổ đo MY25 — Lõi JS & shader khi sang đảo

- Card đồ họa đo thực tế: `ANGLE (AMD, AMD Radeon(TM) 610M (0x00001506) Direct3D11 vs_5_0 ps_5_0, D3D11)`.

## 1. Đo trước khi sửa (`do_may_yeu.py`)

| Hồ sơ | Đảo | dich_max (ms) | Đứng fps (p50 / p95 / max) | Đi fps (p50 / p95 / max) | calls | tri | perf | net |
|---|---|---:|---|---|---:|---:|---|---:|
| khoe | IVT | 519.0 | 44 (23.1 / 31.2 / 41.1) | 51 (18.3 / 28.9 / 87.4) | 235 | 219150 | high | 0.7 |
| khoe | ACC | 35.7 | 57 (17.4 / 24.2 / 28.5) | 56 (16.8 / 24.4 / 45.7) | 334 | 195586 | high | 0.7 |
| khoe | PMKT | 51.5 | 47 (20.1 / 26.6 / 42.2) | 55 (17.8 / 23.2 / 39.7) | 413 | 161260 | high | 0.7 |
| may_yeu | IVT | 394.5 | 12 (80.0 / 117.7 / 154.6) | 10 (84.3 / 107.3 / 596.3) | 295 | 197536 | ultra | 0.9 |
| may_yeu | ACC | 161.3 | 22 (41.9 / 72.9 / 79.6) | 19 (53.9 / 90.1 / 106.0) | 249 | 111084 | ultra | 0.7 |
| may_yeu | PMKT | 101.4 | 11 (81.7 / 229.8 / 239.6) | 15 (61.8 / 103.8 / 139.8) | 361 | 96528 | ultra | 0.7 |

Ghi chú quan sát về `tuGiamTai()` khi không đặt `ivt_perf_tay`:
- Trên máy đo (>= 8 GB RAM, >= 8 nhân), `index.js:3838` mặc định chọn chế độ `"high"` cho cả `may_yeu` (do `navigator.deviceMemory` và `hardwareConcurrency` không bị CDP CPU throttle làm giảm).
- Trong khi chạy `do_may_yeu.py --ho-so may_yeu` (không đặt `ivt_perf_tay`), `tuGiamTai()` hạ dần `_pr` rồi gọi `setPerformanceMode("ultra", true)` ngay giữa lúc đo ở IVT, làm `net` tụt từ `0.9` xuống `0.7`, duyệt toàn scene đặt `material.needsUpdate = true` rồi gọi đồng bộ `dichTruoc()` + kích `lamAmThu(true)` dịch lại 32+ shader programs — tạo đỉnh khựng `596.3 ms` khi đi ở IVT và `286.3 ms` ở ACC.

## 2. Truy vết CDP quanh `SAU_DICH` tới IVT (trước khi sửa)

- `khoe` (`dich_max` 306.6–487.6 ms trong script đo): `compileShader` giữ nguyên `78`, `linkProgram` giữ nguyên `39`. 5 thủ phạm hàng đầu:
  1. `RasterDecoderImpl::DoEndRasterCHROMIUM::Flush` (`GPUTask` 256.3–491.2 ms trên tiến trình GPU/Raster) + `UpdateLayoutTree` (247.0 ms ở `khoe`, 605.7 ms ở `may_yeu`) + `Layout` (97.3 ms ở `may_yeu`): `onFrame` vừa đổi `--zoom-alpha` trên `document.documentElement` (`:root`) vừa ghi style/DOM ở `_projStations`/`Ls`, rồi `sc()` -> `Jl(minimap-canvas)` đọc `clientWidth`/`clientHeight` gây forced synchronous reflow + tái raster các lớp `backdrop-filter`.
  2. `tuGiamTai()` -> `Vm.setPixelRatio` -> `Vm.setSize` (42.8 ms ngay trong `SAU_DICH` ở `khoe`), và `setPerformanceMode("ultra", true)` -> `dichTruoc()` đồng bộ trên `may_yeu`.
  3. `IVTX.dichVat(nhom)` khi quái IVT (`quai_IVT-4-1`, `3-1`, `4-2`, `1-1`) hiện lần đầu (94.2–112.2 ms/con trên `may_yeu`): đẩy thêm 19–28 geometry + 3–4 CanvasTexture (`bufferData` 74–107 lần).
  4. `Zr` (`WebGLRenderer.projectObject`: 77.3 ms `khoe`, 61.3 ms `may_yeu`) + `Object3D.updateMatrixWorld` (74.3 ms `khoe`, 65.1 ms `may_yeu`).
  5. `uc` (`setProgram`/upload uniforms: 51.4 ms `khoe`, 78.1 ms `may_yeu`) + `WebGLShadowMap.renderObject` (`y`: 56.7 ms `khoe`, 49.5 ms `may_yeu`).

## 3. Profiler khi đi bộ 4 giây ở mỗi đảo (`may_yeu`, CPU throttle 4x, trước khi sửa)

Ngoài thời gian `(program)` (C++/Blink `UpdateLayoutTree` + `Layout` + `Paint` + driver WebGL: 52.5 ms/khung ở IVT, 29.3 ms/khung ở ACC, 30.4 ms/khung ở PMKT), top 10 hàm tốn self-time nhất mỗi khung:

### IVT (`41 khung`, `11 fps`, `max 139.5 ms`, `perf high->high`)
1. `uc` (`public/assets/index.js:3833`): 3.82 ms/khung (156.5 ms)
2. `updateMatrixWorld` (`public/assets/index.js:2`): 3.71 ms/khung (152.2 ms)
3. `y` (`WebGLShadowMap.renderObject`, `public/assets/index.js:3809`): 3.71 ms/khung (152.0 ms)
4. `bindVertexArray` (native): 3.56 ms/khung (145.8 ms)
5. `a` (`WebGLAttributes.update`, `public/assets/index.js:41`): 2.96 ms/khung (121.3 ms)
6. `uniformMatrix4fv` (native): 2.90 ms/khung (119.0 ms)
7. `Vm.renderBufferDirect` (`public/assets/index.js:3833`): 2.75 ms/khung (112.7 ms)
8. `Zr` (`WebGLRenderer.projectObject`, `public/assets/index.js:3833`): 2.71 ms/khung (111.1 ms)
9. `get clientWidth` (`Jl@4680 <- sc@5958 <- onFrame@6046`): 2.67 ms/khung (109.6 ms)
10. `multiplyMatrices` (`public/assets/index.js:2`): 1.94 ms/khung (79.7 ms) *(kế tiếp: `Ls@5958` 1.87 ms/khung)*

### ACC (`42 khung`, `12 fps`, `max 166.6 ms`, `perf high->ultra` giữa chừng)
1. `p` (`WebGLPrograms.getParameters`, `public/assets/index.js:3781`): 5.03 ms/khung (211.3 ms)
2. `getProgramInfoLog` (native, từ `setPerformanceMode -> dichTruoc`): 4.21 ms/khung (177.0 ms)
3. `ur` (`setProgram`, `public/assets/index.js:3833`): 3.62 ms/khung (151.9 ms)
4. `updateMatrixWorld` (`public/assets/index.js:2`): 3.38 ms/khung (142.0 ms)
5. `uc` (`public/assets/index.js:3833`): 2.67 ms/khung (112.3 ms)
6. `Vm.renderBufferDirect` (`public/assets/index.js:3833`): 2.17 ms/khung (91.1 ms)
7. `Zr` (`public/assets/index.js:3833`): 1.93 ms/khung (81.3 ms)
8. `d` (`getProgramCacheKey`, `public/assets/index.js:3781`): 1.64 ms/khung (68.7 ms)
9. `bindVertexArray` (native): 1.53 ms/khung (64.1 ms)
10. `get clientWidth` (`Jl@4680 <- sc@5958`): 1.41 ms/khung (59.1 ms)

### PMKT (`44 khung`, `11 fps`, `max 184.0 ms`, `perf ultra->ultra`)
1. `uc` (`public/assets/index.js:3833`): 4.76 ms/khung (209.5 ms)
2. `updateMatrixWorld` (`public/assets/index.js:2`): 4.59 ms/khung (201.8 ms)
3. `p` (`WebGLPrograms.getParameters`, `public/assets/index.js:3781`): 3.47 ms/khung (152.5 ms)
4. `Vm.renderBufferDirect` (`public/assets/index.js:3833`): 3.20 ms/khung (140.8 ms)
5. `Zr` (`public/assets/index.js:3833`): 3.19 ms/khung (140.5 ms)
6. `get clientWidth` (`Jl@4680` & `hud.js:204` `<- sc@5958`): 3.15 ms/khung (138.4 ms)
7. `ur` (`setProgram`, `public/assets/index.js:3833`): 2.56 ms/khung (112.5 ms)
8. `bindVertexArray` (native): 2.47 ms/khung (108.8 ms)
9. `uniformMatrix4fv` (native): 1.80 ms/khung (79.0 ms)
10. `multiplyMatrices` (`public/assets/index.js:2`): 1.64 ms/khung (72.1 ms)

### Hàm tốn ở file worker khác đang giữ (chỉ ghi nhận, không sửa)
- `public/ext/man-hinh/hud.js:204`: hàm `onMinimap` đọc `canvas.clientWidth`, `canvas.clientHeight` mỗi lần `sc()` vẽ lại minimap (~1–2 ms/khung khi bị reflow sau ghi DOM).
- `public/ext/dao/pmkt/thap-phep.js:803`, `public/ext/dao/pmkt/cong-trinh-b.js:266,285`, `public/ext/dao/pmkt/nang-luong.js:53`, `public/ext/quai/than-thu/mau-chung.js:35,701`, `public/ext/quai/than-thu/mau-lua.js:605,643`: vật liệu `transparent: true, side: DoubleSide` chưa đặt `forceSinglePass: true` làm Three.js vẽ 2 pass và gán `needsUpdate = true` mỗi khung -> `p`/`ur` tốn ~6.0 ms/khung ở PMKT.
- `public/ext/quai/tren-dao.js:291`: gọi `ivtx.dichVat(nhom)` khi quái xuất hiện trên đảo, làm khựng 94–112 ms/con trên `may_yeu`.

## 4. Thay đổi đã làm trong `public/assets/index.js`

- Thêm `programs` vào `IVTX.info()` (kiểm `programs.length`: trước/sau khi teleport sang IVT giữ nguyên `36 -> 36`, `compileShader` giữ `72 -> 72`, `linkProgram` giữ `36 -> 36`).
- Bỏ vẽ 2 pass cho vật liệu `AdditiveBlending` (`nt`/`eo`) và thêm `forceSinglePass: true` cho biển `sign`.
- Gộp `ripples` (60 mesh -> 1 `InstancedMesh`, chỉ cập nhật khi camera gần cầu) và mỗi đám mây (`decorate`: 4 sphere -> 1 mesh dùng chung 1 geometry); đóng băng `matrixAutoUpdate`/`matrixWorldAutoUpdate` cho các vật tĩnh trong cảnh gốc; cache `_miloBeacon`, `_bridgeAnim`, `_vOne`.
- Trong `setPerformanceMode`: chỉ đánh dấu `needsUpdate` ở vật liệu `receiveShadow` cần đổi khi trạng thái bóng thực sự đổi (`high`/`smooth` <-> `ultra`), không gọi `dichTruoc()` đồng bộ khi `tuGiamTai` tự hạ (`tu === true`).
- Tắt forced reflow & giảm `UpdateLayoutTree`: chuyển `--zoom-alpha`/`--zoom-pe` khỏi `:root` sang `#area-label` và `.world-label`; cache kích thước `Jl(i)` bằng `ResizeObserver` và đưa `sc()` lên trước khi ghi DOM trong `onFrame`; cache `_vis`/`_lastTf`/`_interactEl`/`_lastInteractHtml` trong `Ls`, `_projStations`, `onFrame`.
- Cache nền tĩnh bản đồ minimap `_getMapBg()` (`1000x840`, gọi `getImageData(0,0,1,1)` và pre-warm lúc mở game) thay cho vẽ 3.320 `arc()` mỗi 6 khung trong `Ql`; vẽ `!` Milo bằng vector trên minimap thay cho gán `i.font`.

## 5. Đo sau khi sửa và bảng trước / sau

- Kiểm `renderer.info.programs.length` (trong `prof_after1.json`): IVT `36 -> 36` ở cả `khoe` và `may_yeu`.
- `python scripts/kiem_muot.py`: **MUOT OK** (exit 0) — IVT `dung 55fps / di 48fps`, ACC `dung 54fps / di 53fps`, PMKT `dung 49fps / di 61fps` (`che do high`).
- Bảng `do_may_yeu.py --ho-so may_yeu` trước / sau (chưa đo lại `khoe` sau đợt sửa `Ql` vector cuối cùng theo chỉ đạo rút gọn 12 phút; `khoe` ở đợt sửa 1 đạt IVT `dich_max 338.4 ms`, đứng `61 fps`, đi `51 fps`, đợt 2 `676.7 ms`):

| Hồ sơ | Đảo | dich_max trước / sau (ms) | Đứng fps trước / sau | Đi fps trước / sau | Đi p95 trước / sau (ms) | Đi max trước / sau (ms) | calls trước / sau | tri trước / sau | perf trước / sau |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| may_yeu | IVT | 394.5 / 297.2 | 12 / 14 | 10 / 16 | 107.3 / 72.1 | 596.3 / 82.0 | 295 / 240 | 197536 / 223234 | ultra / high |
| may_yeu | ACC | 161.3 / 600.3 | 22 / 25 | 19 / 18 | 90.1 / 111.2 | 106.0 / 122.5 | 249 / 247 | 111084 / 109708 | ultra / ultra |
| may_yeu | PMKT | 101.4 / 295.5 | 11 / 13 | 15 / 11 | 103.8 / 173.6 | 139.8 / 196.7 | 361 / 358 | 96528 / 95788 | ultra / ultra |

Ghi chú còn tồn:
- `dich_max` IVT trên `may_yeu` (297.2 ms) vẫn chưa đạt < 200 ms; `ACC dich_max` tăng lên 600.3 ms do `tuGiamTai()` đổi từ `high` sang `ultra` ngay lúc sang ACC.
- `fps` đi `may_yeu` (16 / 18 / 11 fps) chưa đạt đích 40 fps vì chi phí lớn còn nằm ở render/shader trên GPU yếu, `DoubleSide` transparent của `dao/` + `quai/`, và `dichVat` ở `tren-dao.js`.

