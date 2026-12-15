import math
import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 4196
BASE_URL = f"http://127.0.0.1:{PORT}"
IMG_DIR = ROOT / "docs" / "anh"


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


def enter_game(page, continue_save: bool = False) -> None:
    if continue_save:
        btn = page.locator('[data-ivtx-btn="tiep-tuc"]')
        btn.wait_for(state="visible", timeout=5000)
        btn.click()
        card = page.locator('[data-ivtx-pm="IVT"]')
        try:
            card.wait_for(state="visible", timeout=1500)
            card.click()
        except Exception:
            pass
    else:
        choi_moi = page.locator('[data-ivtx-btn="choi-moi"]')
        choi_moi.wait_for(state="visible", timeout=5000)
        choi_moi.click()
        ivt_card = page.locator('[data-ivtx-pm="IVT"]')
        ivt_card.wait_for(state="visible", timeout=4000)
        ivt_card.click()
    accept_legal = page.locator("#legal-confirm")
    try:
        accept_legal.wait_for(state="visible", timeout=1500)
        accept_legal.click()
    except Exception:
        pass
    page.wait_for_function("() => document.body.classList.contains('playing')", timeout=6000)


def fresh_page(browser, reduced_motion: str = "no-preference"):
    ctx = browser.new_context(
        viewport={"width": 1280, "height": 720},
        reduced_motion=reduced_motion,
    )
    page = ctx.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.error: {msg.text}") if msg.type == "error" else None)

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    return ctx, page, errors


def cam_player_dist(page) -> float:
    return page.evaluate(
        """() => {
            const c = window.IVTX.camera.position;
            const p = window.IVTX.player.position;
            return Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z);
        }"""
    )


def player_pos(page) -> dict:
    return page.evaluate(
        "() => ({ x: IVTX.player.position.x, y: IVTX.player.position.y, z: IVTX.player.position.z })"
    )


def case_1_mo_cau_moi_va_lan_hai(browser) -> None:
    ctx, page, errors = fresh_page(browser)
    try:
        enter_game(page)
        page.evaluate("() => window.IVTX.teleport(0, 0)")
        page.wait_for_timeout(1200)

        dist_before = cam_player_dist(page)
        page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:mo-cau', { detail: { tu: 'IVT', den: 'ACC' } }))")

        # Sau 1 giay camera cach nguoi choi > 40
        page.wait_for_timeout(1000)
        dist_1s = cam_player_dist(page)
        assert dist_1s > 40.0, f"Mo cau 1s camera distance {dist_1s:.1f} <= 40"

        # Chup anh giua canh (den + phao giay)
        page.wait_for_timeout(1200)
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(IMG_DIR / "d3-mo-cau.png"))

        # Sau 5 giay tu luc phat, camera tro ve nhu truoc (lech < 2) va di chuyen binh thuong
        page.wait_for_timeout(2800)
        dist_5s = cam_player_dist(page)
        assert abs(dist_5s - dist_before) < 2.0, f"Sau 5s lech camera {abs(dist_5s - dist_before):.2f} >= 2 (before={dist_before:.2f}, after={dist_5s:.2f})"

        pos_before_w = player_pos(page)
        page.keyboard.down("KeyW")
        page.wait_for_timeout(1000)
        page.keyboard.up("KeyW")
        pos_after_w = player_pos(page)
        moved = math.hypot(pos_after_w["x"] - pos_before_w["x"], pos_after_w["z"] - pos_before_w["z"])
        assert moved > 0.5, f"Khong di chuyen duoc sau khi ket thuc canh mo cau: moved={moved:.3f}"

        # Phat lan hai: camera khong roi nguoi choi
        dist_before_2 = cam_player_dist(page)
        page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:mo-cau', { detail: { tu: 'IVT', den: 'ACC' } }))")
        page.wait_for_timeout(900)
        dist_after_2 = cam_player_dist(page)
        assert abs(dist_after_2 - dist_before_2) < 2.0, f"Phat lan hai van chay canh: {dist_before_2:.2f} -> {dist_after_2:.2f}"

        assert not errors, f"Console/page errors (case 1): {errors}"
    finally:
        ctx.close()


