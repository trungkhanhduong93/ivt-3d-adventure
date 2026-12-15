"""Người chơi mới (cầu Milo 0/6) đi bộ qua sông tới cột mốc ngày 4; trả lời Milo thì cầu thật thay ván tạm;
HUD điện thoại không đè nhau, kể cả khi mở thẻ nhiệm vụ.

Chạy: python scripts/kiem_song.py   In "SONG OK" và exit 0 khi đạt.
"""
import subprocess
import sys

import kiem_do_hoa as k
from playwright.sync_api import sync_playwright

CONG = 4199
DE_NHAU = """() => {
  const ds = ['#quest-card', '#joystick', '#jump', '.ivtx-hud-info', '.ivtx-hud-actions', '#minimap-canvas',
    '#area-label', '.toolbar', '.player-card', '.toast', '#mobile-zoom-controls', '.quest-card.expanded .quest-card-content']
    .map((s) => [s, document.querySelector(s)])
    .filter(([, e]) => e && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.05)
    .map(([s, e]) => [s, e.getBoundingClientRect()]).filter(([, r]) => r.width);
  const loi = [];
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
    const a = ds[i][1], b = ds[j][1];
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    const the = ds[i][0] === '#quest-card' && ds[j][0].startsWith('.quest-card.expanded');
    if (!the && x > 2 && y > 2) loi.push(`${ds[i][0]} de ${ds[j][0]} ${Math.round(x)}x${Math.round(y)}`);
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


VAN = "() => { let n = 0; IVTX.scene.traverse((o) => { if (o.name === 'van-tam' && o.visible) n++; }); return n; }"
TU_DO = "() => document.elementFromPoint(...(({x, y, width: w, height: h}) => [x + w / 2, y + h / 2])(document.querySelector('%s').getBoundingClientRect()))?.closest('%s') != null"


def tra_loi(pg, toi_da=40):
    """Trả lời hết câu trong hộp thoại đang mở. Câu cầu phải đúng ngay lần đầu mới qua, nên nhớ đáp án đúng."""
    dung = {}
    for _ in range(toi_da):
        o = pg.locator("#dialog button.answer")
        if not pg.evaluate("() => document.getElementById('dialog').open") or not o.count():
            return
        de = pg.locator("#dialog h2").inner_text()
        chu = [t.strip()[1:].strip() for t in o.all_inner_texts()]
        thu_tu = sorted(range(len(chu)), key=lambda i: chu[i] != dung.get(de))
        for i in thu_tu:
            if o.nth(i).is_enabled():
                o.nth(i).click()
                pg.wait_for_timeout(120)
            if pg.locator("#next-question").is_visible():
                dung[de] = chu[i]
                break
        else:
            raise RuntimeError("bam het dap an ma khong qua cau: " + pg.locator("#dialog").inner_text()[:120])
        pg.locator("#next-question").click()
        pg.wait_for_timeout(200)


def milo(pg):
    """Làm 4 trạm bờ tây, ghép đủ 6 nhịp cầu, mỗi nhịp bớt một ván tạm."""
    for x, z in [(-4, -7.5), (-36.5, -5.5), (-8.5, -.5), (-1.5, 5.5)]:
        pg.evaluate("([x, z]) => IVTX.teleport(x, z)", [x, z])
        pg.wait_for_timeout(600)
        pg.keyboard.press("e")
        pg.wait_for_timeout(400)
        tra_loi(pg)
        if pg.evaluate("() => document.getElementById('dialog').open"):
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(200)
    cau = "() => +document.getElementById('bridge-count').innerText.match(/\\d+/)[0]"
    ra = [f"van tam luc 0/6: {pg.evaluate(VAN)}, can 6"] if pg.evaluate(VAN) != 6 else []
    for _ in range(8):
        if pg.evaluate(cau) >= 6:
            break
        if pg.evaluate("() => document.getElementById('dialog').open"):
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(200)
        pg.evaluate("() => IVTX.teleport(-3, 2.5)")
        pg.wait_for_timeout(250)
        pg.keyboard.press("e")
        pg.wait_for_timeout(300)
        if not pg.locator("#start-bridge-mission-btn").count():
            return ra + ["khong ra nut ghep cau, hop thoai la: " + pg.locator("#dialog").inner_text()[:500].replace("\n", " | ")]
        pg.click("#start-bridge-mission-btn", timeout=5000)
        pg.wait_for_timeout(400)
        tra_loi(pg)
        so = pg.evaluate(cau)
        if pg.evaluate(VAN) != 6 - so:
            ra.append(f"cau {so}/6 ma con {pg.evaluate(VAN)} van tam")
    so = pg.evaluate(cau)
    return ra + ([f"tra loi Milo xong cau van {so}/6"] if so != 6 else [])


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
        loi += milo(vao(b, 1280, 720))
        for w, h in [(1280, 720), (844, 390), (667, 375), (390, 844)]:
            q = pg if w == 1280 else vao(b, w, h)
            for x, z in [(-10, 0), (138, 0)]:
                q.evaluate("""([x, z]) => { const s = IVTX.save.get() || {}; s.canh_dao_ACC = true; IVTX.save.set(s); IVTX.teleport(x, z); }""", [x, z])
                q.wait_for_timeout(700)
                loi += [f"{w}x{h} tai {x}: {d}" for d in q.evaluate(DE_NHAU)]
            if w < 1000:
                nut = "#quest-mobile-trigger" if q.locator("#quest-mobile-trigger").is_visible() else "#quest-toggle"
                dong = "#close-quest-btn" if "mobile" in nut else "#quest-toggle"
                q.tap(nut)
                q.wait_for_timeout(500)
                loi += [f"{w}x{h} mo the: {d}" for d in q.evaluate(DE_NHAU)]
                loi += [f"{w}x{h} mo the: {s} bi che" for s in (dong, "#quest-nav-btn") if not q.evaluate(TU_DO % (s, s))]
                q.screenshot(path=f"{sys.argv[1]}/the-{w}x{h}.png") if len(sys.argv) > 1 else None
                q.tap(dong, timeout=4000)
                q.wait_for_timeout(400)
                loi += [f"{w}x{h} dong the: {d}" for d in q.evaluate(DE_NHAU)]
                if not q.evaluate(TU_DO % ("#joystick", "#joystick")):
                    loi.append(f"{w}x{h} dong the: can gat khong hien lai")
                q.screenshot(path=f"{sys.argv[1]}/dong-{w}x{h}.png") if len(sys.argv) > 1 else None
        b.close()
except Exception as e:
    loi.append(f"dung giua chung: {str(e)[:600]}")
finally:
    k.stop_proc(proc)
print("\n".join(["SONG LOI:"] + loi) if loi else "SONG OK")
sys.exit(1 if loi else 0)
