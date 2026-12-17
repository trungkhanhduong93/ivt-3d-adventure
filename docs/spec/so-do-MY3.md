# Số đo MY3 — Bản nhẹ cho thần thú đứng xa

Card đồ họa máy đo: `AMD Radeon(TM) 610M` (onboard; có thêm `MuMuPlayer Virtual Display Adapter`).

## 1. Đo trước khi sửa (commit gốc `4648251`)

| Hồ sơ | Đảo | dich_max (ms) | Đứng fps (p95 / max) | Đi fps (p50 / p95 / max) | calls | tri | geo | tex |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| khoe | IVT | 798.4 | 29 (70.6 / 93.6) | 27 (27.4 / 81.3 / 430.7) | 221 | 190102 | 665 | 64 |
| khoe | ACC | 150.0 | 31 (76.0 / 138.9) | 28 (29.4 / 68.0 / 148.5) | 265 | 164408 | 761 | 82 |
| khoe | PMKT | 66.5 | 32 (62.5 / 106.1) | 35 (27.3 / 50.0 / 69.6) | 397 | 122270 | 918 | 105 |
| may_yeu | IVT | 424.2 | 10 (169.4 / 177.4) | 5 (153.9 / 864.3 / 864.3) | 342 | 204114 | 598 | 54 |
| may_yeu | ACC | 280.8 | 19 (104.2 / 110.0) | 15 (62.5 / 114.9 / 140.1) | 263 | 162470 | 746 | 82 |
| may_yeu | PMKT | 119.2 | 9 (157.1 / 197.0) | 13 (71.0 / 118.9 / 157.7) | 375 | 99730 | 915 | 104 |

Bóc nhóm trước (`--boc --ho-so khoe`):
- `IVT` (gốc 34.12ms): tốn nhất `thu(12)` +11.81ms, `bong(1)` +11.20ms, `instanced(70)` +9.99ms.
- `ACC` (gốc 85.77ms): tốn nhất `bong(1)` +62.32ms, `thu(10)` +60.96ms, `instanced(70)` +46.02ms.
- `PMKT` (gốc 150.07ms): tốn nhất `thu(16)` +126.44ms, `instanced(72)` +124.51ms, `bong(1)` +119.35ms.

## 2. Đo sau khi sửa

| Hồ sơ | Đảo | dich_max (ms) | Đứng fps (p95 / max) | Đi fps (p50 / p95 / max) | calls | tri | geo | tex |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| khoe | IVT | 323.7 | 42 (36.1 / 86.7) | 49 (19.1 / 29.8 / 116.2) | 216 | 218962 | 628 | 72 |
| khoe | ACC | 82.2 | 50 (30.3 / 65.5) | 45 (21.3 / 34.4 / 50.2) | 246 | 194092 | 719 | 83 |
| khoe | PMKT | 54.1 | 45 (34.4 / 64.7) | 41 (22.3 / 33.8 / 82.3) | 359 | 169522 | 861 | 106 |
| may_yeu | IVT | 784.0 | 9 (200.0 / 279.5) | 8 (111.9 / 334.7 / 516.4) | 268 | 197386 | 588 | 61 |
| may_yeu | ACC | 141.7 | 19 (113.9 / 121.3) | 14 (64.8 / 139.8 / 210.3) | 202 | 164648 | 707 | 76 |
| may_yeu | PMKT | 76.1 | 14 (115.3 / 200.1) | 10 (103.8 / 173.5 / 177.1) | 262 | 96962 | 863 | 100 |

Ghi chú: lần chạy `khoe` trên chạy ở chế độ tự động `high` (`net 0.7`, trước đó `ultra`), còn `may_yeu` chạy ở `ultra` (IVT ở `may_yeu` dùng `high` ở lần trước, `ultra` ở lần sau). Ở `may_yeu` chạy `ultra`, số `calls` giảm rõ trên cả 3 đảo (`342→268`, `263→202`, `375→262`); `fps` đi bộ dao động nhẹ (`IVT 5→8`, `ACC 15→14`, `PMKT 13→10`).

Bóc nhóm sau (`--boc --ho-so khoe`):
- `IVT` (gốc 21.33ms): tốn nhất `bong(1)` +9.26ms, `instanced(70)` +8.22ms, `thu(12)` +6.94ms.
- `ACC` (gốc 28.27ms): tốn nhất `bong(1)` +12.58ms, `thu(10)` +7.65ms.
- `PMKT` (gốc 28.09ms): tốn nhất `bong(1)` +11.70ms, `instanced(72)` +10.79ms, `thu(16)` +7.90ms.

## 3. Kiểm hộp bao và bằng chứng gần giữ nguyên

- Hộp bao 52 mẫu `DS_THAN_THU` (kèm ca cha lồng scale âm): `maxPct = 0%`, `over1 = []`, `negDiff = 0`.
- `page.evaluate` khi đứng ở ACC `[200, 0]`:
  - Gần (`< 10 m`): `quai_trum-ACC` (`8 m`): `conVisible: true`, `nheVisible: false` (`conMeshes: 61`).
  - Xa (`> 20 m`): `quai_ACC-12-1` (`34.46 m`): `conVisible: false`, `nheVisible: true` (`15` lưới thay vì `28`); `quai_ACC-15-1` (`34.68 m`): `14` thay vì `27`; `quai_ACC-16-1` (`35.03 m`): `14` thay vì `27`; `quai_ACC-11-1` (`36.85 m`): `14` thay vì `29`.

## 4. Nghiệm thu

- `npm.cmd run build`: exit 0 (`dist/index.html 0.94 kB`, `dist/assets/index-P2Xu9kJm.js 0.67 kB`).
- `python scripts/kiem_quai.py`: exit 0 (`Không có lỗi.`).
- `python scripts/kiem_muot.py`: exit 0 (`MUOT OK`, `jsmax`: IVT `83.2 ms`, ACC `37.2 ms`, PMKT `28.4 ms`).
