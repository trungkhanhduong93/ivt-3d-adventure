// Ban thu than thu dung bang code (4 con mau: D, C, B; S dung Phuong Hoang co san)
import {
  taoBoVatLieu, taoKhoi, taoNhom, themHatSang, dongGoiThu,
  hinhXoay, hinhOng, longVu, matCute,
} from "../mau-chung.js";
import { dungLua } from "../mau-lua.js";

// Than nam ngang: tien dien hinhXoay theo truc Y roi xoay cho truc nam doc +Z (dau o +Z)
function thanNgang(T, cha, diem, vl, tuyChon = {}) {
  const m = taoKhoi(T, hinhXoay(T, diem, 24), vl, { rx: Math.PI / 2, ...tuyChon, cha });
  return m;
}

function vongDat(T, cha, boVL, dsDong, { r = 0.7, mau = 0xfbbf24, y = 0.02 } = {}) {
  const n = taoNhom(T, cha, 0, y, 0);
  taoKhoi(T, new T.TorusGeometry(r, 0.018, 6, 48), boVL.vlSang(mau, 1.3), { rx: Math.PI / 2, cha: n });
  taoKhoi(T, new T.TorusGeometry(r * 0.82, 0.01, 6, 40), boVL.vlSang(mau, 0.9), { rx: Math.PI / 2, cha: n });
  const gNgoc = new T.OctahedronGeometry(0.035, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    taoKhoi(T, gNgoc, boVL.vlSang(mau, 1.5), { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.03, cha: n });
  }
  dsDong.push({ kieu: "xoayY", doiTuong: n, tocDo: 0.5 });
  return n;
}

// Van vay ca: vang cam, mang trang, dau do cam
function texVayCa(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#f59e0b");
  g.addColorStop(0.55, "#fb923c");
  g.addColorStop(1, "#fbbf24");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (const [x, y, rx, ry] of [[40, 120, 30, 46], [150, 80, 38, 30], [210, 170, 26, 40], [95, 200, 22, 18]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(180,83,9,0.45)";
  ctx.lineWidth = 2;
  for (let hang = 0; hang < 12; hang++) {
    for (let cot = 0; cot < 14; cot++) {
      const x = cot * 20 + (hang % 2) * 10;
      const y = 40 + hang * 18;
      ctx.beginPath();
      ctx.arc(x, y, 10, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// D: Cun Tuat (Dat) - cun con long caramel, vong co la xanh, ngoc bich, mam la tren dau
function dungCunTuat(T, goc, boVL, dsDong) {
  const M = { long: 0xe0a463, dam: 0x9a5b2c, kem: 0xfff1d6, la: 0x65a30d, ngoc: 0x34d399, mui: 0x1f1410 };
  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.4 });
  thanNgang(T, than, [[0, -0.25], [0.12, -0.22], [0.17, -0.1], [0.18, 0.03], [0.16, 0.15], [0.1, 0.22], [0, 0.25]],
    boVL.vl(M.long, { nham: 0.85 }), { y: 0.3, sy: 0.95 });
  taoKhoi(T, new T.SphereGeometry(0.12, 16, 12), boVL.vl(M.kem), { y: 0.25, z: 0.12, sx: 1.1, sy: 0.9, sz: 0.8, cha: than });

  for (const [x, z] of [[-0.1, 0.13], [0.1, 0.13], [-0.1, -0.13], [0.1, -0.13]]) {
    taoKhoi(T, new T.CylinderGeometry(0.06, 0.055, 0.18, 10), boVL.vl(M.long), { x, y: 0.12, z, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.068, 12, 8), boVL.vl(M.kem), { x, y: 0.04, z: z + 0.015, sy: 0.6, cha: than });
  }

  const duoi = taoNhom(T, than, 0, 0.36, -0.22);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.1, -0.08], [0, 0.2, -0.05], [0, 0.22, 0.03]], (t) => 0.045 * (1 - t * 0.6), 8),
    boVL.vl(M.long), { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.035, 10, 8), boVL.vl(M.kem), { y: 0.22, z: 0.04, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.55, tocDo: 7 });

  const dau = taoNhom(T, than, 0, 0.62, 0.17);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.07, tocDo: 1.6 });
  taoKhoi(T, new T.SphereGeometry(0.25, 28, 20), boVL.vl(M.long, { nham: 0.85 }), { sx: 1.08, sy: 0.95, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.11, 16, 12), boVL.vl(M.kem), { y: -0.07, z: 0.21, sx: 1.15, sy: 0.72, sz: 0.8, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.036, 10, 8), boVL.vl(M.mui, { nham: 0.3 }), { y: -0.03, z: 0.3, sx: 1.3, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.04, 10, 8), boVL.vl(0xf472b6), { y: -0.13, z: 0.25, sx: 0.9, sy: 0.5, sz: 0.6, cha: dau });
  const mat = matCute(T, "cute", { kichThuoc: 0.15, khoangCach: 0.105, xoayY: 0.3 });
  mat.position.set(0, 0.04, 0.235);
  dau.add(mat);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.2, 0.08, -0.02);
    taoKhoi(T, new T.SphereGeometry(0.11, 14, 10), boVL.vl(M.dam), { y: -0.08, sx: 0.5, sy: 1, sz: 0.3, rz: ben * 0.45, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, rz0: 0, bienDo: 0.18, tocDo: 3.2, pha: ben });
  }

  const mam = taoNhom(T, dau, 0, 0.23, 0.02);
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.16, 0.09, 0.03), boVL.vl(M.la, { nham: 0.5, haiMat: true }), { rz: ben * 0.6, cha: mam });
  }
  taoKhoi(T, new T.CylinderGeometry(0.008, 0.01, 0.05, 6), boVL.vl(M.la), { y: 0.0, cha: mam });
  dsDong.push({ kieu: "vayZ", doiTuong: mam, bienDo: 0.22, tocDo: 2.6 });

  taoKhoi(T, new T.TorusGeometry(0.13, 0.024, 8, 24), boVL.vl(M.la, { nham: 0.55 }), { y: 0.45, z: 0.17, rx: 1.25, cha: than });
  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.04, 1), boVL.vl(M.ngoc, { phatSang: M.ngoc, cuongDo: 1.2, nham: 0.2 }),
    { y: 0.38, z: 0.29, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.8, den: 2.0, tocDo: 2.5 });
}

