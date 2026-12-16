import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 4186
BASE_URL = f"http://127.0.0.1:{PORT}"
IMG_DIR = ROOT / "docs" / "anh"


def run_build() -> None:
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    res = subprocess.run(
        [npm_cmd, "run", "build"],
        cwd=str(ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    if res.returncode != 0:
        raise RuntimeError(f"Build that bai (exit {res.returncode}):\n{res.stdout}")


def wait_port(host: str, port: int, timeout: float = 20.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection((host, port), timeout=0.5):
                return
        except OSError:
            time.sleep(0.2)
    raise RuntimeError(f"Preview server khong mo duoc cong {host}:{port}")


def attach_error_listeners(page, errors: list[str]) -> None:
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on(
        "console",
        lambda msg: errors.append(f"console.error: {msg.text}") if msg.type == "error" else None,
    )


def check_not_occluded(page, locator, label: str) -> None:
    locator.wait_for(state="visible", timeout=5000)
    res = locator.evaluate(
        """(el) => {
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return { ok: false, reason: 'kich thuoc 0', rect: r };
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const topEl = document.elementFromPoint(cx, cy);
            const ok = !!topEl && (topEl === el || el.contains(topEl));
            return {
                ok,
                height: r.height,
                topTag: topEl ? `${topEl.tagName}#${topEl.id}.${topEl.className}` : 'null',
            };
        }"""
    )
    if not res["ok"]:
        raise AssertionError(f"nut '{label}' bi che boi {res['topTag']} — khong bi che")


def press_btn(page, locator, label: str, use_touch: bool = False) -> None:
    locator.wait_for(state="visible", timeout=5000)
    if use_touch:
        check_not_occluded(page, locator, label)
        locator.tap()
    else:
        locator.click()


def bo_qua_canh(page) -> None:
    page.evaluate(
        """() => {
            const s = window.IVTX.save.get() || {};
            s.canh_dao_ACC = true;
            s.canh_dao_PMKT = true;
            s['canh_cau_IVT-ACC'] = true;
            s['canh_cau_ACC-PMKT'] = true;
            window.IVTX.save.set(s);
        }"""
    )


def enter_island(page, pm: str, use_touch: bool = False, continue_save: bool = False) -> None:
    btn_sel = '[data-ivtx-btn="tiep-tuc"]' if continue_save else '[data-ivtx-btn="choi-moi"]'
    press_btn(page, page.locator(btn_sel), f"nut {btn_sel}", use_touch=use_touch)

    card = page.locator(f'[data-ivtx-pm="{pm}"]')
    press_btn(page, card, f"the {pm}", use_touch=use_touch)

    legal = page.locator("#legal-confirm")
    try:
        legal.wait_for(state="visible", timeout=1500)
        press_btn(page, legal, "#legal-confirm", use_touch=use_touch)
    except Exception:
        pass
    page.wait_for_function("() => document.body.classList.contains('playing')", timeout=8000)


def get_correct_answer_from_dialog(page, pm: str, day_num: int) -> str:
    ans = page.evaluate(
        """async ({ pm, dayNum }) => {
            const de = await import('/ext/de.js');
            await de.napDe();
            const dlgText = document.getElementById('dialog')?.innerText || '';
            const dayObj = de.ngay(pm).find(d => Number(d.so) === Number(dayNum));
            if (!dayObj) return null;
            for (const id of dayObj.hoi_nhanh) {
                const q = de.cauHoi(id);
                if (dlgText.includes(q.prompt)) {
                    const opt = q.options.find(o => o.correct);
                    return opt ? opt.text : null;
                }
            }
            return null;
        }""",
        {"pm": pm, "dayNum": day_num},
    )
    if not ans:
        raise AssertionError("tim dap an dung theo correct trong de.js — khong khop cau hoi trong #dialog")
    return ans


def answer_current_dialog(page, expected_text: str, use_touch: bool = False) -> None:
    dialog = page.locator("#dialog")
    dialog.wait_for(state="visible", timeout=5000)
    btns = dialog.locator(".answer")
    count = btns.count()
    if count != 4:
        raise AssertionError(f"hop thoai co {count} lua chon — mong doi 4")

    picked = False
    for i in range(count):
        txt = (btns.nth(i).locator("span").text_content() or "").strip()
        if txt == expected_text.strip():
            press_btn(page, btns.nth(i), f"dap an {i+1}", use_touch=use_touch)
            picked = True
            break
    if not picked:
        raise AssertionError(f"khong thay lua chon khop '{expected_text[:40]}'")

    next_btn = page.locator("#next-question")
    press_btn(page, next_btn, "#next-question", use_touch=use_touch)
    page.wait_for_function("() => !document.getElementById('dialog')?.open", timeout=5000)


def trigger_day1_and_answer_3(page, use_touch: bool = False, shot_path: Path | None = None) -> None:
    page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:toi', { detail: { pm: 'IVT', so: 1 } }))")
    interact_btn = page.locator("#interact")
    interact_btn.wait_for(state="visible", timeout=5000)
    press_btn(page, interact_btn, "#interact", use_touch=use_touch)

    for q_idx in range(3):
        page.locator("#dialog").wait_for(state="visible", timeout=5000)
        correct_txt = get_correct_answer_from_dialog(page, "IVT", 1)
        answer_current_dialog(page, correct_txt, use_touch=use_touch)
        if q_idx < 2:
            page.locator("#dialog").wait_for(state="visible", timeout=5000)

    page.wait_for_function(
        """() => {
            const diem = document.querySelector('[data-ivtx-hud-diem="1"]')?.textContent || '';
            const dao = document.querySelector('[data-ivtx-hud-dao="1"]')?.textContent || '';
            return diem.includes('30') && dao.includes('Ngày 2');
        }""",
        timeout=5000,
    )
    if shot_path:
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(shot_path))

    # Reload -> Tiep tuc -> kiem tra tien do con
    page.reload(wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX", timeout=10000)
    page.locator('[data-ivtx-mo-dau]').wait_for(state="visible", timeout=5000)
    enter_island(page, "IVT", use_touch=use_touch, continue_save=True)

    page.wait_for_function(
        """() => {
            const diem = document.querySelector('[data-ivtx-hud-diem="1"]')?.textContent || '';
            const dao = document.querySelector('[data-ivtx-hud-dao="1"]')?.textContent || '';
            return diem.includes('30') && dao.includes('Ngày 2');
        }""",
        timeout=5000,
    )
    saved = page.evaluate(
        """async () => {
            const td = await import('/ext/tien-do.js');
            const st = ['IVT-HN-1-01', 'IVT-HN-1-02', 'IVT-HN-1-03'].map(id => td.trangThai(id));
            return { diem: td.lay().diem, st };
        }"""
    )
    if saved["diem"] != 30 or saved["st"] != ["xong", "xong", "xong"]:
        raise AssertionError(f"sau reload tien do la {saved} — diem=30 va 3 cau ngay 1 xong")


def ca1_desktop_new_player(browser) -> tuple[bool, str]:
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors: list[str] = []
    attach_error_listeners(page, errors)
    step = "mo trang"
    try:
        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)

        step = "man mo dau -> Choi moi -> IVT"
        page.locator('[data-ivtx-mo-dau]').wait_for(state="visible", timeout=5000)
        enter_island(page, "IVT", use_touch=False, continue_save=False)

        step = "ngay 1, 3 cau dung, HUD va reload Tiep tuc"
        trigger_day1_and_answer_3(page, use_touch=False, shot_path=IMG_DIR / "d2-ca1.png")

        if errors:
            return False, f"console — {errors[0]} — khong co loi console"
        return True, ""
    except Exception as exc:
        return False, f"{step} — {exc} — dat luong Ca 1"
    finally:
        ctx.close()


def ca2_bridge_and_walk_to_acc(browser) -> tuple[bool, str]:
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors: list[str] = []
    attach_error_listeners(page, errors)
    step = "mo trang"
    try:
        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        enter_island(page, "IVT", use_touch=False, continue_save=False)
        bo_qua_canh(page)

        step = "ghi xong moi hoi nhanh IVT qua tien-do.js"
        page.evaluate(
            """() => {
                window.__ca2MoCau = [];
                document.addEventListener('ivtx:mo-cau', (e) => window.__ca2MoCau.push(e.detail));
            }"""
        )
        mo_cau = page.evaluate(
            """async () => {
                const de = await import('/ext/de.js');
                const td = await import('/ext/tien-do.js');
                await de.napDe();
                for (const d of de.ngay('IVT')) {
                    for (const id of d.hoi_nhanh) td.ghiKetQua(id, true);
                }
                return window.__ca2MoCau;
            }"""
        )
        if not any(m.get("tu") == "IVT" and m.get("den") == "ACC" for m in mo_cau):
            raise AssertionError(f"ivtx:mo-cau={mo_cau} — co su kien mo cau IVT->ACC")

        step = "kiem bang diem cuoi dao IVT"
        bang_diem = page.locator('[data-ivtx-man="bang-diem"]')
        bang_diem.wait_for(state="visible", timeout=5000)
        bd_text = bang_diem.inner_text()
        if "Đảo Kho IVT" not in bd_text and "IVT" not in bd_text:
            raise AssertionError(f"bang-diem='{bd_text[:80]}' — bang diem cuoi dao IVT")
        page.keyboard.press("Escape")
        bang_diem.wait_for(state="detached", timeout=5000)

        step = "di bo tu (60, 0) sang dong 12 giay qua cau"
        bo_qua_canh(page)
        page.evaluate("() => window.IVTX.teleport(60, 0)")
        page.wait_for_function(
            "() => Math.abs(window.IVTX.player.position.x - 60) < 0.5",
            timeout=3000,
        )

        # Giu ArrowRight 12 giay, giu z trong [-0.2, 1.4] de qua cua cau vao trung tam [-2, 2]
        z_adjusts = 0
        page.keyboard.down("ArrowRight")
        t_start = time.monotonic()
        try:
            while time.monotonic() - t_start < 12.0:
                z_now = page.evaluate("() => window.IVTX.player.position.z")
                if z_now < -0.2:
                    z_adjusts += 1
                    page.keyboard.down("ArrowDown")
                    page.wait_for_timeout(140)
                    page.keyboard.up("ArrowDown")
                elif z_now > 1.4:
                    z_adjusts += 1
                    page.keyboard.down("ArrowUp")
                    page.wait_for_timeout(120)
                    page.keyboard.up("ArrowUp")
                else:
                    page.wait_for_timeout(150)
        finally:
            page.keyboard.up("ArrowRight")

        step = "kiem nhan vat tren Dao So Quy ACC va HUD doi ten dao"
        page.wait_for_function(
            """() => {
                const t = document.querySelector('[data-ivtx-hud-dao="1"]')?.textContent || '';
                return t.includes('Đảo Sổ Quỹ ACC');
            }""",
            timeout=5000,
        )
        pos = page.evaluate(
            """async () => {
                const bd = await import('/ext/ban-do.js');
                const p = window.IVTX.player.position;
                return {
                    x: p.x, y: p.y, z: p.z,
                    dao: bd.daoTai(p.x, p.z),
                    hudDao: document.querySelector('[data-ivtx-hud-dao="1"]')?.textContent || '',
                };
            }"""
        )
        if pos["dao"] != "ACC" or abs(pos["y"]) >= 0.5:
            raise AssertionError(f"vi tri={pos} (chinh z {z_adjusts} lan) — tren Dao So Quy ACC")

        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(IMG_DIR / "d2-ca2.png"))

        if errors:
            return False, f"console — {errors[0]} — khong co loi console"
        return True, f"chinh z {z_adjusts} lan"
    except Exception as exc:
        return False, f"{step} — {exc} — sang ACC qua cau"
    finally:
        ctx.close()


def ca3_acc_exam(browser) -> tuple[bool, str]:
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors: list[str] = []
    attach_error_listeners(page, errors)
    step = "mo trang"
    try:
        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        enter_island(page, "ACC", use_touch=False, continue_save=False)
        bo_qua_canh(page)

        step = "toi Dai Sat Hach ACC va mo man thi"
        page.evaluate(
            """async () => {
                const bd = await import('/ext/ban-do.js');
                window.IVTX.teleport(bd.DAI_SAT_HACH.ACC[0], bd.DAI_SAT_HACH.ACC[1]);
            }"""
        )
        page.locator("#interact").wait_for(state="visible", timeout=5000)
        page.locator("#interact").click()

        thi_man = page.locator('[data-ivtx-man="thi"]')
        thi_man.wait_for(state="visible", timeout=5000)

        step = "tra loi 10/12 dung va nop bai"
        q_list = page.evaluate(
            """async () => {
                const de = await import('/ext/de.js');
                await de.napDe();
                return de.thiViet('ACC').map(id => {
                    const q = de.cauHoi(id);
                    return {
                        id,
                        prompt: q.prompt,
                        correct: q.options.find(o => o.correct).text,
                        wrong: q.options.find(o => !o.correct).text,
                    };
                });
            }"""
        )
        n = len(q_list)  # đề viết ACC đổi số câu theo de.json (77 câu: 14 câu thi)
        if n < 10:
            raise AssertionError(f"co {n} cau ACC — >= 10 cau")
        pt_dung = round((n - 2) / n * 100)

        for idx in range(n):
            prompt_now = thi_man.inner_text()
            matched = next((q for q in q_list if q["prompt"] in prompt_now), q_list[idx])
            target_text = matched["correct"] if idx < n - 2 else matched["wrong"]
            opts = thi_man.locator(".ivtx-opt")
            picked = False
            for j in range(opts.count()):
                if (opts.nth(j).locator("span").nth(1).text_content() or "").strip() == target_text.strip():
                    opts.nth(j).click()
                    picked = True
                    break
            if not picked:
                raise AssertionError(f"khong tim thay lua chon cau {idx+1}")
            if idx < n - 1:
                thi_man.locator('button:has-text("Câu sau")').click()

        page.locator('[data-ivtx-btn="nop-bai"]').click()
        kq = page.locator('[data-ivtx-thi-ket-qua="1"]')
        kq.wait_for(state="visible", timeout=5000)

        step = "kiem ket qua 83%, dat, dai xong, huy hieu ACC"
        pt = kq.locator("[data-ivtx-ket-qua-pt]").get_attribute("data-ivtx-ket-qua-pt")
        kq_text = kq.inner_text()
        if pt != str(pt_dung) or "Đạt" not in kq_text:
            raise AssertionError(f"pt={pt}, text='{kq_text[:120]}' — {pt_dung}% va Dat")

        state = page.evaluate(
            """() => {
                const daiDone = !!document.getElementById('ivtx-st-dai-ACC')?.classList.contains('station-mastered');
                const save = JSON.parse(localStorage.getItem('ivtx_save_v1') || '{}');
                return { daiDone, huyHieu: save.huy_hieu || [] };
            }"""
        )
        if not state["daiDone"]:
            raise AssertionError("dai-ACC chua doi sang station-mastered — dai doi dang da xong")
        if "ACC" not in state["huyHieu"]:
            raise AssertionError(f"huy_hieu={state['huyHieu']} — co ACC trong ivtx_save_v1")

        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(IMG_DIR / "d2-ca3.png"))
        page.keyboard.press("Escape")
        thi_man.wait_for(state="detached", timeout=5000)

        if errors:
            return False, f"console — {errors[0]} — khong co loi console"
        return True, ""
    except Exception as exc:
        return False, f"{step} — {exc} — dat 83% va huy hieu ACC"
    finally:
        ctx.close()


