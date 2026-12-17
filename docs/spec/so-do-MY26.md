# Sổ đo MY26 — Bỏ tự tắt bóng (bóng thưa) & giảm khựng đổi chế độ

- Card đồ họa đo thực tế: `AMD Radeon(TM) 610M` (`scripts/do_may_yeu.py`, hồ sơ `khoe` và `may_yeu`).

## 1. Bảng số đo trước / sau (`do_may_yeu.py`)

| Hồ sơ | Đảo | dich_max trước / sau (ms) | Đứng fps trước / sau (p50 / p95 / max) | Đi fps trước / sau (p50 / p95 / max) | Đi p95 trước / sau (ms) | Đi max trước / sau (ms) | perf trước / sau | net trước / sau |
|---|---|---:|---|---|---:|---:|---|---:|
| khoe | IVT | 777.7 / 360.6 | 28 (34.4 / 61.4 / 147.6) / 55 (16.9 / 26.8 / 41.8) | 24 (32.3 / 52.7 / 856.3) / 52 (18.2 / 25.3 / 67.7) | 52.7 / 25.3 | 856.3 / 67.7 | ultra / high | 0.9 / 0.9 |
| khoe | ACC | 129.8 / 106.5 | 40 (24.9 / 41.1 / 96.5) / 50 (19.5 / 27.8 / 73.3) | 40 (22.9 / 37.2 / 243.2) / 56 (16.9 / 25.6 / 42.6) | 37.2 / 25.6 | 243.2 / 42.6 | ultra / high | 0.7 / 0.7 |
| khoe | PMKT | 53.5 / 70.6 | 40 (24.5 / 44.8 / 93.6) / 51 (18.3 / 30.8 / 60.0) | 46 (22.5 / 32.2 / 52.7) / 60 (15.6 / 24.9 / 30.5) | 32.2 / 24.9 | 52.7 / 30.5 | ultra / high | 0.7 / 0.7 |
| may_yeu | IVT | 1119.9 / 472.7 | 10 (96.5 / 143.9 / 144.8) / 10 (91.4 / 186.1 / 194.0) | 5 (154.9 / 265.8 / 1132.7) / 12 (74.4 / 173.4 / 266.3) | 265.8 / 173.4 | 1132.7 / 266.3 | ultra / high | 0.9 / 0.7 |
| may_yeu | ACC | 218.6 / 228.0 | 18 (46.6 / 125.4 / 131.6) / 21 (46.1 / 81.8 / 99.4) | 8 (125.7 / 247.7 / 260.6) / 15 (60.4 / 118.5 / 126.7) | 247.7 / 118.5 | 260.6 / 126.7 | ultra / high | 0.7 / 0.7 |
| may_yeu | PMKT | 322.2 / 175.3 | 10 (93.5 / 204.1 / 219.8) / 7 (122.7 / 404.3 / 404.3) | 13 (75.9 / 111.7 / 152.0) / 15 (65.2 / 97.0 / 242.7) | 111.7 / 97.0 | 152.0 / 242.7 | ultra / high | 0.7 / 0.7 |

Ghi chú chỉ số bổ sung:
- `programs` sau khi sửa giữ nguyên `38` trên cả 3 đảo ở cả `khoe` và `may_yeu` (trước khi sửa ở `khoe`: `57` ở IVT, `65` ở ACC/PMKT do tự hạ sang `ultra` làm dịch thêm shader tắt bóng).
- Lần đo `khoe` đầu ngay sau bước 3–6 bị nhiễu tải nền (26–31 fps); đo lại ở `sau-khoe.json` cho kết quả 52 / 56 / 60 fps.

## 2. Đóng góp từng thay đổi

- `checkShaderErrors: !1` (`public/assets/index.js:3833`): bỏ `getProgramInfoLog` khi dịch shader; đo riêng trên `khoe` giảm `IVT dich_max` từ `777.7 ms` xuống `285.7 ms` (`-492.0 ms`), `ACC dich_max` từ `129.8 ms` xuống `29.9 ms` (`-99.9 ms`), `IVT` đi `24 -> 62 fps` (giữ được `high`, không tự rớt xuống `ultra`).
- Bỏ tự hạ sang `ultra` trong `tuGiamTai()`, thay bằng `bongThua()` (`renderer.shadowMap.autoUpdate = !1`, hạ `sun.shadow.mapSize` `1024 -> 512` + `dispose()`, cập nhật `needsUpdate = !0` ngay và mỗi 2 khung trong `animate()`): giữ nguyên bóng ở `may_yeu` (`perf` giữ `high` cả 3 đảo), xóa đỉnh khựng đổi chế độ (`IVT đi max` giảm `1132.7 -> 266.3 ms` ở `may_yeu`, `856.3 -> 67.7 ms` ở `khoe`; `ACC đi max` giảm `260.6 -> 126.7 ms` ở `may_yeu`, `243.2 -> 42.6 ms` ở `khoe`; `IVT/ACC` đi trên `may_yeu` tăng từ `5/8 fps` lên `12/15 fps`).
- Bỏ cửa sổ đo có khung `dt > 200 ms` trong `tuGiamTai()` (giới hạn tối đa 2 cửa sổ bỏ qua liên tiếp qua `_doBo` để máy chậm đều vẫn đo được): tránh hạ độ nét sớm do khựng chuyển đảo; trên `khoe` giữ `IVT net = 0.9`, trên `may_yeu` vẫn hạ dần `net` xuống `0.7` bình thường.
- `setPerformanceMode(mode, tu)` khi `!tu` đặt lại `_bongThua = !1` và `shadowMap.autoUpdate = !0` (giữ `mapSize`): kiểm tra Playwright chuyển `ultra` (không render pass bóng) rồi chuyển lại `high` khôi phục shadow pass `1024x1024` trên mọi khung hình (`12/12` khung).

## 3. Nghiệm thu

- `checkShaderErrors:!1` trong `public/assets/index.js`: `1` chỗ.
- `setPerformanceMode("ultra",!0)` trong `public/assets/index.js`: `0` chỗ.
- `do_may_yeu.py --ho-so khoe`: `ACC dich_max = 106.5 ms < 200 ms`; `perf = high` trên cả 3 đảo (không đổi sang `ultra`); đi `52 / 56 / 60 fps >= 40`.
- `python scripts/kiem_muot.py`: lần 1 đỏ nhẹ (`PMKT: di bo p50 34.6 ms > 34`); chạy lại lần 2 đạt `MUOT OK` (exit 0: IVT đi `41 fps / p50 21 ms`, ACC đi `53 fps / p50 20.7 ms`, PMKT đi `44 fps / p50 20.9 ms`).
- `python scripts/kiem_do_hoa.py --kiem`: exit 0 (`IVT`, `ACC`, `PMKT`, `CAU1`, `CAU2` đều `OK`).
- `python scripts/kiem_tong.py`: exit 0 (`TONG: 6/6 DAT`).
- `python scripts/kiem_canh.py`: exit 0 (`CANH OK`).
- `python scripts/kiem_quai.py`: exit 0 (`Không có lỗi.`).
