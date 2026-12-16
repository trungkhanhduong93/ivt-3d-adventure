import {
  taoKhoi, taoNhom, themMat, themHaoQuang, themHatSang,
} from "./mau-chung.js";

// Bang mau nguyen to Gio: xanh ngoc, trang, xanh troi
const M = {
  ngoc: 0x2dd4bf,
  ngocNhat: 0x99f6e4,
  ngocDam: 0x0d9488,
  trang: 0xf8fafc,
  xamBac: 0xcbd5e1,
  troi: 0x38bdf8,
  sang: 0x5eead4,
  vang: 0xfef08a,
};

function themCanh(T, cha, vlChinh, vlPhu, dsDong, { x = 0.22, y = 0.4, z = -0.04, dai = 0.35, rong = 0.14, soLong = 1, bienDo = 0.3 }) {
  const gLong = new T.BoxGeometry(dai, 0.035, rong);
  for (const dau of [-1, 1]) {
    const khop = taoNhom(T, cha, dau * x, y, z);
    for (let i = 0; i < soLong; i++) {
      const ty = 1 - i * 0.22;
      taoKhoi(T, gLong, i === 0 ? vlChinh : vlPhu, {
        x: dau * (dai * 0.5 * ty),
        y: -i * 0.05,
        z: -i * 0.05,
        ry: dau * (-0.18 - i * 0.12),
        sx: ty,
        sz: ty,
        cha: khop,
      });
    }
    dsDong.push({ kieu: "vayZ", doiTuong: khop, rz0: dau * 0.12, bienDo: dau * bienDo, tocDo: 5.2 });
  }
}

function themXoayChan(T, cha, vl, dsDong, r = 0.24, y = 0.04) {
  const v = taoNhom(T, cha, 0, y, 0);
  const g = new T.BoxGeometry(r * 0.65, 0.04, 0.08);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    taoKhoi(T, g, vl, { x: Math.cos(a) * r * 0.72, z: Math.sin(a) * r * 0.72, ry: -a + 0.5, cha: v });
  }
  dsDong.push({ kieu: "xoayY", doiTuong: v, tocDo: 2.2 });
}