def ca4_pmkt_hotline_and_overlays(browser) -> tuple[bool, str]:
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors: list[str] = []
    attach_error_listeners(page, errors)
    step = "mo trang"
    try:
        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        enter_island(page, "PMKT", use_touch=False, continue_save=False)
        bo_qua_canh(page)

        step = "Tong Dai PMKT -> 2 buoc hotline dung"
        page.evaluate(
            """async () => {
                const bd = await import('/ext/ban-do.js');
                window.IVTX.teleport(bd.TONG_DAI.PMKT[0], bd.TONG_DAI.PMKT[1]);
            }"""
        )
        page.locator("#interact").wait_for(state="visible", timeout=5000)
        page.locator("#interact").click()
        page.locator("#dialog").wait_for(state="visible", timeout=5000)

        hl_answers = page.evaluate(
            """async () => {
                const de = await import('/ext/de.js');
                await de.napDe();
                const dlgText = document.getElementById('dialog')?.innerText || '';
                for (const id of de.hotline('PMKT')) {
                    const q = de.cau(id);
                    if (dlgText.includes(q.khach_noi)) {
                        const b1 = de.cauHotline(id, 'nguyen_nhan').options.find(o => o.correct)?.text;
                        const b2 = de.cauHotline(id, 'huong_xu_ly').options.find(o => o.correct)?.text;
                        return { id, b1, b2 };
                    }
                }
                return null;
            }"""
        )
        if not hl_answers or not hl_answers["b1"] or not hl_answers["b2"]:
            raise AssertionError("khong tim thay cau hotline PMKT trong de.js")

        answer_current_dialog(page, hl_answers["b1"], use_touch=False)
        page.locator("#dialog").wait_for(state="visible", timeout=5000)
        answer_current_dialog(page, hl_answers["b2"], use_touch=False)

        step = "toast 3 sao"
        page.wait_for_function(
            "() => (document.getElementById('toast')?.textContent || '').includes('3 sao')",
            timeout=5000,
        )

        step = "Ban do lon (M) mo va dong Esc"
        page.keyboard.press("m")
        ban_do = page.locator('[data-ivtx-man="ban-do"]')
        ban_do.wait_for(state="visible", timeout=5000)
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(IMG_DIR / "d2-ca4.png"))
        page.keyboard.press("Escape")
        ban_do.wait_for(state="detached", timeout=5000)

        step = "So tay (J) mo va dong Esc"
        page.keyboard.press("j")
        so_tay = page.locator('[data-ivtx-man="so-tay"]')
        so_tay.wait_for(state="visible", timeout=5000)
        page.keyboard.press("Escape")
        so_tay.wait_for(state="detached", timeout=5000)

        if errors:
            return False, f"console — {errors[0]} — khong co loi console"
        return True, ""
    except Exception as exc:
        return False, f"{step} — {exc} — dat hotline 3 sao va M/J/Esc"
    finally:
        ctx.close()


