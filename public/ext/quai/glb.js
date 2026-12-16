// Quai thu dung tu mo hinh GLB co san (bo Ultimate Monsters cua Quaternius, giay phep CC0).
// Mo hinh giu cu dong goc; ta doi mau theo nguyen to va them hieu ung theo hang.

import { GLTFLoader } from "../lib/three/loaders/GLTFLoader.js";
import * as SkeletonUtils from "../lib/three/utils/SkeletonUtils.js";

const CAO_THEO_HANG = { D: 0.7, C: 0.9, B: 1.2, A: 1.6, S: 2.6, TRUM: 3.2 };
const MUC_THEO_HANG = { D: 0, C: 1, B: 2, A: 3, S: 4, TRUM: 5 };
const MAU_NGUYEN_TO = {
  dat: { chinh: 0x84cc16, phu: 0xa16207, mau1: "#fef9c3", mau2: "#65a30d" },
  nuoc: { chinh: 0x38bdf8, phu: 0xe0f2fe, mau1: "#e0f2fe", mau2: "#0ea5e9" },
  lua: { chinh: 0xdc2626, phu: 0xf59e0b, mau1: "#fef08a", mau2: "#f97316" },
  gio: { chinh: 0xe2e8f0, phu: 0x5eead4, mau1: "#f0fdfa", mau2: "#14b8a6" },
  tong: { chinh: 0x7c3aed, phu: 0xfacc15, mau1: "#fef08a", mau2: "#a855f7" },
};

const boDemGltf = new Map();

function layGltf(Loader, file) {
  const khoa = file instanceof URL ? file.href : String(file);
  let p = boDemGltf.get(khoa);
  if (!p) {
    p = new Loader().loadAsync(khoa).catch((err) => {
      boDemGltf.delete(khoa);
      throw err;
    });
    boDemGltf.set(khoa, p);
  }
  return p;
}

function chuanHoaHang(hang) {
  const h = String(hang || "D").toUpperCase();
  return h === "TRÙM" ? "TRUM" : h;
}

function chinhMauTheoHang(T, hex, hang) {
  const c = new T.Color(hex);
  if (hang === "D" || hang === "C") {
    c.lerp(new T.Color(0xffffff), 0.15);
  } else if (hang === "A" || hang === "S" || hang === "TRUM") {
    c.lerp(new T.Color(0x000000), 0.15);
  }
  return c;
}

function mauTheoNguyenTo(T, tenVL, nguyenTo, hang) {
  const bang = MAU_NGUYEN_TO[String(nguyenTo || "").toLowerCase()];
  if (!bang) return null;
  if (tenVL === "Eye_White") {
    const kq = { mau: 0xffffff, nham: 0.2 };
    if (hang === "S" || hang === "TRUM") {
      kq.phatSang = bang.chinh;
      kq.cuongDo = 0.9;
    }
    return kq;
  }
  if (tenVL.endsWith("_Main")) {
    return { mau: chinhMauTheoHang(T, bang.chinh, hang) };
  }
  if (tenVL.endsWith("_Secondary")) {
    const kq = { mau: chinhMauTheoHang(T, bang.phu, hang) };
    if (hang === "A" || hang === "S" || hang === "TRUM") {
      kq.kimLoai = 0.5;
    }
    return kq;
  }
  return null;
}

function taoCanvas(w, h) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function vlCong(T, tex) {
  return new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  });
}

