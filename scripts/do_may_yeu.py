"""Đo fps game 3D trên 3 hồ sơ máy (khoe, may_yeu, dien_thoai) và bóc tách chi phí từng nhóm (--boc) ở 3 đảo.

Chạy:
  python scripts/do_may_yeu.py --ho-so khoe --json out.json
  python scripts/do_may_yeu.py --boc --ho-so khoe
"""
import argparse
import json
from pathlib import Path
import statistics
import subprocess
import sys

import kiem_do_hoa as k
from playwright.sync_api import sync_playwright

CONG = 4197
DAO = {"IVT": (0, 0), "ACC": (200, 0), "PMKT": (200, -155)}
HO_SO = {
    "khoe": {"viewport": {"width": 1856, "height": 906}, "device_scale_factor": 1, "cpu": 1},
    "may_yeu": {"viewport": {"width": 1366, "height": 768}, "device_scale_factor": 1, "cpu": 4},
    "dien_thoai": {"viewport": {"width": 390, "height": 844}, "device_scale_factor": 3, "has_touch": True, "is_mobile": True, "cpu": 6},
}
NHOM_BOC = ("bong", "thu", "hat", "instanced", "trong_suot", "giao_dien")

MO_KHOA_CANH = """() => {
  const s = window.IVTX.save.get() || {};
  s.canh_dao_ACC = true; s.canh_dao_PMKT = true;
  s['canh_cau_IVT-ACC'] = true; s['canh_cau_ACC-PMKT'] = true;
  window.IVTX.save.set(s);
}"""

# Ghi khung dài nhất trong 2 giây ngay sau khi dịch chuyển tới đảo
SAU_DICH = """async ([x, z]) => {
  const d = []; let t0 = performance.now(), last = t0;
  IVTX.teleport(x, z);
  await new Promise((r) => {
    const f = () => { const now = performance.now(); d.push(now - last); last = now;
      if (now - t0 < 2000) requestAnimationFrame(f); else r(); };
    requestAnimationFrame(f);
  });
  return d.length ? +Math.max(...d).toFixed(1) : 0;
}"""

# Đo fps, p50, p95, max và thời gian khung trung bình trong ms mili-giây
DO_KHUNG = """async (ms) => {
  const d = []; let t0 = performance.now(), last = t0;
  await new Promise((r) => {
    const f = () => { const now = performance.now(); d.push(now - last); last = now;
      if (now - t0 < ms) requestAnimationFrame(f); else r(); };
    requestAnimationFrame(f);
  });
  d.shift(); if (!d.length) return {fps: 0, p50: 0, p95: 0, max: 0, tb: 0};
  const tong = d.reduce((a, b) => a + b, 0);
  d.sort((a, b) => a - b);
  const q = (p) => +d[Math.min(d.length - 1, Math.floor(d.length * p))].toFixed(1);
  return {fps: Math.round(1000 * d.length / tong), p50: q(0.5), p95: q(0.95), max: +d.at(-1).toFixed(1), tb: +(tong / d.length).toFixed(2)};
}"""

# Đo riêng thời gian khung trung bình cho --boc, lọc bỏ khung khựng (> max(100, 2.5*p50)) và cắt 10% hai đầu nếu đủ mẫu
DO_KHUNG_BOC = """async (ms) => {
  const d = []; let t0 = performance.now(), last = t0;
  await new Promise((r) => {
    const f = () => { const now = performance.now(); d.push(now - last); last = now;
      if (now - t0 < ms) requestAnimationFrame(f); else r(); };
    requestAnimationFrame(f);
  });
  d.shift(); if (!d.length) return {tb: 0, bo_khung: 0, n: 0};
  const s = [...d].sort((a, b) => a - b);
  const p50 = s[Math.floor(s.length / 2)];
  const nguong = Math.max(100, p50 * 2.5);
  const loc = d.filter((x) => x <= nguong);
  const dung = loc.length ? [...loc].sort((a, b) => a - b) : s;
  const cat = dung.length >= 10 ? Math.floor(dung.length / 10) : 0;
  const lay = dung.slice(cat, dung.length - cat);
  const tong = lay.reduce((a, b) => a + b, 0);
  return {tb: +(tong / lay.length).toFixed(3), bo_khung: d.length - loc.length, n: lay.length};
}"""

CARD_DO_HOA = """() => {
  const gl = IVTX.renderer?.getContext?.() || (() => {
    const cs = [...document.querySelectorAll('canvas')];
    const cv = cs.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight))[0];
    return cv && (cv.getContext('webgl2') || cv.getContext('webgl'));
  })();
  if (!gl) return 'khong_co_webgl';
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
}"""

