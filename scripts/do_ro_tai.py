"""Do luong tai khi mo game va soat ro bo nho khi di qua 3 dao IVT, ACC, PMKT.

Chay:
  python scripts/do_ro_tai.py              # chay ca phan tai va phan ro
  python scripts/do_ro_tai.py --tai        # chi do luong tai qua CDP Network
  python scripts/do_ro_tai.py --ro         # chi do ro bo nho (10 vong)
  python scripts/do_ro_tai.py --ro --vong 5
"""
import argparse
import subprocess
import sys

import kiem_do_hoa as k
from playwright.sync_api import sync_playwright

CONG = 4198
URL = f"http://127.0.0.1:{CONG}"
DAO = [("IVT", 0, 0), ("ACC", 200, 0), ("PMKT", 200, -155)]
NGUONG_RO = 0.02

# Do chi so scene, renderer.info, JS heap va gom nhom geometry theo object gan nhat co name
DO_CHI_SO = """() => {
  const info = window.IVTX.info();
  const counts = {};
  const thuGeoms = new Set();
  let thu = 0;
  window.IVTX.scene.traverse((o) => {
    if (o.name && (o.name.startsWith("quai_") || o.name.startsWith("than_thu_"))) thu++;
    if (o.geometry) {
      let cur = o;
      while (cur && !cur.name) cur = cur.parent;
      const ten = (cur && cur.name) ? cur.name : o.type;
      counts[ten] = (counts[ten] || 0) + 1;
      let p = o;
      while (p) {
        if (p.name && (p.name.startsWith("quai_") || p.name.startsWith("than_thu_"))) {
          thuGeoms.add(o.geometry.uuid);
          break;
        }
        p = p.parent;
      }
    }
  });
  const mem = performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : 0;
  return {
    geometries: info.geometries,
    textures: info.textures,
    heap: mem,
    thu,
    geom_thu: thuGeoms.size,
    counts,
  };
}"""


def rut_gon(url: str) -> str:
    if url.startswith(URL):
        return url[len(URL):] or "/"
    if url.startswith("data:"):
        return url[:60] + ("..." if len(url) > 60 else "")
    return url


def in_moc_tai(ten: str, ds: list[tuple[str, int]]) -> None:
    tong_kb = sum(sz for _, sz in ds) / 1024
    glb = [(u, sz) for u, sz in ds if u.split("?", 1)[0].lower().endswith(".glb")]
    glb_kb = sum(sz for _, sz in glb) / 1024
    print(f"\n=== TAI: {ten} ===")
    print(f"Tong: {len(ds)} file | {tong_kb:.1f} KB")
    print(f"Tong .glb: {glb_kb:.1f} KB ({len(glb)} file)")
    print("Danh sach .glb:")
    for u, sz in glb:
        print(f"  - {rut_gon(u)} ({sz / 1024:.1f} KB)")
    if not glb:
        print("  (khong co)")
    print("Top 15 file nang nhat:")
    for i, (u, sz) in enumerate(sorted(ds, key=lambda x: x[1], reverse=True)[:15], 1):
        print(f"  {i:2}. {sz / 1024:7.1f} KB  {rut_gon(u)}")


def do_tai(browser) -> None:
    ctx = browser.new_context(viewport={"width": 1856, "height": 906})
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    cdp.send("Network.enable")
    urls: dict[str, str] = {}
    da_tai: list[tuple[str, int]] = []
    cdp.on("Network.requestWillBeSent", lambda p: urls.setdefault(p["requestId"], p["request"]["url"]))
    cdp.on("Network.responseReceived", lambda p: urls.__setitem__(p["requestId"], p["response"]["url"]))
    cdp.on("Network.loadingFinished", lambda p: da_tai.append((urls.get(p["requestId"], ""), int(p.get("encodedDataLength", 0)))))

    page.goto(URL, wait_until="networkidle")
    in_moc_tai("Man mo dau (networkidle)", list(da_tai))

    page.wait_for_function("() => !!window.IVTX")
    k.enter_game(page)
    page.wait_for_timeout(10000)
    in_moc_tai("Sau vao game 10s", list(da_tai))
    ctx.close()


