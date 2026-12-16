import {
  taoKhoi, taoNhom, themMat, themHaoQuang, themHatSang,
  hinhXoay, hinhOng, longVu, matCute, vienSang, gopTheoVatLieu,
} from "./mau-chung.js";

// Bang mau nguyen to Lua: do, cam, vang ruc, than da
const M = {
  do: 0xdc2626,
  doSam: 0x991b1b,
  cam: 0xf97316,
  vang: 0xfbbf24,
  sang: 0xfef08a,
  than: 0x292524,
  nauDen: 0x451a03,
};

function themDuoiLua(T, cha, boVL, dsDong, { y = 0.28, z = -0.22, cao = 0.34, phatSang = false }) {
  const duoi = taoNhom(T, cha, 0, y, z);
  const vlNgoai = phatSang ? boVL.vlSang(M.cam, 1.0) : boVL.vl(M.cam);
  const vlLoi = phatSang ? boVL.vlSang(M.vang, 1.25) : boVL.vl(M.vang);
  taoKhoi(T, new T.ConeGeometry(0.09, cao, 6), vlNgoai, { y: cao * 0.35, z: -0.1, rx: -0.55, cha: duoi });
  taoKhoi(T, new T.ConeGeometry(0.055, cao * 0.72, 5), vlLoi, { y: cao * 0.45, z: -0.12, rx: -0.45, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.35, tocDo: 4.8 });
  return duoi;
}

function themCapSung(T, cha, vl, { x = 0.11, y = 0.56, z = 0.04, dai = 0.22, nghieng = 0.35 }) {
  const g = new T.ConeGeometry(0.042, dai, 6);
  taoKhoi(T, g, vl, { x: -x, y, z, rx: 0.25, rz: nghieng, cha });
  taoKhoi(T, g, vl, { x, y, z, rx: 0.25, rz: -nghieng, cha });
}