THONG_TIN = """() => {
  const cs = [...document.querySelectorAll('canvas')];
  const cv = cs.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight))[0];
  const net = cv && cv.clientWidth ? +(cv.width / cv.clientWidth).toFixed(2) : 0;
  const heap = performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null;
  return { ...IVTX.info(), heap_mb: heap, perf: IVTX.perf(), do_net: net };
}"""

# Tắt một nhóm để đo --boc và lưu trạng thái cũ vào window.__bocBk
TAT_NHOM = """(nhom) => {
  const bk = []; window.__bocBk = { nhom, bk };
  if (nhom === 'giao_dien') {
    const cs = [...document.querySelectorAll('canvas')];
    const cv = cs.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight))[0];
    const an = (el) => {
      for (const c of el.children) {
        if (c === cv || c.tagName === 'SCRIPT' || c.tagName === 'STYLE') continue;
        if (cv && c.contains(cv)) { an(c); continue; }
        if (getComputedStyle(c).display !== 'none') { bk.push([c, c.style.display]); c.style.display = 'none'; }
      }
    };
    an(document.body); return bk.length;
  }
  IVTX.scene.traverse((o) => {
    if (nhom === 'bong' && o.isLight && o.castShadow) { bk.push([o, o.castShadow]); o.castShadow = false; return; }
    const ten = o.name || '';
    const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    const khop = (nhom === 'thu' && (ten.startsWith('quai_') || ten.startsWith('than_thu_')))
      || (nhom === 'hat' && (o.isPoints || o.isSprite))
      || (nhom === 'instanced' && o.isInstancedMesh)
      || (nhom === 'trong_suot' && o.isMesh && mats.some((m) => m && m.transparent));
    if (khop) { bk.push([o, o.visible]); o.visible = false; }
  });
  return bk.length;
}"""

BAT_LAI = """() => {
  const b = window.__bocBk; if (!b) return;
  for (const [o, v] of b.bk) {
    if (b.nhom === 'giao_dien') o.style.display = v;
    else if (b.nhom === 'bong') o.castShadow = v;
    else o.visible = v;
  }
  window.__bocBk = null;
}"""

TOP_CON = """() => {
  const ds = IVTX.scene.children.map((c) => {
    let luoi = 0, tg = 0;
    c.traverse((o) => {
      if (!o.isMesh) return;
      luoi += 1;
      const g = o.geometry; if (!g) return;
      const n = g.index ? g.index.count / 3 : (g.attributes?.position ? g.attributes.position.count / 3 : 0);
      tg += Math.round(n * (o.isInstancedMesh ? (o.count || 0) : 1));
    });
    return { ten: c.name || c.uuid.slice(0, 8), pos: [+c.position.x.toFixed(1), +c.position.y.toFixed(1), +c.position.z.toFixed(1)], luoi, tg };
  });
  return {
    top_tg: [...ds].sort((a, b) => b.tg - a.tg).slice(0, 10),
    top_luoi: [...ds].sort((a, b) => b.luoi - a.luoi).slice(0, 10),
  };
}"""


def doi_raf(pg):
    pg.wait_for_timeout(400)
    pg.evaluate("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))")


def do_thuong(pg, ten_hs):
    kq = {}
    for ten, (x, z) in DAO.items():
        sau_dich = pg.evaluate(SAU_DICH, [x, z])
        dung = pg.evaluate(DO_KHUNG, 3000)
        pg.keyboard.down("w")
        pg.keyboard.down("d")
        try:
            di = pg.evaluate(DO_KHUNG, 4000)
        finally:
            pg.keyboard.up("w")
            pg.keyboard.up("d")
        tt = pg.evaluate(THONG_TIN)
        kq[ten] = {"sau_dich_max": sau_dich, "dung": dung, "di": di, **tt}
        print(f"[{ten_hs}] {ten:4} | dich_max {sau_dich}ms | dung {dung['fps']}fps (p50 {dung['p50']} p95 {dung['p95']} max {dung['max']}) | "
              f"di {di['fps']}fps (p50 {di['p50']} p95 {di['p95']} max {di['max']}) | calls {tt['calls']} tri {tt['triangles']} "
              f"geo {tt['geometries']} tex {tt['textures']} | heap {tt['heap_mb']}MB | {tt['perf']} | net {tt['do_net']}")
    return kq