def measure_fps_5s(page) -> dict:
    return page.evaluate(
        """() => new Promise(resolve => {
            let frames = 0;
            const t0 = performance.now();
            function step(now) {
                frames++;
                if (now - t0 >= 5000) {
                    const ms = now - t0;
                    resolve({ frames, ms, fps: frames * 1000 / ms });
                    return;
                }
                requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        })"""
    )


def ca5_mobile_touch_and_fps(browser) -> tuple[bool, str]:
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844},
        has_touch=True,
        is_mobile=True,
    )
    page = ctx.new_page()
    errors: list[str] = []
    attach_error_listeners(page, errors)
    step = "mo trang mobile"
    try:
        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)

        step = "Ca 1 bang cham"
        page.locator('[data-ivtx-mo-dau]').wait_for(state="visible", timeout=5000)
        enter_island(page, "IVT", use_touch=True, continue_save=False)
        trigger_day1_and_answer_3(page, use_touch=True, shot_path=IMG_DIR / "d2-ca5.png")

        step = "kiem nut HUD va joystick khong bi che"
        for sel in ['[data-ivtx-btn="dien-thoai"]', '[data-ivtx-btn="ban-do"]', '[data-ivtx-btn="so-tay"]', "#joystick"]:
            loc = page.locator(sel)
            if loc.count() > 0 and loc.first.is_visible():
                check_not_occluded(page, loc.first, sel)

        step = "do FPS 5 giay tren Dao Kho IVT"
        fps_ivt = measure_fps_5s(page)
        if fps_ivt["frames"] < 5:
            raise AssertionError(f"FPS IVT qua thap: {fps_ivt}")

        step = "do FPS 5 giay tren Dao So Quy ACC"
        bo_qua_canh(page)
        page.evaluate("() => document.dispatchEvent(new CustomEvent('ivtx:toi', { detail: { pm: 'ACC', so: '' } }))")
        page.wait_for_function(
            "() => (document.querySelector('[data-ivtx-hud-dao=\"1\"]')?.textContent || '').includes('Đảo Sổ Quỹ ACC')",
            timeout=5000,
        )
        fps_acc = measure_fps_5s(page)
        if fps_acc["frames"] < 5:
            raise AssertionError(f"FPS ACC qua thap: {fps_acc}")

        if errors:
            return False, f"console — {errors[0]} — khong co loi console"
        return True, f"IVT {fps_ivt['fps']:.1f}fps, ACC {fps_acc['fps']:.1f}fps"
    except Exception as exc:
        return False, f"{step} — {exc} — dat mobile touch va FPS"
    finally:
        ctx.close()


