import json
import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 4183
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
    raise RuntimeError(f"Dev server did not start on {host}:{port}")


def enter_game(page) -> None:
    play_btn = page.locator("#play")
    if play_btn.is_visible():
        play_btn.click()
    else:
        choi_moi = page.get_by_role("button", name="Chơi mới")
        if choi_moi.is_visible():
            choi_moi.click()
            page.wait_for_timeout(200)
        ivt_card = page.locator("button, [role='button']").filter(has_text="Đảo Kho IVT").first
        try:
            ivt_card.wait_for(state="visible", timeout=2000)
            ivt_card.click()
        except Exception:
            pass
    accept_legal = page.locator("#legal-confirm")
    try:
        accept_legal.wait_for(state="visible", timeout=1500)
        accept_legal.click()
    except Exception:
        pass
    page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)


def answer_matching(page, expected_text: str) -> None:
    dialog = page.locator("#dialog")
    dialog.wait_for(state="visible", timeout=4000)
    btns = dialog.locator(".answer")
    count = btns.count()
    assert count == 4, f"Expected 4 options, got {count}"
    clicked = False
    for i in range(count):
        txt = (btns.nth(i).locator("span").text_content() or "").strip()
        if txt == expected_text.strip():
            btns.nth(i).click()
            clicked = True
            break
    assert clicked, f"Did not find matching option for: {expected_text!r}"
    next_btn = page.locator("#next-question")
    next_btn.wait_for(state="visible", timeout=3000)
    next_btn.click()
    page.wait_for_function("() => !document.getElementById('dialog')?.open", timeout=3000)


def bo_qua_canh(page) -> None:
    page.evaluate("""() => {
        const s = window.IVTX.save.get() || {};
        s.canh_dao_ACC = true;
        s.canh_dao_PMKT = true;
        s['canh_cau_IVT-ACC'] = true;
        s['canh_cau_ACC-PMKT'] = true;
        window.IVTX.save.set(s);
    }""")


def trigger_station(page, station_id: str, x: float, z: float) -> None:
    page.evaluate("([x, z]) => window.IVTX.teleport(x, z)", [x, z])
    page.wait_for_timeout(150)
    interact_btn = page.locator("#interact")
    if interact_btn.is_visible():
        interact_btn.click()
    else:
        page.locator(f"#ivtx-st-{station_id}").click()


