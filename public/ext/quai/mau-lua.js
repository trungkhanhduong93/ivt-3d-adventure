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
    // S-1: Phuong Hoang Lua Ruc (hoanh trang, ngau, 2.6m) — dung thang co dai, dau thon mo khoam, mat ho phach long may chem, canh V dang cao 3 tang 38 long/ben, mao lua 5 chiec, giap vang chu V, duoi 7 dai thuot tha, hao quang mat troi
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

    // Long vu thon dai, chop tu tron (nhon=0) toi nhon (nhon=1), hoi khum ve +Z
    const longVuDai = (dai = 0.42, rong = 0.21, cong = 0.05, nhon = 0) => {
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
          const tron = Math.sqrt(Math.max(0, 1 - u * u)) * 0.96;
          rongTiLe = tron * (1 - nhon) + (1 - u) * 0.96 * nhon;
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

    // Bang mau: do son than, cam lua co dau, vang kim giap, mong nau do
    const vlThanDo = vl(0xc81e1e, { nham: 0.42, kimLoai: 0.08 });
    const vlCamLua = vl(0xf97316, { nham: 0.42, kimLoai: 0.06 });
    const vlDauCam = vl(0xfb923c, { nham: 0.4, kimLoai: 0.06 });
    const vlVangKim = vl(0xfacc15, { nham: 0.24, kimLoai: 0.62, phatSang: 0xd97706, cuongDo: 0.3 });
    const vlChanVang = vl(0xf59e0b, { nham: 0.3, kimLoai: 0.5, phatSang: 0xb45309, cuongDo: 0.15 });
    const vlMong = vl(0x451a03, { nham: 0.3, kimLoai: 0.3 });
    const vlMay = vl(0x7c2d12, { nham: 0.4, kimLoai: 0.1, phatSang: 0xf59e0b, cuongDo: 0.4 });
    const vlLong1 = taoVatLieuLong("#b91c1c", "#ea580c", "#fbbf24", 0.3);
    const vlLong2 = taoVatLieuLong("#dc2626", "#f97316", "#fde047", 0.58);
    const vlLong3 = taoVatLieuLong("#ef4444", "#fb923c", "#fef08a", 0.9);

    const thanStatic = taoNhom(T, than, 0, 0, 0);

    // 1. Than dung thang, nguc uon ra truoc (0.5m -> 1.4m)
    const gThan = hinhXoay(T, [
      [0.0, 0.5],
      [0.16, 0.53],
      [0.25, 0.62],
      [0.3, 0.76],
      [0.315, 0.92],
      [0.29, 1.08],
      [0.23, 1.22],
      [0.17, 1.33],
      [0.0, 1.4],
    ], 20);
    const luoiThan = taoKhoi(T, gThan, vlThanDo, { z: 0.02, rx: 0.1, sx: 0.88, sz: 0.84, cha: thanStatic });

    // Co dai cong chu S, ngang dau ngao nghe
    const gCo = hinhOng(
      T,
      [[0, 1.22, 0.02], [0, 1.45, 0.06], [0, 1.64, 0.13], [0, 1.8, 0.16]],
      (t) => 0.15 - 0.055 * t,
      14
    );
    taoKhoi(T, gCo, vlCamLua, { cha: thanStatic });

    // Bom long co nhu bom su tu, chop nhon chia xuong
    const gBom = longVuDai(0.3, 0.1, 0.04, 0.85);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      taoKhoi(T, gBom, i % 2 === 0 ? vlLong3 : vlLong2, {
        x: Math.sin(a) * 0.13,
        y: 1.52,
        z: 0.08 + Math.cos(a) * 0.12,
        rx: Math.PI - 0.95 * Math.cos(a),
        rz: 0.95 * Math.sin(a),
        cha: thanStatic,
      });
    }

    // 2. Dau thon dai ve truoc (ti le dau:than ~ 1:3)
    const gDau = hinhXoay(T, [
      [0.0, -0.16],
      [0.11, -0.14],
      [0.16, -0.07],
      [0.172, 0.01],
      [0.16, 0.08],
      [0.12, 0.14],
      [0.06, 0.17],
      [0.0, 0.175],
    ], 18);
    const luoiDau = taoKhoi(T, gDau, vlDauCam, { y: 1.9, z: 0.18, sz: 1.22, cha: thanStatic });

    // Mo khoam vang kim sac net
    const gMo = hinhOng(
      T,
      [[0, 1.9, 0.33], [0, 1.885, 0.41], [0, 1.855, 0.47], [0, 1.81, 0.49]],
      (t) => 0.052 * (1 - 0.82 * t),
      10
    );
    taoKhoi(T, gMo, vlVangKim, { sx: 0.85, cha: thanStatic });
    taoKhoi(T, new T.ConeGeometry(0.03, 0.08, 8), vlVangKim, { y: 1.85, z: 0.38, rx: Math.PI * 0.55, sx: 0.85, cha: thanStatic });

    // Mat sang ho phach, khong ma hong, long may vang chem xuong ve phia trong
    const capMat = matCute(T, "ngau", {
      kichThuoc: 0.11,
      khoangCach: 0.145,
      xoayY: 0.48,
      maHong: false,
      mauTrong: 0xfbbf24,
      mauVien: 0xdc2626,
    });
    capMat.position.set(0, 1.925, 0.3);
    capMat.userData.khongGop = true;
    than.add(capMat);
    for (const m of capMat.userData.doiMat) {
      dsDong.push({ kieu: "chopMat", doiTuong: m, sy0: 1, chuKy: 4.2, pha: 0.6 });
    }
    const gMay = new T.BoxGeometry(0.085, 0.016, 0.03);
    for (const ben of [-1, 1]) {
      taoKhoi(T, gMay, vlMay, { x: ben * 0.072, y: 1.975, z: 0.305, ry: ben * 0.42, rz: ben * 0.42, cha: thanStatic });
    }

    // 3. Mao lua 5 chiec vuot ra sau + vanh mien vang co ngoc
    for (let i = -2; i <= 2; i++) {
      const giua = i === 0;
      taoKhoi(T, longVuDai(giua ? 0.72 : 0.6 - Math.abs(i) * 0.06, 0.1, -0.08, 0.9), vlLong3, {
        x: i * 0.045,
        y: 2.0,
        z: 0.1,
        rx: -0.55 - Math.abs(i) * 0.12,
        rz: -i * 0.22,
        cha: thanStatic,
      });
    }
    const gVanh = hinhOng(
      T,
      [[-0.15, 1.98, 0.08], [-0.1, 2.02, 0.22], [0, 2.04, 0.27], [0.1, 2.02, 0.22], [0.15, 1.98, 0.08]],
      0.016,
      6
    );
    taoKhoi(T, gVanh, vlVangKim, { cha: thanStatic });
    taoKhoi(T, new T.ConeGeometry(0.03, 0.12, 6), vlVangKim, { y: 2.1, z: 0.26, rx: 0.2, cha: thanStatic });
    const ngocMien = taoKhoi(T, new T.OctahedronGeometry(0.032, 0), vlSang(M.sang, 1.6), { y: 2.05, z: 0.285, sy: 1.3, cha: than });
    ngocMien.userData.khongGop = true;

    // 4. Giap nguc vang chu V + 2 giap vai + ngoc mat troi
    const gGiap = hinhOng(
      T,
      [[-0.22, 1.22, 0.2], [-0.13, 1.06, 0.3], [0, 0.88, 0.345], [0.13, 1.06, 0.3], [0.22, 1.22, 0.2]],
      (t) => 0.06 - 0.025 * Math.abs(t - 0.5),
      8
    );
    taoKhoi(T, gGiap, vlVangKim, { sz: 0.7, cha: thanStatic });
    for (const ben of [-1, 1]) {
      taoKhoi(T, new T.SphereGeometry(0.11, 14, 10), vlVangKim, {
        x: ben * 0.27, y: 1.22, z: 0.0, sy: 0.62, rz: -ben * 0.4, cha: thanStatic,
      });
      taoKhoi(T, new T.ConeGeometry(0.035, 0.14, 6), vlVangKim, {
        x: ben * 0.33, y: 1.3, z: 0.0, rz: -ben * 0.7, cha: thanStatic,
      });
    }
    const ngocNguc = taoKhoi(T, new T.SphereGeometry(0.06, 14, 10), vlSang(M.sang, 1.5), {
      y: 0.98, z: 0.33, sz: 0.55, cha: than,
    });
    ngocNguc.userData.khongGop = true;
    dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 1.0, den: 2.4, tocDo: 2.2, bienDo: 0.1 });

    // 5. Chan dai vang kim, mong vuot nau do bam dat (y = 0)
    for (const ben of [-1, 1]) {
      const gChan = hinhOng(
        T,
        [[ben * 0.13, 0.62, -0.02], [ben * 0.145, 0.36, 0.07], [ben * 0.15, 0.06, 0.02]],
        (t) => 0.075 * (1 - 0.42 * t),
        10
      );
      taoKhoi(T, gChan, vlChanVang, { cha: thanStatic });
      taoKhoi(T, new T.SphereGeometry(0.055, 10, 8), vlChanVang, { x: ben * 0.15, y: 0.05, z: 0.02, sy: 0.7, cha: thanStatic });
      for (const [dx, dz] of [[-0.07, 0.11], [0, 0.14], [0.07, 0.11], [0, -0.09]]) {
        const x1 = ben * 0.15 + dx;
        const z1 = 0.02 + dz;
        const gNgon = hinhOng(T, [[ben * 0.15, 0.045, 0.02], [x1, 0.03, z1]], 0.022, 6);
        taoKhoi(T, gNgon, vlChanVang, { cha: thanStatic });
        const huong = Math.atan2(dx, dz);
        taoKhoi(T, new T.ConeGeometry(0.018, 0.06, 6), vlMong, {
          x: x1 + Math.sin(huong) * 0.02, y: 0.025, z: z1 + Math.cos(huong) * 0.02,
          rx: Math.PI * 0.5, rz: -huong, cha: thanStatic,
        });
      }
    }

    // Long nguc xep lop chop nhon, pha dang qua trung
    const hangNguc = [[1.24, 0.2, 5], [1.12, 0.245, 6], [1.0, 0.265, 7], [0.88, 0.27, 6], [0.76, 0.255, 5]];
    hangNguc.forEach(([y, rr, so], h) => {
      for (let i = 0; i < so; i++) {
        const a = -0.95 + (1.9 * i) / (so - 1);
        const gLong = longVuDai(0.17, 0.1, 0.03, 0.85);
        gLong.rotateX(Math.PI - 0.32);
        taoKhoi(T, gLong, (i + h) % 2 === 0 ? vlLong2 : vlLong1, {
          x: Math.sin(a) * (rr + 0.012) * 1.05,
          y: y + 0.07,
          z: 0.03 + Math.cos(a) * (rr + 0.012) + (1.0 - y) * -0.08,
          ry: a,
          cha: thanStatic,
        });
      }
    });

    // Vien sang lua quanh than & dau (khong gop)
    than.add(vienSang(T, luoiThan, M.cam, 0.032));
    than.add(vienSang(T, luoiDau, M.cam, 0.026));

    gopTheoVatLieu(thanStatic);

    // 6. Hai canh lua dang cao hinh chu V: canh tay cong len, 3 tang 38 long moi ben, chop nhon sang ruc
    const canhTay = (ben, u) => {
      const p1 = [ben * 0.36, 0.24, -0.05];
      const p2 = [ben * 0.74, 0.58, -0.1];
      const a = 2 * u * (1 - u);
      const b = u * u;
      return [a * p1[0] + b * p2[0], a * p1[1] + b * p2[1], a * p1[2] + b * p2[2]];
    };
    for (const ben of [-1, 1]) {
      const khop = taoNhom(T, than, ben * 0.24, 1.22, -0.08);
      khop.rotation.y = -ben * 0.38;
      const chop = taoNhom(T, khop, 0, 0, 0);

      const gCanhTay = hinhOng(
        T,
        [[0, 0, 0], canhTay(ben, 0.35), canhTay(ben, 0.7), canhTay(ben, 1)],
        (t) => 0.065 * (1 - 0.55 * t),
        8
      );
      taoKhoi(T, gCanhTay, vlCamLua, { cha: khop });

      const tang = [
        { so: 16, daiGoc: 0.5, daiChop: 1.05, rong: 0.17, vlL: vlLong3, z: 0, nhon: 0.75, cong: 0.08 },
        { so: 12, daiGoc: 0.36, daiChop: 0.66, rong: 0.16, vlL: vlLong2, z: 0.03, nhon: 0.6, cong: 0.06 },
        { so: 10, daiGoc: 0.22, daiChop: 0.36, rong: 0.15, vlL: vlLong1, z: 0.06, nhon: 0.45, cong: 0.04 },
      ];
      for (const tg of tang) {
        for (let i = 0; i < tg.so; i++) {
          const u = i / (tg.so - 1);
          const [px, py, pz] = canhTay(ben, 0.08 + u * 0.92);
          const gocXoe = 2.25 - u * 1.85;
          const dai = tg.daiGoc + (tg.daiChop - tg.daiGoc) * Math.pow(u, 0.8);
          taoKhoi(T, longVuDai(dai, tg.rong, tg.cong, tg.nhon), tg.vlL, {
            x: px,
            y: py,
            z: pz + tg.z,
            rx: 0.12,
            ry: -ben * 0.1,
            rz: -ben * gocXoe,
            cha: tg === tang[0] && u > 0.6 ? chop : khop,
          });
        }
      }

      gopTheoVatLieu(chop);
      gopTheoVatLieu(khop, { boQua: new Set([chop]) });

      dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: 0, bienDo: ben * 0.09, tocDo: 1.6 });
      dsDong.push({ kieu: "vayZ", doiTuong: chop, rz0: 0, bienDo: ben * 0.05, tocDo: 3.2, pha: ben > 0 ? 0.6 : 0 });
    }

    // 7. Duoi 7 dai lua dai thuot tha keo ra sau, cuoi moi dai co ngoc lua
    const duoiNhom = taoNhom(T, than, 0, 0.62, -0.22);
    const gNgocDuoi = new T.SphereGeometry(0.07, 12, 8);
    for (let i = -3; i <= 3; i++) {
      const s = i / 3;
      const k = 1 - Math.abs(s) * 0.22;
      const diem = [
        [s * 0.06, 0, 0],
        [s * 0.26, -0.16, -0.36 * k],
        [s * 0.52, -0.3, -0.78 * k],
        [s * 0.7, -0.26, -1.12 * k],
        [s * 0.8, -0.08, -1.34 * k],
        [s * 0.82, 0.1, -1.4 * k],
      ];
      const gDai = hinhOng(
        T,
        diem,
        (t) => {
          const base = 0.085 * (1 - 0.55 * t);
          if (t > 0.86) {
            const u = (t - 0.86) / 0.14;
            return base * Math.sqrt(Math.max(0, 1 - u * u));
          }
          return base;
        },
        8
      );
      taoKhoi(T, gDai, i % 2 === 0 ? vlLong3 : vlLong2, { cha: duoiNhom });
      const [ex, ey, ez] = diem[4];
      taoKhoi(T, gNgocDuoi, vlSang(M.cam, 1.5), { x: ex, y: ey, z: ez, sy: 1.4, sx: 1.0, sz: 0.4, ry: s * 0.5, cha: duoiNhom });
    }
    gopTheoVatLieu(duoiNhom);
    dsDong.push({ kieu: "vayX", doiTuong: duoiNhom, rx0: 0, bienDo: 0.07, tocDo: 1.8, pha: 0.4 });
    dsDong.push({ kieu: "vayY", doiTuong: duoiNhom, ry0: 0, bienDo: 0.08, tocDo: 1.1 });

    // Dia mat troi lua sau lung: 1 tam phang canvas, cong sang, xoay cham
    if (typeof document !== "undefined") {
      const cv = document.createElement("canvas");
      cv.width = 256;
      cv.height = 256;
      const ctx = cv.getContext("2d");
      const rg = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
      rg.addColorStop(0, "rgba(251, 146, 60, 0.22)");
      rg.addColorStop(0.45, "rgba(234, 88, 12, 0.12)");
      rg.addColorStop(0.62, "rgba(249, 115, 22, 0.12)");
      rg.addColorStop(0.7, "rgba(254, 240, 138, 0.95)");
      rg.addColorStop(0.76, "rgba(249, 115, 22, 0.55)");
      rg.addColorStop(1, "rgba(220, 38, 38, 0.0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(251, 146, 60, 0.7)";
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const dai = i % 2 === 0 ? 30 : 18;
        ctx.save();
        ctx.translate(128, 128);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(-7, 92);
        ctx.quadraticCurveTo(0, 92 + dai * 0.6, 0, 92 + dai);
        ctx.quadraticCurveTo(2, 92 + dai * 0.6, 7, 92);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      const matDia = new T.MeshBasicMaterial({
        map: new T.CanvasTexture(cv),
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide ?? 2,
        blending: T.AdditiveBlending ?? 2,
      });
      boVL.ds.push(matDia);
      const dia = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), matDia);
      dia.position.set(0, 1.62, -0.5);
      dia.userData.khongGop = true;
      goc.add(dia);
      dsDong.push({ kieu: "xoayZ", doiTuong: dia, tocDo: 0.25 });
    }
    dsDong.push({ kieu: "tho", doiTuong: than, tocDo: 1.8, bienDo: 0.012 });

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
      const gVong = new T.PlaneGeometry(2.2, 2.2);
      gVong.rotateX(-Math.PI * 0.5);
      const vongNhiet = new T.Mesh(gVong, matVong);
      vongNhiet.position.set(0, 0.016, 0);
      vongNhiet.userData.khongGop = true;
      goc.add(vongNhiet);
      dsDong.push({ kieu: "xoayY", doiTuong: vongNhiet, tocDo: 0.45 });
    }

    // 9. Hat tan lua bay len (InstancedMesh, AdditiveBlending, tat khi hatSang === false)
    if (coHat && T.InstancedMesh) {
      const soHat = 40;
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
        const r = 0.35 + (i % 6) * 0.2;
        const goc0 = (i * 2.39996) % (Math.PI * 2);
        const h = {
          r,
          goc0,
          tocDo: 0.24 + (i % 4) * 0.06,
          yTu: 0.08,
          yDen: 2.7,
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