def ca6_old_game_quest(browser) -> tuple[bool, str]:
    ctx = browser.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    errors: list[str] = []
    attach_error_listeners(page, errors)
    step = "mo trang"
    try:
        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_function("() => !!window.IVTX", timeout=10000)

        step = "vao Choi moi -> Dao Kho IVT"
        enter_island(page, "IVT", use_touch=False, continue_save=False)

        xp_before_txt = (page.locator("#xp-text").text_content() or "").strip()
        xp_before = int(xp_before_txt.split("/")[0].strip())

        step = "tu dan duong nhiem vu cu o Lang Khoi Dau"
        nav_btn = page.locator("#quest-nav-btn")
        nav_btn.wait_for(state="visible", timeout=5000)
        nav_btn.click()

        # Tu dan duong thuong tu mo #dialog khi toi noi; neu chua tu mo thi bam #interact
        try:
            page.wait_for_function("() => !!document.getElementById('dialog')?.open", timeout=15000)
        except Exception:
            page.locator("#interact").wait_for(state="visible", timeout=3000)
            page.locator("#interact").click()
            page.locator("#dialog").wait_for(state="visible", timeout=5000)

        step = "tra loi 1 cau nhiem vu cu"
        correct_label = page.evaluate(
            """() => {
                const txt = document.getElementById('dialog')?.innerText || '';
                for (const q of (window.IVT_QUESTIONS || [])) {
                    if (txt.includes(q.prompt.slice(0, 35)) || txt.includes(q.title)) {
                        const opt = q.options.find(o => o.isCorrect);
                        if (opt) return opt.label;
                    }
                }
                return null;
            }"""
        )
        if not correct_label:
            raise AssertionError("khong tim thay cau hoi cu trong window.IVT_QUESTIONS")

        btns = page.locator("#dialog .answer")
        picked = False
        for i in range(btns.count()):
            if correct_label in (btns.nth(i).text_content() or ""):
                btns.nth(i).click()
                picked = True
                break
        if not picked:
            raise AssertionError(f"khong thay dap an '{correct_label[:40]}'")

        page.locator("#next-question").wait_for(state="visible", timeout=5000)
        page.locator("#next-question").click()
        page.wait_for_function(
            """(before) => {
                const t = document.getElementById('xp-text')?.textContent || '0 / 100 XP';
                const val = parseInt(t.split('/')[0].trim(), 10);
                return val > before;
            }""",
            arg=xp_before,
            timeout=5000,
        )
        xp_after_txt = (page.locator("#xp-text").text_content() or "").strip()

        if page.evaluate("() => !!document.getElementById('dialog')?.open"):
            page.locator("#close-dialog").click()
        IMG_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(IMG_DIR / "d2-ca6.png"))

        if errors:
            return False, f"console — {errors[0]} — khong co loi console"
        return True, f"EXP {xp_before_txt} -> {xp_after_txt}"
    except Exception as exc:
        return False, f"{step} — {exc} — EXP cu tang"
    finally:
        ctx.close()


def main() -> int:
    run_build()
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
        cases = [
            (1, ca1_desktop_new_player),
            (2, ca2_bridge_and_walk_to_acc),
            (3, ca3_acc_exam),
            (4, ca4_pmkt_hotline_and_overlays),
            (5, ca5_mobile_touch_and_fps),
            (6, ca6_old_game_quest),
        ]
        passed = 0
        with sync_playwright() as p:
            try:
                browser = p.chromium.launch(headless=True)
            except Exception:
                browser = p.chromium.launch(headless=True, channel="chrome")
            try:
                for num, fn in cases:
                    ok, msg = fn(browser)
                    if ok:
                        passed += 1
                        note = f" ({msg})" if msg else ""
                        print(f"CA {num} DAT{note}", flush=True)
                    else:
                        print(f"CA {num} LOI: {msg}", flush=True)
            finally:
                browser.close()
        print(f"TONG: {passed}/{len(cases)} DAT", flush=True)
        return 0 if passed == len(cases) else 1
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
