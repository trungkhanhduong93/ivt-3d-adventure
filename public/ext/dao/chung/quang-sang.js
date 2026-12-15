const boDemAnhTheoT = new WeakMap();
const boDemVlTheoT = new WeakMap();
const danhSachQuang = new Set();
let daNghePerf = false;

function laUltra() {
  const mode = window.IVTX?.perf?.() || localStorage.getItem("ivt_perf_mode") || "high";
  return mode === "ultra";
}

function damBaoNghePerf() {
  if (daNghePerf) return;
  daNghePerf = true;
  document.addEventListener("ivtx:perf", (e) => {
    const mode = e?.detail?.mode || window.IVTX?.perf?.() || "high";
    const hien = mode !== "ultra";
    for (const sp of danhSachQuang) {
      sp.visible = hien;
    }
  });
}

function layTexQuangSang(T) {
  let tex = boDemAnhTheoT.get(T);
  if (tex) return tex;

  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 64;
  const ctx = cv.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.35, "rgba(255, 255, 255, 0.55)");
  grad.addColorStop(0.75, "rgba(255, 255, 255, 0.12)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  tex = new T.CanvasTexture(cv);
  boDemAnhTheoT.set(T, tex);
  return tex;
}

export function quangSang(T, mau = 0x22d3ee, kichCo = 4, doMo = 0.6) {
  damBaoNghePerf();

  let boDem = boDemVlTheoT.get(T);
  if (!boDem) {
    boDem = new Map();
    boDemVlTheoT.set(T, boDem);
  }
  const ma = new T.Color(mau).getHexString();
  const khoa = `${ma}|${doMo}`;
  let vl = boDem.get(khoa);
  if (!vl) {
    vl = new T.SpriteMaterial({
      map: layTexQuangSang(T),
      color: mau,
      transparent: true,
      opacity: doMo,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    boDem.set(khoa, vl);
  }

  const sp = new T.Sprite(vl);
  sp.scale.set(kichCo, kichCo, 1);
  sp.visible = !laUltra();
  danhSachQuang.add(sp);
  return sp;
}
