import argparse
import json
import math
import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "docs" / "anh"
GOC_PATH = IMG_DIR / "d3-goc.json"

TARGETS = {
    "IVT": {
        "center": (0.0, 0.0),
        "cam2": (-35.0, 32.0, 42.0),
        "cam3": (45.0, 28.0, -38.0),
    },
    "ACC": {
        "center": (200.0, 0.0),
        "bounds": (130.0, 270.0, -50.0, 50.0),
        "cam2": (120.0, 55.0, 80.0),
        "cam3": (280.0, 45.0, -75.0),
        "stations": [
            (138.0, -20.0), (200.0, 0.0), (150.0, 22.0),
            (150.0, -25.0), (180.0, -38.0), (215.0, -38.0),
            (245.0, -22.0), (250.0, 15.0), (220.0, 36.0), (180.0, 36.0),
        ],
    },
    "PMKT": {
        "center": (200.0, -155.0),
        "bounds": (145.0, 255.0, -200.0, -110.0),
        "cam2": (130.0, 50.0, -80.0),
        "cam3": (270.0, 42.0, -225.0),
        "stations": [
            (175.0, -118.0), (180.0, -185.0), (230.0, -125.0),
            (180.0, -125.0), (200.0, -145.0), (220.0, -165.0), (235.0, -185.0),
        ],
    },
    "CAU1": {
        "center": (100.0, 0.0),
        "cam2": (72.0, 18.0, 26.0),
        "cam3": (128.0, 16.0, -24.0),
    },
    "CAU2": {
        "center": (200.0, -80.0),
        "cam2": (174.0, 18.0, -54.0),
        "cam3": (226.0, 16.0, -106.0),
    },
}