def run_desktop(browser) -> None:
    de_data = json.loads((ROOT / "public" / "ext" / "data" / "de.json").read_text(encoding="utf-8"))["phan_mem"]

    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    page.evaluate("""() => {
        localStorage.removeItem('ivtx_save_v1');
        window.__tramEvents = { goiDen: [], moCau: [], moThi: [] };
        document.addEventListener('ivtx:goi-den', (e) => window.__tramEvents.goiDen.push(e.detail));
        document.addEventListener('ivtx:mo-cau', (e) => window.__tramEvents.moCau.push(e.detail));
        document.addEventListener('ivtx:mo-thi', (e) => window.__tramEvents.moThi.push(e.detail));
    }""")
    page.reload(wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    page.evaluate("""() => {
        window.__tramEvents = { goiDen: [], moCau: [], moThi: [] };
        document.addEventListener('ivtx:goi-den', (e) => window.__tramEvents.goiDen.push(e.detail));
        document.addEventListener('ivtx:mo-cau', (e) => window.__tramEvents.moCau.push(e.detail));
        document.addEventListener('ivtx:mo-thi', (e) => window.__tramEvents.moThi.push(e.detail));
    }""")

    enter_game(page)
    bo_qua_canh(page)
    page.wait_for_timeout(400)

    # (a) Check 20 milestones, 3 dai, 3 tong-dai stations exist
    page.wait_for_function("""() => {
        const els = [...document.querySelectorAll('[id^="ivtx-st-"]')];
        const moc = els.filter(e => e.id.startsWith('ivtx-st-moc-')).length;
        const dai = els.filter(e => e.id.startsWith('ivtx-st-dai-')).length;
        const td = els.filter(e => e.id.startsWith('ivtx-st-tong-dai-')).length;
        return moc === 20 && dai === 3 && td === 3;
    }""", timeout=8000)

    # (b) Teleport to MOC.IVT[1], interact, answer 3 questions correctly
    ban_do = page.evaluate("""async () => {
        const bd = await import('/ext/ban-do.js');
        return { moc1: bd.MOC.IVT[1], moc2: bd.MOC.IVT[2], tdIvt: bd.TONG_DAI.IVT, tdAcc: bd.TONG_DAI.ACC, daiIvt: bd.DAI_SAT_HACH.IVT };
    }""")
    trigger_station(page, "moc-IVT-1", ban_do["moc1"][0], ban_do["moc1"][1])

    day1_qs = de_data["IVT"]["ngay"][0]["hoi_nhanh"]
    assert len(day1_qs) == 3
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    for idx, q in enumerate(day1_qs):
        page.locator("#dialog").wait_for(state="visible", timeout=4000)
        if idx == 0:
            page.screenshot(path=str(IMG_DIR / "d1-moc.png"))
        answer_matching(page, q["dap_an"])
        if idx < 2:
            page.wait_for_timeout(500)

    res_b = page.evaluate("""async () => {
        const td = await import('/ext/tien-do.js');
        const st = ['IVT-HN-1-01', 'IVT-HN-1-02', 'IVT-HN-1-03'].map(id => td.trangThai(id));
        const el = document.getElementById('ivtx-st-moc-IVT-1');
        return {
            st,
            done: !!el?.classList.contains('station-mastered'),
            diem: td.lay().diem,
            goiDen: window.__tramEvents.goiDen
        };
    }""")
    assert res_b["st"] == ["xong", "xong", "xong"], f"Day 1 status mismatch: {res_b}"
    assert res_b["done"] is True, f"Day 1 station not marked done: {res_b}"
    assert res_b["diem"] == 30, f"Expected diem === 30, got {res_b['diem']}"

    # (d) After 3 correct answers, ivtx:goi-den fired
    assert len(res_b["goiDen"]) == 1 and res_b["goiDen"][0]["id"] == "IVT-HL-01", f"Expected ivtx:goi-den IVT-HL-01, got {res_b['goiDen']}"

    # Edge case: closing milestone dialog early does NOT record or open next question
    trigger_station(page, "moc-IVT-2", ban_do["moc2"][0], ban_do["moc2"][1])
    page.locator("#dialog").wait_for(state="visible", timeout=4000)
    page.locator("#close-dialog").click()
    page.wait_for_timeout(600)
    early_check = page.evaluate("""async () => {
        const td = await import('/ext/tien-do.js');
        return {
            open: !!document.getElementById('dialog')?.open,
            st: td.trangThai('IVT-HN-2-01'),
            diem: td.lay().diem
        };
    }""")
    assert early_check["open"] is False and early_check["st"] == "chua" and early_check["diem"] == 30, f"Early close leaked: {early_check}"

    # (c) Interact with Tong Dai IVT, answer both steps correctly -> xong + toast 3 sao
    hl1 = de_data["IVT"]["hotline"][0]
    trigger_station(page, "tong-dai-IVT", ban_do["tdIvt"][0], ban_do["tdIvt"][1])
    page.locator("#dialog").wait_for(state="visible", timeout=4000)
    page.screenshot(path=str(IMG_DIR / "d1-tong-dai.png"))
    answer_matching(page, hl1["nguyen_nhan"])
    page.locator("#dialog").wait_for(state="visible", timeout=4000)
    answer_matching(page, hl1["huong_xu_ly"])
    page.wait_for_timeout(200)

    res_c = page.evaluate("""async (hlId) => {
        const td = await import('/ext/tien-do.js');
        const toastEl = document.getElementById('toast');
        return {
            st: td.trangThai(hlId),
            diem: td.lay().diem,
            toast: toastEl ? toastEl.textContent : ''
        };
    }""", hl1["id"])
    assert res_c["st"] == "xong", f"Hotline not xong: {res_c}"
    assert "3 sao" in (res_c["toast"] or ""), f"Expected 3 sao toast, got: {res_c['toast']!r}"

    # Edge case: abort hotline step 1 -> does not record or open step 2
    trigger_station(page, "tong-dai-ACC", ban_do["tdAcc"][0], ban_do["tdAcc"][1])
    page.locator("#dialog").wait_for(state="visible", timeout=4000)
    page.locator("#close-dialog").click()
    page.wait_for_timeout(300)
    hl_abort = page.evaluate("""async () => {
        const td = await import('/ext/tien-do.js');
        return { open: !!document.getElementById('dialog')?.open, st: td.trangThai('ACC-HL-01') };
    }""")
    assert hl_abort["open"] is False and hl_abort["st"] == "chua", f"Hotline abort leaked: {hl_abort}"

    # Edge case: ivtx:nghe-goi outside any island -> toast "Không có cuộc gọi"
    page.evaluate("""() => {
        window.IVTX.teleport(100, 0);
        document.dispatchEvent(new CustomEvent('ivtx:nghe-goi', { detail: {} }));
    }""")
    page.wait_for_timeout(150)
    toast_out = page.evaluate("() => document.getElementById('toast')?.textContent || ''")
    assert "Không có cuộc gọi" in toast_out, f"Expected 'Không có cuộc gọi' toast, got: {toast_out!r}"

    # (e) Mark all IVT hoi_nhanh done via ghiKetQua -> ivtx:mo-cau { tu: "IVT", den: "ACC" }
    mo_cau = page.evaluate("""async () => {
        const td = await import('/ext/tien-do.js');
        const de = await import('/ext/de.js');
        for (const d of de.ngay('IVT')) {
            for (const id of d.hoi_nhanh) {
                if (td.trangThai(id) !== 'xong') td.ghiKetQua(id, true);
            }
        }
        return window.__tramEvents.moCau;
    }""")
    assert any(m.get("tu") == "IVT" and m.get("den") == "ACC" for m in mo_cau), f"Expected mo-cau IVT->ACC, got: {mo_cau}"

    # If man-hinh opened end-of-island scorecard on completing IVT, close it before interacting with dai-IVT
    page.keyboard.press("Escape")
    page.wait_for_timeout(150)
    close_btn = page.locator("button:visible").filter(has_text="Đóng").first
    if close_btn.count() and close_btn.is_visible():
        close_btn.click()
        page.wait_for_timeout(150)

    # (f) Dai Sat Hach IVT dispatches ivtx:mo-thi { pm: "IVT" }
    trigger_station(page, "dai-IVT", ban_do["daiIvt"][0], ban_do["daiIvt"][1])
    page.wait_for_timeout(150)
    mo_thi = page.evaluate("() => window.__tramEvents.moThi")
    assert any(m.get("pm") == "IVT" for m in mo_thi), f"Expected mo-thi IVT, got: {mo_thi}"

    # Also verify ivtx:thi-xong { pm: "IVT", dat: true } marks dai-IVT done
    dai_done = page.evaluate("""() => {
        document.dispatchEvent(new CustomEvent('ivtx:thi-xong', { detail: { pm: 'IVT', phan_tram: 90, dat: true } }));
        return !!document.getElementById('ivtx-st-dai-IVT')?.classList.contains('station-mastered');
    }""")
    assert dai_done is True, "dai-IVT was not marked done on ivtx:thi-xong"

    assert not errors, f"Console/page errors (desktop): {errors}"
    ctx.close()


def run_mobile(browser) -> None:
    ctx = browser.new_context(viewport={"width": 390, "height": 844})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    enter_game(page)
    bo_qua_canh(page)
    page.wait_for_timeout(400)
    page.wait_for_function("""() => {
        const els = [...document.querySelectorAll('[id^="ivtx-st-"]')];
        return els.filter(e => e.id.startsWith('ivtx-st-moc-')).length === 20;
    }""", timeout=8000)

    assert not errors, f"Console/page errors (mobile 390x844): {errors}"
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
                run_desktop(browser)
                run_mobile(browser)
            finally:
                browser.close()
        print("TRAM OK")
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
