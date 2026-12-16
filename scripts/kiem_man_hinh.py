import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 4182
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
    raise RuntimeError(f"Vite dev server did not start on {host}:{port}")


def attach_error_listeners(page, errors: list[str]) -> None:
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on(
        "console",
        lambda msg: errors.append(f"console.{msg.type}: {msg.text}")
        if msg.type == "error"
        else None,
    )


def kiem_nut_44px(page, scope_selector: str) -> None:
    bad = page.evaluate(
        """(sel) => {
            const root = document.querySelector(sel);
            if (!root) return ['missing ' + sel];
            const out = [];
            for (const btn of root.querySelectorAll('button')) {
                const r = btn.getBoundingClientRect();
                if (r.width === 0 && r.height === 0) continue;
                if (r.height < 43.5) out.push(btn.textContent.trim() + ':' + Math.round(r.height));
            }
            return out;
        }""",
        scope_selector,
    )
    assert not bad, f"Buttons < 44px in {scope_selector}: {bad}"


def case_a(page, shot_path: Path | None = None) -> None:
    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    mo_dau = page.locator('[data-ivtx-mo-dau]')
    mo_dau.wait_for(state="visible", timeout=5000)
    kiem_nut_44px(page, '[data-ivtx-mo-dau]')
    # Màn chào phải thấy được: không hộp che, nút nằm trong #welcome.
    assert page.locator('[data-ivtx-man]').count() == 0, "Hop che man chao van mo"
    assert page.locator('#welcome [data-ivtx-mo-dau]').count() == 1, "Nut mo dau khong nam trong #welcome"
    assert page.locator('#welcome').is_visible(), "#welcome bi an"
    if shot_path:
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(shot_path))


def case_b(page) -> None:
    page.evaluate(
        """() => {
            window.__toiEvents = [];
            document.addEventListener('ivtx:toi', (e) => window.__toiEvents.push(e.detail));
        }"""
    )
    # Click "Chơi mới" (hoặc "Tiếp tục" nếu đã có dữ liệu)
    tiep = page.locator('[data-ivtx-btn="tiep-tuc"]')
    if tiep.count() > 0 and tiep.is_visible():
        tiep.click()
    else:
        page.locator('[data-ivtx-btn="choi-moi"]').click()

    acc_card = page.locator('[data-ivtx-pm="ACC"]')
    acc_card.wait_for(state="visible", timeout=5000)
    acc_card.click()

    page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)
    events = page.evaluate("() => window.__toiEvents")
    assert events and events[-1] == {"pm": "ACC", "so": ""}, f"Expected ivtx:toi ACC, got {events}"


def case_c(page, shot_path: Path | None = None) -> None:
    page.evaluate(
        """() => {
            window.__thiXong = null;
            document.addEventListener('ivtx:thi-xong', (e) => { window.__thiXong = e.detail; }, { once: true });
            document.dispatchEvent(new CustomEvent('ivtx:mo-thi', { detail: { pm: 'PMKT' } }));
        }"""
    )
    thi_man = page.locator('[data-ivtx-man="thi"]')
    thi_man.wait_for(state="visible", timeout=5000)

    # Trả lời đúng cả 6 câu PMKT bằng cách đọc đáp án đúng qua /ext/de.js trong trang
    answers = page.evaluate(
        """async () => {
            const de = await import('/ext/de.js');
            await de.napDe();
            const ids = de.thiViet('PMKT');
            return ids.map(id => de.cau(id).dap_an);
        }"""
    )
    assert len(answers) == 6, f"Expected 6 PMKT questions, got {len(answers)}"

    for i, dap_an in enumerate(answers):
        opt_btns = page.locator('[data-ivtx-man="thi"] .ivtx-opt')
        count = opt_btns.count()
        picked = False
        for j in range(count):
            # Bỏ prefix số thứ tự "1..4" ở span đầu, lấy span thứ 2 chứa nội dung đáp án
            txt = opt_btns.nth(j).locator("span").nth(1).text_content()
            if txt == dap_an:
                opt_btns.nth(j).click()
                picked = True
                break
        assert picked, f"Could not find correct option for Q{i+1}: {dap_an}"
        if i < len(answers) - 1:
            page.locator('[data-ivtx-man="thi"] button:has-text("Câu sau")').click()

    page.locator('[data-ivtx-btn="nop-bai"]').click()
    ket_qua = page.locator('[data-ivtx-thi-ket-qua="1"]')
    ket_qua.wait_for(state="visible", timeout=5000)

    if shot_path:
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(shot_path))

    pt = ket_qua.locator('[data-ivtx-ket-qua-pt]').get_attribute("data-ivtx-ket-qua-pt")
    assert pt == "100", f"Expected 100%, got {pt}"

    check_save = page.evaluate(
        """async () => {
            const td = await import('/ext/tien-do.js');
            return {
                thiXong: window.__thiXong,
                dat: td.lay().thi?.PMKT?.[0]?.dat,
                phanTram: td.lay().thi?.PMKT?.[0]?.phan_tram,
            };
        }"""
    )
    assert check_save["dat"] is True and check_save["phanTram"] == 100, f"Save invalid: {check_save}"
    assert check_save["thiXong"] == {"pm": "PMKT", "phan_tram": 100, "dat": True}, f"Event invalid: {check_save}"

    page.keyboard.press("Escape")
    thi_man.wait_for(state="detached", timeout=3000)