// C: Ca Chep Vang (Nuoc) - ca chep van vay, vay to mem, rau vang, ngoc nuoc bay tren dau
function dungCaChep(T, goc, boVL, dsDong) {
  const M = { vay: 0xfed7aa, vang: 0xfbbf24, nuoc: 0x38bdf8, ngoc: 0x7dd3fc };
  const bay = taoNhom(T, goc, 0, 0.6, 0);
  bay.rotation.y = -1.1;
  bay.scale.setScalar(1.45);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.55, bienDo: 0.06, tocDo: 1.8 });
  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "vayY", doiTuong: than, bienDo: 0.12, tocDo: 2.2 });

  const vlThan = new T.MeshStandardMaterial({ map: texVayCa(T), roughness: 0.35, metalness: 0.25 });
  boVL.ds.push(vlThan);
  thanNgang(T, than, [[0, -0.34], [0.05, -0.3], [0.09, -0.2], [0.15, -0.05], [0.18, 0.08], [0.16, 0.2], [0.11, 0.29], [0, 0.35]],
    vlThan, { sx: 0.82, sy: 1.18 });

  const mat = matCute(T, "cute", { kichThuoc: 0.11, khoangCach: 0.095, xoayY: 0.75, maHong: false });
  mat.position.set(0, 0.06, 0.25);
  than.add(mat);
  taoKhoi(T, new T.TorusGeometry(0.028, 0.01, 6, 14), boVL.vl(0xe11d48), { z: 0.345, y: -0.02, cha: than });
  // Dom do tancho tren dinh dau
  taoKhoi(T, new T.SphereGeometry(0.07, 14, 8), boVL.vl(0xdc2626, { nham: 0.4 }), { y: 0.15, z: 0.19, sx: 1.1, sy: 0.35, sz: 1, cha: than });

  const vlVay = boVL.vl(0xffedd5, { nham: 0.3, trongSuot: 0.72, haiMat: true, phatSang: 0xfdba74, cuongDo: 0.55 });
  for (const ben of [-1, 1]) {
    const rau = taoNhom(T, than, ben * 0.04, -0.03, 0.33);
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [ben * 0.06, -0.02, 0.03], [ben * 0.13, -0.05, 0], [ben * 0.18, -0.03, -0.06]],
      (t) => 0.009 * (1 - t * 0.7), 5), boVL.vl(M.vang, { kimLoai: 0.6, nham: 0.3 }), { cha: rau });
    dsDong.push({ kieu: "vayY", doiTuong: rau, bienDo: 0.25, tocDo: 2.4, pha: ben });

    const vayNguc = taoNhom(T, than, ben * 0.13, -0.08, 0.1);
    taoKhoi(T, longVu(T, 0.26, 0.26, 0.05), vlVay, { rz: ben * 2.2, rx: -0.5, cha: vayNguc });
    dsDong.push({ kieu: "vayZ", doiTuong: vayNguc, bienDo: 0.3, tocDo: 3.5, pha: ben });
  }
  for (let i = 0; i < 5; i++) {
    taoKhoi(T, longVu(T, 0.17 - i * 0.015, 0.2, 0.03), vlVay, { y: 0.19, z: 0.12 - i * 0.07, rx: -0.5, cha: than });
  }

  const duoi = taoNhom(T, than, 0, 0, -0.32);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.4, tocDo: 3.6 });
  for (let k = -3; k <= 3; k++) {
    taoKhoi(T, longVu(T, 0.44 - Math.abs(k) * 0.03, 0.28, 0.06), vlVay, { rx: -Math.PI / 2 + k * 0.2, cha: duoi });
  }

  const ngoc = taoKhoi(T, new T.SphereGeometry(0.06, 16, 12), boVL.vl(M.ngoc, { phatSang: M.nuoc, cuongDo: 1.4, nham: 0.1, trongSuot: 0.85 }),
    { y: 0.42, z: 0.05, cha: bay });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.2, tocDo: 2, bienDo: 0.2 });
  themHatSang(T, goc, boVL, dsDong, { soHat: 7, rVong: 0.5, yTu: 0.2, yDen: 1.1, mau: M.ngoc, kichThuoc: 0.03 });
}

