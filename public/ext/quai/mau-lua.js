import {
  taoKhoi, taoNhom, themMat, themHaoQuang, themHatSang,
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
    // S-1: Hoa Long Vuong (1.8m)
    const gChan = new T.CylinderGeometry(0.09, 0.11, 0.36, 7);
    taoKhoi(T, gChan, vl(M.than), { x: -0.18, y: 0.18, z: 0.04, cha: goc });
    taoKhoi(T, gChan, vl(M.than), { x: 0.18, y: 0.18, z: 0.04, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.24, 0.32, 0.66, 9), vl(M.doSam), { y: 0.66, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.17, 0), vlSang(M.vang, 1.4), { y: 0.72, z: 0.26, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.12, 0.17, 0.36, 8), vl(M.do), { y: 1.14, z: 0.1, rx: 0.18, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.26, 0.24, 0.34), vl(M.do), { y: 1.38, z: 0.2, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.18, 0.14, 0.22), vl(M.cam), { y: 1.33, z: 0.4, cha: than });
    themCapSung(T, than, vlSang(M.vang, 1.2), { x: 0.14, y: 1.63, z: 0.12, dai: 0.36, nghieng: 0.3 });
    taoKhoi(T, new T.ConeGeometry(0.07, 0.26, 5), vlSang(M.sang, 1.3), { y: 1.64, z: 0.2, cha: than });
    themMat(T, than, boVL, { x: 0.1, y: 1.42, z: 0.38, r: 0.04, phatSang: true, mauTrong: M.sang });
    for (const dau of [-1, 1]) {
      const khop = taoNhom(T, than, dau * 0.26, 0.88, -0.08);
      taoKhoi(T, new T.BoxGeometry(0.68, 0.06, 0.22), vl(M.than), { x: dau * 0.34, ry: -dau * 0.22, cha: khop });
      taoKhoi(T, new T.BoxGeometry(0.56, 0.045, 0.18), vlSang(M.cam, 1.0), { x: dau * 0.32, y: -0.1, z: -0.06, ry: -dau * 0.32, cha: khop });
      taoKhoi(T, new T.BoxGeometry(0.42, 0.04, 0.14), vlSang(M.vang, 1.2), { x: dau * 0.26, y: -0.2, z: -0.12, ry: -dau * 0.42, cha: khop });
      dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: dau * 0.18, bienDo: dau * 0.35, tocDo: 4.5 });
    }
    themDuoiLua(T, than, boVL, dsDong, { y: 0.34, z: -0.28, cao: 0.62, phatSang: true });
    dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.035 });
    themHaoQuang(T, goc, boVL, dsDong, { y: 1.05, z: -0.26, r: 0.58, mau: M.cam, mauPhu: M.sang, nhieuLop: true });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 12, rVong: 0.74, yTu: 0.25, yDen: 1.72, mau: M.sang });
  }
}