def wait_port(host: str, port: int, timeout: float = 20.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection((host, port), timeout=0.5):
                return
        except OSError:
            time.sleep(0.2)
    raise RuntimeError(f"Vite server did not start on {host}:{port}")


def stop_proc(proc: subprocess.Popen) -> None:
    if proc.poll() is not None:
        return
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    else:
        proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()


def enter_game(page) -> None:
    choi_moi = page.locator("button", has_text="Chơi mới")
    if choi_moi.count() > 0 and choi_moi.first.is_visible():
        choi_moi.first.click()
        ivt_card = page.locator("button", has_text="Đảo Kho IVT")
        ivt_card.first.wait_for(state="visible", timeout=4000)
        ivt_card.first.click()
    else:
        play_btn = page.locator("#play")
        if play_btn.count() > 0 and play_btn.first.is_visible():
            play_btn.first.click()
    accept_legal = page.locator("#legal-confirm")
    try:
        accept_legal.wait_for(state="visible", timeout=1500)
        accept_legal.click()
    except Exception:
        pass
    page.wait_for_function("() => document.body.classList.contains('playing')", timeout=6000)


def setup_scene(page, x: float, z: float) -> None:
    page.evaluate(
        """([tx, tz]) => {
            const s = window.IVTX.save.get() || {};
            s.canh_dao_ACC = true;
            s.canh_dao_PMKT = true;
            s['canh_cau_IVT-ACC'] = true;
            s['canh_cau_ACC-PMKT'] = true;
            window.IVTX.save.set(s);
            window.IVTX.teleport(tx, tz);
        }""",
        [x, z],
    )
    page.wait_for_timeout(600)
    page.evaluate(
        """() => new Promise(resolve => {
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        })"""
    )


def check_layout_rules(dao: str, trang_tri, vat_can) -> list[str]:
    cfg = TARGETS[dao]
    if "bounds" not in cfg:
        return []
    errors = []
    min_x, max_x, min_z, max_z = cfg["bounds"]
    stations = cfg["stations"]

    if isinstance(trang_tri, list) and len(trang_tri) > 0:
        x0 = min_x
        while x0 + 20.0 <= max_x:
            z0 = min_z
            while z0 + 20.0 <= max_z:
                cx = x0 + 10.0
                cz = z0 + 10.0
                near_station = any(math.hypot(cx - sx, cz - sz) < 6.0 for sx, sz in stations)
                if not near_station:
                    has_item = any(
                        x0 <= p[0] <= x0 + 20.0 and z0 <= p[1] <= z0 + 20.0
                        for p in trang_tri
                        if isinstance(p, (list, tuple)) and len(p) >= 2
                    )
                    if not has_item:
                        errors.append(f"o trong 20x20 tai [{x0:.0f}..{x0+20:.0f},{z0:.0f}..{z0+20:.0f}]")
                z0 += 20.0
            x0 += 20.0

    if isinstance(vat_can, list):
        for obs in vat_can:
            if not isinstance(obs, dict):
                continue
            ox = obs.get("x")
            oz = obs.get("z")
            if ox is None or oz is None:
                continue
            if not (min_x - 5.0 <= ox <= max_x + 5.0 and min_z - 5.0 <= oz <= max_z + 5.0):
                continue
            for sx, sz in stations:
                d = math.hypot(ox - sx, oz - sz)
                if d < 5.0:
                    errors.append(f"vat can ({ox:.1f},{oz:.1f}) cach tram ({sx:.0f},{sz:.0f}) chi {d:.2f} < 5")

    return errors


def measure_target(browser, base_url: str, dao: str, chup=None) -> dict:
    cfg = TARGETS[dao]
    cx, cz = cfg["center"]
    IMG_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Desktop 1280x720: 3 angles + renderer.info
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    # Đo ở chế độ "smooth" cố định: máy mạnh giờ tự chọn "high" (không ẩn đảo xa) nên số đo lệch mốc gốc
    ctx.add_init_script("localStorage.setItem('ivt_perf_mode','smooth');localStorage.setItem('ivt_perf_tay','1')")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(base_url, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    enter_game(page)
    setup_scene(page, cx, cz)

    # Read renderer.info right after a real rendered frame
    info = page.evaluate(
        """() => new Promise(resolve => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve(window.IVTX.info())));
        })"""
    )
    page.screenshot(path=str(IMG_DIR / f"d3-{dao}-1.png"))

    # Anh 2, 3 va --chup: toan canh, an HUD de thay ro hinh
    page.add_style_tag(content="body *{visibility:hidden!important} canvas:not(#minimap-canvas){visibility:visible!important}")
    views = [(f"{i}", (*cfg[f"cam{i}"], cx, 1.0, cz)) for i in (2, 3)] + (chup or [])
    for ten, (px, py, pz, tx, ty, tz) in views:
        page.evaluate(
            """([px, py, pz, tx, ty, tz]) => {
                window.IVTX.setCameraOverride((dt, c) => {
                    c.position.set(px, py, pz);
                    c.lookAt(tx, ty, tz);
                });
            }""",
            [px, py, pz, tx, ty, tz],
        )
        canh = page.evaluate(
            """() => new Promise(resolve => {
                requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve(window.IVTX.info()))));
            })"""
        )
        if ten in ("2", "3"):
            for k in ("calls", "triangles"):
                info[k] = max(info[k], canh[k])
        page.screenshot(path=str(IMG_DIR / f"d3-{dao}-{ten}.png"))

    page.evaluate("() => window.IVTX.setCameraOverride(null)")
    extra = page.evaluate(
        """(d) => ({
            trangTri: window.__ivtxTrangTri ? window.__ivtxTrangTri[d] : null,
            vatCan: window.__ivtxVatCan || null,
        })""",
        dao,
    )
    ctx.close()
    if errors:
        raise RuntimeError(f"{dao} desktop console errors: {errors}")

    # 2. Mobile 390x844: 5s FPS
    mctx = browser.new_context(viewport={"width": 390, "height": 844})
    mpage = mctx.new_page()
    merrors = []
    mpage.on("pageerror", lambda err: merrors.append(f"pageerror: {err}"))
    mpage.on("console", lambda msg: merrors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    mpage.goto(base_url, wait_until="networkidle")
    mpage.wait_for_function("() => !!window.IVTX", timeout=10000)
    enter_game(mpage)
    setup_scene(mpage, cx, cz)

    fps_res = mpage.evaluate(
        """() => new Promise(resolve => {
            let frames = 0;
            const t0 = performance.now();
            function step(now) {
                frames++;
                const dt = now - t0;
                if (dt >= 5000) {
                    resolve({ frames, ms: dt, fps: frames * 1000 / dt });
                    return;
                }
                requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        })"""
    )
    mctx.close()
    if merrors:
        raise RuntimeError(f"{dao} mobile console errors: {merrors}")

    return {
        "calls": int(info["calls"]),
        "tris": int(info["triangles"]),
        "geometries": int(info["geometries"]),
        "textures": int(info["textures"]),
        "fps": round(float(fps_res["fps"]), 1),
        "trangTri": extra["trangTri"],
        "vatCan": extra["vatCan"],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Kiểm đồ hoạ D3")
    parser.add_argument("--port", type=int, default=4191)
    parser.add_argument("--dao", choices=list(TARGETS.keys()))
    parser.add_argument("--goc", action="store_true")
    parser.add_argument("--chup", action="append", default=[], help="ten:x,y,z,tx,ty,tz - chup them goc may, ghi d3-<dao>-<ten>.png")
    parser.add_argument("--kiem", action="store_true")
    args = parser.parse_args()
    chup = [(t, tuple(float(v) for v in toa.split(","))) for t, toa in (c.split(":", 1) for c in args.chup)]

    dao_list = [args.dao] if args.dao else list(TARGETS.keys())
    base_url = f"http://127.0.0.1:{args.port}"
    npx_cmd = "npx.cmd" if os.name == "nt" else "npx"

    proc = subprocess.Popen(
        [npx_cmd, "vite", "--port", str(args.port), "--strictPort"],
        cwd=str(ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )

    results = {}
    try:
        wait_port("127.0.0.1", args.port)
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, channel="chrome")
            try:
                for dao in dao_list:
                    res = measure_target(browser, base_url, dao, chup)
                    results[dao] = res
                    print(
                        f"[{dao}] CALLS={res['calls']} TRIS={res['tris']} "
                        f"GEOS={res['geometries']} TEXS={res['textures']} FPS={res['fps']:.1f}"
                    )
            finally:
                browser.close()
    finally:
        stop_proc(proc)

    if args.goc:
        saved = {}
        if GOC_PATH.exists():
            try:
                saved = json.loads(GOC_PATH.read_text(encoding="utf-8"))
            except Exception:
                saved = {}
        for dao, res in results.items():
            saved[dao] = {
                "calls": res["calls"],
                "tris": res["tris"],
                "geometries": res["geometries"],
                "textures": res["textures"],
                "fps": res["fps"],
            }
        GOC_PATH.write_text(json.dumps(saved, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if args.kiem:
        if not GOC_PATH.exists():
            print("DO HOA LOI: thieu docs/anh/d3-goc.json")
            return 1
        goc = json.loads(GOC_PATH.read_text(encoding="utf-8"))
        failed = False
        for dao, res in results.items():
            reasons = []
            if dao not in goc:
                reasons.append("khong co trong d3-goc.json")
            else:
                g = goc[dao]
                if res["calls"] > g["calls"] + 150:
                    reasons.append(f"CALLS={res['calls']} > goc({g['calls']})+150")
                if res["tris"] > g["tris"] + 80000:
                    reasons.append(f"TRIS={res['tris']} > goc({g['tris']})+80000")
            if res["fps"] < 50.0:
                reasons.append(f"FPS={res['fps']:.1f} < 50")
            reasons.extend(check_layout_rules(dao, res["trangTri"], res["vatCan"]))
            if reasons:
                print(f"DO HOA {dao} LOI: {'; '.join(reasons)}")
                failed = True
            else:
                print(f"DO HOA {dao} OK")
        if failed:
            return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())
