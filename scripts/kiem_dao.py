import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 4181
BASE_URL = f"http://127.0.0.1:{PORT}"
IMG_DIR = ROOT / "docs" / "anh"


def wait_port(host: str, port: int, timeout: float = 15.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection((host, port), timeout=0.5):
                return
        except OSError:
            time.sleep(0.2)
    raise RuntimeError(f"Vite server did not start on {host}:{port}")


def enter_game(page) -> None:
    choi_moi = page.locator("button", has_text="Chơi mới")
    if choi_moi.count() > 0 and choi_moi.first.is_visible():
        choi_moi.first.click()
        ivt_card = page.locator("button", has_text="Đảo Kho IVT")
        ivt_card.first.wait_for(state="visible", timeout=3000)
        ivt_card.first.click()
    play_btn = page.locator("#play")
    try:
        play_btn.wait_for(state="visible", timeout=1500)
        play_btn.click()
    except Exception:
        pass
    accept_legal = page.locator("#legal-confirm")
    try:
        accept_legal.wait_for(state="visible", timeout=1500)
        accept_legal.click()
    except Exception:
        pass
    page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)


def bo_qua_canh(page) -> None:
    page.evaluate("""() => {
        const s = window.IVTX.save.get() || {};
        s.canh_dao_ACC = true;
        s.canh_dao_PMKT = true;
        s['canh_cau_IVT-ACC'] = true;
        s['canh_cau_ACC-PMKT'] = true;
        window.IVTX.save.set(s);
    }""")


def check_desktop(browser) -> None:
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    enter_game(page)
    bo_qua_canh(page)
    page.wait_for_timeout(300)

    IMG_DIR.mkdir(parents=True, exist_ok=True)

    # (b1) ivtx:toi {pm:"ACC", so:""} -> after 2s on ACC, |y| < 0.5
    page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:toi', { detail: { pm: 'ACC', so: '' } }))")
    page.wait_for_timeout(2000)
    pos_acc = page.evaluate("() => ({ x: IVTX.player.position.x, y: IVTX.player.position.y, z: IVTX.player.position.z })")
    assert 130 <= pos_acc["x"] <= 270 and -50 <= pos_acc["z"] <= 50 and abs(pos_acc["y"]) < 0.5, f"ACC teleport failed: {pos_acc}"
    page.screenshot(path=str(IMG_DIR / "d1-acc.png"))

    # (b2) ivtx:toi {pm:"PMKT", so:19} -> after 2s on PMKT near day 19, |y| < 0.5
    page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:toi', { detail: { pm: 'PMKT', so: 19 } }))")
    page.wait_for_timeout(2000)
    pos_pmkt = page.evaluate("() => ({ x: IVTX.player.position.x, y: IVTX.player.position.y, z: IVTX.player.position.z })")
    assert 145 <= pos_pmkt["x"] <= 255 and -200 <= pos_pmkt["z"] <= -110 and abs(pos_pmkt["y"]) < 0.5, f"PMKT day 19 failed: {pos_pmkt}"
    page.screenshot(path=str(IMG_DIR / "d1-pmkt.png"))

    # (c1) Before ivtx:mo-cau: stand at (128, 0), walk west 4s -> stays >= 127.5
    page.evaluate("() => window.IVTX.teleport(128, 0)")
    page.wait_for_timeout(200)
    page.keyboard.down("ArrowLeft")
    page.wait_for_timeout(4000)
    page.keyboard.up("ArrowLeft")
    pos_closed = page.evaluate("() => ({ x: IVTX.player.position.x, y: IVTX.player.position.y, z: IVTX.player.position.z })")
    assert pos_closed["x"] >= 127.5, f"Walked onto closed bridge: {pos_closed}"

    # (c2) Open bridge IVT->ACC, screenshot bridge, walk west to x <= 60
    page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:mo-cau', { detail: { tu: 'IVT', den: 'ACC' } }))")
    page.wait_for_timeout(300)
    page.keyboard.down("ArrowLeft")
    shot_taken = False
    for _ in range(80):
        page.wait_for_timeout(250)
        x_now = page.evaluate("() => IVTX.player.position.x")
        if not shot_taken and x_now <= 105:
            page.screenshot(path=str(IMG_DIR / "d1-cau.png"))
            shot_taken = True
        if x_now <= 60:
            break
    page.keyboard.up("ArrowLeft")
    pos_open = page.evaluate("() => ({ x: IVTX.player.position.x, y: IVTX.player.position.y, z: IVTX.player.position.z })")
    if not shot_taken:
        page.screenshot(path=str(IMG_DIR / "d1-cau.png"))
    assert pos_open["x"] <= 60 and abs(pos_open["y"]) < 0.5, f"Did not reach x<=60 across open bridge: {pos_open}"

    assert not errors, f"Desktop console/page errors: {errors}"
    ctx.close()


def check_mobile_fps(browser) -> None:
    ctx = browser.new_context(viewport={"width": 390, "height": 844})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    enter_game(page)
    bo_qua_canh(page)
    page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:toi', { detail: { pm: 'ACC', so: '' } }))")
    page.wait_for_timeout(500)

    fps_res = page.evaluate("""() => new Promise(resolve => {
        let frames = 0;
        const t0 = performance.now();
        function step(now) {
            frames++;
            if (now - t0 >= 5000) {
                resolve({ frames, ms: now - t0, fps: frames * 1000 / (now - t0) });
                return;
            }
            requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    })""")
    print(f"FPS_390x844_ACC={fps_res['fps']:.1f} (frames={fps_res['frames']}, ms={fps_res['ms']:.0f})")
    assert not errors, f"Mobile console/page errors: {errors}"
    ctx.close()


def main() -> int:
    npx_cmd = "npx.cmd" if os.name == "nt" else "npx"
    proc = subprocess.Popen(
        [npx_cmd, "vite", "--port", str(PORT), "--strictPort"],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        wait_port("127.0.0.1", PORT)
        with sync_playwright() as p:
            try:
                browser = p.chromium.launch(headless=True)
            except Exception:
                browser = p.chromium.launch(headless=True, channel="chrome")
            try:
                check_desktop(browser)
                check_mobile_fps(browser)
            finally:
                browser.close()
        print("DAO OK")
        return 0
    finally:
        # npx.cmd sinh node con: phải tắt cả cây, không thì server cũ sót lại rồi chết giữa lần chạy sau
        if os.name == "nt":
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    sys.exit(main())
