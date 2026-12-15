"""Người chơi mới (cầu Milo 0/6) đi bộ qua sông tới cột mốc ngày 4; HUD điện thoại không đè nhau.

Chạy: python scripts/kiem_song.py   In "SONG OK" và exit 0 khi đạt.
"""
import subprocess
import sys

import kiem_do_hoa as k
from playwright.sync_api import sync_playwright

CONG = 4199
DE_NHAU = """() => {
  const ds = ['#quest-card', '#joystick', '#jump', '.ivtx-hud-info', '.ivtx-hud-actions', '#minimap-canvas',
    '#area-label', '.toolbar', '.player-card']
    .map((s) => [s, document.querySelector(s)?.getBoundingClientRect()]).filter(([, r]) => r && r.width);
  const loi = [];
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
    const a = ds[i][1], b = ds[j][1];
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (x > 2 && y > 2) loi.push(`${ds[i][0]} de ${ds[j][0]} ${Math.round(x)}x${Math.round(y)}`);
  }
  return loi;
}"""


def vao(b, w, h):
    m = w < 1000
    pg = b.new_context(viewport={"width": w, "height": h}, has_touch=m, is_mobile=m).new_page()
    pg.goto(f"http://127.0.0.1:{CONG}", wait_until="networkidle")
    pg.wait_for_function("() => !!window.IVTX")
    k.enter_game(pg)
    return pg


npx = "npx.cmd" if sys.platform == "win32" else "npx"
proc = subprocess.Popen([npx, "vite", "--port", str(CONG), "--strictPort"], cwd=str(k.ROOT),
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
loi = []
try:
    k.wait_port("127.0.0.1", CONG)
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, channel="chrome")
        pg = vao(b, 1280, 720)
        for ten, tu, moc, dich in [("sang dong", (-6, 10), 4, (17, 10)), ("ve tay", (17, 6), 3, (-6, 16))]:
            pg.evaluate("([x, z]) => IVTX.teleport(x, z)", list(tu))
            pg.evaluate("(n) => document.getElementById(`ivtx-st-moc-IVT-${n}`).click()", moc)
            try:
                pg.wait_for_function("([x, z]) => Math.hypot(IVTX.player.position.x - x, IVTX.player.position.z - z) < 4",
                                     arg=list(dich), timeout=20000)
            except Exception:
                loi.append(f"{ten}: dung o {pg.evaluate('() => IVTX.player.position.toArray().map((v) => +v.toFixed(1))')}")
        for w, h in [(1280, 720), (844, 390), (667, 375), (390, 844)]:
            q = pg if w == 1280 else vao(b, w, h)
            for x, z in [(-10, 0), (138, 0)]:
                q.evaluate("""([x, z]) => { const s = IVTX.save.get() || {}; s.canh_dao_ACC = true; IVTX.save.set(s); IVTX.teleport(x, z); }""", [x, z])
                q.wait_for_timeout(700)
                loi += [f"{w}x{h} tai {x}: {d}" for d in q.evaluate(DE_NHAU)]
        b.close()
finally:
    k.stop_proc(proc)
print("\n".join(["SONG LOI:"] + loi) if loi else "SONG OK")
sys.exit(1 if loi else 0)