def case_2_doi_dialog_dong_moi_chay(browser) -> None:
    ctx, page, errors = fresh_page(browser)
    try:
        enter_game(page)
        page.evaluate("() => window.IVTX.teleport(0, 0)")
        page.wait_for_timeout(1200)

        dist_before = cam_player_dist(page)
        page.evaluate(
            """() => {
                window.IVTX.openQuestion({
                    id: 'CANH-TEST-1',
                    tag: 'Test',
                    title: 'Hộp câu hỏi đang mở',
                    prompt: 'Chờ đóng hộp thoại rồi mới chạy cảnh mở cầu',
                    options: [
                        { text: 'Đáp án A', correct: true },
                        { text: 'Đáp án B', correct: false }
                    ]
                }, () => {});
            }"""
        )
        page.locator("#dialog").wait_for(state="visible", timeout=3000)

        page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:mo-cau', { detail: { tu: 'IVT', den: 'ACC' } }))")
        page.wait_for_timeout(700)
        dist_while_open = cam_player_dist(page)
        cam_x = page.evaluate("() => window.IVTX.camera.position.x")
        assert abs(dist_while_open - dist_before) < 2.0 and cam_x < 60.0, (
            f"Camera doi khi #dialog dang mo: before={dist_before:.2f}, while={dist_while_open:.2f}, cam_x={cam_x:.2f}"
        )

        # Dong hop -> canh bat dau chay
        page.locator("#close-dialog").click()
        page.wait_for_function("() => !document.getElementById('dialog')?.open", timeout=3000)
        page.wait_for_timeout(600)
        dist_after_close = cam_player_dist(page)
        assert dist_after_close > 40.0, f"Dong #dialog xong canh khong chay: dist={dist_after_close:.2f}"

        # Bam phim bat ky -> bo qua ngay, tra camera + di chuyen
        page.keyboard.press("Space")
        page.wait_for_timeout(800)
        pos0 = player_pos(page)
        page.keyboard.down("KeyW")
        page.wait_for_timeout(600)
        page.keyboard.up("KeyW")
        pos1 = player_pos(page)
        moved = math.hypot(pos1["x"] - pos0["x"], pos1["z"] - pos0["z"])
        assert moved > 0.3, f"Khong di chuyen duoc sau khi bam Space bo qua mo cau: moved={moved:.3f}"

        assert not errors, f"Console/page errors (case 2): {errors}"
    finally:
        ctx.close()


