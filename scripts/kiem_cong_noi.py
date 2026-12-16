import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 4179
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
    raise RuntimeError(f"Preview server did not start on {host}:{port}")


def enter_game(page) -> None:
    # Từ đợt 1 có màn mở đầu che #play: vào qua Chơi mới, chọn Đảo Kho IVT
    if page.locator('[data-ivtx-btn="choi-moi"]').count():
        page.locator('[data-ivtx-btn="choi-moi"]').click()
        page.locator('[data-ivtx-pm="IVT"]').click()
    else:
        page.locator("#play").click()
    # Legal modal shows on first session if ivt_legal_seen is not set
    accept_legal = page.locator("#legal-confirm")
    try:
        accept_legal.wait_for(state="visible", timeout=1500)
        accept_legal.click()
    except Exception:
        pass
    page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)


def check_contract(page) -> None:
    res = page.evaluate("""() => {
        const x = window.IVTX;
        if (!x) return { ok: false, err: 'missing window.IVTX' };
        const keys = [
            'version','ready','THREE','scene','camera','player',
            'addLand','addStation','removeStation','setStationDone',
            'openQuestion','onTick','onLand','teleport','pause','toast','save'
        ];
        const missing = keys.filter(k => !(k in x));
        const tKeys = [
            'Group','Mesh','BoxGeometry','CylinderGeometry','SphereGeometry',
            'PlaneGeometry','ConeGeometry','MeshStandardMaterial','MeshBasicMaterial',
            'Color','Vector3','CanvasTexture','Sprite','SpriteMaterial'
        ];
        const tMissing = tKeys.filter(k => typeof x.THREE?.[k] !== 'function');
        const saveOk = typeof x.save?.get === 'function' && typeof x.save?.set === 'function';
        let readyFired = false;
        x.ready(() => { readyFired = true; });
        // Instantiate THREE types including Sprite + SpriteMaterial
        const grp = new x.THREE.Group();
        const spr = new x.THREE.Sprite(new x.THREE.SpriteMaterial({ color: 0xffffff }));
        const mesh = new x.THREE.Mesh(new x.THREE.BoxGeometry(1,1,1), new x.THREE.MeshBasicMaterial({ color: 0xff0000 }));
        const c = new x.THREE.Color(0x123456);
        const v = new x.THREE.Vector3(1, 2, 3);
        grp.add(spr, mesh);
        return {
            ok: x.version === 1 && !missing.length && !tMissing.length && saveOk && readyFired && spr.isSprite && c.isColor && v.isVector3,
            version: x.version,
            missing,
            tMissing,
            saveOk,
            readyFired,
            isScene: !!x.scene?.isScene,
            isCamera: !!x.camera?.isCamera,
            isPlayer: !!x.player?.isObject3D
        };
    }""")
    assert res["ok"] and res["isScene"] and res["isCamera"] and res["isPlayer"], f"Contract check failed: {res}"


def run_case_a(browser, viewport=None, take_shot=False) -> None:
    ctx = browser.new_context(viewport=viewport) if viewport else browser.new_context()
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    check_contract(page)

    # Verify save isolation + onTick (check errors first so any WebGL/runtime error surfaces clearly)
    assert not errors, f"Console/page errors before tick check (viewport={viewport}): {errors}"
    tick_ok = page.evaluate("""() => new Promise(resolve => {
        window.IVTX.save.set({ test: 42 });
        const got = window.IVTX.save.get();
        const rawNew = localStorage.getItem('ivtx_save_v1');
        let ticks = 0;
        window.IVTX.onTick((dt) => { if (typeof dt === 'number') ticks++; });
        setTimeout(() => resolve({ got, rawNew, ticks }), 1000);
    })""")
    assert not errors, f"Console/page errors during tick check (viewport={viewport}): {errors}"
    assert tick_ok["got"] == {"test": 42} and tick_ok["ticks"] >= 1, f"Save/onTick failed: {tick_ok}"

    if take_shot:
        enter_game(page)
        page.wait_for_timeout(800)
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(IMG_DIR / "d0-goc.png"))

    assert not errors, f"Console/page errors in case (a) viewport={viewport}: {errors}"
    ctx.close()


def bo_qua_canh(page) -> None:
    page.evaluate("""() => {
        const s = window.IVTX.save.get() || {};
        s.canh_dao_ACC = true;
        s.canh_dao_PMKT = true;
        s['canh_cau_IVT-ACC'] = true;
        s['canh_cau_ACC-PMKT'] = true;
        window.IVTX.save.set(s);
    }""")


def run_case_b_and_c(browser) -> None:
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(f"{BASE_URL}/?thu=1", wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    check_contract(page)

    # (c) Role is fixed to tech (no more #boy/#girl buttons)
    role_text = page.locator("#player-name").text_content()
    assert "Kỹ Thuật" in (role_text or ""), f"Role switch to tech failed: {role_text}"

    enter_game(page)
    bo_qua_canh(page)
    page.wait_for_timeout(300)

    # Teleport onto test land (x=400, z=0) and check onLand
    y0 = page.evaluate("""() => {
        window.IVTX.teleport(400, 0);
        return window.IVTX.player.position.y;
    }""")
    last_land = page.evaluate("() => window.__thuLastLand")
    assert last_land == "thu", f"Expected onLand 'thu', got {last_land}"

    # Wait 3 seconds and verify player stands still without falling (y delta < 0.5)
    page.wait_for_timeout(3000)
    y3 = page.evaluate("() => window.IVTX.player.position.y")
    assert abs(y3 - y0) < 0.5, f"Player fell or drifted: y0={y0}, y3={y3}"

    IMG_DIR.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(IMG_DIR / "d0-thu.png"))

    # Trigger station interaction via #interact button (or key E)
    interact_btn = page.locator("#interact")
    interact_btn.wait_for(state="visible", timeout=3000)
    interact_btn.click()

    dialog = page.locator("#dialog")
    dialog.wait_for(state="visible", timeout=3000)

    # Pick option 1 via keyboard '1' and close via #next-question
    page.keyboard.press("1")
    next_btn = page.locator("#next-question")
    next_btn.wait_for(state="visible", timeout=3000)
    next_btn.click()
    page.wait_for_function("() => !document.getElementById('dialog').open", timeout=3000)

    done = page.evaluate("() => window.__thuLastDone")
    assert done and done.get("id") == "THU-01" and done.get("correct") is True, f"onDone invalid: {done}"

    # Verify old progress did NOT record THU-01
    old_save = page.evaluate("() => localStorage.getItem('ivt_3d_adventure_save') || localStorage.getItem('aigame3d_multiplication_save') || ''")
    assert "THU-01" not in old_save, f"openQuestion leaked into old save: {old_save}"

    assert not errors, f"Console/page errors in case (b/c): {errors}"
    ctx.close()


def main() -> int:
    npx_cmd = "npx.cmd" if os.name == "nt" else "npx"
    proc = subprocess.Popen(
        [npx_cmd, "vite", "preview", "--port", str(PORT), "--strictPort"],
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
                run_case_a(browser, viewport={"width": 1280, "height": 720}, take_shot=True)
                run_case_b_and_c(browser)
                run_case_a(browser, viewport={"width": 390, "height": 844}, take_shot=False)
            finally:
                browser.close()
        print("CONG NOI OK")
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