def ghi_bang_ho_so(duong_dan, ten_hs, card, so_vong, dao_kq):
    p = Path(duong_dan)
    p.parent.mkdir(parents=True, exist_ok=True)
    dong = [f"\n## Hồ sơ `{ten_hs}` (vòng={so_vong})\n", f"- Card đồ họa: `{card}`\n"]
    for ten, d in dao_kq.items():
        dong.append(f"\n### {ten_hs} — Đảo {ten}\n")
        dong.append("| Nhóm | Số vật | Trung vị tiết kiệm (ms) | Khoảng min–max (ms) | % so với tb_bat | tb_bat trung vị (ms) |\n")
        dong.append("|---|---:|---:|---:|---:|---:|\n")
        ds_nhom = sorted(
            d["nhom"].items(),
            key=lambda kv: (kv[1]["so_vat"] > 0, kv[1].get("trung_vi_chenh", -1e9)),
            reverse=True,
        )
        for nhom, v in ds_nhom:
            if v["so_vat"] == 0:
                dong.append(f"| {nhom} | 0 | 0.00 | - | 0.0% | - |\n")
            else:
                dong.append(
                    f"| {nhom} | {v['so_vat']} | {v['trung_vi_chenh']:+.2f} | "
                    f"[{v['min_chenh']:+.2f}, {v['max_chenh']:+.2f}] | "
                    f"{v['phan_tram']:+.1f}% | {v['trung_vi_bat']:.2f} |\n"
                )
        tg5 = ", ".join(f"{r['ten']}{r['pos']} ({r['tg']} tg / {r['luoi']} lưới)" for r in d["top_tg"][:5])
        luoi5 = ", ".join(f"{r['ten']}{r['pos']} ({r['luoi']} lưới / {r['tg']} tg)" for r in d["top_luoi"][:5])
        dong.append(f"\n- Top 5 tam giác: {tg5}\n")
        dong.append(f"- Top 5 lưới: {luoi5}\n")
    with p.open("a", encoding="utf-8") as f:
        f.writelines(dong)