def case_3_tai_lai_save_da_xong_ivt(browser) -> None:
    ctx, page, errors = fresh_page(browser)
    try:
        enter_game(page)
        # Ghi xong tat ca hoi_nhanh cua IVT, nhung khong dat co canh_cau_IVT-ACC
        page.evaluate(
            """async () => {
                const de = await import('/ext/de.js');
                const td = await import('/ext/tien-do.js');
                await de.napDe();
                for (const d of de.ngay('IVT')) {
                    for (const id of d.hoi_nhanh) {
                        td.ghiKetQua(id, true);
                    }
                }
                const s = window.IVTX.save.get() || {};
                delete s['canh_cau_IVT-ACC'];
                window.IVTX.save.set(s);
            }"""
        )

        page.reload(wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        enter_game(page, continue_save=True)
        page.wait_for_timeout(1200)

        cam_x = page.evaluate("() => window.IVTX.camera.position.x")
        assert cam_x < 60.0, f"Tai lai voi save da xong IVT lai chay canh mo cau: cam_x={cam_x:.2f}"

        # Kiem cau 1 da mo san (khong bi rao chan o x=126)
        page.evaluate("() => window.IVTX.teleport(122, 0)")
        page.wait_for_timeout(200)
        page.keyboard.down("ArrowRight")
        page.wait_for_timeout(3000)
        page.keyboard.up("ArrowRight")
        pos = player_pos(page)
        assert pos["x"] > 129.0, f"Cau 1 chua mo san sau reload: x={pos['x']:.2f}"

        assert not errors, f"Console/page errors (case 3): {errors}"
    finally:
        ctx.close()


def case_4_len_dao_bo_qua_va_khong_lap(browser) -> None:
    ctx, page, errors = fresh_page(browser)
    try:
        enter_game(page)
        page.evaluate("() => window.IVTX.teleport(0, 0)")
        page.wait_for_timeout(300)

        # Teleport len ACC -> trong 1s hien chu "Đảo Sổ Quỹ ACC"
        page.evaluate("() => window.IVTX.teleport(200, 0)")
        banner = page.locator('[data-ivtx-canh-den="1"]')
        banner.wait_for(state="visible", timeout=1000)
        txt = banner.inner_text()
        assert "Đảo Sổ Quỹ ACC" in txt, f"Thieu ten dao trong banner: {txt!r}"

        # Doi khoang 0.8s cho camera bay cao roi chup anh giua canh
        page.wait_for_timeout(800)
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(IMG_DIR / "d3-len-dao.png"))

        # Nhan Space -> sau 0.3s chu mat
        page.keyboard.press("Space")
        page.wait_for_timeout(300)
        still_visible = page.evaluate(
            """() => {
                const b = document.querySelector('[data-ivtx-canh-den="1"]');
                const t = document.getElementById('toast');
                const toastHas = t && getComputedStyle(t).opacity !== '0' && t.textContent.includes('Đảo Sổ Quỹ ACC');
                return Boolean(b) || Boolean(toastHas);
            }"""
        )
        assert not still_visible, "Sau khi nhan Space 0.3s chu 'Đảo Sổ Quỹ ACC' van con"

        # Tra di chuyen sau khi bo qua
        page.wait_for_timeout(400)
        pos0 = player_pos(page)
        page.keyboard.down("KeyW")
        page.wait_for_timeout(600)
        page.keyboard.up("KeyW")
        pos1 = player_pos(page)
        moved = math.hypot(pos1["x"] - pos0["x"], pos1["z"] - pos0["z"])
        assert moved > 0.3, f"Bi ket di chuyen sau khi bo qua canh len dao: moved={moved:.3f}"

        # Teleport (0,0) roi (200,0): chu khong hien lai
        page.evaluate("() => window.IVTX.teleport(0, 0)")
        page.wait_for_timeout(200)
        page.evaluate("() => window.IVTX.teleport(200, 0)")
        page.wait_for_timeout(800)
        reappeared = page.locator('[data-ivtx-canh-den="1"]').count()
        assert reappeared == 0, "Canh len dao ACC hien lai lan 2"

        assert not errors, f"Console/page errors (case 4): {errors}"
    finally:
        ctx.close()


def case_5_giam_chuyen_dong(browser) -> None:
    ctx, page, errors = fresh_page(browser, reduced_motion="reduce")
    try:
        enter_game(page)
        page.evaluate("() => window.IVTX.teleport(200, 0)")
        banner = page.locator('[data-ivtx-canh-den="1"]')
        banner.wait_for(state="visible", timeout=1000)
        cam_y = page.evaluate("() => window.IVTX.camera.position.y")
        assert cam_y < 40.0, f"Reduced motion nhung camera van bay cao y={cam_y:.1f}"
        assert not errors, f"Console/page errors (case 5): {errors}"
    finally:
        ctx.close()


def main() -> int:
    npx_cmd = "npx.cmd" if os.name == "nt" else "npx"
    proc = subprocess.Popen(
        [npx_cmd, "vite", "--port", str(PORT), "--strictPort"],
        cwd=str(ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        wait_port("127.0.0.1", PORT)
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, channel="chrome")
            try:
                case_1_mo_cau_moi_va_lan_hai(browser)
                case_2_doi_dialog_dong_moi_chay(browser)
                case_3_tai_lai_save_da_xong_ivt(browser)
                case_4_len_dao_bo_qua_va_khong_lap(browser)
                case_5_giam_chuyen_dong(browser)
            finally:
                browser.close()
        print("CANH OK")
        return 0
    finally:
        stop_proc(proc)


if __name__ == "__main__":
    sys.exit(main())
