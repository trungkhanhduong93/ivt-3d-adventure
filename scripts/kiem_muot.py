"""Game chạy mượt trên 3 đảo IVT (0,0), ACC (200,0), PMKT (200,-155) ở khung 1856x906: đo thời gian mỗi khung hình
khi đứng yên và khi đi bộ, và hàm JS chạy lâu nhất trong 1,2 giây ngay sau khi dịch chuyển tới đảo (jsmax).
Không ép chế độ đồ hoạ: game dùng chế độ đang lưu trong localStorage.

Chạy: python scripts/kiem_muot.py   In "MUOT OK" và exit 0 khi mọi đảo có jsmax < 120 ms và đi bộ p50 <= 34 ms.
"""
import argparse
import subprocess
import sys

import kiem_do_hoa as k
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--che-do", choices=["smooth", "ultra"])
args = ap.parse_args()

CONG = 4195
DAO = {"IVT": (0, 0), "ACC": (200, 0), "PMKT": (200, -155)}
JS_TOI_DA = 120
DI_P50_TOI_DA = 34
# Bọc requestAnimationFrame để ghi thời gian chạy của từng callback vào window.__cb
BOC_RAF = """(() => { const raf = window.requestAnimationFrame.bind(window); window.__cb = [];
  window.requestAnimationFrame = (f) => raf((t) => { const a = performance.now(); f(t); window.__cb.push(performance.now() - a); }); })()"""
DO = """async (ms) => { const d = []; let t0 = performance.now(), last = t0;
  window.__cb.length = 0;
  await new Promise((r) => { const f = (t) => { d.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
  d.shift(); const cb = window.__cb.splice(0).sort((a, b) => a - b); d.sort((a, b) => a - b);
  const q = (p) => +d[Math.floor(d.length * p)].toFixed(1);
  return {fps: Math.round(1000 * d.length / ms), p50: q(.5), p95: q(.95), max: +d.at(-1).toFixed(1),
          jsmax: cb.length ? +cb.at(-1).toFixed(1) : 0}; }"""
SAU_DICH = """async ([x, z]) => { window.__cb.length = 0; IVTX.teleport(x, z);
  await new Promise((r) => setTimeout(r, 1200));
  const cb = window.__cb.splice(0); return cb.length ? +Math.max(...cb).toFixed(1) : 0; }"""

proc = subprocess.Popen(["node", "node_modules/vite/bin/vite.js", "--port", str(CONG), "--strictPort"], cwd=str(k.ROOT),
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
loi = []
try:
    k.wait_port("127.0.0.1", CONG, timeout=60)
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, channel="chrome")
        pg = b.new_context(viewport={"width": 1856, "height": 906}).new_page()
        pg.add_init_script(BOC_RAF)
        if args.che_do:
            pg.add_init_script(
                f"localStorage.setItem('ivt_perf_mode', '{args.che_do}'); localStorage.setItem('ivt_perf_tay', '1');"
            )
        pg.goto(f"http://127.0.0.1:{CONG}", wait_until="networkidle")
        pg.wait_for_function("() => !!window.IVTX")
        k.enter_game(pg)
        for ten, (x, z) in DAO.items():
            jsmax = pg.evaluate(SAU_DICH, [x, z])
            pg.wait_for_timeout(300)
            dung = pg.evaluate(DO, 3000)
            pg.keyboard.down("w")
            pg.keyboard.down("d")
            di = pg.evaluate(DO, 4000)
            pg.keyboard.up("w")
            pg.keyboard.up("d")
            print(f"{ten:4} dung fps {dung['fps']} p95 {dung['p95']} max {dung['max']} | "
                  f"di fps {di['fps']} p50 {di['p50']} p95 {di['p95']} max {di['max']} | jsmax sau dich {jsmax} | che do {pg.evaluate('() => IVTX.perf()')}")
            if jsmax >= JS_TOI_DA:
                loi.append(f"{ten}: jsmax sau dich {jsmax} ms >= {JS_TOI_DA}")
            if di["p50"] > DI_P50_TOI_DA:
                loi.append(f"{ten}: di bo p50 {di['p50']} ms > {DI_P50_TOI_DA}")
        b.close()
except Exception as e:
    loi.append(f"dung giua chung: {str(e)[:600]}")
finally:
    k.stop_proc(proc)
print("\n".join(["MUOT LOI:"] + loi) if loi else "MUOT OK")
sys.exit(1 if loi else 0)