def do_boc(pg, ten_hs, so_vong=5):
    card = pg.evaluate(CARD_DO_HOA)
    print(f"[{ten_hs}] card: {card}")
    kq = {}
    for ten, (x, z) in DAO.items():
        pg.evaluate("([x, z]) => IVTX.teleport(x, z)", [x, z])
        pg.wait_for_timeout(5000)
        ds_chenh = {nhom: [] for nhom in NHOM_BOC}
        ds_bat = {nhom: [] for nhom in NHOM_BOC}
        so_vat = {nhom: None for nhom in NHOM_BOC}
        bo_khung = {nhom: 0 for nhom in NHOM_BOC}
        for vong in range(so_vong):
            for nhom in NHOM_BOC:
                if so_vat[nhom] == 0:
                    continue
                if vong % 2 == 0:
                    r_bat = pg.evaluate(DO_KHUNG_BOC, 1000)
                    dem = pg.evaluate(TAT_NHOM, nhom)
                    so_vat[nhom] = dem
                    if dem == 0:
                        pg.evaluate(BAT_LAI)
                        continue
                    try:
                        doi_raf(pg)
                        r_tat = pg.evaluate(DO_KHUNG_BOC, 1000)
                    finally:
                        pg.evaluate(BAT_LAI)
                        doi_raf(pg)
                else:
                    dem = pg.evaluate(TAT_NHOM, nhom)
                    so_vat[nhom] = dem
                    if dem == 0:
                        pg.evaluate(BAT_LAI)
                        continue
                    try:
                        doi_raf(pg)
                        r_tat = pg.evaluate(DO_KHUNG_BOC, 1000)
                    finally:
                        pg.evaluate(BAT_LAI)
                        doi_raf(pg)
                    r_bat = pg.evaluate(DO_KHUNG_BOC, 1000)
                ds_bat[nhom].append(r_bat["tb"])
                ds_chenh[nhom].append(round(r_bat["tb"] - r_tat["tb"], 3))
                bo_khung[nhom] += r_bat["bo_khung"] + r_tat["bo_khung"]

        nhom_kq = {}
        for nhom in NHOM_BOC:
            dem = so_vat[nhom] or 0
            if dem == 0 or not ds_chenh[nhom]:
                nhom_kq[nhom] = {"so_vat": 0}
                continue
            med = round(statistics.median(ds_chenh[nhom]), 2)
            mn = round(min(ds_chenh[nhom]), 2)
            mx = round(max(ds_chenh[nhom]), 2)
            med_bat = round(statistics.median(ds_bat[nhom]), 2)
            pct = round(100 * med / med_bat, 1) if med_bat else 0.0
            nhom_kq[nhom] = {
                "so_vat": dem,
                "trung_vi_chenh": med,
                "min_chenh": mn,
                "max_chenh": mx,
                "trung_vi_bat": med_bat,
                "phan_tram": pct,
                "chenh_vong": ds_chenh[nhom],
                "bo_khung": bo_khung[nhom],
            }

        ds_in = sorted(
            nhom_kq.items(),
            key=lambda kv: (kv[1]["so_vat"] > 0, kv[1].get("trung_vi_chenh", -1e9)),
            reverse=True,
        )
        chuoi = []
        for nhom, v in ds_in:
            if v["so_vat"] == 0:
                chuoi.append(f"{nhom}: 0 vật")
            else:
                bo = f" (bỏ {v['bo_khung']}kh>100ms)" if v["bo_khung"] else ""
                chuoi.append(f"{nhom}({v['so_vat']}): {v['trung_vi_chenh']:+.2f}ms [min {v['min_chenh']:+.2f} max {v['max_chenh']:+.2f}]{bo}")

        top = pg.evaluate(TOP_CON)
        kq[ten] = {"nhom": nhom_kq, **top}
        print(f"[{ten_hs}] {ten:4} | " + " | ".join(chuoi))
        print("  top5 tam giac: " + ", ".join(f"{r['ten']}{r['pos']}({r['tg']}tg/{r['luoi']}l)" for r in top["top_tg"][:5]))
        print("  top5 luoi:     " + ", ".join(f"{r['ten']}{r['pos']}({r['luoi']}l/{r['tg']}tg)" for r in top["top_luoi"][:5]))
    return kq, card


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ho-so", choices=list(HO_SO))
    ap.add_argument("--json")
    ap.add_argument("--boc", action="store_true")
    ap.add_argument("--vong", type=int, default=5)
    ap.add_argument("--bang")
    ap.add_argument("--che-do", choices=["smooth", "ultra"])
    args = ap.parse_args()

    ds_hs = [args.ho_so] if args.ho_so else list(HO_SO)
    proc = subprocess.Popen(["node", "node_modules/vite/bin/vite.js", "--port", str(CONG), "--strictPort"], cwd=str(k.ROOT),
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ket_qua = {}
    try:
        k.wait_port("127.0.0.1", CONG, timeout=60)
        with sync_playwright() as p:
            launch_kw = {"headless": True, "channel": "chrome"}
            if args.boc:
                launch_kw["args"] = ["--disable-gpu-vsync", "--disable-frame-rate-limit"]
            b = p.chromium.launch(**launch_kw)
            try:
                for ten_hs in ds_hs:
                    hs = HO_SO[ten_hs]
                    ctx_kw = {c: v for c, v in hs.items() if c != "cpu"}
                    ctx = b.new_context(**ctx_kw)
                    if args.che_do:
                        ctx.add_init_script(
                            f"localStorage.setItem('ivt_perf_mode', '{args.che_do}'); localStorage.setItem('ivt_perf_tay', '1');"
                        )
                    elif args.boc:
                        ctx.add_init_script("localStorage.setItem('ivt_perf_tay', '1');")
                    pg = ctx.new_page()
                    loi_trang = []
                    pg.on("pageerror", lambda e: loi_trang.append(str(e)))
                    try:
                        pg.goto(f"http://127.0.0.1:{CONG}", wait_until="networkidle")
                        pg.wait_for_function("() => !!window.IVTX")
                        k.enter_game(pg)
                        pg.evaluate(MO_KHOA_CANH)
                        pg.context.new_cdp_session(pg).send("Emulation.setCPUThrottlingRate", {"rate": hs["cpu"]})
                        if args.boc:
                            dao_kq, card = do_boc(pg, ten_hs, args.vong)
                            ket_qua[ten_hs] = {"card": card, "dao": dao_kq, "pageerror": loi_trang}
                            if args.bang:
                                ghi_bang_ho_so(args.bang, ten_hs, card, args.vong, dao_kq)
                        else:
                            dao_kq = do_thuong(pg, ten_hs)
                            ket_qua[ten_hs] = {"dao": dao_kq, "pageerror": loi_trang}
                        if loi_trang:
                            print(f"[{ten_hs}] pageerror ({len(loi_trang)}): {loi_trang[0][:200]}")
                    finally:
                        ctx.close()
            finally:
                b.close()
    finally:
        k.stop_proc(proc)

    if args.json:
        Path(args.json).write_text(json.dumps(ket_qua, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