def case_d(page, shot_map_path: Path | None = None) -> None:
    if not page.evaluate("() => document.body.classList.contains('playing')"):
        page.locator('[data-ivtx-btn="tiep-tuc"], [data-ivtx-btn="choi-moi"]').first.click()
        page.locator('[data-ivtx-pm="IVT"]').click()
        page.wait_for_function("() => document.body.classList.contains('playing')", timeout=5000)

    # Mở Bản đồ lớn bằng phím M
    page.keyboard.press("m")
    ban_do = page.locator('[data-ivtx-man="ban-do"]')
    ban_do.wait_for(state="visible", timeout=3000)
    assert page.locator('[data-ivtx-man]').count() == 1, "Overlays stacked!"
    if shot_map_path:
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(shot_map_path))

    page.keyboard.press("Escape")
    ban_do.wait_for(state="detached", timeout=3000)

    # Mở Sổ tay bằng phím J
    page.keyboard.press("j")
    so_tay = page.locator('[data-ivtx-man="so-tay"]')
    so_tay.wait_for(state="visible", timeout=3000)
    assert "Nhiệm vụ phụ: 90 câu ở các trạm cũ của Đảo Kho IVT" in (so_tay.text_content() or "")
    assert page.locator('[data-ivtx-man="so-tay"] [data-ivtx-ngay]').count() == 20
    page.keyboard.press("Escape")
    so_tay.wait_for(state="detached", timeout=3000)

    # Kiểm tra phím tắt không chạy khi đang gõ trong ô input (cũng không mở bản đồ cũ của game)
    page.evaluate(
        """() => {
            const inp = document.createElement('input');
            inp.id = '__test_inp';
            document.body.appendChild(inp);
            inp.focus();
        }"""
    )
    page.keyboard.press("m")
    assert page.locator('[data-ivtx-man="ban-do"]').count() == 0, "Shortcut M fired inside input!"
    assert page.locator('#world-map').is_hidden(), "Original #world-map opened inside input!"
    inp_val = page.evaluate("() => document.getElementById('__test_inp')?.value")
    assert inp_val == "m", f"Expected 'm' typed into input, got {inp_val!r}"
    page.evaluate("() => document.getElementById('__test_inp')?.remove()")


def case_e(page) -> None:
    page.evaluate(
        """() => {
            window.__ngheGoiCount = 0;
            document.addEventListener('ivtx:nghe-goi', () => { window.__ngheGoiCount += 1; });
            document.dispatchEvent(new CustomEvent('ivtx:goi-den', { detail: { id: 'IVT-HL-01' } }));
        }"""
    )
    dot = page.locator('[data-ivtx-goi-dot="1"]')
    dot.wait_for(state="visible", timeout=3000)

    page.locator('[data-ivtx-btn="dien-thoai"]').click()
    page.wait_for_function("() => window.__ngheGoiCount === 1", timeout=3000)
    assert not dot.is_visible(), "Red dot stayed visible after answering call"


