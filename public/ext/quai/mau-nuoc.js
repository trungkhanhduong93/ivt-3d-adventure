import {
  taoKhoi, taoNhom, themMat, themHaoQuang, themHatSang,
} from "./mau-chung.js";

// Bang mau nguyen to Nuoc: xanh duong, xanh bien, bot trang, ngoc trai
const M = {
  bien: 0x0284c7,
  lam: 0x0ea5e9,
  troi: 0x38bdf8,
  nhat: 0xbae6fd,
  bot: 0xe0f2fe,
  sam: 0x1e3a8a,
  ngoc: 0x22d3ee,
};

function themVayBen(T, cha, vl, dsDong, { x = 0.22, y = 0.35, z = 0, dai = 0.24, rong = 0.14, bienDo = 0.32 }) {
  const g = new T.BoxGeometry(dai, 0.03, rong);
  for (const dau of [-1, 1]) {
    const khop = taoNhom(T, cha, dau * x, y, z);
    taoKhoi(T, g, vl, { x: dau * dai * 0.45, ry: -dau * 0.2, cha: khop });
    dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: dau * 0.1, bienDo: dau * bienDo, tocDo: 4.8 });
  }
}

function themBongBong(T, cha, vl, dsDong, dsToaDo) {
  for (let i = 0; i < dsToaDo.length; i++) {
    const [bx, by, bz, r] = dsToaDo[i];
    const b = taoKhoi(T, new T.SphereGeometry(r, 8, 6), vl, { x: bx, y: by, z: bz, cha });
    dsDong.push({ kieu: "bay", doiTuong: b, y0: by, bienDo: 0.045, pha: i * 1.1 });
  }
}