def do_ro(browser, so_vong: int) -> bool:
    ctx = browser.new_context(viewport={"width": 1856, "height": 906})
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    page.goto(URL, wait_until="networkidle")
    page.wait_for_function("() => !!window.IVTX")
    # Dat co save bo qua canh dao, cau truoc khi vao game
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
    k.enter_game(page)

    kq = []
    print(f"\n=== RO BO NHO ({so_vong} vong) ===")
    for vong in range(1, so_vong + 1):
        for _, x, z in DAO:
            page.evaluate("([x, z]) => window.IVTX.teleport(x, z)", [x, z])
            page.wait_for_timeout(4000)
        page.evaluate("() => window.IVTX.teleport(0, 0)")
        page.wait_for_timeout(1500)
        cdp.send("HeapProfiler.collectGarbage")
        m = page.evaluate(DO_CHI_SO)
        kq.append(m)
        print(f"Vong {vong:2}: geometries={m['geometries']} textures={m['textures']} heap={m['heap']}MB thu={m['thu']}")
    ctx.close()

    if so_vong < 10:
        print(f"CHI IN SO ({so_vong} < 10 vong, chua ket luan ro)")
        return False

    g1 = (kq[2]["geometries"] + kq[3]["geometries"]) / 2
    g2 = (kq[8]["geometries"] + kq[9]["geometries"]) / 2
    t1 = (kq[2]["textures"] + kq[3]["textures"]) / 2
    t2 = (kq[8]["textures"] + kq[9]["textures"]) / 2
    thu1 = (kq[2]["thu"] + kq[3]["thu"]) / 2
    thu2 = (kq[8]["thu"] + kq[9]["thu"]) / 2
    gt1 = (kq[2]["geom_thu"] + kq[3]["geom_thu"]) / 2
    gt2 = (kq[8]["geom_thu"] + kq[9]["geom_thu"]) / 2

    g_tang = g1 > 0 and (g2 - g1) / g1 > NGUONG_RO
    if g_tang and thu2 != thu1 and ((g2 - g1) - (gt2 - gt1)) / g1 <= NGUONG_RO:
        print(f"Ghi chu: geometries tang {g1:.1f} -> {g2:.1f} dung theo chenh so thu ({thu1:.1f} -> {thu2:.1f}), khong phai ro.")
        g_tang = False

    ro_msgs = []
    if g_tang:
        ro_msgs.append(f"RO: geometries {g1:.1f} -> {g2:.1f}")
    if t1 > 0 and (t2 - t1) / t1 > NGUONG_RO:
        ro_msgs.append(f"RO: textures {t1:.1f} -> {t2:.1f}")

    if not ro_msgs:
        print("KHONG RO")
        return False

    for msg in ro_msgs:
        print(msg)
    c3, c10 = kq[2]["counts"], kq[9]["counts"]
    chenh = sorted(
        ((c10.get(ten, 0) - c3.get(ten, 0), ten, c3.get(ten, 0), c10.get(ten, 0)) for ten in set(c3) | set(c10)),
        reverse=True,
    )
    tang = [x for x in chenh if x[0] > 0][:10]
    if tang:
        print("Top 10 loai geometry tang nhieu nhat (vong 3 -> vong 10):")
        for d, ten, a, b in tang:
            print(f"  +{d:4} ({a} -> {b})  {ten}")
    return True


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--tai", action="store_true", help="Chi chay phan do luong tai")
    ap.add_argument("--ro", action="store_true", help="Chi chay phan do ro bo nho")
    ap.add_argument("--vong", type=int, default=10, help="So vong lap khi do ro (toi thieu 10 moi ket luan)")
    args = ap.parse_args()
    chay_tai = args.tai or not args.ro
    chay_ro = args.ro or not args.tai

    proc = subprocess.Popen(
        ["node", "node_modules/vite/bin/vite.js", "preview", "--port", str(CONG), "--strictPort"],
        cwd=str(k.ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    co_ro = False
    try:
        k.wait_port("127.0.0.1", CONG, timeout=90)
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, channel="chrome", args=["--enable-precise-memory-info"])
            if chay_tai:
                do_tai(browser)
            if chay_ro:
                co_ro = do_ro(browser, args.vong)
            browser.close()
    finally:
        k.stop_proc(proc)
    return 1 if co_ro else 0


if __name__ == "__main__":
    sys.exit(main())
