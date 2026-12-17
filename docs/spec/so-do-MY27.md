# Sổ đo MY27 — Giảm khựng lần đầu sang đảo IVT (`dich_max < 200 ms`, hồ sơ `khoe`)

- Nhánh: `trungkhanhduong93/my27-ivt` (worktree `my27-ivt`).
- Card đồ họa đo thực tế: `AMD Radeon(TM) 610M` (máy dev).
- Chú ý: không sửa `public/assets/index.js` (worker khác đang giữ).

## 1. Đo mốc trước khi sửa (`do_may_yeu.py --ho-so khoe`, 3 lần)

| Lần | IVT `dich_max` (ms) | IVT đứng / đi (fps) | IVT calls / tri / geo / tex | IVT perf / net | ACC `dich_max` (ms) | ACC đứng / đi (fps) | PMKT `dich_max` (ms) | PMKT đứng / đi (fps) |
|---:|---:|---|---|---|---:|---|---:|---|
| 1 | 359.9 | 50 / 47 | 187 / 219332 / 578 / 64 | high / 0.8 | 48.8 | 57 / 67 | 45.0 | 50 / 55 |
| 2 | 370.0 | 58 / 62 | 177 / 218492 / 580 / 64 | high / 0.9 | 63.1 | 48 / 63 | 43.5 | 56 / 54 |
| 3 | 410.9 | 61 / 57 | 173 / 218296 / 570 / 62 | high / 0.95 | 107.2 | 46 / 54 | 41.6 | 57 / 62 |
| **Trung vị** | **370.0** | **58 / 57** | — | — | **63.1** | **48 / 63** | **43.5** | **56 / 54** |

## 2. Truy vết CDP (`Tracing` + `Profiler`) quanh `SAU_DICH` tới IVT (`khoe`)

Đo bằng trình duyệt Chrome mới (`headless=True`, `1856x906`, `cpu=1`), mô phỏng đúng luồng `do_may_yeu.py`: `enter_game` -> `IVTX.teleport(0, 0)` -> đo 2.000 ms (`dich_max = 613.0 ms` ở lần Tracing+Profiler, `515.7 ms` và `758.0 ms` ở 2 lần Tracing bổ sung).

5 thủ phạm hàng đầu trong cửa sổ `SAU_DICH` (`0..2000 ms`):

1. **`RasterDecoderImpl::DoEndRasterCHROMIUM::Flush` (`GPUTask` trên `CrGpuMain` từ `RendererRasterWorker` và `RendererMainThread`) — `268.9–728.8 ms`**
   - Lần Tracing 1 (`dich_max = 613.0 ms`): `RendererRasterWorker` flush lúc `t=48.7 ms` hết `597.3 ms`, làm `CrRendererMain` mất `BeginMainFrame` tới `t=673.1 ms`.
   - Lần Tracing 2 (`dich_max = 515.7 ms`): `RendererMainThread` flush lúc `t=36.8 ms` (`229.9 ms`) + `RendererRasterWorker` flush lúc `t=274.8 ms` (`331.4 ms`).
   - Lần Tracing 3 (`dich_max = 758.0 ms`): `RendererRasterWorker` flush lúc `t=37.9 ms` (`728.8 ms`).
   - Đo đối chứng trên trình duyệt mới: giữ nguyên WebGL `#world` (228 draw calls), ẩn toàn bộ overlay DOM (`.game-shell > *:not(#world), .ivtx-hud`), `dich_max IVT` giảm còn `50.3, 49.2, 21.9 ms` (trung vị **`49.2 ms`**). Ẩn riêng `#hud`: `224.1, 168.6, 36.2 ms` (trung vị `168.6 ms`). Bỏ riêng `backdrop-filter`: giảm từ `790.9 ms` xuống `443.9 ms` (đo 1 lần).
2. **`_projStations()` / `Ls()` / `cc()` (`public/assets/index.js:5965-6049`, `public/assets/index.css:3816-3838, 4461-4471, 4654-4690, 4744-4747, 5326-5346`) — `UpdateLayoutTree` (`3.5–3.75 ms`, 81 phần tử) + `Layout` (`7.5–17.54 ms`, 71–77 `dirtyObjects`) + kích hoạt `Flush` ở mục 1**
   - Khi `IVTX.teleport(0, 0)` (`index.js:3982-3988`) chạy, `Ls()` bật hiển thị hàng loạt `.world-label` (`hidden=false`, `display=""`, `style.transform`); `cc()` đọc `n.offsetWidth` (forced synchronous reflow trên `#area-label`), gỡ rồi thêm lại class `.arrive` kèm `backdrop-filter: blur(8px)`.
   - Ngay cả khi đợi 3 giây sau `enter_game` mới gọi `IVTX.teleport(0, 0)`, vẫn dính `Layout` (`71 dirtyObjects`, `7.5 ms`) và `DoEndRasterCHROMIUM::Flush` (`268.9 ms`, `dich_max = 272.3 ms`). Lần teleport thứ 2 cùng tiến trình Chrome chỉ còn `69.2 ms` (GPU/Skia đã giữ cache raster).
3. **`tuGiamTai()` -> `setPixelRatio()` -> `Vm.setSize` (`public/assets/index.js:4093-4121`, `3833`) — `17.14 ms` JS self-time (cộng `Ls` `17.93 ms` self-time)**
   - Chu kỳ 2s của `tuGiamTai()` hạ `_pr` nếu `fps < 50`, gọi `setPixelRatio` -> `Vm.setSize` resize WebGL buffer ngay trong `SAU_DICH`.