// B: Kim Nguu Giap Vang (Dat) - bo thien nguu sung vang, giap vai, chom sao Kim Nguu sang tren hong
function dungKimNguu(T, goc, boVL, dsDong) {
  const M = { long: 0x8c3b1c, dam: 0x5b2412, kem: 0xf5e1c0, vang: 0xfbbf24, ngoc: 0x34d399, sao: 0xfff7d6 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22 });
  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.02, tocDo: 1.8 });

  thanNgang(T, than, [[0, -0.45], [0.2, -0.42], [0.3, -0.3], [0.33, -0.1], [0.34, 0.1], [0.32, 0.25], [0.22, 0.4], [0, 0.45]],
    boVL.vl(M.long, { nham: 0.8 }), { y: 0.6, sx: 0.95 });
  taoKhoi(T, new T.SphereGeometry(0.3, 24, 16), boVL.vl(M.long, { nham: 0.8 }), { y: 0.8, z: 0.2, sx: 1.1, sy: 0.9, cha: than });

  for (const [x, z] of [[-0.18, 0.26], [0.18, 0.26], [-0.18, -0.28], [0.18, -0.28]]) {
    taoKhoi(T, new T.CylinderGeometry(0.1, 0.085, 0.38, 12), boVL.vl(M.long), { x, y: 0.24, z, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.1, 0.105, 0.08, 12), vlVang, { x, y: 0.04, z, cha: than });
  }

  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlVang,
      { x: ben * 0.3, y: 0.86, z: 0.3, rz: -ben * 1.1, sx: 0.75, sy: 0.6, sz: 0.9, cha: than });
    // Chom sao Kim Nguu tren hong
    const sao = [[0.05, 0.72, -0.25], [0.0, 0.62, -0.12], [0.06, 0.55, 0.0], [-0.04, 0.68, 0.02], [0.12, 0.66, 0.08], [0.02, 0.5, 0.14]];
    const nSao = taoNhom(T, than);
    const vlSao = boVL.vl(M.sao, { phatSang: M.vang, cuongDo: 1.6, nham: 0.2 });
    for (const [dy, y, z] of sao) {
      const s = taoKhoi(T, new T.OctahedronGeometry(0.026, 0), vlSao, { x: ben * 0.325, y: y + dy * 0, z, cha: nSao });
      s.castShadow = false;
    }
    const duong = sao.map(([, y, z]) => [ben * 0.33, y, z]);
    taoKhoi(T, hinhOng(T, duong, 0.004, 4), boVL.vlSang(M.vang, 0.9), { cha: nSao });
    dsDong.push({ kieu: "nhipSang", doiTuong: nSao.children[0], tu: 1.0, den: 2.4, tocDo: 2.2 });
  }
  const ngucGiap = taoKhoi(T, new T.OctahedronGeometry(0.06, 1), boVL.vl(M.ngoc, { phatSang: M.ngoc, cuongDo: 1.3, nham: 0.2 }),
    { y: 0.62, z: 0.46, sz: 0.6, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngucGiap, tu: 0.8, den: 2.2, tocDo: 2 });

  const dau = taoNhom(T, than, 0, 0.92, 0.52);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.4 });
  taoKhoi(T, new T.SphereGeometry(0.24, 28, 20), boVL.vl(M.long, { nham: 0.8 }), { sx: 1.1, sy: 0.95, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.15, 18, 12), boVL.vl(M.kem), { y: -0.09, z: 0.2, sx: 1.2, sy: 0.8, sz: 0.8, cha: dau });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.022, 8, 6), boVL.vl(M.dam), { x: ben * 0.06, y: -0.07, z: 0.31, cha: dau });
    taoKhoi(T, new T.SphereGeometry(0.09, 12, 8), boVL.vl(M.long), { x: ben * 0.25, y: 0.05, z: -0.06, sx: 1, sy: 0.4, sz: 0.55, rz: ben * 0.3, cha: dau });
    taoKhoi(T, new T.SphereGeometry(0.035, 10, 6), boVL.vl(M.dam), { x: ben * 0.1, y: 0.13, z: 0.2, sx: 1.6, sy: 0.4, sz: 0.6, rz: ben * 0.35, cha: dau });
    taoKhoi(T, hinhOng(T, [[ben * 0.16, 0.12, 0], [ben * 0.3, 0.17, 0.02], [ben * 0.38, 0.29, 0.07], [ben * 0.35, 0.43, 0.14]],
      (t) => 0.055 * (1 - t * 0.92), 10), vlVang, { cha: dau });
    taoKhoi(T, new T.TorusGeometry(0.05, 0.016, 6, 16), boVL.vl(M.ngoc, { phatSang: M.ngoc, cuongDo: 0.8 }),
      { x: ben * 0.2, y: 0.13, z: 0.0, ry: Math.PI / 2, rz: ben * 0.3, cha: dau });
  }
  taoKhoi(T, new T.TorusGeometry(0.05, 0.012, 6, 18), vlVang, { y: -0.17, z: 0.3, cha: dau });
  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.1, xoayY: 0.3, maHong: false });
  mat.position.set(0, 0.06, 0.215);
  dau.add(mat);

  const duoi = taoNhom(T, than, 0, 0.76, -0.43);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.12, -0.08], [0, -0.3, -0.1]], 0.02, 6), boVL.vl(M.long), { cha: duoi });
  taoKhoi(T, new T.ConeGeometry(0.06, 0.14, 8), boVL.vlSang(M.vang, 1.1), { y: -0.36, z: -0.1, rx: Math.PI, cha: duoi });
  dsDong.push({ kieu: "vayZ", doiTuong: duoi, bienDo: 0.3, tocDo: 2.8 });

  vongDat(T, goc, boVL, dsDong, { r: 0.72, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.7, yTu: 0.2, yDen: 1.3, mau: M.vang, kichThuoc: 0.03 });
}

export const MAU_XEM = [
  { ma: "dat-D-cun", ten: "Cún Tuất", hang: "D", nt: "dat", dung: dungCunTuat },
  { ma: "nuoc-C-chep", ten: "Cá Chép Vàng", hang: "C", nt: "nuoc", dung: dungCaChep },
  { ma: "dat-B-nguu", ten: "Kim Ngưu Giáp Vàng", hang: "B", nt: "dat", dung: dungKimNguu },
  { ma: "lua-S-phung", ten: "Phượng Hoàng", hang: "S", nt: "lua", dung: (T, g, vl, ds) => dungLua(T, "S", 1, g, vl, ds, true) },
];

export function dungThanThu(T, ma) {
  const mau = MAU_XEM.find((m) => m.ma === ma) || MAU_XEM[0];
  const goc = new T.Group();
  goc.name = `than_thu_${mau.ma}`;
  const boVL = taoBoVatLieu(T);
  const dsDong = [];
  mau.dung(T, goc, boVL, dsDong);
  return dongGoiThu(T, goc, dsDong, boVL);
}