export function dungGio(T, hang, stt, goc, boVL, dsDong, coHat) {
  const vl = (m, tc) => boVL.vl(m, tc);
  const vlSang = (m, cd) => boVL.vlSang(m, cd);
  const key = `${hang}-${stt}`;
  const than = taoNhom(T, goc, 0, 0, 0);

  if (key === "D-1") {
    // Bong bong gio (0.7m)
    const gChan = new T.CylinderGeometry(0.035, 0.05, 0.1, 6);
    taoKhoi(T, gChan, vl(M.ngocDam), { x: -0.09, y: 0.05, z: 0.03, cha: goc });
    taoKhoi(T, gChan, vl(M.ngocDam), { x: 0.09, y: 0.05, z: 0.03, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.24, 10, 8), vl(M.ngocNhat), { y: 0.31, sy: 1.05, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.12, 6), vl(M.trang), { y: 0.31, z: 0.26, rx: Math.PI * 0.5, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.18, 5), vl(M.ngoc), { y: 0.61, rz: -0.15, cha: than });
    themMat(T, than, boVL, { x: 0.1, y: 0.37, z: 0.21, r: 0.04 });
    themCanh(T, than, vl(M.trang), vl(M.ngoc), dsDong, { x: 0.22, y: 0.33, dai: 0.18, rong: 0.11 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-2") {
    // Sau gio loc (0.7m)
    taoKhoi(T, new T.SphereGeometry(0.14, 8, 6), vl(M.ngocDam), { y: 0.1, z: -0.08, sx: 1.1, sy: 0.72, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.15, 8, 6), vl(M.ngoc), { y: 0.27, z: -0.02, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.17, 10, 8), vl(M.ngocNhat), { y: 0.47, z: 0.05, cha: than });
    const gRau = new T.CylinderGeometry(0.015, 0.02, 0.16, 5);
    taoKhoi(T, gRau, vl(M.trang), { x: -0.07, y: 0.62, z: 0.08, rz: 0.3, rx: 0.2, cha: than });
    taoKhoi(T, gRau, vl(M.trang), { x: 0.07, y: 0.62, z: 0.08, rz: -0.3, rx: 0.2, cha: than });
    themMat(T, than, boVL, { x: 0.08, y: 0.5, z: 0.19, r: 0.038 });
    dsDong.push({ kieu: "vayZ", doiTuong: than, bienDo: 0.07, tocDo: 3.1 });
  } else if (key === "D-3") {
    // Nam du gio (0.7m)
    const gChan = new T.CylinderGeometry(0.035, 0.045, 0.24, 6);
    taoKhoi(T, gChan, vl(M.trang), { x: -0.06, y: 0.12, cha: goc });
    taoKhoi(T, gChan, vl(M.trang), { x: 0.06, y: 0.12, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.09, 0.11, 0.24, 8), vl(M.trang), { y: 0.35, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.32, 0.24, 10), vl(M.ngoc), { y: 0.57, rx: -0.1, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.08, 0.03, 0.22), vl(M.ngocNhat), { x: -0.07, y: 0.28, z: -0.16, ry: -0.25, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.08, 0.03, 0.22), vl(M.ngocNhat), { x: 0.07, y: 0.28, z: -0.16, ry: 0.25, cha: than });
    themMat(T, than, boVL, { x: 0.055, y: 0.38, z: 0.09, r: 0.028 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-4") {
    // Doi canh la (0.7m)
    const gChan = new T.CylinderGeometry(0.025, 0.04, 0.12, 5);
    taoKhoi(T, gChan, vl(M.xamBac), { x: -0.07, y: 0.06, cha: goc });
    taoKhoi(T, gChan, vl(M.xamBac), { x: 0.07, y: 0.06, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.18, 9, 7), vl(M.ngocDam), { y: 0.3, sy: 1.25, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.07, 0.22, 4), vl(M.ngocNhat), { x: -0.1, y: 0.59, rz: 0.22, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.07, 0.22, 4), vl(M.ngocNhat), { x: 0.1, y: 0.59, rz: -0.22, cha: than });
    themMat(T, than, boVL, { x: 0.075, y: 0.38, z: 0.15, r: 0.034 });
    themCanh(T, than, vl(M.troi), vl(M.ngocNhat), dsDong, { x: 0.16, y: 0.33, dai: 0.26, rong: 0.15, bienDo: 0.42 });
  } else if (key === "C-1") {
    // Cu loc xoay (0.9m)
    themXoayChan(T, goc, vl(M.ngocNhat, { trongSuot: 0.7 }), dsDong, 0.24, 0.03);
    taoKhoi(T, new T.CylinderGeometry(0.22, 0.25, 0.46, 9), vl(M.trang), { y: 0.36, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.21, 10, 8), vl(M.ngoc), { y: 0.66, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.055, 0.11, 5), vl(M.vang), { y: 0.64, z: 0.22, rx: Math.PI * 0.55, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.16, 4), vl(M.ngocDam), { x: -0.14, y: 0.82, rz: 0.32, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.16, 4), vl(M.ngocDam), { x: 0.14, y: 0.82, rz: -0.32, cha: than });
    themMat(T, than, boVL, { x: 0.09, y: 0.69, z: 0.18, r: 0.044 });
    themCanh(T, than, vl(M.ngoc), vl(M.trang), dsDong, { x: 0.22, y: 0.42, dai: 0.32, rong: 0.16, soLong: 2 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "C-2") {
    // Cao gio bac (0.9m)
    const gChan = new T.CylinderGeometry(0.04, 0.045, 0.24, 6);
    for (const [cx, cz] of [[-0.1, 0.14], [0.1, 0.14], [-0.1, -0.14], [0.1, -0.14]]) {
      taoKhoi(T, gChan, vl(M.xamBac), { x: cx, y: 0.12, z: cz, cha: goc });
    }
    taoKhoi(T, new T.BoxGeometry(0.24, 0.24, 0.42), vl(M.trang), { y: 0.35, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.18, 9, 7), vl(M.ngocNhat), { y: 0.45, z: 0.15, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.16, 9, 7), vl(M.trang), { y: 0.64, z: 0.18, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.16, 6), vl(M.trang), { y: 0.61, z: 0.34, rx: Math.PI * 0.5, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.055, 0.2, 4), vl(M.ngoc), { x: -0.1, y: 0.81, z: 0.15, rz: 0.18, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.055, 0.2, 4), vl(M.ngoc), { x: 0.1, y: 0.81, z: 0.15, rz: -0.18, cha: than });
    const duoi = taoNhom(T, than, 0, 0.36, -0.2);
    taoKhoi(T, new T.ConeGeometry(0.12, 0.36, 7), vl(M.ngoc), { y: 0.12, z: -0.14, rx: -0.75, cha: duoi });
    taoKhoi(T, new T.ConeGeometry(0.1, 0.32, 7), vl(M.trang), { x: 0.08, y: 0.14, z: -0.14, rx: -0.65, rz: -0.25, cha: duoi });
    themMat(T, than, boVL, { x: 0.075, y: 0.67, z: 0.31, r: 0.036 });
    dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.32 });
  } else if (key === "C-3") {
    // Chuon chuon ngoc (0.9m)
    taoKhoi(T, new T.CylinderGeometry(0.04, 0.025, 0.48, 7), vl(M.ngocDam), { y: 0.24, z: -0.06, rx: 0.14, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.14, 9, 7), vl(M.ngoc), { y: 0.56, z: 0.02, sy: 1.3, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.15, 10, 8), vl(M.troi), { y: 0.77, z: 0.08, cha: than });
    themMat(T, than, boVL, { x: 0.095, y: 0.79, z: 0.18, r: 0.055, mauTrong: 0x0ea5e9, mauConNgươi: 0xf8fafc });
    themCanh(T, than, vl(M.ngocNhat, { trongSuot: 0.65, haiMat: true }), vl(M.trang, { trongSuot: 0.55, haiMat: true }), dsDong, {
      x: 0.12, y: 0.62, z: -0.04, dai: 0.42, rong: 0.11, soLong: 2, bienDo: 0.36,
    });
    dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03 });
  } else if (key === "B-1") {
    // Ung bao to (1.1m)
    taoKhoi(T, new T.CylinderGeometry(0.2, 0.26, 0.12, 7), vl(M.xamBac), { y: 0.06, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.18, 0.22, 0.52, 8), vl(M.ngocDam), { y: 0.42, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.09, 0), vlSang(M.sang, 0.8), { y: 0.48, z: 0.2, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.18, 10, 8), vl(M.trang), { y: 0.82, z: 0.06, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.16, 5), vl(M.vang), { y: 0.8, z: 0.25, rx: Math.PI * 0.55, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.08, 0.24, 4), vlSang(M.troi, 0.6), { y: 1.0, z: -0.04, rx: -0.35, cha: than });
    themMat(T, than, boVL, { x: 0.085, y: 0.85, z: 0.2, r: 0.036, phatSang: true, mauTrong: M.vang });
    themCanh(T, than, vl(M.trang), vlSang(M.sang, 0.5), dsDong, { x: 0.2, y: 0.58, dai: 0.46, rong: 0.15, soLong: 2, bienDo: 0.34 });
  } else if (key === "B-2") {
    // Tinh linh den gio (1.1m)
    const xoay = taoKhoi(T, new T.ConeGeometry(0.24, 0.42, 8), vl(M.ngocNhat, { trongSuot: 0.65 }), { y: 0.21, rx: Math.PI, cha: goc });
    dsDong.push({ kieu: "xoayY", doiTuong: xoay, tocDo: 2.8 });
    const bay = taoNhom(T, goc, 0, 0.72, 0);
    taoKhoi(T, new T.OctahedronGeometry(0.15, 0), vlSang(M.sang, 1.0), { cha: bay });
    taoKhoi(T, new T.CylinderGeometry(0.24, 0.24, 0.06, 8), vl(M.trang), { y: -0.22, cha: bay });
    taoKhoi(T, new T.CylinderGeometry(0.22, 0.26, 0.08, 8), vl(M.trang), { y: 0.2, cha: bay });
    taoKhoi(T, new T.ConeGeometry(0.16, 0.2, 8), vl(M.ngoc), { y: 0.31, cha: bay });
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      taoKhoi(T, new T.CylinderGeometry(0.025, 0.025, 0.42, 5), vl(M.xamBac), { x: Math.cos(a) * 0.2, z: Math.sin(a) * 0.2, cha: bay });
    }
    themMat(T, bay, boVL, { x: 0.075, y: 0.03, z: 0.15, r: 0.034, phatSang: true, mauTrong: M.trang });
    themCanh(T, bay, vl(M.ngocNhat), vlSang(M.troi, 0.5), dsDong, { x: 0.24, y: 0.05, dai: 0.28, rong: 0.1, bienDo: 0.35 });
    dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.72, bienDo: 0.06 });
  } else if (key === "A-1") {
    // Thien nga bao bac (1.4m)
    taoKhoi(T, new T.BoxGeometry(0.12, 0.04, 0.16), vl(M.vang), { x: -0.1, y: 0.02, z: 0.04, cha: goc });
    taoKhoi(T, new T.BoxGeometry(0.12, 0.04, 0.16), vl(M.vang), { x: 0.1, y: 0.02, z: 0.04, cha: goc });
    taoKhoi(T, new T.SphereGeometry(0.28, 10, 8), vl(M.trang), { y: 0.34, sz: 1.35, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.075, 0.11, 0.55, 8), vl(M.trang), { y: 0.74, z: 0.22, rx: 0.18, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.14, 10, 8), vl(M.trang), { y: 1.06, z: 0.28, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.05, 0.16, 6), vl(M.vang), { y: 1.03, z: 0.44, rx: Math.PI * 0.5, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.09, 0.25, 5), vlSang(M.sang, 0.9), { y: 1.26, z: 0.26, cha: than });
    themMat(T, than, boVL, { x: 0.07, y: 1.09, z: 0.39, r: 0.032, phatSang: true, mauTrong: M.troi });
    themCanh(T, than, vl(M.trang), vlSang(M.ngocNhat, 0.7), dsDong, { x: 0.26, y: 0.46, dai: 0.52, rong: 0.18, soLong: 3, bienDo: 0.32 });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.85, z: -0.22, r: 0.48, mau: M.sang, mauPhu: M.troi });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.25, yDen: 1.32, mau: M.ngocNhat });
  } else if (key === "A-2") {
    // Ky lan gio (1.4m)
    const gChan = new T.CylinderGeometry(0.045, 0.05, 0.34, 6);
    taoKhoi(T, gChan, vl(M.trang), { x: -0.11, y: 0.17, z: -0.18, cha: goc });
    taoKhoi(T, gChan, vl(M.trang), { x: 0.11, y: 0.17, z: -0.18, cha: goc });
    taoKhoi(T, gChan, vl(M.ngocNhat), { x: -0.11, y: 0.46, z: 0.24, rx: -0.8, cha: than });
    taoKhoi(T, gChan, vl(M.ngocNhat), { x: 0.11, y: 0.46, z: 0.24, rx: -0.8, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.28, 0.26, 0.56), vl(M.trang), { y: 0.52, rx: -0.45, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.09, 0.13, 0.38, 8), vl(M.trang), { y: 0.86, z: 0.16, rx: 0.25, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.18, 0.18, 0.28), vl(M.trang), { y: 1.07, z: 0.27, rx: 0.2, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.045, 0.32, 7), vlSang(M.sang, 1.05), { y: 1.24, z: 0.34, rx: 0.42, cha: than });
    themMat(T, than, boVL, { x: 0.085, y: 1.1, z: 0.37, r: 0.032, phatSang: true, mauTrong: M.troi });
    themCanh(T, than, vl(M.ngocNhat), vlSang(M.sang, 0.65), dsDong, { x: 0.18, y: 0.66, z: -0.02, dai: 0.48, rong: 0.16, soLong: 2, bienDo: 0.34 });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.88, z: -0.26, r: 0.46, mau: M.troi, mauPhu: M.ngocNhat });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.3, yDen: 1.36, mau: M.troi });
  } else {
    // S-1: Than Phong Phuong Hoang (1.8m)
    themXoayChan(T, goc, vlSang(M.sang, 0.9), dsDong, 0.38, 0.05);
    taoKhoi(T, new T.ConeGeometry(0.28, 0.46, 10), vl(M.ngocNhat, { trongSuot: 0.7 }), { y: 0.23, rx: Math.PI, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.22, 0.18, 0.56, 10), vl(M.trang), { y: 0.72, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.14, 0), vlSang(M.troi, 1.35), { y: 0.78, z: 0.2, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.085, 0.12, 0.44, 8), vl(M.ngoc), { y: 1.16, z: 0.08, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.18, 10, 8), vl(M.trang), { y: 1.44, z: 0.14, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.06, 0.18, 5), vlSang(M.vang, 1.1), { y: 1.41, z: 0.34, rx: Math.PI * 0.5, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.1, 0.32, 6), vlSang(M.sang, 1.3), { y: 1.66, z: 0.1, rx: -0.2, cha: than });
    themMat(T, than, boVL, { x: 0.085, y: 1.47, z: 0.28, r: 0.036, phatSang: true, mauTrong: M.vang });
    themCanh(T, than, vlSang(M.sang, 0.85), vl(M.trang), dsDong, { x: 0.22, y: 0.88, z: -0.05, dai: 0.62, rong: 0.18, soLong: 3, bienDo: 0.36 });
    themCanh(T, than, vl(M.troi), vlSang(M.ngocNhat, 0.8), dsDong, { x: 0.2, y: 0.66, z: -0.08, dai: 0.44, rong: 0.14, soLong: 2, bienDo: 0.28 });
    const duoi = taoNhom(T, than, 0, 0.5, -0.18);
    for (const dx of [-0.14, 0, 0.14]) {
      taoKhoi(T, new T.BoxGeometry(0.06, 0.46, 0.04), vlSang(M.sang, 0.9), { x: dx, y: -0.12, z: -0.18, rx: 0.65, rz: -dx * 1.4, cha: duoi });
    }
    dsDong.push({ kieu: "vayX", doiTuong: duoi, bienDo: 0.25 });
    dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.035 });
    themHaoQuang(T, goc, boVL, dsDong, { y: 1.08, z: -0.26, r: 0.56, mau: M.sang, mauPhu: M.troi, nhieuLop: true });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 12, rVong: 0.72, yTu: 0.25, yDen: 1.72, mau: M.ngocNhat });
  }
}
