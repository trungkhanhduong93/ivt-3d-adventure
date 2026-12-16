import {
  taoKhoi, taoNhom, themMat, themHaoQuang, themHatSang,
  hinhXoay, hinhOng, longVu, matCute, gopTheoVatLieu,
} from "./mau-chung.js";

// Bang mau nguyen to Dat: nau, xanh reu, da xam, ngoc luc bao
const M = {
  nau: 0x92400e,
  nauDam: 0x78350f,
  nauNhat: 0xb45309,
  reu: 0x4d7c0f,
  reuNon: 0x84cc16,
  da: 0x78716c,
  daNhat: 0xa8a29e,
  ngoc: 0x10b981,
  hoPhach: 0xf59e0b,
};

export function dungDat(T, hang, stt, goc, boVL, dsDong, coHat) {
  const vl = (m, tc) => boVL.vl(m, tc);
  const vlSang = (m, cd) => boVL.vlSang(m, cd);
  const key = `${hang}-${stt}`;
  const than = taoNhom(T, goc, 0, 0, 0);

  if (key === "D-1") {
    // Cuc Soi Li (0.7m): than da tron bop det muot, mat cute 35% be ngang, ma hong, mam 2 la, 2 chan map lien than
    const vlDa = vl(0xb5aea4, { nham: 0.85, kimLoai: 0.02 });
    const vlChan = vl(0x8c847a, { nham: 0.88, kimLoai: 0.02 });
    const vlReu = vl(0x65a30d, { nham: 0.82, kimLoai: 0.02 });
    const vlMam = vl(0x84cc16, { nham: 0.62, kimLoai: 0.04 });

    const gThan = hinhXoay(T, [
      [0.0, 0.088],
      [0.12, 0.095],
      [0.19, 0.118],
      [0.24, 0.158],
      [0.264, 0.215],
      [0.268, 0.275],
      [0.256, 0.335],
      [0.228, 0.39],
      [0.186, 0.436],
      [0.132, 0.472],
      [0.068, 0.494],
      [0.0, 0.502],
    ], 24);
    taoKhoi(T, gThan, vlDa, { sx: 1.12, sy: 1.0, sz: 0.92, cha: than });

    // Mu reu mem om lay dinh dau da
    const gReu = hinhXoay(T, [
      [0.215, 0.415],
      [0.194, 0.442],
      [0.142, 0.475],
      [0.075, 0.498],
      [0.0, 0.508],
    ], 22);
    taoKhoi(T, gReu, vlReu, { sx: 1.13, sy: 1.0, sz: 0.93, cha: than });

    // 2 chan map moc lien tu trong bung than xuong cham phang y = 0
    for (const ben of [-1, 1]) {
      const gChan = hinhOng(
        T,
        [
          [ben * 0.102, 0.15, -0.005],
          [ben * 0.112, 0.09, 0.015],
          [ben * 0.124, 0.032, 0.044],
          [ben * 0.125, 0.0, 0.044],
        ],
        (t) => 0.082 - 0.012 * Math.sin(t * Math.PI) + 0.008 * t,
        12
      );
      taoKhoi(T, gChan, vlChan, { cha: than });
    }

    // Mat cute + ma hong chiem ~35% be ngang mat
    const capMat = matCute(T, "cute", {
      kichThuoc: 0.132,
      khoangCach: 0.098,
      xoayY: 0.22,
    });
    capMat.position.set(0, 0.295, 0.246);
    capMat.userData.khongGop = true;
    than.add(capMat);
    for (const m of capMat.userData.doiMat) {
      dsDong.push({ kieu: "chopMat", doiTuong: m, sy0: 1, chuKy: 3.4, pha: 0.6 });
    }

    // Mam cay 2 la tren dinh (dinh la ~0.70m)
    const mam = taoNhom(T, than, 0, 0.495, 0);
    const gThanMam = hinhOng(
      T,
      [
        [0, -0.02, 0],
        [0.005, 0.035, 0.006],
        [0, 0.085, 0.008],
        [-0.004, 0.125, 0.004],
      ],
      (t) => 0.022 * (1 - 0.4 * t),
      8
    );
    taoKhoi(T, gThanMam, vlReu, { cha: mam });
    const gLa = longVu(T, 0.125, 0.075, 0.024);
    taoKhoi(T, gLa, vlMam, { x: -0.006, y: 0.115, z: 0.004, rx: 0.18, rz: 0.96, cha: mam });
    taoKhoi(T, gLa, vlMam, { x: 0.006, y: 0.115, z: 0.004, rx: 0.18, rz: -0.96, cha: mam });
    gopTheoVatLieu(mam);

    gopTheoVatLieu(than, { boQua: new Set([mam, capMat]) });

    dsDong.push({ kieu: "tho", doiTuong: than, tocDo: 3.0, bienDo: 0.055 });
    dsDong.push({ kieu: "vayZ", doiTuong: mam, rz0: 0, bienDo: 0.15, tocDo: 3.2 });
    dsDong.push({ kieu: "vayX", doiTuong: mam, rx0: 0, bienDo: 0.08, tocDo: 2.1, pha: 0.7 });
  } else if (key === "D-2") {
    // Nhim dat (0.7m)
    const gChan = new T.CylinderGeometry(0.035, 0.04, 0.1, 5);
    for (const [cx, cz] of [[-0.12, 0.12], [0.12, 0.12], [-0.12, -0.12], [0.12, -0.12]]) {
      taoKhoi(T, gChan, vl(M.nauDam), { x: cx, y: 0.05, z: cz, cha: goc });
    }
    taoKhoi(T, new T.SphereGeometry(0.23, 9, 7), vl(M.nau), { y: 0.27, sz: 1.2, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.09, 0.16, 6), vl(M.nauNhat), { y: 0.26, z: 0.3, rx: Math.PI * 0.5, cha: than });
    const gGai = new T.ConeGeometry(0.05, 0.22, 5);
    for (const [gx, gy, gz, rx, rz] of [
      [0, 0.58, 0, 0, 0], [-0.15, 0.5, -0.04, -0.2, 0.5], [0.15, 0.5, -0.04, -0.2, -0.5],
      [-0.1, 0.45, -0.2, -0.65, 0.3], [0.1, 0.45, -0.2, -0.65, -0.3], [0, 0.48, -0.24, -0.8, 0],
    ]) {
      taoKhoi(T, gGai, vl(M.da), { x: gx, y: gy, z: gz, rx, rz, cha: than });
    }
    themMat(T, than, boVL, { x: 0.085, y: 0.31, z: 0.24, r: 0.035 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-3") {
    // Rua da nho (0.7m)
    const gChan = new T.CylinderGeometry(0.055, 0.06, 0.14, 6);
    for (const [cx, cz] of [[-0.15, 0.15], [0.15, 0.15], [-0.15, -0.15], [0.15, -0.15]]) {
      taoKhoi(T, gChan, vl(M.nau), { x: cx, y: 0.07, z: cz, cha: goc });
    }
    taoKhoi(T, new T.CylinderGeometry(0.22, 0.26, 0.18, 8), vl(M.da), { y: 0.23, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.22, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), vl(M.reu), { y: 0.31, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.07, 0.18, 6), vl(M.daNhat), { y: 0.6, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.11, 8, 6), vl(M.nauNhat), { y: 0.26, z: 0.29, cha: than });
    themMat(T, than, boVL, { x: 0.06, y: 0.29, z: 0.37, r: 0.03 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "D-4") {
    // Goc cay be (0.7m)
    const gChan = new T.CylinderGeometry(0.05, 0.075, 0.14, 6);
    taoKhoi(T, gChan, vl(M.nauDam), { x: -0.09, y: 0.07, cha: goc });
    taoKhoi(T, gChan, vl(M.nauDam), { x: 0.09, y: 0.07, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.17, 0.21, 0.36, 7), vl(M.nau), { y: 0.3, cha: than });
    taoKhoi(T, new T.IcosahedronGeometry(0.18, 0), vl(M.reu), { y: 0.54, sx: 1.2, cha: than });
    taoKhoi(T, new T.IcosahedronGeometry(0.11, 0), vl(M.reuNon), { x: 0.12, y: 0.62, cha: than });
    const gTay = new T.CylinderGeometry(0.025, 0.035, 0.2, 5);
    const tayT = taoKhoi(T, gTay, vl(M.nauDam), { x: -0.23, y: 0.34, rz: 0.85, cha: than });
    const tayP = taoKhoi(T, gTay, vl(M.nauDam), { x: 0.23, y: 0.34, rz: -0.85, cha: than });
    dsDong.push({ kieu: "vayZ", doiTuong: tayT, rz0: 0.85, bienDo: 0.25, tocDo: 4.5 });
    dsDong.push({ kieu: "vayZ", doiTuong: tayP, rz0: -0.85, bienDo: -0.25, tocDo: 4.5 });
    themMat(T, than, boVL, { x: 0.075, y: 0.35, z: 0.17, r: 0.034 });
  } else if (key === "C-1") {
    // Te te giap dat (0.9m)
    const gChan = new T.CylinderGeometry(0.055, 0.06, 0.2, 6);
    for (const [cx, cz] of [[-0.14, 0.14], [0.14, 0.14], [-0.14, -0.14], [0.14, -0.14]]) {
      taoKhoi(T, gChan, vl(M.nauDam), { x: cx, y: 0.1, z: cz, cha: goc });
    }
    taoKhoi(T, new T.SphereGeometry(0.26, 9, 7), vl(M.nau), { y: 0.36, sz: 1.3, cha: than });
    for (let i = 0; i < 4; i++) {
      taoKhoi(T, new T.BoxGeometry(0.42 - i * 0.03, 0.09, 0.18), vl(i % 2 === 0 ? M.nauNhat : M.da), {
        y: 0.52 + i * 0.07,
        z: 0.08 - i * 0.12,
        rx: -0.35,
        cha: than,
      });
    }
    taoKhoi(T, new T.ConeGeometry(0.11, 0.24, 6), vl(M.nauNhat), { y: 0.42, z: 0.36, rx: Math.PI * 0.48, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.1, 0.38, 6), vl(M.nauDam), { y: 0.3, z: -0.38, rx: -1.1, cha: than });
    themMat(T, than, boVL, { x: 0.085, y: 0.47, z: 0.34, r: 0.034 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "C-2") {
    // Cua da reu (0.9m)
    const gChan = new T.CylinderGeometry(0.035, 0.04, 0.24, 5);
    for (const dau of [-1, 1]) {
      taoKhoi(T, gChan, vl(M.da), { x: dau * 0.28, y: 0.12, z: 0.1, rz: dau * 0.45, cha: goc });
      taoKhoi(T, gChan, vl(M.da), { x: dau * 0.28, y: 0.12, z: -0.1, rz: dau * 0.45, cha: goc });
    }
    taoKhoi(T, new T.CylinderGeometry(0.28, 0.32, 0.24, 8), vl(M.daNhat), { y: 0.3, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.38, 0.12, 0.34), vl(M.reu), { y: 0.46, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.12, 0.32, 6), vl(M.da), { y: 0.68, z: -0.04, cha: than });
    for (const dau of [-1, 1]) {
      const cang = taoNhom(T, than, dau * 0.26, 0.38, 0.22);
      taoKhoi(T, new T.BoxGeometry(0.18, 0.18, 0.22), vl(M.nauNhat), { x: dau * 0.08, y: 0.08, z: 0.1, cha: cang });
      taoKhoi(T, new T.ConeGeometry(0.07, 0.18, 5), vl(M.daNhat), { x: dau * 0.08, y: 0.22, z: 0.14, cha: cang });
      dsDong.push({ kieu: "vayX", doiTuong: cang, bienDo: 0.24, tocDo: 3.8, pha: dau > 0 ? 1 : 0 });
    }
    themMat(T, than, boVL, { x: 0.1, y: 0.42, z: 0.27, r: 0.04 });
  } else if (key === "C-3") {
    // Te giac go (0.9m)
    const gChan = new T.CylinderGeometry(0.065, 0.07, 0.24, 6);
    for (const [cx, cz] of [[-0.14, 0.16], [0.14, 0.16], [-0.14, -0.16], [0.14, -0.16]]) {
      taoKhoi(T, gChan, vl(M.nauDam), { x: cx, y: 0.12, z: cz, cha: goc });
    }
    taoKhoi(T, new T.BoxGeometry(0.34, 0.3, 0.5), vl(M.nau), { y: 0.39, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.36, 0.14, 0.32), vl(M.reu), { y: 0.56, z: -0.04, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.24, 0.22, 0.24), vl(M.da), { y: 0.46, z: 0.32, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.07, 0.28, 6), vl(M.daNhat), { y: 0.64, z: 0.42, rx: 0.45, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.08, 0.24, 5), vl(M.reuNon), { y: 0.74, z: 0.06, cha: than });
    themMat(T, than, boVL, { x: 0.1, y: 0.5, z: 0.43, r: 0.036 });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "B-1") {
    // Ho ve thach anh (1.1m)
    const gChan = new T.BoxGeometry(0.14, 0.26, 0.16);
    taoKhoi(T, gChan, vl(M.da), { x: -0.15, y: 0.13, cha: goc });
    taoKhoi(T, gChan, vl(M.da), { x: 0.15, y: 0.13, cha: goc });
    taoKhoi(T, new T.BoxGeometry(0.42, 0.44, 0.32), vl(M.da), { y: 0.48, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.36, 0.16, 0.34), vl(M.reu), { y: 0.66, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.12, 0), vlSang(M.ngoc, 0.9), { y: 0.5, z: 0.18, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.08, 0.3, 5), vlSang(M.ngoc, 0.75), { x: -0.24, y: 0.84, rz: 0.35, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.08, 0.3, 5), vlSang(M.ngoc, 0.75), { x: 0.24, y: 0.84, rz: -0.35, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.24, 0.22, 0.22), vl(M.daNhat), { y: 0.86, z: 0.04, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.09, 0.2, 5), vlSang(M.ngoc, 0.8), { y: 1.04, z: 0.04, cha: than });
    const gTay = new T.BoxGeometry(0.15, 0.32, 0.16);
    const tayT = taoKhoi(T, gTay, vl(M.nau), { x: -0.32, y: 0.5, z: 0.05, cha: than });
    const tayP = taoKhoi(T, gTay, vl(M.nau), { x: 0.32, y: 0.5, z: 0.05, cha: than });
    dsDong.push({ kieu: "vayX", doiTuong: tayT, bienDo: 0.25, tocDo: 3.5 });
    dsDong.push({ kieu: "vayX", doiTuong: tayP, bienDo: -0.25, tocDo: 3.5 });
    themMat(T, than, boVL, { x: 0.08, y: 0.88, z: 0.16, r: 0.036, phatSang: true, mauTrong: M.ngoc });
  } else if (key === "B-2") {
    // Bo hung giap sat (1.1m)
    const gChan = new T.CylinderGeometry(0.055, 0.065, 0.28, 6);
    for (const [cx, cz] of [[-0.16, 0.14], [0.16, 0.14], [-0.16, -0.14], [0.16, -0.14]]) {
      taoKhoi(T, gChan, vl(M.nauDam), { x: cx, y: 0.14, z: cz, cha: goc });
    }
    taoKhoi(T, new T.CylinderGeometry(0.26, 0.22, 0.52, 8), vl(M.nau), { y: 0.52, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.4, 0.36, 0.18), vl(M.da), { y: 0.56, z: -0.12, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.14, 0.26, 0.08), vlSang(M.hoPhach, 0.85), { y: 0.54, z: 0.24, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.19, 9, 7), vl(M.nauDam), { y: 0.86, z: 0.08, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.065, 0.34, 6), vlSang(M.hoPhach, 0.75), { y: 1.0, z: 0.24, rx: 0.45, cha: than });
    themMat(T, than, boVL, { x: 0.085, y: 0.89, z: 0.24, r: 0.036, phatSang: true, mauTrong: M.hoPhach });
    dsDong.push({ kieu: "tho", doiTuong: than });
  } else if (key === "A-1") {
    // Moc than thu (1.4m)
    taoKhoi(T, new T.CylinderGeometry(0.18, 0.28, 0.22, 7), vl(M.nauDam), { y: 0.11, cha: goc });
    taoKhoi(T, new T.CylinderGeometry(0.16, 0.2, 0.62, 7), vl(M.nau), { y: 0.52, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.13, 0), vlSang(M.ngoc, 1.15), { y: 0.58, z: 0.18, cha: than });
    taoKhoi(T, new T.IcosahedronGeometry(0.32, 0), vl(M.reu), { y: 1.06, sx: 1.25, cha: than });
    taoKhoi(T, new T.IcosahedronGeometry(0.22, 0), vl(M.reuNon), { y: 1.24, cha: than });
    const tayT = taoKhoi(T, new T.BoxGeometry(0.14, 0.42, 0.14), vl(M.nau), { x: -0.28, y: 0.62, rz: 0.35, cha: than });
    const tayP = taoKhoi(T, new T.BoxGeometry(0.14, 0.42, 0.14), vl(M.nau), { x: 0.28, y: 0.62, rz: -0.35, cha: than });
    dsDong.push({ kieu: "vayZ", doiTuong: tayT, rz0: 0.35, bienDo: 0.18, tocDo: 3.2 });
    dsDong.push({ kieu: "vayZ", doiTuong: tayP, rz0: -0.35, bienDo: -0.18, tocDo: 3.2 });
    themMat(T, than, boVL, { x: 0.085, y: 0.78, z: 0.18, r: 0.036, phatSang: true, mauTrong: M.reuNon });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.88, z: -0.22, r: 0.5, mau: M.reuNon, mauPhu: M.ngoc });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.25, yDen: 1.35, mau: M.ngoc });
  } else if (key === "A-2") {
    // Voi ma mut da (1.4m)
    const gChan = new T.CylinderGeometry(0.085, 0.095, 0.36, 7);
    for (const [cx, cz] of [[-0.17, 0.2], [0.17, 0.2], [-0.17, -0.2], [0.17, -0.2]]) {
      taoKhoi(T, gChan, vl(M.da), { x: cx, y: 0.18, z: cz, cha: goc });
    }
    taoKhoi(T, new T.BoxGeometry(0.42, 0.42, 0.6), vl(M.nauDam), { y: 0.54, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.46, 0.16, 0.48), vl(M.reu), { y: 0.78, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.32, 0.32, 0.28), vl(M.daNhat), { y: 0.78, z: 0.32, cha: than });
    // Voi + nga cong
    taoKhoi(T, new T.CylinderGeometry(0.055, 0.07, 0.38, 6), vl(M.nau), { y: 0.56, z: 0.48, rx: 0.35, cha: than });
    for (const dau of [-1, 1]) {
      taoKhoi(T, new T.ConeGeometry(0.05, 0.36, 6), vlSang(M.hoPhach, 0.8), { x: dau * 0.14, y: 0.68, z: 0.52, rx: 0.95, rz: -dau * 0.2, cha: than });
    }
    taoKhoi(T, new T.ConeGeometry(0.1, 0.28, 5), vlSang(M.ngoc, 0.9), { y: 1.12, z: 0.24, cha: than });
    themMat(T, than, boVL, { x: 0.11, y: 0.85, z: 0.46, r: 0.036, phatSang: true, mauTrong: M.hoPhach });
    themHaoQuang(T, goc, boVL, dsDong, { y: 0.92, z: -0.26, r: 0.5, mau: M.hoPhach, mauPhu: M.ngoc });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 8, yTu: 0.3, yDen: 1.35, mau: M.hoPhach });
  } else {
    // S-1: Thai Son Than Thu (1.8m)
    const gChan = new T.BoxGeometry(0.18, 0.36, 0.22);
    taoKhoi(T, gChan, vl(M.da), { x: -0.2, y: 0.18, cha: goc });
    taoKhoi(T, gChan, vl(M.da), { x: 0.2, y: 0.18, cha: goc });
    taoKhoi(T, new T.BoxGeometry(0.56, 0.64, 0.42), vl(M.nauDam), { y: 0.68, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.62, 0.22, 0.46), vl(M.reu), { y: 1.02, cha: than });
    taoKhoi(T, new T.OctahedronGeometry(0.18, 0), vlSang(M.ngoc, 1.4), { y: 0.74, z: 0.24, cha: than });
    taoKhoi(T, new T.BoxGeometry(0.32, 0.3, 0.28), vl(M.daNhat), { y: 1.24, z: 0.08, cha: than });
    taoKhoi(T, new T.ConeGeometry(0.12, 0.36, 6), vlSang(M.ngoc, 1.3), { y: 1.56, z: 0.08, cha: than });
    // Vai tang da + tinh the bay
    for (const dau of [-1, 1]) {
      const vai = taoKhoi(T, new T.BoxGeometry(0.2, 0.42, 0.22), vl(M.da), { x: dau * 0.44, y: 0.72, z: 0.04, cha: than });
      taoKhoi(T, new T.OctahedronGeometry(0.11, 0), vlSang(M.hoPhach, 1.2), { x: dau * 0.44, y: 1.14, z: 0.02, cha: than });
      dsDong.push({ kieu: "vayX", doiTuong: vai, bienDo: dau * 0.22, tocDo: 3.0 });
    }
    themMat(T, than, boVL, { x: 0.1, y: 1.27, z: 0.23, r: 0.04, phatSang: true, mauTrong: M.ngoc });
    dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03 });
    themHaoQuang(T, goc, boVL, dsDong, { y: 1.08, z: -0.26, r: 0.6, mau: M.ngoc, mauPhu: M.hoPhach, nhieuLop: true });
    if (coHat) themHatSang(T, goc, boVL, dsDong, { soHat: 12, rVong: 0.76, yTu: 0.25, yDen: 1.72, mau: M.ngoc });
  }
}
