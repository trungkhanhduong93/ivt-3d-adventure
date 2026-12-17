import { DAO, CAU } from "../../ban-do.js";
import { dangHien } from "../xa-gan.js";

const kenhDao = new Map();
let cheDo = null;
let daNghePerf = false;

function layCheDo(ivtx) {
  return cheDo ?? ivtx?.perf?.() ?? window.IVTX?.perf?.() ?? localStorage.getItem("ivt_perf_mode") ?? "high";
}

function damBaoNghePerf() {
  if (daNghePerf) return;
  daNghePerf = true;
  document.addEventListener("ivtx:perf", (e) => {
    cheDo = e?.detail?.mode || window.IVTX?.perf?.() || localStorage.getItem("ivt_perf_mode") || "high";
  });
}

function trongTam(dao, px, pz) {
  const d = DAO[dao] || CAU.find((c) => c.id === dao);
  if (!d) return true;
  const dx = px < d.minX ? d.minX - px : px > d.maxX ? px - d.maxX : 0;
  const dz = pz < d.minZ ? d.minZ - pz : pz > d.maxZ ? pz - d.maxZ : 0;
  return Math.hypot(dx, dz) < 40;
}

export function dangKy(dao, fn, tuyChon = {}) {
  damBaoNghePerf();
  let kenh = kenhDao.get(dao);
  if (!kenh) {
    kenh = { muc: [], daGan: false, thoiGian: 0 };
    kenhDao.set(dao, kenh);
  }
  kenh.muc.push({ fn, nang: Boolean(tuyChon?.nang) });

  if (!kenh.daGan) {
    const gan = (ivtx) => {
      if (kenh.daGan) return;
      kenh.daGan = true;
      ivtx.onTick((dt) => {
        if (!dangHien(dao)) return;
        const pos = ivtx.player?.position;
        if (pos && !trongTam(dao, pos.x, pos.z)) return;
        const buoc = Math.min(dt, 0.1);
        kenh.thoiGian += buoc;
        const laUltra = layCheDo(ivtx) === "ultra";
        for (let i = 0; i < kenh.muc.length; i++) {
          const m = kenh.muc[i];
          if (laUltra && m.nang) continue;
          m.fn(buoc, kenh.thoiGian);
        }
      });
    };
    if (window.IVTX?.player && window.IVTX?.onTick) gan(window.IVTX);
    else window.IVTX?.ready?.(gan);
  }
}