export function dungNuoc(T, hang, stt, goc, boVL, dsDong, coHat) {
  const vl = (m, tc) => boVL.vl(m, tc);
  const vlSang = (m, cd) => boVL.vlSang(m, cd);
  const key = `${hang}-${stt}`;
  const than = taoNhom(T, goc, 0, 0, 0);

  if (key === "D-1") {
    // Giot nuoc be (0.7m)
    taoKhoi(T, new T.CylinderGeometry(0.24, 0.26, 0.04, 10), vl(M.nhat, { trongSuot: 0.65 }), { y: 0.02, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.23, 10, 8), vl(M.lam, { trongSuot: 0.85 }), { y: 0.26, sy: 1.1, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.18, 0.32, 9), vl(M.troi, { trongSuot: 0.85 }), { y: 0.52, cha: than });
    themMat(T, than, boVL, { x: 0.085, y: 0.3, z: 0.21, r: 0.038 });
    themBongBong(T, than, vl(M.bot, { trongSuot: 0.65 }), dsDong, [[-0.22, 0.48, 0.05, 0.045], [0.2, 0.56, -0.04, 0.035]]);
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-2") {
    // Ca noc tron (0.7m)
    taoKhoi(T, new T.CylinderGeometry(0.22, 0.24, 0.03, 10), vl(M.nhat, { trongSuot: 0.55 }), { y: 0.015, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.24, 10, 8), vl(M.troi), { y: 0.34, cha: than });
    const gGai = new T.ConeGeometry(0.035, 0.14, 5);
    for (const [gx, gy, gz, rx, rz] of [
      [0, 0.62, 0, 0, 0], [-0.24, 0.38, 0, 0, Math.PI * 0.5], [0.24, 0.38, 0, 0, -Math.PI * 0.5],
      [0, 0.54, -0.18, -0.7, 0], [-0.16, 0.54, 0.08, 0.3, 0.5], [0.16, 0.54, 0.08, 0.3, -0.5],
    ]) {
      taoKhoi(T, gGai, vl(M.bot), { x: gx, y: gy, z: gz, rx, rz, cha: than });
    }
    taoKhoi(T, new T.BoxGeometry(0.1, 0.06, 0.06), vl(M.bot), { y: 0.28, z: 0.23, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.04, 0.16, 0.16), vl(M.bien), { y: 0.34, z: -0.28, cha: than });
    themMat(T, than, boVL, { x: 0.1, y: 0.38, z: 0.2, r: 0.04 });
    themVayBen(T, than, vl(M.nhat), dsDong, { x: 0.22, y: 0.32, dai: 0.15, rong: 0.1 });
  } else if (key === "D-3") {
    // Ech bot bien (0.7m)
    const gChan = new T.BoxGeometry(0.12, 0.06, 0.16);
    taoKhoi(T, gChan, vl(M.bien), { x: -0.15, y: 0.03, z: 0.05, cha: goc });
    taoKhoi(T, gChan, vl(M.bien), { x: 0.15, y: 0.03, z: 0.05, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.24, 10, 8), vl(M.lam), { y: 0.24, sy: 0.85, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.18, 9, 7), vl(M.bot), { y: 0.22, z: 0.1, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.075, 8, 6), vl(M.troi), { x: -0.1, y: 0.45, z: 0.12, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.075, 8, 6), vl(M.troi), { x: 0.1, y: 0.45, z: 0.12, cha: than });
    themMat(T, than, boVL, { x: 0.1, y: 0.46, z: 0.17, r: 0.042 });
    themBongBong(T, than, vl(M.bot, { trongSuot: 0.7 }), dsDong, [[-0.18, 0.34, 0.14, 0.055], [0.18, 0.34, 0.14, 0.055], [0, 0.62, 0, 0.06]]);
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-4") {
    // Sao bien dung (0.7m)
    const gCanh = new T.ConeGeometry(0.1, 0.3, 6);
    taoKhoi(T, gCanh, vl(M.lam), { x: -0.12, y: 0.175, rz: -2.6, cha: goc });
    taoKhoi(T, gCanh, vl(M.lam), { x: 0.12, y: 0.175, rz: 2.6, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.19, 9, 7), vl(M.troi), { y: 0.34, sz: 0.65, cha: than });
    taoKhoi(T, gCanh, vl(M.lam), { y: 0.56, cha: than });
    taoKhoi(T, gCanh, vl(M.lam), { x: -0.22, y: 0.38, rz: 1.25, cha: than });
    taoKhoi(T, gCanh, vl(M.lam), { x: 0.22, y: 0.38, rz: -1.25, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.06, 8, 6), vl(M.bot), { y: 0.65, cha: than });
    themMat(T, than, boVL, { x: 0.07, y: 0.36, z: 0.11, r: 0.032 });
    dsDong.push({ kieu: "vayZ", doiTuong: than, bienDo: 0.08, tocDo: 3.2 });
  } else if (key === "C-1") {
    // Ca ngua lam (0.9m)
    taoKhoi(T, new T.CylinderGeometry(0.08, 0.14, 0.14, 8), vl(M.bien), { y: 0.07, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.12, 0.09, 0.32, 8), vl(M.lam), { y: 0.26, rx: -0.25, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.18, 9, 7), vl(M.troi), { y: 0.48, z: 0.06, sy: 1.2, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.15, 9, 7), vl(M.lam), { y: 0.72, z: 0.1, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.035, 0.05, 0.18, 6), vl(M.nhat), { y: 0.7, z: 0.25, rx: Math.PI * 0.48, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.07, 0.18, 5), vl(M.bot), { y: 0.87, z: 0.08, cha: than });
    const vayLung = taoKhoi(T, new T.BoxGeometry(0.04, 0.28, 0.16), vl(M.nhat, { trongSuot: 0.7 }), { y: 0.48, z: -0.18, cha: than });
    dsDong.push({ kieu: "vayY", doiTuong: vayLung, bienDo: 0.38, tocDo: 6.0 });
    themMat(T, than, boVL, { x: 0.08, y: 0.75, z: 0.22, r: 0.034 });
  } else if (key === "C-2") {
    // Bach tuoc ngoc (0.9m)
    const gXuc = new T.CylinderGeometry(0.045, 0.03, 0.32, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      taoKhoi(T, gXuc, vl(M.bien), { x: Math.cos(a) * 0.22, y: 0.155, z: Math.sin(a) * 0.22, rz: -Math.cos(a) * 0.8, rx: Math.sin(a) * 0.8, cha: goc });
    }
    taoKhoi(T, new T.SphereGeometry(0.26, 10, 8), vl(M.lam), { y: 0.46, sy: 1.25, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.09, 8, 6), vl(M.nhat), { x: -0.14, y: 0.6, z: -0.1, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.08, 8, 6), vl(M.nhat), { x: 0.16, y: 0.56, z: -0.06, cha: than });
    themMat(T, than, boVL, { x: 0.1, y: 0.44, z: 0.23, r: 0.044 });
    themBongBong(T, than, vl(M.bot, { trongSuot: 0.7 }), dsDong, [[0, 0.86, 0, 0.065], [-0.22, 0.76, 0.1, 0.04]]);
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "C-3") {
    // Rai ca song (0.9m)
    taoKhoi(T, new T.BoxGeometry(0.1, 0.05, 0.14), vl(M.sam), { x: -0.1, y: 0.025, z: 0.05, cha: goc });
    taoKhoi(T, new T.BoxGeometry(0.1, 0.05, 0.14), vl(M.sam), { x: 0.1, y: 0.025, z: 0.05, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.17, 0.21, 0.44, 8), vl(M.bien), { y: 0.28, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.14, 8, 6), vl(M.bot), { y: 0.34, z: 0.12, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.17, 9, 7), vl(M.lam), { y: 0.64, z: 0.04, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.05, 6, 5), vl(M.sam), { x: -0.14, y: 0.77, z: 0.04, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.05, 6, 5), vl(M.sam), { x: 0.14, y: 0.77, z: 0.04, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.16, 0.06, 0.34), vl(M.sam), { y: 0.16, z: -0.26, rx: 0.35, cha: than });
    themMat(T, than, boVL, { x: 0.075, y: 0.67, z: 0.18, r: 0.036 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "B-1") {
    // Ca map bang (1.1m)
    const xoay = taoKhoi(T, new T.ConeGeometry(0.24, 0.26, 8), vl(M.nhat, { trongSuot: 0.65 }), { y: 0.13, rx: Math.PI, cha: goc });
    dsDong.push({ kieu: "xoayY", doiTuong: xoay, tocDo: 2.5 });
    taoKhoi(T, new T.CylinderGeometry(0.22, 0.16, 0.56, 8), vl(M.sam), { y: 0.5, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.18, 0.26, 0.08), vl(M.bot), { y: 0.52, z: 0.18, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.06, 0.14, 0.06), vlSang(M.ngoc, 0.85), { x: -0.2, y: 0.54, z: 0.08, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.06, 0.14, 0.06), vlSang(M.ngoc, 0.85), { x: 0.2, y: 0.54, z: 0.08, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.18, 0.38, 7), vl(M.bien), { y: 0.88, z: 0.12, rx: Math.PI * 0.42, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.05, 0.28, 0.2), vlSang(M.ngoc, 0.7), { y: 0.94, z: -0.14, rx: -0.25, cha: than });
    themMat(T, than, boVL, { x: 0.1, y: 0.88, z: 0.2, r: 0.036, phatSang: true, mauTrong: M.ngoc });
    themVayBen(T, than, vl(M.lam), dsDong, { x: 0.22, y: 0.56, dai: 0.3, rong: 0.15 });
  } else if (key === "B-2") {
    // Sua den bien (1.1m)
    const gXuc = new T.CylinderGeometry(0.025, 0.015, 0.58, 5);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const xuc = taoKhoi(T, gXuc, vlSang(M.ngoc, 0.7), { x: Math.cos(a) * 0.16, y: 0.29, z: Math.sin(a) * 0.16, cha: goc });
      dsDong.push({ kieu: "vayZ", doiTuong: xuc, bienDo: 0.12, tocDo: 3.2, pha: i * 0.9 });
    }
    const chuong = taoNhom(T, goc, 0, 0.78, 0);
    taoKhoi(T, new T.SphereGeometry(0.32, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), vl(M.lam, { trongSuot: 0.68 }), { cha: chuong });
    taoKhoi(T, new T.OctahedronGeometry(0.15, 0), vlSang(M.ngoc, 1.05), { y: -0.02, cha: chuong });
    taoKhoi(T, new T.ConeGeometry(0.1, 0.2, 7), vlSang(M.bot, 0.8), { y: 0.3, cha: chuong });
    themMat(T, chuong, boVL, { x: 0.1, y: 0.06, z: 0.27, r: 0.036, phatSang: true, mauTrong: M.bot });
    dsDong.push({ kieu: "bay", doiTuong: chuong, y0: 0.78, bienDo: 0.05 });
  } else if (key === "A-1") {
    // Ky lan bien (1.4m)
    taoKhoi(T, new T.CylinderGeometry(0.22, 0.28, 0.24, 9), vl(M.nhat, { trongSuot: 0.7 }), { y: 0.12, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.16, 0.2, 0.52, 8), vl(M.bien), { y: 0.48, rx: -0.2, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.1, 0.15, 0.36, 8), vl(M.lam), { y: 0.86, z: 0.08, rx: 0.22, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.2, 0.18, 0.3), vl(M.troi), { y: 1.08, z: 0.2, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.045, 0.38, 7), vlSang(M.ngoc, 1.15), { y: 1.24, z: 0.38, rx: 0.85, cha: than });
    themMat(T, than, boVL, { x: 0.09, y: 1.11, z: 0.3, r: 0.034, phatSang: true, mauTrong: M.bot });
    themVayBen(T, than, vlSang(M.ngoc, 0.75), dsDong, { x: 0.18, y: 0.64, dai: 0.4, rong: 0.16, bienDo: 0.36 });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.86, z: -0.22, r: 0.48, mau: M.ngoc, mauPhu: M.bot });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.25, yDen: 1.35, mau: M.bot });
  } else if (key === "A-2") {
    // Ca duoi thien thanh (1.4m)
    taoKhoi(T, new T.CylinderGeometry(0.12, 0.26, 0.42, 9), vl(M.nhat, { trongSuot: 0.68 }), { y: 0.21, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.32, 0.16, 0.26, 8), vl(M.sam), { y: 0.72, rx: 0.35, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.28, 0.16, 0.48), vl(M.bien), { y: 0.88, z: 0.08, rx: 0.25, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.24, 5), vlSang(M.ngoc, 0.9), { x: -0.14, y: 0.94, z: 0.36, rx: 1.1, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.24, 5), vlSang(M.ngoc, 0.9), { x: 0.14, y: 0.94, z: 0.36, rx: 1.1, cha: than });
    for (const dau of [-1, 1]) {
      const khop = taoNhom(T, than, dau * 0.16, 0.88, 0.04);
      taoKhoi(T, new T.BoxGeometry(0.56, 0.04, 0.34), vl(M.lam), { x: dau * 0.28, ry: -dau * 0.25, cha: khop });
      taoKhoi(T, new T.BoxGeometry(0.42, 0.025, 0.08), vlSang(M.ngoc, 0.9), { x: dau * 0.26, y: 0.03, z: 0.05, cha: khop });
      dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: dau * 0.08, bienDo: dau * 0.3, tocDo: 3.6 });
    }
    themMat(T, than, boVL, { x: 0.1, y: 0.95, z: 0.28, r: 0.036, phatSang: true, mauTrong: M.bot });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.85, z: -0.22, r: 0.44, mau: M.troi, mauPhu: M.ngoc });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.25, yDen: 1.35, mau: M.ngoc });
  } else {
    // S-1: Hai Long Than (1.8m)
    taoKhoi(T, new T.CylinderGeometry(0.28, 0.36, 0.22, 10), vl(M.nhat, { trongSuot: 0.72 }), { y: 0.11, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.18, 0.24, 0.44, 8), vl(M.sam), { y: 0.42, z: -0.06, rx: 0.18, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.2, 0.18, 0.48, 9), vl(M.bien), { y: 0.84, z: 0.04, rx: -0.15, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.15, 10, 8), vlSang(M.bot, 1.4), { y: 0.92, z: 0.28, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.1, 0.15, 0.36, 8), vl(M.lam), { y: 1.24, z: 0.08, rx: 0.2, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.24, 0.2, 0.34), vl(M.troi), { y: 1.48, z: 0.2, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.055, 0.34, 6), vlSang(M.ngoc, 1.2), { x: -0.12, y: 1.68, z: 0.1, rz: 0.28, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.055, 0.34, 6), vlSang(M.ngoc, 1.2), { x: 0.12, y: 1.68, z: 0.1, rz: -0.28, cha: than });
    themMat(T, than, boVL, { x: 0.095, y: 1.52, z: 0.35, r: 0.038, phatSang: true, mauTrong: M.bot });
    for (const dau of [-1, 1]) {
      const khop = taoNhom(T, than, dau * 0.2, 0.96, -0.04);
      taoKhoi(T, new T.BoxGeometry(0.56, 0.045, 0.22), vlSang(M.ngoc, 0.85), { x: dau * 0.3, ry: -dau * 0.25, cha: khop });
      taoKhoi(T, new T.BoxGeometry(0.42, 0.035, 0.16), vl(M.nhat, { trongSuot: 0.72, haiMat: true }), { x: dau * 0.24, y: -0.12, z: -0.08, ry: -dau * 0.35, cha: khop });
      dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: dau * 0.12, bienDo: dau * 0.34, tocDo: 4.4 });
    }
    dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.035 });
    themHaoQuang(T, goc, boVL, dsDong, { y: 1.08, z: -0.26, r: 0.58, mau: M.ngoc, mauPhu: M.bot, nhieuLop: true });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 12, rVong: 0.74, yTu: 0.25, yDen: 1.72, mau: M.bot });
  }
}