4. **`WebGLRenderer.render` & `WebGLShadowMap.renderObject` (`uc`, `Zr`, `y`, `Vm.renderBufferDirect`, `updateMatrixWorld`, `a` trong `public/assets/index.js:2, 41, 3809, 3833`)**
   - Self-time trong 2s `SAU_DICH`: `Zr` `27.14–71.54 ms`, `uc` `45.66–46.39 ms`, `y` `19.92–53.03 ms`, `updateMatrixWorld` `50.39 ms`, `Vm.renderBufferDirect` `27.35–35.52 ms`, `a` (`WebGLAttributes.update`) `29.69–33.75 ms`, cộng `GLES2::GetGLError` / `WaitForGetOffset` `38.2 ms` sau flush GPU.
5. **Kiểm tra nghi chính `public/ext/quai/tren-dao.js` (`lamAmThu` dòng 209-259, `dungCon` dòng 289-331, hàng chờ dòng 388-402) và `public/ext/dao/ivt/*.js`**
   - Hook `IVTX.dichVat` từ lúc nạp trang đến hết `SAU_DICH` cho thấy `lamAmThu(false)` xong ở `t=9444.7 ms` (trước `sau_dich_start` `t=10106.6 ms`; trong đó `than_thu_dat-D-1` tốn `1003.3 ms` khi còn ở màn chào).
   - Trong toàn bộ 2.000 ms `SAU_DICH`, `geometries` (`490->490`), `textures` (`49->49`), `programs` (`38->38`) giữ nguyên, `dungCon()` chưa chạy vì `CHO_KHI_SANG_DAO = 2` giây.
   - Sau 2 giây (`t=2082..2253 ms`), các khung dựng thú thường trên hồ sơ `khoe` chỉ tốn `30.3–61.4 ms/khung` (5 khung liên tiếp khi thử nghiệm, đều `< 200 ms`).
   - Toàn cảnh đảo IVT (`public/ext/dao/ivt/*.js`, 228 draw calls / 219.526 tam giác) khi ẩn overlay DOM chạy ở trung vị `49.2 ms` -> không phải nguồn gây khựng `> 200 ms`.

## 3. Chẩn đoán & Đề xuất sửa cho `public/assets/index.js` và `public/assets/index.css` (bước 6, KHÔNG sửa trong nhánh này)

Vì thủ phạm gây `dich_max IVT > 200 ms` nằm ngoài phạm vi quyền sửa (`index.js` đang do worker khác giữ, `index.css` nằm ngoài ownership), chưa sửa `tren-dao.js` hay `dao/ivt/*.js`. Đề xuất cho nhánh giữ `index.js` / `index.css`:

1. **`public/assets/index.js:6049` (`cc()`) và `public/assets/index.css:3816-3838, 4461-4471, 4654-4690, 4744-4747, 5326-5346`**:
   - Bỏ `n.offsetWidth` forced reflow trong `cc()` (dùng `requestAnimationFrame` hoặc toggle 2 class luân phiên nếu cần chạy lại `arrive`).
   - Giảm hoặc tắt `backdrop-filter: blur(8px)` trên `#area-label`, `.player-card`, `.quest-card`, `.toast` (hoặc chuyển sang nền bán trong suốt không blur trên máy chưa warm GPU), đồng thời dùng `content-visibility` / dựng sẵn lớp trước khi vào `playing` để `DoEndRasterCHROMIUM::Flush` không dồn vào khung `teleport` đầu tiên.
2. **`public/assets/index.js:5965-6048` (`Ls()`, `_projStations()`)**:
   - Đổi ẩn/hiện `.world-label` từ gán `i.hidden = !0/!1` + `i.style.display = "none"/""` (gây `UpdateLayoutTree` 81 phần tử + `Layout` 71–77 `dirtyObjects` mỗi lần dịch chuyển) sang bật tắt `opacity: 0; pointer-events: none` / `visibility: hidden` kèm `contain: layout style` trên `.world-label` để không kích hoạt reflow toàn danh sách nhãn.
3. **`public/assets/index.js:4093-4121` (`tuGiamTai()`)**:
   - Không gọi `setPixelRatio` -> `Vm.setSize` trong 2–3 giây đầu ngay sau `teleport` hoặc sau khi vào game (`playing`) để tránh resize WebGL buffer trùng với khung chuyển cảnh.

## 2. Kết quả dò (dừng ở phút 77, chưa sửa code)

- Mốc đo trên 9bf65fd, chưa có a8fa967 (MY26) và các commit sau.
- Ẩn cả cụm giao diện trên màn hình (`#hud`, 4 con đầu, `#milo-label`) thì lần đầu sang IVT còn dưới 105 ms, đạt đích 200 ms.
- Chỗ tốn nằm ở phần vẽ giao diện (GPU raster `DoEndRasterCHROMIUM::Flush` sau `UpdateLayoutTree`), không ở dựng thú trong `tren-dao.js`.
- Ẩn riêng `.hud-left` hoặc `#minimap` chưa đủ; còn nghi `backdrop-filter`, `box-shadow` trong cụm HUD.
- Script dò để ở thư mục tạm của phiên (bisect_minimap_hudleft.py, bisect_exact.py, trace_both.py), không đưa vào repo.
- Việc sau: tìm đúng thuộc tính CSS của HUD làm raster chậm lúc sang đảo (thử bỏ `backdrop-filter` từng lớp), đo lại 3 lần hồ sơ khoe.