export function dungLua(T, hang, stt, goc, boVL, dsDong, coHat) {
  const vl = (m, tc) => boVL.vl(m, tc);
  const vlSang = (m, cd) => boVL.vlSang(m, cd);
  const key = `${hang}-${stt}`;
  const than = taoNhom(T, goc, 0, 0, 0);

  if (key === "D-1") {
    // Than hong nho (0.7m)
    const gChan = new T.BoxGeometry(0.08, 0.1, 0.11);
    taoKhoi(T, gChan, vl(M.than), { x: -0.09, y: 0.05, z: 0.02, cha: goc });
    taoKhoi(T, gChan, vl(M.than), { x: 0.09, y: 0.05, z: 0.02, cha: goc });
    taoKhoi(T, new T.DodecahedronGeometry(0.22, 0), vl(M.than), { y: 0.29, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.11, 0.24, 6), vl(M.cam), { y: 0.58, cha: than });
    const gTay = new T.BoxGeometry(0.14, 0.06, 0.06);
    taoKhoi(T, gTay, vl(M.do), { x: -0.22, y: 0.28, rz: 0.4, cha: than });
    taoKhoi(T, gTay, vl(M.do), { x: 0.22, y: 0.28, rz: -0.4, cha: than });
    themMat(T, than, boVL, { x: 0.085, y: 0.34, z: 0.19, r: 0.04, mauTrong: M.vang, mauConNgươi: M.doSam });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-2") {
    // Ky nhong lua (0.7m)
    const gChan = new T.CylinderGeometry(0.035, 0.045, 0.12, 5);
    for (const [cx, cz] of [[-0.14, 0.14], [0.14, 0.14], [-0.14, -0.14], [0.14, -0.14]]) {
      taoKhoi(T, gChan, vl(M.doSam), { x: cx, y: 0.06, z: cz, cha: goc });
    }
    taoKhoi(T, new T.BoxGeometry(0.22, 0.15, 0.38), vl(M.do), { y: 0.18, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.16, 9, 7), vl(M.cam), { y: 0.34, z: 0.16, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.15, 0.09, 0.14), vl(M.vang), { y: 0.31, z: 0.29, cha: than });
    themCapSung(T, than, vl(M.vang), { x: 0.09, y: 0.52, z: 0.14, dai: 0.18, nghieng: 0.25 });
    themMat(T, than, boVL, { x: 0.095, y: 0.39, z: 0.26, r: 0.036 });
    themDuoiLua(T, than, boVL, dsDong, { y: 0.22, z: -0.2, cao: 0.38 });
  } else if (key === "D-3") {
    // Bo canh cung lua (0.7m)
    const gChan = new T.BoxGeometry(0.05, 0.1, 0.05);
    for (const cx of [-0.16, 0.16]) {
      for (const cz of [-0.12, 0, 0.12]) {
        taoKhoi(T, gChan, vl(M.than), { x: cx, y: 0.05, z: cz, cha: goc });
      }
    }
    taoKhoi(T, new T.SphereGeometry(0.24, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.6), vl(M.do), { y: 0.18, sz: 1.25, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.2, 0.15, 0.16), vl(M.than), { y: 0.22, z: 0.26, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.055, 0.3, 6), vl(M.cam), { y: 0.39, z: 0.34, rx: 0.45, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.2, 5), vl(M.vang), { y: 0.56, z: 0.02, cha: than });
    themMat(T, than, boVL, { x: 0.08, y: 0.26, z: 0.32, r: 0.032, mauTrong: M.vang });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-4") {
    // Cao dom lua (0.7m)
    const gChan = new T.CylinderGeometry(0.035, 0.04, 0.14, 6);
    taoKhoi(T, gChan, vl(M.nauDen), { x: -0.09, y: 0.07, z: 0.1, cha: goc });
    taoKhoi(T, gChan, vl(M.nauDen), { x: 0.09, y: 0.07, z: 0.1, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.18, 9, 7), vl(M.cam), { y: 0.24, sz: 1.2, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.16, 9, 7), vl(M.do), { y: 0.44, z: 0.1, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.05, 0.12, 6), vl(M.vang), { y: 0.42, z: 0.26, rx: Math.PI * 0.5, cha: than });
    themCapSung(T, than, vl(M.cam), { x: 0.1, y: 0.62, z: 0.08, dai: 0.2, nghieng: 0.2 });
    themMat(T, than, boVL, { x: 0.075, y: 0.47, z: 0.23, r: 0.034 });
    themDuoiLua(T, than, boVL, dsDong, { y: 0.25, z: -0.2, cao: 0.34 });
  } else if (key === "C-1") {
    // De sung lua (0.9m)
    const gChan = new T.CylinderGeometry(0.045, 0.04, 0.26, 6);
    for (const [cx, cz] of [[-0.12, 0.15], [0.12, 0.15], [-0.12, -0.15], [0.12, -0.15]]) {
      taoKhoi(T, gChan, vl(M.than), { x: cx, y: 0.13, z: cz, cha: goc });
    }
    taoKhoi(T, new T.BoxGeometry(0.28, 0.26, 0.44), vl(M.doSam), { y: 0.39, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.18, 9, 7), vl(M.cam), { y: 0.55, z: 0.22, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.05, 0.16, 5), vl(M.vang), { y: 0.42, z: 0.34, rx: 0.4, cha: than });
    // Sung xoan hai doan
    for (const dau of [-1, 1]) {
      taoKhoi(T, new T.CylinderGeometry(0.04, 0.055, 0.22, 6), vl(M.than), { x: dau * 0.14, y: 0.72, z: 0.18, rz: -dau * 0.55, rx: -0.2, cha: than });
      taoKhoi(T, new T.ConeGeometry(0.045, 0.22, 6), vl(M.vang), { x: dau * 0.24, y: 0.79, z: 0.26, rx: 0.7, rz: -dau * 0.2, cha: than });
    }
    themMat(T, than, boVL, { x: 0.085, y: 0.59, z: 0.36, r: 0.036, mauTrong: M.sang });
    themDuoiLua(T, than, boVL, dsDong, { y: 0.44, z: -0.22, cao: 0.3 });
  } else if (key === "C-2") {
    // Ran ho mang lua (0.9m)
    taoKhoi(T, new T.CylinderGeometry(0.24, 0.28, 0.12, 10), vl(M.doSam), { y: 0.06, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.16, 0.21, 0.12, 9), vl(M.do), { y: 0.16, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.09, 0.13, 0.44, 8), vl(M.cam), { y: 0.4, z: -0.02, rx: 0.12, cha: than });
    // Mang banh rong
    taoKhoi(T, new T.BoxGeometry(0.38, 0.28, 0.07), vl(M.do), { y: 0.64, z: 0.02, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.14, 9, 7), vl(M.cam), { y: 0.72, z: 0.12, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.14, 0.08, 0.16), vl(M.vang), { y: 0.69, z: 0.22, cha: than });
    themCapSung(T, than, vl(M.vang), { x: 0.09, y: 0.86, z: 0.1, dai: 0.18, nghieng: 0.25 });
    themMat(T, than, boVL, { x: 0.07, y: 0.75, z: 0.24, r: 0.034, mauTrong: M.sang });
    dsDong.push({ kieu: "vayZ", doiTuong: than, bienDo: 0.08, tocDo: 3.4 });
  } else if (key === "C-3") {
    // Ga trong lua (0.9m)
    const gChan = new T.CylinderGeometry(0.03, 0.04, 0.2, 5);
    taoKhoi(T, gChan, vl(M.vang), { x: -0.08, y: 0.1, cha: goc });
    taoKhoi(T, gChan, vl(M.vang), { x: 0.08, y: 0.1, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.22, 9, 7), vl(M.do), { y: 0.34, sz: 1.2, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.15, 8, 6), vl(M.cam), { y: 0.42, z: 0.14, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.14, 9, 7), vl(M.cam), { y: 0.65, z: 0.14, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.05, 0.14, 5), vl(M.vang), { y: 0.63, z: 0.3, rx: Math.PI * 0.5, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.05, 0.16, 0.18), vl(M.do), { y: 0.81, z: 0.14, cha: than });
    themMat(T, than, boVL, { x: 0.07, y: 0.67, z: 0.26, r: 0.032 });
    const duoi = taoNhom(T, than, 0, 0.4, -0.2);
    for (const [dx, rz] of [[-0.08, 0.25], [0, 0], [0.08, -0.25]]) {
      taoKhoi(T, new T.BoxGeometry(0.06, 0.38, 0.1), vl(M.vang), { x: dx, y: 0.18, z: -0.14, rx: -0.5, rz, cha: duoi });
    }
    dsDong.push({ kieu: "vayX", doiTuong: duoi, bienDo: 0.2 });
  } else if (key === "B-1") {
    // Soi nham thach (1.1m)
    const gChan = new T.CylinderGeometry(0.055, 0.05, 0.34, 6);
    for (const [cx, cz] of [[-0.14, 0.2], [0.14, 0.2], [-0.14, -0.2], [0.14, -0.2]]) {
      taoKhoi(T, gChan, vl(M.than), { x: cx, y: 0.17, z: cz, cha: goc });
    }
    taoKhoi(T, new T.BoxGeometry(0.32, 0.3, 0.56), vl(M.than), { y: 0.48, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.13, 0), vlSang(M.cam, 1.0), { y: 0.5, z: 0.26, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.22, 0.2, 0.28), vl(M.doSam), { y: 0.72, z: 0.28, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.14, 0.12, 0.18), vl(M.than), { y: 0.69, z: 0.45, cha: than });
    themCapSung(T, than, vlSang(M.vang, 0.8), { x: 0.12, y: 0.94, z: 0.24, dai: 0.28, nghieng: 0.28 });
    themMat(T, than, boVL, { x: 0.085, y: 0.77, z: 0.42, r: 0.036, phatSang: true, mauTrong: M.sang });
    themDuoiLua(T, than, boVL, dsDong, { y: 0.54, z: -0.28, cao: 0.44, phatSang: true });
  } else if (key === "B-2") {
    // Lo ren hoa tinh (1.1m)
    const gChan = new T.CylinderGeometry(0.09, 0.11, 0.26, 7);
    taoKhoi(T, gChan, vl(M.than), { x: -0.14, y: 0.13, cha: goc });
    taoKhoi(T, gChan, vl(M.than), { x: 0.14, y: 0.13, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.28, 0.24, 0.46, 8), vl(M.doSam), { y: 0.48, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.16, 8, 6), vlSang(M.cam, 1.0), { y: 0.48, z: 0.18, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.28, 0.24, 0.24), vl(M.than), { y: 0.84, cha: than });
    themCapSung(T, than, vlSang(M.vang, 0.75), { x: 0.16, y: 1.02, z: 0, dai: 0.22, nghieng: 0.6 });
    const gTay = new T.BoxGeometry(0.14, 0.28, 0.14);
    const tayT = taoKhoi(T, gTay, vlSang(M.cam, 0.7), { x: -0.34, y: 0.48, z: 0.08, cha: than });
    const tayP = taoKhoi(T, gTay, vlSang(M.cam, 0.7), { x: 0.34, y: 0.48, z: 0.08, cha: than });
    dsDong.push({ kieu: "vayX", doiTuong: tayT, bienDo: 0.35, tocDo: 4 });
    dsDong.push({ kieu: "vayX", doiTuong: tayP, bienDo: -0.35, tocDo: 4 });
    themMat(T, than, boVL, { x: 0.08, y: 0.86, z: 0.13, r: 0.036, phatSang: true, mauTrong: M.sang });
  } else if (key === "A-1") {
    // Phuong lua chien (1.4m)
    const gChan = new T.CylinderGeometry(0.06, 0.08, 0.3, 6);
    taoKhoi(T, gChan, vl(M.than), { x: -0.14, y: 0.15, cha: goc });
    taoKhoi(T, gChan, vl(M.than), { x: 0.14, y: 0.15, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.2, 0.26, 0.56, 8), vl(M.do), { y: 0.56, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.12, 0), vlSang(M.vang, 1.15), { y: 0.62, z: 0.2, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.09, 0.13, 0.28, 7), vl(M.doSam), { y: 0.94, z: 0.08, rx: 0.25, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.2, 0.18, 0.3), vl(M.cam), { y: 1.12, z: 0.2, cha: than });
    themCapSung(T, than, vlSang(M.vang, 1.0), { x: 0.11, y: 1.29, z: 0.12, dai: 0.28, nghieng: 0.25 });
    themMat(T, than, boVL, { x: 0.085, y: 1.15, z: 0.32, r: 0.034, phatSang: true, mauTrong: M.sang });
    for (const dau of [-1, 1]) {
      const khop = taoNhom(T, than, dau * 0.22, 0.72, -0.06);
      taoKhoi(T, new T.BoxGeometry(0.5, 0.05, 0.2), vl(M.doSam), { x: dau * 0.26, ry: -dau * 0.25, cha: khop });
      taoKhoi(T, new T.BoxGeometry(0.42, 0.04, 0.16), vlSang(M.cam, 0.8), { x: dau * 0.24, y: -0.08, z: -0.08, ry: -dau * 0.4, cha: khop });
      dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: dau * 0.15, bienDo: dau * 0.34, tocDo: 5.0 });
    }
    themDuoiLua(T, than, boVL, dsDong, { y: 0.35, z: -0.24, cao: 0.5, phatSang: true });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.9, z: -0.22, r: 0.5, mau: M.cam, mauPhu: M.sang });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.25, yDen: 1.35, mau: M.vang });
  } else if (key === "A-2") {
    // Su tu mat troi (1.4m)
    const gChan = new T.CylinderGeometry(0.065, 0.07, 0.36, 6);
    for (const [cx, cz] of [[-0.16, 0.22], [0.16, 0.22], [-0.16, -0.2], [0.16, -0.2]]) {
      taoKhoi(T, gChan, vl(M.nauDen), { x: cx, y: 0.18, z: cz, cha: goc });
    }
    taoKhoi(T, new T.BoxGeometry(0.36, 0.34, 0.62), vl(M.cam), { y: 0.52, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.24, 10, 8), vl(M.do), { y: 0.84, z: 0.26, cha: than });
    // Bom mat troi xung quanh dau
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      taoKhoi(T, new T.ConeGeometry(0.08, 0.26, 5), vlSang(i % 2 === 0 ? M.vang : M.cam, 0.95), {
        x: Math.cos(a) * 0.26,
        y: 0.86 + Math.sin(a) * 0.26,
        z: 0.22,
        rz: a - Math.PI * 0.5,
        cha: than,
      });
    }
    taoKhoi(T, new T.BoxGeometry(0.16, 0.12, 0.16), vl(M.vang), { y: 0.8, z: 0.45, cha: than });
    themMat(T, than, boVL, { x: 0.095, y: 0.89, z: 0.47, r: 0.036, phatSang: true, mauTrong: M.sang });
    themDuoiLua(T, than, boVL, dsDong, { y: 0.58, z: -0.32, cao: 0.48, phatSang: true });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.92, z: -0.24, r: 0.48, mau: M.vang, mauPhu: M.do });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.28, yDen: 1.35, mau: M.cam });
  } else {
    // S-1: Phuong Hoang Lua Ruc (1.8m) — dung dung, 2 canh 3 tang >= 30 longVu, giap nguc & vuong mien vang kim, duoi 5 dai
    const taoVatLieuLong = (mauGoc, mauGiua, mauChop, cuongDoSang) => {
      if (typeof document === "undefined") {
        return vl(mauGiua, { nham: 0.45, phatSang: mauChop, cuongDo: cuongDoSang * 0.35 });
      }
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 128;
      const ctx = c.getContext("2d");
      const g = ctx.createLinearGradient(0, 128, 0, 0);
      g.addColorStop(0, mauGoc);
      g.addColorStop(0.55, mauGiua);
      g.addColorStop(0.84, "#f97316");
      g.addColorStop(1, mauChop);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 128);
      const tex = new T.CanvasTexture(c);

      const ce = document.createElement("canvas");
      ce.width = 64;
      ce.height = 128;
      const cte = ce.getContext("2d");
      const ge = cte.createLinearGradient(0, 128, 0, 0);
      ge.addColorStop(0, "#000000");
      ge.addColorStop(0.62, "#240800");
      ge.addColorStop(0.85, "#ea580c");
      ge.addColorStop(1, mauChop);
      cte.fillStyle = ge;
      cte.fillRect(0, 0, 64, 128);
      const texSang = new T.CanvasTexture(ce);

      const m = new T.MeshStandardMaterial({
        map: tex,
        emissiveMap: texSang,
        emissive: 0xffffff,
        emissiveIntensity: cuongDoSang,
        roughness: 0.48,
        metalness: 0.08,
      });
      boVL.ds.push(m);
      return m;
    };

    const vlThanDo = vl(0xdc2626, { nham: 0.56, kimLoai: 0.08 });
    const vlCoCam = vl(0xea580c, { nham: 0.52, kimLoai: 0.08, phatSang: 0x9a3412, cuongDo: 0.25 });
    const vlDauCam = vl(0xf97316, { nham: 0.48, kimLoai: 0.08 });
    const vlChanDo = vl(0x991b1b, { nham: 0.6, kimLoai: 0.1 });
    const vlVangKim = vl(0xfacc15, { nham: 0.22, kimLoai: 0.88, phatSang: 0x92400e, cuongDo: 0.2 });
    const vlMoVang = vl(0xfde047, { nham: 0.3, kimLoai: 0.25, phatSang: 0xf59e0b, cuongDo: 0.2 });
    const vlLong1 = taoVatLieuLong("#3b0707", "#7f1d1d", "#facc15", 0.9);
    const vlLong2 = taoVatLieuLong("#7f1d1d", "#ea580c", "#fde047", 1.15);
    const vlLong3 = taoVatLieuLong("#b91c1c", "#f97316", "#fef08a", 1.5);

    const thanStatic = taoNhom(T, than, 0, 0, 0);

    // 1. Than uc muot lien khoi (0.44m -> 1.04m)
    const gThan = hinhXoay(T, [
      [0.0, 0.44],
      [0.12, 0.48],
      [0.195, 0.58],
      [0.235, 0.72],
      [0.242, 0.84],
      [0.205, 0.95],
      [0.135, 1.03],
      [0.0, 1.06],
    ], 18);
    const luoiThan = taoKhoi(T, gThan, vlThanDo, { sx: 0.96, sz: 1.08, cha: thanStatic });

    // 2. Co cong uyen chuyen moc tu trong nguc len dau (0.94m -> 1.44m)
    const gCo = hinhOng(
      T,
      [
        [0, 0.94, 0.01],
        [0, 1.08, 0.04],
        [0, 1.24, 0.08],
        [0, 1.38, 0.095],
        [0, 1.46, 0.09],
      ],
      (t) => 0.138 - 0.052 * t,
      14
    );
    const luoiCo = taoKhoi(T, gCo, vlCoCam, { cha: thanStatic });

    // Co ao long co quanh goc co (2 tang long vang cam nhu anh mau)
    const gCoAo1 = longVu(T, 0.18, 0.095, 0.03);
    const gCoAo2 = longVu(T, 0.15, 0.085, 0.025);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      taoKhoi(T, gCoAo1, vlLong3, {
        x: Math.sin(a) * 0.115,
        y: 1.09,
        z: 0.04 + Math.cos(a) * 0.115,
        rx: Math.PI - 0.45 * Math.cos(a),
        rz: 0.45 * Math.sin(a),
        ry: a,
        cha: thanStatic,
      });
    }
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      taoKhoi(T, gCoAo2, vlLong2, {
        x: Math.sin(a) * 0.095,
        y: 1.22,
        z: 0.06 + Math.cos(a) * 0.095,
        rx: Math.PI - 0.32 * Math.cos(a),
        rz: 0.32 * Math.sin(a),
        ry: a,
        cha: thanStatic,
      });
    }

    // 3. Dau chim phung hoang + mo vang + mat ngau + vuong mien vang kim (1.42m -> 1.79m)
    const gDau = hinhXoay(T, [
      [0.0, -0.09],
      [0.085, -0.06],
      [0.118, 0.0],
      [0.105, 0.065],
      [0.065, 0.105],
      [0.0, 0.12],
    ], 16);
    const luoiDau = taoKhoi(T, gDau, vlDauCam, {
      y: 1.49,
      z: 0.105,
      rx: 0.14,
      sx: 0.9,
      sz: 1.22,
      cha: thanStatic,
    });

    // Mo tren quap nhon + mo duoi
    const gMoTren = hinhOng(
      T,
      [[0, 1.49, 0.21], [0, 1.485, 0.275], [0, 1.465, 0.325], [0, 1.425, 0.352]],
      (t) => 0.056 * (1 - 0.94 * t),
      8
    );
    taoKhoi(T, gMoTren, vlMoVang, { cha: thanStatic });
    const gMoDuoi = hinhOng(
      T,
      [[0, 1.455, 0.205], [0, 1.448, 0.26], [0, 1.442, 0.295]],
      (t) => 0.036 * (1 - 0.9 * t),
      7
    );
    taoKhoi(T, gMoDuoi, vlMoVang, { cha: thanStatic });

    // Mat kieu ngau ro net tu goc nhin truoc
    const capMat = matCute(T, "ngau", {
      kichThuoc: 0.095,
      khoangCach: 0.066,
      xoayY: 0.36,
      maHong: false,
    });
    capMat.position.set(0, 1.508, 0.212);
    capMat.userData.khongGop = true;
    than.add(capMat);

    // Vuong mien vang kim
    const gVanhMien = hinhXoay(T, [
      [0.088, 1.57],
      [0.102, 1.595],
      [0.112, 1.625],
      [0.092, 1.628],
      [0.084, 1.575],
    ], 16);
    taoKhoi(T, gVanhMien, vlVangKim, { z: 0.1, cha: thanStatic });
    const gChongGiua = longVu(T, 0.185, 0.065, -0.02);
    const gChongBen = longVu(T, 0.155, 0.052, -0.025);
    taoKhoi(T, gChongGiua, vlVangKim, { y: 1.605, z: 0.185, rx: 0.12, cha: thanStatic });
    for (const ben of [-1, 1]) {
      taoKhoi(T, gChongBen, vlVangKim, { x: ben * 0.068, y: 1.6, z: 0.155, ry: ben * 0.5, rz: -ben * 0.26, cha: thanStatic });
      taoKhoi(T, gChongBen, vlVangKim, { x: ben * 0.095, y: 1.595, z: 0.08, ry: ben * 1.1, rz: -ben * 0.38, cha: thanStatic });
    }
    taoKhoi(T, new T.OctahedronGeometry(0.032, 0), vlSang(M.vang, 1.35), {
      y: 1.625,
      z: 0.204,
      sx: 0.75,
      sy: 1.3,
      cha: thanStatic,
    });

    // 4. Giap nguc vang kim nhieu lop + giap vai dieu khac + ngoc nguc phat sang nhip tho
    const gGiapChinh = longVu(T, 0.52, 0.34, -0.06);
    taoKhoi(T, gGiapChinh, vlVangKim, { y: 0.99, z: 0.215, rx: Math.PI + 0.14, cha: thanStatic });
    const gGiapPhu = longVu(T, 0.38, 0.19, -0.05);
    const gGiapVai = longVu(T, 0.24, 0.16, 0.06);
    for (const ben of [-1, 1]) {
      taoKhoi(T, gGiapPhu, vlVangKim, {
        x: ben * 0.12,
        y: 0.99,
        z: 0.185,
        rx: Math.PI + 0.12,
        ry: ben * 0.38,
        rz: ben * 0.24,
        cha: thanStatic,
      });
      // Giap vai uon om vai
      taoKhoi(T, gGiapVai, vlVangKim, {
        x: ben * 0.135,
        y: 0.99,
        z: 0.13,
        rx: -0.55,
        ry: ben * 0.4,
        rz: -ben * 1.18,
        cha: thanStatic,
      });
    }
    const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.082, 0), vlSang(M.sang, 1.35), {
      y: 0.87,
      z: 0.275,
      sx: 0.82,
      sy: 1.32,
      sz: 0.52,
      cha: than,
    });
    ngocNguc.userData.khongGop = true;
    dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 0.85, den: 2.05, tocDo: 2.6, bienDo: 0.1 });

    // 5. 2 chan khoe & mong vuot vang bam cham y = 0
    for (const ben of [-1, 1]) {
      const gChan = hinhOng(
        T,
        [
          [ben * 0.135, 0.56, -0.02],
          [ben * 0.155, 0.41, 0.03],
          [ben * 0.145, 0.22, -0.04],
          [ben * 0.14, 0.06, 0.02],
        ],
        (t) => 0.112 * Math.pow(1 - t, 0.58) + 0.032,
        10
      );
      taoKhoi(T, gChan, vlChanDo, { cha: thanStatic });

      // 3 ngon truoc + 1 cua sau
      for (const [dx, dz, dai] of [[-0.048, 0.13, 0.14], [0, 0.155, 0.16], [0.048, 0.13, 0.14], [0, -0.1, 0.1]]) {
        const gNgon = hinhOng(
          T,
          [
            [ben * 0.14, 0.06, 0.02],
            [ben * 0.14 + dx * 0.55, 0.032, 0.02 + dz * 0.55],
            [ben * 0.14 + dx, 0.0, 0.02 + dz],
          ],
          (t) => 0.024 * (1 - 0.8 * t),
          6
        );
        taoKhoi(T, gNgon, vlVangKim, { cha: thanStatic });
      }
    }

    // Vien sang cam quanh than & co (khong gop)
    than.add(vienSang(T, luoiThan, M.cam, 0.04));
    than.add(vienSang(T, luoiCo, M.cam, 0.028));
    than.add(vienSang(T, luoiDau, M.cam, 0.026));

    gopTheoVatLieu(thanStatic);

    // 6. Hai canh lua xoe 3 tang (>= 30 chiec longVu moi canh) + chop rung
    for (const ben of [-1, 1]) {
      const khop = taoNhom(T, than, ben * 0.17, 0.96, -0.04);
      const chop = taoNhom(T, khop, 0, 0, 0);

      // Xuong canh noi tu trong vai ra ngoai
      const gCanhTay = hinhOng(
        T,
        [[0, 0, 0], [ben * 0.22, 0.1, -0.03], [ben * 0.44, 0.28, -0.07]],
        (t) => 0.068 * (1 - 0.55 * t),
        8
      );
      taoKhoi(T, gCanhTay, vlChanDo, { cha: khop });

      // Tang 3 (12 long ngoai dai & day dan): 6 long chop vao nhom chop de rung nhip rieng
      for (let i = 0; i < 12; i++) {
        const u = i / 11;
        const gocXoe = 0.42 + u * 1.88;
        const dai = 0.8 + Math.sin(u * 1.2) * 0.1 - u * 0.18;
        const rong = 0.25 - u * 0.045;
        const rMoc = 0.14 + Math.sin(u * Math.PI * 0.85) * 0.24;
        const chaLong = i < 6 ? chop : khop;
        taoKhoi(T, longVu(T, dai, rong, 0.065), vlLong3, {
          x: ben * (0.12 + rMoc * 0.62),
          y: 0.02 + Math.cos(gocXoe) * 0.15,
          z: -0.06 - u * 0.035,
          rx: 0.1 - u * 0.15,
          ry: -ben * (0.16 + u * 0.1),
          rz: -ben * gocXoe,
          cha: chaLong,
        });
      }

      // Tang 2 (10 long giua cam-do xep chong)
      for (let i = 0; i < 10; i++) {
        const u = i / 9;
        const gocXoe = 0.46 + u * 1.78;
        const dai = 0.62 - u * 0.14;
        const rong = 0.21 - u * 0.035;
        const rMoc = 0.1 + Math.sin(u * Math.PI * 0.85) * 0.18;
        taoKhoi(T, longVu(T, dai, rong, 0.05), vlLong2, {
          x: ben * (0.1 + rMoc * 0.56),
          y: 0.01 + Math.cos(gocXoe) * 0.12,
          z: -0.02 - u * 0.025,
          rx: 0.08 - u * 0.12,
          ry: -ben * (0.12 + u * 0.08),
          rz: -ben * gocXoe,
          cha: khop,
        });
      }

      // Tang 1 (8 long trong sam-vang tao do sau)
      for (let i = 0; i < 8; i++) {
        const u = i / 7;
        const gocXoe = 0.5 + u * 1.58;
        const dai = 0.39 - u * 0.08;
        const rong = 0.175 - u * 0.03;
        const rMoc = 0.08 + Math.sin(u * Math.PI * 0.85) * 0.13;
        taoKhoi(T, longVu(T, dai, rong, 0.035), vlLong1, {
          x: ben * (0.07 + rMoc * 0.46),
          y: Math.cos(gocXoe) * 0.08,
          z: 0.02 - u * 0.02,
          rx: 0.06 - u * 0.08,
          ry: -ben * (0.08 + u * 0.06),
          rz: -ben * gocXoe,
          cha: khop,
        });
      }

      gopTheoVatLieu(chop);
      gopTheoVatLieu(khop, { boQua: new Set([chop]) });

      dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: ben * 0.04, bienDo: ben * 0.16, tocDo: 2.3 });
      dsDong.push({ kieu: "vayZ", doiTuong: chop, rz0: 0, bienDo: ben * 0.08, tocDo: 5.2, pha: ben > 0 ? 0.6 : 0 });
    }

    // 7. Duoi 5 dai long dai uon luon
    const duoiNhom = taoNhom(T, than, 0, 0.5, -0.13);
    for (let i = -2; i <= 2; i++) {
      const lech = i * 0.24;
      const giua = i === 0;
      const daiZ = giua ? -0.64 : -0.58 + Math.abs(i) * 0.04;
      const rongX = i * 0.23;
      const gDai = hinhOng(
        T,
        [
          [i * 0.03, 0.02, 0],
          [rongX * 0.35, -0.14, daiZ * 0.34],
          [rongX * 0.72, -0.34, daiZ * 0.68],
          [rongX, -0.37, daiZ * 0.92],
          [rongX * 1.12, -0.26, daiZ * 1.1],
        ],
        (t) => (giua ? 0.075 : 0.062) * (1 - 0.85 * t * t),
        7
      );
      taoKhoi(T, gDai, i % 2 === 0 ? vlLong3 : vlLong2, {
        ry: lech * 0.18,
        sx: 1.45,
        sz: 0.58,
        cha: duoiNhom,
      });
    }
    gopTheoVatLieu(duoiNhom);
    dsDong.push({ kieu: "vayX", doiTuong: duoiNhom, rx0: 0, bienDo: 0.1, tocDo: 2.1, pha: 0.4 });
    dsDong.push({ kieu: "tho", doiTuong: than, tocDo: 2.2, bienDo: 0.025 });

    // 8. Vong nhiet duoi chan (y = 0.014)
    if (typeof document !== "undefined") {
      const cv = document.createElement("canvas");
      cv.width = 128;
      cv.height = 128;
      const ctx = cv.getContext("2d");
      const rg = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
      rg.addColorStop(0, "rgba(249, 115, 22, 0.0)");
      rg.addColorStop(0.45, "rgba(251, 146, 60, 0.28)");
      rg.addColorStop(0.68, "rgba(254, 240, 138, 0.92)");
      rg.addColorStop(0.8, "rgba(249, 115, 22, 0.6)");
      rg.addColorStop(1, "rgba(220, 38, 38, 0.0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = "rgba(254, 240, 138, 0.8)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(64, 64, 44, 0, Math.PI * 2);
      ctx.stroke();

      const texVong = new T.CanvasTexture(cv);
      const matVong = new T.MeshBasicMaterial({
        map: texVong,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide ?? 2,
        blending: T.AdditiveBlending ?? 2,
      });
      boVL.ds.push(matVong);
      const gVong = new T.PlaneGeometry(1.42, 1.42);
      gVong.rotateX(-Math.PI * 0.5);
      const vongNhiet = new T.Mesh(gVong, matVong);
      vongNhiet.position.set(0, 0.016, 0);
      vongNhiet.userData.khongGop = true;
      goc.add(vongNhiet);
      dsDong.push({ kieu: "xoayY", doiTuong: vongNhiet, tocDo: 0.45 });
    }

    // 9. Hat tan lua bay len (InstancedMesh, AdditiveBlending, tat khi hatSang === false)
    if (coHat && T.InstancedMesh) {
      const soHat = 28;
      const gHat = new T.OctahedronGeometry(0.024, 0);
      const matHat = new T.MeshBasicMaterial({
        color: M.sang,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: T.AdditiveBlending ?? 2,
      });
      boVL.ds.push(matHat);
      const im = new T.InstancedMesh(gHat, matHat, soHat);
      im.userData.laHat = true;
      im.userData.khongGop = true;
      const duLieu = [];
      const ma = new T.Matrix4();
      const p = new T.Vector3();
      const q = new T.Quaternion();
      const sc = new T.Vector3();
      for (let i = 0; i < soHat; i++) {
        const pha = i / soHat;
        const r = 0.28 + (i % 5) * 0.13;
        const goc0 = (i * 2.39996) % (Math.PI * 2);
        const h = {
          r,
          goc0,
          tocDo: 0.24 + (i % 4) * 0.06,
          yTu: 0.08,
          yDen: 1.85,
          pha,
          kichThuoc: 0.65 + (i % 3) * 0.3,
        };
        duLieu.push(h);
        p.set(Math.cos(goc0) * r, h.yTu + pha * (h.yDen - h.yTu), Math.sin(goc0) * r);
        const s = h.kichThuoc * Math.sin(pha * Math.PI);
        sc.set(s, s * 1.5, s);
        ma.compose(p, q, sc);
        im.setMatrixAt(i, ma);
      }
      im.instanceMatrix.needsUpdate = true;
      goc.add(im);
      dsDong.push({
        kieu: "hatBay",
        doiTuong: im,
        duLieu,
        maTran: ma,
        pos: p,
        quat: q,
        scale: sc,
      });
    }
  }
}
