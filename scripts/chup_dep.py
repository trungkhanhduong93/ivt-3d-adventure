"""Chụp ảnh 3 đảo ở 2 góc (gần mặc định và xa toàn cảnh) theo chế độ đồ hoạ.

Chạy: python scripts/chup_dep.py --che-do smooth --ra out_dir
"""
import argparse
from pathlib import Path
import subprocess
import sys

import kiem_do_hoa as k
from playwright.sync_api import sync_playwright

CONG = 4198
DAO = {"IVT": (0, 0), "ACC": (200, 0), "PMKT": (200, -155)}

MO_KHOA_CANH = """() => {
  const s = window.IVTX.save.get() || {};
  s.canh_dao_ACC = true; s.canh_dao_PMKT = true;
  s['canh_cau_IVT-ACC'] = true; s['canh_cau_ACC-PMKT'] = true;
  window.IVTX.save.set(s);
}"""


def doi_khung(pg):
    pg.evaluate("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--che-do", choices=["smooth", "ultra"], required=True)
    ap.add_argument("--ra", required=True)
    args = ap.parse_args()

    ra = Path(args.ra)
    ra.mkdir(parents=True, exist_ok=True)
    proc = subprocess.Popen(
        ["node", "node_modules/vite/bin/vite.js", "--port", str(CONG), "--strictPort"],
        cwd=str(k.ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        k.wait_port("127.0.0.1", CONG, timeout=60)
        with sync_playwright() as p:
            b = p.chromium.launch(headless=True, channel="chrome")
            try:
                ctx = b.new_context(viewport={"width": 1856, "height": 906})
                ctx.add_init_script(
                    f"localStorage.setItem('ivt_perf_mode', '{args.che_do}'); localStorage.setItem('ivt_perf_tay', '1');"
                )
                pg = ctx.new_page()
                pg.goto(f"http://127.0.0.1:{CONG}", wait_until="networkidle")
                pg.wait_for_function("() => !!window.IVTX")
                k.enter_game(pg)
                pg.evaluate(MO_KHOA_CANH)
                perf_dau = pg.evaluate("() => IVTX.perf()")
                print(f"[chup_dep] che do: {perf_dau} (yeu cau: {args.che_do})")
                if perf_dau != args.che_do:
                    raise RuntimeError(f"Che do thuc te {perf_dau} != {args.che_do}")
                for ten, (cx, cz) in DAO.items():
                    pg.evaluate("() => window.IVTX.setCameraOverride(null)")
                    pg.evaluate("([x, z]) => IVTX.teleport(x, z)", [cx, cz])
                    pg.wait_for_timeout(3000)
                    doi_khung(pg)
                    perf = pg.evaluate("() => IVTX.perf()")
                    print(f"[{ten}] gan | perf={perf}")
                    pg.screenshot(path=str(ra / f"{ten}-{args.che_do}-gan.png"))

                    pg.evaluate(
                        """([cx, cz]) => {
                            window.IVTX.setCameraOverride((dt, c) => {
                                c.position.set(cx, 90, cz + 110);
                                c.lookAt(cx, 0, cz);
                            });
                        }""",
                        [cx, cz],
                    )
                    pg.wait_for_timeout(3000)
                    doi_khung(pg)
                    perf = pg.evaluate("() => IVTX.perf()")
                    print(f"[{ten}] xa  | perf={perf}")
                    pg.screenshot(path=str(ra / f"{ten}-{args.che_do}-xa.png"))
                pg.evaluate("() => window.IVTX.setCameraOverride(null)")
                ctx.close()
            finally:
                b.close()
    finally:
        k.stop_proc(proc)


if __name__ == "__main__":
    sys.exit(main() or 0)