// Dia mat troi lua sau lung: vong sang + 24 luoi lua, xoay cham
function themDiaSau(T, cha, ds, don, { cao, mau1, mau2 }) {
  const c = taoCanvas(256, 256);
  if (!c) return;
  const ctx = c.getContext("2d");
  const rg = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  rg.addColorStop(0, `${mau2}33`);
  rg.addColorStop(0.6, `${mau2}14`);
  rg.addColorStop(0.7, `${mau1}f0`);
  rg.addColorStop(0.77, `${mau2}88`);
  rg.addColorStop(1, `${mau2}00`);
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = `${mau2}b0`;
  for (let i = 0; i < 24; i++) {
    const dai = i % 2 === 0 ? 30 : 18;
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i / 24) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(-7, 92);
    ctx.quadraticCurveTo(0, 92 + dai * 0.6, 0, 92 + dai);
    ctx.quadraticCurveTo(2, 92 + dai * 0.6, 7, 92);
    ctx.fill();
    ctx.restore();
  }
  const tex = new T.CanvasTexture(c);
  const vl = vlCong(T, tex);
  const hinh = new T.PlaneGeometry(cao * 1.1, cao * 1.1);
  const dia = new T.Mesh(hinh, vl);
  dia.position.set(0, cao * 0.58, -cao * 0.3);
  cha.add(dia);
  don.tex.add(tex);
  don.vl.add(vl);
  don.hinh.add(hinh);
  ds.push((t) => { dia.rotation.z = t * 0.25; });
}

// Vong sang duoi chan, xoay cham
function themVongDat(T, cha, ds, don, { r, mau1, mau2 }) {
  const c = taoCanvas(128, 128);
  if (!c) return;
  const ctx = c.getContext("2d");
  const rg = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
  rg.addColorStop(0, `${mau2}00`);
  rg.addColorStop(0.45, `${mau2}48`);
  rg.addColorStop(0.68, `${mau1}ea`);
  rg.addColorStop(0.8, `${mau2}99`);
  rg.addColorStop(1, `${mau2}00`);
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = `${mau1}cc`;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(64, 64, 44, 0, Math.PI * 2);
  ctx.stroke();
  const g = new T.PlaneGeometry(r * 2, r * 2);
  g.rotateX(-Math.PI / 2);
  const tex = new T.CanvasTexture(c);
  const vl = vlCong(T, tex);
  const vong = new T.Mesh(g, vl);
  vong.position.y = 0.016;
  cha.add(vong);
  don.tex.add(tex);
  don.vl.add(vl);
  don.hinh.add(g);
  ds.push((t) => { vong.rotation.y = t * 0.45; });
}

// Hat sang bay len quanh than (1 InstancedMesh)
function themHat(T, cha, ds, don, { so, r, yDen, mau }) {
  const vl = new T.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending });
  const hinh = new T.OctahedronGeometry(0.025 * (yDen / 2), 0);
  const im = new T.InstancedMesh(hinh, vl, so);
  im.userData.laHat = true;
  const hat = [];
  for (let i = 0; i < so; i++) {
    hat.push({ r: r * (0.35 + (i % 6) * 0.13), goc: (i * 2.39996) % (Math.PI * 2), toc: 0.22 + (i % 4) * 0.06, pha: i / so, k: 0.65 + (i % 3) * 0.3 });
  }
  const m = new T.Matrix4();
  const p = new T.Vector3();
  const q = new T.Quaternion();
  const s = new T.Vector3();
  cha.add(im);
  don.vl.add(vl);
  don.hinh.add(hinh);
  ds.push((t) => {
    for (let i = 0; i < so; i++) {
      const h = hat[i];
      const u = (h.pha + t * h.toc) % 1;
      const a = h.goc + t * 0.4;
      p.set(Math.cos(a) * h.r, 0.08 + u * yDen, Math.sin(a) * h.r);
      const k = h.k * Math.sin(u * Math.PI);
      s.set(k, k * 1.5, k);
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  });
}