def case_bang_diem_va_xoa(page) -> None:
    # Đóng #dialog nếu trạm tổng đài vừa mở ở case_e
    if page.evaluate("() => !!document.getElementById('dialog')?.open"):
        page.locator("#close-dialog").click()
        page.wait_for_function("() => !document.getElementById('dialog')?.open", timeout=3000)

    # Bảng điểm chỉ hiện khi xong mọi ngày: làm ngày 9 trước, chưa được hiện; làm nốt các ngày còn lại thì hiện đúng 1 lần
    page.evaluate(
        """async () => {
            const de = await import('/ext/de.js');
            const td = await import('/ext/tien-do.js');
            await de.napDe();
            for (const id of de.ngay('IVT').at(-1).hoi_nhanh) td.ghiKetQua(id, true);
        }"""
    )
    page.wait_for_timeout(500)
    assert page.locator('[data-ivtx-man="bang-diem"]').count() == 0, "Bang diem hien khi con ngay chua xong"
    page.evaluate(
        """async () => {
            const de = await import('/ext/de.js');
            const td = await import('/ext/tien-do.js');
            for (const d of de.ngay('IVT').slice(0, -1)) for (const id of d.hoi_nhanh) td.ghiKetQua(id, true);
        }"""
    )
    bd = page.locator('[data-ivtx-man="bang-diem"]')
    bd.wait_for(state="visible", timeout=3000)
    page.keyboard.press("Escape")
    bd.wait_for(state="detached", timeout=3000)

    # Mở Cài đặt -> bấm Xoá tiến độ đào tạo -> xác nhận -> tiến độ về 0
    page.locator('#settings').click()
    reset_btn = page.locator('#ivtx-reset-training')
    reset_btn.wait_for(state="visible", timeout=3000)
    reset_btn.click()
    page.locator('[data-ivtx-confirm="1"] button:has-text("Xoá tiến độ")').click()
    diem_ve_0 = page.evaluate(
        """async () => {
            const td = await import('/ext/tien-do.js');
            return td.lay().diem === 0 && Object.keys(td.lay().cau).length === 0;
        }"""
    )
    assert diem_ve_0, "Reset training progress did not clear IVTX.save"
    page.locator('#close-dialog').click()


def case_mobile(browser) -> None:
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page = ctx.new_page()
    errors: list[str] = []
    attach_error_listeners(page, errors)

    # (f) Chạy lại (a), (c), (d) ở 390x844
    case_a(page)
    case_b(page)
    case_c(page)
    case_d(page)

    # Kiểm tra nút HUD >= 44px và cần gạt không bị màn phủ đã đóng che
    kiem_nut_44px(page, '[data-ivtx-hud="1"]')
    joystick_info = page.evaluate(
        """() => {
            const joy = document.getElementById('joystick');
            if (!joy) return { ok: true, reason: 'no joystick' };
            const r = joy.getBoundingClientRect();
            const cs = getComputedStyle(joy);
            const topEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return {
                ok: r.width === 0 || r.height === 0 || topEl === joy || joy.contains(topEl),
                rect: { left: r.left, top: r.top, width: r.width, height: r.height },
                display: cs.display,
                pointerEvents: cs.pointerEvents,
                topTag: topEl ? (topEl.tagName + '#' + topEl.id + '.' + topEl.className) : null,
            };
        }"""
    )
    assert joystick_info["ok"], f"Closed overlay or HUD is blocking mobile joystick: {joystick_info}"

    IMG_DIR.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(IMG_DIR / "d1-dt.png"))
    assert not errors, f"Console/page errors on mobile 390x844: {errors}"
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
                # Desktop 1280x720: (a) -> (b) -> (c) -> (d) -> (e)
                ctx = browser.new_context(viewport={"width": 1280, "height": 720})
                page = ctx.new_page()
                errors: list[str] = []
                attach_error_listeners(page, errors)

                case_a(page, shot_path=IMG_DIR / "d1-mo-dau.png")
                case_b(page)
                case_c(page, shot_path=IMG_DIR / "d1-thi.png")
                case_d(page, shot_map_path=IMG_DIR / "d1-ban-do.png")
                case_e(page)
                case_bang_diem_va_xoa(page)

                assert not errors, f"Console/page errors on desktop 1280x720: {errors}"
                ctx.close()

                # Mobile 390x844: (f)
                case_mobile(browser)
            finally:
                browser.close()
        print("MAN HINH OK")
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
