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
    // S-1: Phuong Hoang Lua Ruc (cute nhung hoanh trang) — dau to tron 1:2, mat cute ho phach + ma hong + mieng cuoi, mo tron vang kem, canh 3 tang >= 30 long chop tron khum om, giap tim vang, vuong mien 3 chop tron, duoi 5 dai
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
      g.addColorStop(0.85, "#fbbf24");
      g.addColorStop(1, mauChop);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 128);
      const tex = new T.CanvasTexture(c);

      const ce = document.createElement("canvas");
      ce.width = 64;
      ce.height = 128;
      const cte = ce.getContext("2d");
      const ge = cte.createLinearGradient(0, 128, 0, 0);
      ge.addColorStop(0, "#240800");
      ge.addColorStop(0.58, "#7c2d12");
      ge.addColorStop(0.84, "#f59e0b");
      ge.addColorStop(1, mauChop);
      cte.fillStyle = ge;
      cte.fillRect(0, 0, 64, 128);
      const texSang = new T.CanvasTexture(ce);

      const m = new T.MeshStandardMaterial({
        map: tex,
        emissiveMap: texSang,
        emissive: 0xffffff,
        emissiveIntensity: cuongDoSang,
        roughness: 0.46,
        metalness: 0.06,
      });
      boVL.ds.push(m);
      return m;
    };

    // Long vu chop tron, ngan bau, hoi khum ve +Z
    const longTronBau = (dai = 0.42, rong = 0.21, cong = 0.05) => {
      const ts = [0, 0.22, 0.46, 0.68, 0.82, 0.92, 0.975, 1];
      const seg = ts.length - 1;
      const soCanh = 8;
      const pos = [];
      const uv = [];
      const indices = [];

      for (let i = 0; i <= seg; i++) {
        const t = ts[i];
        const y = t * dai;
        const z = cong * t * t;
        let rongTiLe;
        if (t >= 1) {
          rongTiLe = 0;
        } else if (t > 0.68) {
          const u = (t - 0.68) / 0.32;
          rongTiLe = Math.sqrt(Math.max(0, 1 - u * u)) * 0.96;
        } else {
          rongTiLe = 0.5 + 0.46 * Math.sin((t / 0.68) * Math.PI * 0.5);
        }
        const w = rong * 0.5 * rongTiLe;
        const h = rong * 0.16 * rongTiLe;
        for (let j = 0; j <= soCanh; j++) {
          const phi = (j / soCanh) * Math.PI * 2;
          pos.push(Math.cos(phi) * w, y, z + Math.sin(phi) * h);
          uv.push(j / soCanh, t);
        }
      }

      const cols = soCanh + 1;
      for (let i = 0; i < seg; i++) {
        for (let j = 0; j < soCanh; j++) {
          const a = i * cols + j;
          const b = a + 1;
          const c = (i + 1) * cols + j;
          const d = c + 1;
          indices.push(a, c, b);
          if (i < seg - 1) indices.push(b, c, d);
        }
      }

      const geom = new T.BufferGeometry();
      geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      return geom;
    };

    // Bang mau sang am: do san ho, cam dao, vang nang, vang kem
    const vlThanSanHo = vl(0xf25c54, { nham: 0.5, kimLoai: 0.04 });
    const vlCamDao = vl(0xfb923c, { nham: 0.46, kimLoai: 0.04 });
    const vlChanCam = vl(0xfdba74, { nham: 0.54, kimLoai: 0.04 });
    const vlMoKem = vl(0xfef3c7, { nham: 0.35, kimLoai: 0.06, phatSang: 0xfde68a, cuongDo: 0.12 });
    const vlMieng = vl(0x9a3412, { nham: 0.5, kimLoai: 0.02 });
    const vlVangKim = vl(0xfacc15, { nham: 0.28, kimLoai: 0.52, phatSang: 0xd97706, cuongDo: 0.25 });
    const vlLong1 = taoVatLieuLong("#ef4444", "#fb923c", "#fbbf24", 0.26);
    const vlLong2 = taoVatLieuLong("#f25c54", "#fb923c", "#fde047", 0.36);
    const vlLong3 = taoVatLieuLong("#fb923c", "#fbbf24", "#fef08a", 0.48);

    const thanStatic = taoNhom(T, than, 0, 0, 0);

    // 1. Than tron mem lien khoi (0.16m -> 0.86m)
    const gThan = hinhXoay(T, [
      [0.0, 0.16],
      [0.14, 0.18],
      [0.24, 0.25],
      [0.295, 0.35],
      [0.31, 0.46],
      [0.29, 0.58],
      [0.25, 0.69],
      [0.195, 0.78],
      [0.14, 0.84],
      [0.0, 0.86],
    ], 20);
    const luoiThan = taoKhoi(T, gThan, vlThanSanHo, { sx: 1.04, sz: 1.0, cha: thanStatic });

    // Co ngan mem + co ao long tron mem om vai
    const gCo = hinhOng(
      T,
      [[0, 0.8, 0.01], [0, 0.87, 0.025], [0, 0.94, 0.03]],
      (t) => 0.16 - 0.025 * t,
      14
    );
    taoKhoi(T, gCo, vlCamDao, { cha: thanStatic });
    const gCoAo = longTronBau(0.11, 0.11, 0.015);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      taoKhoi(T, gCoAo, i % 2 === 0 ? vlLong2 : vlLong1, {
        x: Math.sin(a) * 0.145,
        y: 0.865,
        z: 0.025 + Math.cos(a) * 0.145,
        rx: Math.PI - 0.78 * Math.cos(a),
        rz: 0.78 * Math.sin(a),
        ry: a,
        cha: thanStatic,
      });
    }

    // 2. Dau to tron (ti le dau:than ~ 1:2, 0.86m -> 1.34m)
    const gDau = hinhXoay(T, [
      [0.0, -0.22],
      [0.15, -0.195],
      [0.235, -0.13],
      [0.275, -0.03],
      [0.278, 0.04],
      [0.252, 0.12],
      [0.195, 0.185],
      [0.11, 0.222],
      [0.0, 0.235],
    ], 20);
    const luoiDau = taoKhoi(T, gDau, vlCamDao, {
      y: 1.1,
      z: 0.03,
      sx: 1.1,
      sz: 0.98,
      cha: thanStatic,
    });

    // Mo nho, tron dau, vang kem
    const gMo = hinhXoay(T, [
      [0.0, 0.0],
      [0.038, 0.006],
      [0.044, 0.024],
      [0.035, 0.044],
      [0.019, 0.058],
      [0.0, 0.064],
    ], 12);
    taoKhoi(T, gMo, vlMoKem, {
      y: 1.055,
      z: 0.295,
      rx: Math.PI * 0.52,
      sx: 1.05,
      sz: 0.72,
      cha: thanStatic,
    });

    // Mieng cuoi nho duoi mo
    const gMieng = hinhOng(
      T,
      [
        [-0.034, 1.028, 0.292],
        [-0.017, 1.017, 0.299],
        [0.0, 1.014, 0.301],
        [0.017, 1.017, 0.299],
        [0.034, 1.028, 0.292],
      ],
      0.007,
      6
    );
    taoKhoi(T, gMieng, vlMieng, { cha: thanStatic });

    // Mat cute to ro o 480px, trong ho phach am, 2 dom sang, ma hong, chop mat
    const capMat = matCute(T, "cute", {
      kichThuoc: 0.155,
      khoangCach: 0.122,
      xoayY: 0.22,
      maHong: true,
      mauTrong: 0x92400e,
      mauVien: 0x3b1806,
    });
    capMat.position.set(0, 1.07, 0.314);
    capMat.userData.khongGop = true;
    than.add(capMat);
    for (const m of capMat.userData.doiMat) {
      dsDong.push({ kieu: "chopMat", doiTuong: m, sy0: 1, chuKy: 3.4, pha: 0.6 });
    }

    // 3. Vuong mien nho xinh: vanh vang + 3 chop tron + ngoc sang
    const gVanhMien = hinhXoay(T, [
      [0.08, 1.31],
      [0.098, 1.33],
      [0.105, 1.356],
      [0.088, 1.36],
      [0.078, 1.318],
    ], 16);
    taoKhoi(T, gVanhMien, vlVangKim, { z: 0.035, cha: thanStatic });
    const gChopTron = hinhXoay(T, [
      [0.034, 0.0],
      [0.032, 0.025],
      [0.025, 0.052],
      [0.016, 0.072],
      [0.0, 0.078],
    ], 10);
    const gBiMien = new T.SphereGeometry(0.02, 8, 6);
    taoKhoi(T, gChopTron, vlVangKim, { y: 1.346, z: 0.122, rx: 0.16, cha: thanStatic });
    taoKhoi(T, gBiMien, vlVangKim, { y: 1.428, z: 0.135, cha: thanStatic });
    for (const ben of [-1, 1]) {
      taoKhoi(T, gChopTron, vlVangKim, {
        x: ben * 0.08,
        y: 1.342,
        z: 0.072,
        sy: 0.8,
        rz: -ben * 0.26,
        rx: 0.12,
        cha: thanStatic,
      });
      taoKhoi(T, gBiMien, vlVangKim, {
        x: ben * 0.096,
        y: 1.404,
        z: 0.08,
        cha: thanStatic,
      });
    }
    taoKhoi(T, new T.SphereGeometry(0.03, 10, 8), vlSang(M.sang, 1.35), {
      y: 1.35,
      z: 0.136,
      sz: 0.68,
      cha: thanStatic,
    });

    // 4. Giap nguc vang hinh trai tim + ngoc phat sang nhip tho
    const gTimNua = new T.SphereGeometry(0.08, 12, 10);
    for (const ben of [-1, 1]) {
      taoKhoi(T, gTimNua, vlVangKim, {
        x: ben * 0.056,
        y: 0.665,
        z: 0.292,
        sz: 0.45,
        cha: thanStatic,
      });
    }
    const gTimDuoi = hinhXoay(T, [
      [0.0, 0.0],
      [0.035, 0.024],
      [0.082, 0.072],
      [0.112, 0.122],
      [0.092, 0.152],
      [0.0, 0.162],
    ], 14);
    taoKhoi(T, gTimDuoi, vlVangKim, {
      y: 0.51,
      z: 0.295,
      rx: -0.14,
      sx: 1.15,
      sz: 0.42,
      cha: thanStatic,
    });
    const ngocNguc = taoKhoi(T, new T.SphereGeometry(0.05, 12, 10), vlSang(M.sang, 1.35), {
      y: 0.625,
      z: 0.326,
      sx: 0.95,
      sy: 1.15,
      sz: 0.52,
      cha: than,
    });
    ngocNguc.userData.khongGop = true;
    dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 0.85, den: 2.0, tocDo: 2.5, bienDo: 0.09 });

    // 5. 2 chan map ngan & mong tron cham phang y = 0
    const gDauNgon = new T.SphereGeometry(0.023, 8, 6);
    for (const ben of [-1, 1]) {
      const gChan = hinhOng(
        T,
        [
          [ben * 0.14, 0.25, 0.0],
          [ben * 0.145, 0.135, 0.02],
          [ben * 0.145, 0.034, 0.03],
        ],
        (t) => 0.088 * (1 - 0.36 * t),
        10
      );
      taoKhoi(T, gChan, vlChanCam, { cha: thanStatic });

      for (const [dx, dz] of [[-0.044, 0.075], [0, 0.092], [0.044, 0.075], [0, -0.058]]) {
        const gNgon = hinhOng(
          T,
          [
            [ben * 0.145, 0.034, 0.03],
            [ben * 0.145 + dx * 0.55, 0.027, 0.03 + dz * 0.55],
            [ben * 0.145 + dx, 0.023, 0.03 + dz],
          ],
          (t) => 0.028 - 0.005 * t,
          8
        );
        taoKhoi(T, gNgon, vlMoKem, { cha: thanStatic });
        taoKhoi(T, gDauNgon, vlMoKem, {
          x: ben * 0.145 + dx,
          y: 0.023,
          z: 0.03 + dz,
          cha: thanStatic,
        });
      }
    }

    // Vien sang am quanh than & dau (khong gop)
    than.add(vienSang(T, luoiThan, M.cam, 0.03));
    than.add(vienSang(T, luoiDau, M.cam, 0.024));

    gopTheoVatLieu(thanStatic);

    // 6. Hai canh 3 tang >= 30 long chiec: chop tron, ngan bau, xep lop mem, khum ve truoc nhu dang om
    for (const ben of [-1, 1]) {
      const khop = taoNhom(T, than, ben * 0.23, 0.68, 0.0);
      khop.rotation.y = -ben * 0.28;
      const chop = taoNhom(T, khop, 0, 0, 0);

      const gCanhTay = hinhOng(
        T,
        [[0, 0, -0.02], [ben * 0.14, 0.04, -0.03], [ben * 0.26, 0.1, -0.04]],
        (t) => 0.048 * (1 - 0.45 * t),
        8
      );
      taoKhoi(T, gCanhTay, vlCamDao, { cha: khop });

      // Tang 3 (12 long ngoai tron bau): 6 long o nhom chop
      for (let i = 0; i < 12; i++) {
        const u = i / 11;
        const gocXoe = 0.24 + u * 1.72;
        const dai = 0.48 + Math.sin(u * Math.PI * 0.85) * 0.07 - u * 0.07;
        const rong = 0.24 - u * 0.03;
        const rMoc = 0.11 + Math.sin(u * Math.PI * 0.85) * 0.17;
        const chaLong = i < 6 ? chop : khop;
        taoKhoi(T, longTronBau(dai, rong, 0.07), vlLong3, {
          x: ben * (0.08 + rMoc * 0.6),
          y: 0.02 + Math.cos(gocXoe) * 0.12,
          z: -0.03 + u * 0.02,
          rx: 0.15 - u * 0.08,
          ry: -ben * (0.2 + u * 0.12),
          rz: -ben * gocXoe,
          cha: chaLong,
        });
      }

      // Tang 2 (10 long giua mem mai)
      for (let i = 0; i < 10; i++) {
        const u = i / 9;
        const gocXoe = 0.28 + u * 1.62;
        const dai = 0.37 - u * 0.05;
        const rong = 0.21 - u * 0.025;
        const rMoc = 0.09 + Math.sin(u * Math.PI * 0.85) * 0.14;
        taoKhoi(T, longTronBau(dai, rong, 0.055), vlLong2, {
          x: ben * (0.07 + rMoc * 0.54),
          y: 0.01 + Math.cos(gocXoe) * 0.1,
          z: 0.005 + u * 0.015,
          rx: 0.13 - u * 0.06,
          ry: -ben * (0.16 + u * 0.1),
          rz: -ben * gocXoe,
          cha: khop,
        });
      }

      // Tang 1 (8 long trong am ap)
      for (let i = 0; i < 8; i++) {
        const u = i / 7;
        const gocXoe = 0.32 + u * 1.48;
        const dai = 0.26 - u * 0.03;
        const rong = 0.18 - u * 0.02;
        const rMoc = 0.06 + Math.sin(u * Math.PI * 0.85) * 0.11;
        taoKhoi(T, longTronBau(dai, rong, 0.04), vlLong1, {
          x: ben * (0.05 + rMoc * 0.46),
          y: Math.cos(gocXoe) * 0.07,
          z: 0.035 + u * 0.01,
          rx: 0.11 - u * 0.05,
          ry: -ben * (0.12 + u * 0.08),
          rz: -ben * gocXoe,
          cha: khop,
        });
      }

      gopTheoVatLieu(chop);
      gopTheoVatLieu(khop, { boQua: new Set([chop]) });

      dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: ben * 0.1, bienDo: ben * 0.14, tocDo: 2.0 });
      dsDong.push({ kieu: "vayZ", doiTuong: chop, rz0: 0, bienDo: ben * 0.06, tocDo: 4.2, pha: ben > 0 ? 0.6 : 0 });
    }

    // 7. Duoi 5 dai long uon mem mai dau tron
    const duoiNhom = taoNhom(T, than, 0, 0.34, -0.22);
    for (let i = -2; i <= 2; i++) {
      const lech = i * 0.26;
      const giua = i === 0;
      const daiZ = giua ? -0.62 : -0.54 + Math.abs(i) * 0.04;
      const rongX = i * 0.24;
      const gDai = hinhOng(
        T,
        [
          [i * 0.03, 0.0, 0],
          [rongX * 0.36, -0.02, daiZ * 0.34],
          [rongX * 0.72, 0.04, daiZ * 0.66],
          [rongX * 0.96, 0.18, daiZ * 0.88],
          [rongX * 1.06, 0.34, daiZ * 1.0],
          [rongX * 1.08, 0.4, daiZ * 1.02],
        ],
        (t) => {
          const base = (giua ? 0.062 : 0.052) * (1 - 0.55 * t);
          if (t > 0.82) {
            const u = (t - 0.82) / 0.18;
            return base * Math.sqrt(Math.max(0, 1 - u * u));
          }
          return base;
        },
        8
      );
      taoKhoi(T, gDai, i % 2 === 0 ? vlLong3 : vlLong2, {
        ry: lech * 0.16,
        sx: 1.55,
        sz: 0.32,
        cha: duoiNhom,
      });
    }
    gopTheoVatLieu(duoiNhom);
    dsDong.push({ kieu: "vayX", doiTuong: duoiNhom, rx0: 0, bienDo: 0.1, tocDo: 2.1, pha: 0.4 });
    dsDong.push({ kieu: "tho", doiTuong: than, tocDo: 2.2, bienDo: 0.025 });

    // 8. Vong sang am duoi chan (y = 0.016)
    if (typeof document !== "undefined") {
      const cv = document.createElement("canvas");
      cv.width = 128;
      cv.height = 128;
      const ctx = cv.getContext("2d");
      const rg = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
      rg.addColorStop(0, "rgba(251, 146, 60, 0.0)");
      rg.addColorStop(0.45, "rgba(251, 146, 60, 0.28)");
      rg.addColorStop(0.68, "rgba(254, 240, 138, 0.92)");
      rg.addColorStop(0.8, "rgba(249, 115, 22, 0.6)");
      rg.addColorStop(1, "rgba(242, 92, 84, 0.0)");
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
      const gHat = new T.OctahedronGeometry(0.022, 0);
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
          yDen: 1.72,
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