// mau: { <ten vat lieu trong GLB>: { mau, phatSang, cuongDo, kimLoai, nham } }
// hieuUng: { mau1, mau2 } (chuoi "#rrggbb") — bat theo hang: B co hat, A them vong dat, S/TRUM them dia sau + den.
export async function taiThuGlb(T, Loader, tuyChon) {
  if (Loader && typeof Loader === "object" && tuyChon === undefined) {
    tuyChon = Loader;
    Loader = GLTFLoader;
  }
  const BoTai = Loader || GLTFLoader;
  const { file, cao, hang = "D", nguyenTo, mau = {}, cuDong = "Idle", hieuUng = {}, hatSang = true } = tuyChon || {};
  const hangNorm = chuanHoaHang(hang);
  const caoDung = cao ?? CAO_THEO_HANG[hangNorm] ?? 0.7;

  const gltf = await layGltf(BoTai, file);
  const goc = new T.Group();
  const mo = SkeletonUtils.clone(gltf.scene);
  mo.updateMatrixWorld(true);

  const hop = new T.Box3().setFromObject(mo);
  const kt = hop.getSize(new T.Vector3());
  const tiLe = kt.y > 0 ? caoDung / kt.y : 1;
  mo.scale.setScalar(tiLe);
  const tam = hop.getCenter(new T.Vector3());
  mo.position.set(-tam.x * tiLe, -hop.min.y * tiLe, -tam.z * tiLe);
  goc.add(mo);

  const don = { hinh: new Set(), vl: new Set(), tex: new Set() };
  const apMau = (m) => {
    const ten = m?.name || "";
    const coNT = mauTheoNguyenTo(T, ten, nguyenTo, hangNorm);
    const ghiDe = mau[ten];
    if (!coNT && !ghiDe) return m;
    const doi = { ...coNT, ...ghiDe };
    const vl = m.clone();
    if (doi.mau != null) vl.color.set(doi.mau);
    if (doi.phatSang != null) {
      vl.emissive.set(doi.phatSang);
      vl.emissiveIntensity = doi.cuongDo ?? 0.4;
    }
    if (doi.kimLoai != null) vl.metalness = doi.kimLoai;
    if (doi.nham != null) vl.roughness = doi.nham;
    don.vl.add(vl);
    return vl;
  };

  mo.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.material = Array.isArray(o.material) ? o.material.map(apMau) : apMau(o.material);
  });

  const ds = [];
  const bangNT = MAU_NGUYEN_TO[String(nguyenTo || "").toLowerCase()];
  const mau1 = hieuUng.mau1 || bangNT?.mau1 || "#fef08a";
  const mau2 = hieuUng.mau2 || bangNT?.mau2 || "#f97316";
  const muc = MUC_THEO_HANG[hangNorm] ?? 0;
  if (muc >= 4) {
    themDiaSau(T, goc, ds, don, { cao: caoDung, mau1, mau2 });
    const den = new T.PointLight(new T.Color(mau2), 2.2, caoDung * 2.5);
    den.position.set(0, caoDung * 0.55, caoDung * 0.45);
    goc.add(den);
  }
  if (muc >= 3) themVongDat(T, goc, ds, don, { r: caoDung * 0.62, mau1, mau2 });
  if (muc >= 2 && hatSang) themHat(T, goc, ds, don, { so: [0, 0, 12, 24, 40, 40][muc], r: caoDung * 0.5, yDen: caoDung * 1.05, mau: new T.Color(mau1) });

  const clips = gltf.animations || [];
  const mixer = new T.AnimationMixer(mo);
  const clip = clips.find((a) => a.name === cuDong || a.name.endsWith(`|${cuDong}`)) || clips[0];
  if (clip) mixer.clipAction(clip).play();

  let tTruoc = null;
  goc.userData.cuDong = clips.map((a) => a.name.split("|").pop());
  goc.userData.capNhat = (t = 0) => {
    mixer.update(tTruoc == null ? 0 : Math.max(0, Math.min(0.1, t - tTruoc)));
    tTruoc = t;
    for (const f of ds) f(t);
  };
  goc.userData.huy = () => {
    mixer.stopAllAction();
    mixer.uncacheRoot(mo);
    goc.traverse((o) => { if (o.isLight) o.dispose?.(); });
    for (const h of don.hinh) h.dispose?.();
    for (const v of don.vl) v.dispose?.();
    for (const tex of don.tex) tex.dispose?.();
    don.hinh.clear();
    don.vl.clear();
    don.tex.clear();
  };
  return goc;
}
