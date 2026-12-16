// Than thu he Nuoc: 12 con (D, C, B, A, S, TRUM), thieu nuoc-C-1 da co o mau-thu.js
import {
  taoKhoi, taoNhom, themHatSang, themHaoQuang,
  hinhXoay, hinhOng, longVu, matCute, vienSang, gopTheoVatLieu,
} from "../mau-chung.js";
import { texDoc, matThanThanh, thanNgang, vongDat } from "./mau-thu.js";

const NW = {
  bien: 0x0284c7,
  lam: 0x0ea5e9,
  troi: 0x38bdf8,
  nhat: 0xbae6fd,
  bot: 0xe0f2fe,
  sam: 0x1e3a8a,
  ngoc: 0x2dd4bf,
  ngocSang: 0x67e8f9,
  nga: 0xf8fafc,
  bac: 0xcbd5e1,
  sanHo: 0xfb7185,
  hong: 0xfda4af,
  vang: 0xfbbf24,
};

function ganChopMat(mat, dsDong) {
  const ds = mat.userData?.doiMat?.length ? mat.userData.doiMat : mat.children;
  for (let i = 0; i < ds.length; i++) {
    dsDong.push({ kieu: "chopMat", doiTuong: ds[i], pha: 1.7 });
  }
}

function vongNuoc(T, goc, boVL, dsDong, { r = 0.6, mau = NW.troi, y = 0.02 } = {}) {
  const n = vongDat(T, goc, boVL, dsDong, { r, mau, y });
  gopTheoVatLieu(n);
  return n;
}

function haoQuangNuoc(T, cha, boVL, dsDong, tuyChon = {}) {
  const truoc = cha.children.length;
  themHaoQuang(T, cha, boVL, dsDong, tuyChon);
  for (let i = truoc; i < cha.children.length; i++) {
    const c = cha.children[i];
    if (c.isGroup) gopTheoVatLieu(c);
  }
}

function themBongBong(T, cha, boVL, dsDong, dsToaDo, mau = NW.bot) {
  const vlBong = boVL.vl(mau, {
    nham: 0.1, kimLoai: 0.1, trongSuot: 0.62, phatSang: NW.ngocSang, cuongDo: 0.55,
  });
  for (let i = 0; i < dsToaDo.length; i++) {
    const [x, y, z, r] = dsToaDo[i];
    const b = taoKhoi(T, new T.SphereGeometry(r, 12, 10), vlBong, { x, y, z, cha });
    b.castShadow = false;
    dsDong.push({ kieu: "bay", doiTuong: b, y0: y, bienDo: 0.045, tocDo: 2.1 + (i % 3) * 0.4, pha: i * 1.3 });
  }
}

function vlVayTrong(boVL, mau = NW.ngocSang, sang = NW.troi) {
  return boVL.vl(mau, { nham: 0.25, trongSuot: 0.72, haiMat: true, phatSang: sang, cuongDo: 0.55 });
}

function vlDoc(T, boVL, dsMau, tuyChon = {}) {
  const m = new T.MeshStandardMaterial({
    map: texDoc(T, dsMau),
    roughness: tuyChon.nham ?? 0.55,
    metalness: tuyChon.kimLoai ?? 0.1,
    ...(tuyChon.phatSang != null ? { emissive: tuyChon.phatSang, emissiveIntensity: tuyChon.cuongDo ?? 0.25 } : {}),
  });
  boVL.ds.push(m);
  return m;
}

// D-1: Chuot Ty - chuot nuoc bau binh, tai tron to, vong co ngoc trai, duoi giot nuoc sang
function dungChuotTy(T, goc, boVL, dsDong) {
  const vlChinh = boVL.vl(NW.troi, { nham: 0.72 });
  const vlBung = boVL.vl(NW.nga, { nham: 0.65 });
  const vlHong = boVL.vl(NW.sanHo, { nham: 0.45 });
  const vlVay = vlVayTrong(boVL, NW.nhat, NW.troi);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03, tocDo: 2.5 });

  const thanTinh = taoNhom(T, than);
  // Than le ngoi vung chai
  taoKhoi(T, hinhXoay(T, [[0, 0.04], [0.16, 0.06], [0.22, 0.18], [0.2, 0.34], [0.14, 0.46], [0, 0.52]], 14),
    vlChinh, { cha: thanTinh });
  taoKhoi(T, new T.SphereGeometry(0.145, 12, 10), vlBung, { y: 0.24, z: 0.11, sx: 1, sy: 1.15, sz: 0.75, cha: thanTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.065, 10, 8), vlBung, { x: ben * 0.11, y: 0.045, z: 0.12, sx: 0.85, sy: 0.65, sz: 1.3, cha: thanTinh });
    taoKhoi(T, new T.SphereGeometry(0.052, 8, 6), vlChinh, { x: ben * 0.17, y: 0.34, z: 0.1, sx: 0.85, sy: 1.2, rz: ben * 0.45, cha: thanTinh });
  }
  // Vong co ngoc lam (phu kien hang D)
  taoKhoi(T, new T.TorusGeometry(0.135, 0.022, 6, 16), boVL.vl(NW.bien, { nham: 0.35, kimLoai: 0.2 }),
    { y: 0.47, z: 0.02, rx: 1.35, cha: thanTinh });
  gopTheoVatLieu(thanTinh);

  const chuongNgoc = taoKhoi(T, new T.SphereGeometry(0.045, 10, 8),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.35, nham: 0.15 }),
    { y: 0.42, z: 0.165, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: chuongNgoc, tu: 0.9, den: 2.2, tocDo: 2.5 });

  // Duoi cong mem + giot nuoc sang o chop
  const duoi = taoNhom(T, than, 0, 0.16, -0.18);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0.06, 0.06, -0.14], [0.02, 0.22, -0.22], [-0.04, 0.38, -0.14]],
    (t) => 0.032 * (1 - t * 0.65), 6), boVL.vl(NW.lam, { nham: 0.4 }), { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.055, 10, 8), vlVay, { x: -0.04, y: 0.41, z: -0.14, sy: 1.25, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.38, tocDo: 3.8 });

  // Dau + tai tron to + mom xinh + vay giot nuoc mem
  const dau = taoNhom(T, than, 0, 0.65, 0.06);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.07, tocDo: 1.8 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.22, 16, 12), vlChinh, { sx: 1.06, sy: 0.96, sz: 1.02, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.095, 10, 8), vlBung, { y: -0.06, z: 0.18, sx: 1.15, sy: 0.75, sz: 0.8, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.035, 8, 6), vlHong, { y: -0.03, z: 0.26, sx: 1.2, cha: dauTinh });
  taoKhoi(T, longVu(T, 0.12, 0.07, 0.03), vlVay, { y: 0.19, z: -0.04, rx: -1.1, cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.135, khoangCach: 0.095, xoayY: 0.28 });
  mat.position.set(0, 0.03, 0.215);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.19, 0.17, -0.02);
    taoKhoi(T, new T.CylinderGeometry(0.14, 0.14, 0.035, 14), vlChinh, { rx: Math.PI / 2, ry: ben * 0.25, cha: tai });
    taoKhoi(T, new T.CylinderGeometry(0.095, 0.095, 0.04, 12), vlHong, { z: 0.004, rx: Math.PI / 2, ry: ben * 0.25, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.16, tocDo: 3.1, pha: ben });
  }

  themBongBong(T, than, boVL, dsDong, [[-0.28, 0.72, 0.08, 0.048], [0.29, 0.82, -0.04, 0.038], [0.02, 0.96, 0.05, 0.034]]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.58, mau: NW.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.62, yTu: 0.22, yDen: 1.0, mau: NW.ngocSang, kichThuoc: 0.032 });
}

// D-2: Heo Hoi - heo con san ho hong nuoc, mom det xinh, vay nuoc, vong ngoc bien
function dungHeoHoi(T, goc, boVL, dsDong) {
  const vlChinh = boVL.vl(NW.hong, { nham: 0.7 });
  const vlNga = boVL.vl(NW.nga, { nham: 0.6 });
  const vlSanHo = boVL.vl(NW.sanHo, { nham: 0.5 });
  const vlVay = vlVayTrong(boVL, NW.nhat, NW.troi);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03, tocDo: 2.3 });

  const thanTinh = taoNhom(T, than);
  thanNgang(T, thanTinh, [[0, -0.28], [0.15, -0.24], [0.22, -0.1], [0.24, 0.04], [0.22, 0.18], [0.14, 0.25], [0, 0.28]],
    vlChinh, { y: 0.31, sy: 0.96 });
  taoKhoi(T, new T.SphereGeometry(0.14, 14, 10), vlNga, { y: 0.23, z: 0.06, sx: 1.05, sy: 0.72, sz: 1.25, cha: thanTinh });
  for (const [x, z] of [[-0.12, 0.14], [0.12, 0.14], [-0.12, -0.14], [0.12, -0.14]]) {
    taoKhoi(T, new T.CylinderGeometry(0.06, 0.055, 0.16, 10), vlChinh, { x, y: 0.1, z, cha: thanTinh });
    taoKhoi(T, new T.CylinderGeometry(0.056, 0.06, 0.05, 10), boVL.vl(NW.lam, { nham: 0.4 }), { x, y: 0.025, z, cha: thanTinh });
  }
  // Vay nuoc tren lung + khan co xanh bien
  for (let i = 0; i < 3; i++) {
    taoKhoi(T, longVu(T, 0.16 - i * 0.02, 0.09, 0.025), vlVay, { y: 0.51, z: 0.06 - i * 0.1, rx: -0.65, cha: thanTinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.165, 0.026, 8, 22), boVL.vl(NW.lam, { nham: 0.35 }), { y: 0.44, z: 0.18, rx: 1.15, cha: thanTinh });
  gopTheoVatLieu(thanTinh);

  const ngocCo = taoKhoi(T, new T.OctahedronGeometry(0.045, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.3, nham: 0.15 }),
    { y: 0.36, z: 0.34, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocCo, tu: 0.9, den: 2.2, tocDo: 2.4 });

  // Duoi xoan heo con
  const duoi = taoNhom(T, than, 0, 0.38, -0.26);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0.04, 0.06, -0.05], [-0.03, 0.11, -0.08], [0.02, 0.15, -0.04]], 0.018, 6),
    vlSanHo, { cha: duoi });
  dsDong.push({ kieu: "vayZ", doiTuong: duoi, bienDo: 0.45, tocDo: 6.0 });

  // Dau tron + mui heo det + tai cup
  const dau = taoNhom(T, than, 0, 0.56, 0.24);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.7 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.22, 22, 16), vlChinh, { sx: 1.08, sy: 0.95, cha: dauTinh });
  taoKhoi(T, new T.CylinderGeometry(0.08, 0.085, 0.075, 16), vlSanHo, { y: -0.04, z: 0.21, rx: Math.PI / 2, sx: 1.25, sz: 0.85, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.016, 8, 6), boVL.vl(0x881337), { x: ben * 0.036, y: -0.04, z: 0.248, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.13, khoangCach: 0.105, xoayY: 0.3 });
  mat.position.set(0, 0.055, 0.2);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.15, 0.17, 0.04);
    taoKhoi(T, longVu(T, 0.15, 0.11, 0.045), vlSanHo, { rz: -ben * 0.55, rx: 0.5, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.18, tocDo: 3.4, pha: ben });
  }

  themBongBong(T, than, boVL, dsDong, [[-0.25, 0.78, 0.12, 0.055], [0.24, 0.86, 0.02, 0.042], [0, 0.95, 0.14, 0.046]]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.6, mau: NW.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.64, yTu: 0.25, yDen: 1.0, mau: NW.nhat, kichThuoc: 0.032 });
}

// D-3: Song Ngu - cap ca boi vong quanh nhau, bay lo lung, bong bong noi len
function dungSongNgu(T, goc, boVL, dsDong) {
  const bay = taoNhom(T, goc, 0, 0.56, 0);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.56, bienDo: 0.06, tocDo: 1.9 });

  const xoayCap = taoNhom(T, bay);
  dsDong.push({ kieu: "xoayY", doiTuong: xoayCap, tocDo: 0.75 });

  // Vien ngoc nuoc o tam ket noi cap ca + vong nuoc trong
  const ngocTam = taoKhoi(T, new T.SphereGeometry(0.085, 14, 10),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.45, nham: 0.1, trongSuot: 0.88 }),
    { y: 0.04, cha: bay });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTam, tu: 1.0, den: 2.4, tocDo: 2.2, bienDo: 0.15 });
  taoKhoi(T, new T.TorusGeometry(0.28, 0.016, 6, 28), vlVayTrong(boVL, NW.nhat, NW.troi),
    { rx: Math.PI / 2, cha: xoayCap });

  const cauHinh = [
    { x: -0.24, y: -0.06, z: 0.18, ry: 0.85, mau: NW.hong, mauPhu: NW.nga, vay: NW.bot },
    { x: 0.24, y: 0.16, z: -0.18, ry: 0.85 + Math.PI, mau: NW.troi, mauPhu: NW.nga, vay: NW.nhat },
  ];
  for (let idx = 0; idx < 2; idx++) {
    const ch = cauHinh[idx];
    const ca = taoNhom(T, xoayCap, ch.x, ch.y, ch.z);
    ca.rotation.y = ch.ry;
    dsDong.push({ kieu: "tho", doiTuong: ca, bienDo: 0.035, tocDo: 2.6, pha: idx * Math.PI });

    const caTinh = taoNhom(T, ca);
    thanNgang(T, caTinh, [[0, -0.22], [0.055, -0.18], [0.11, -0.05], [0.13, 0.06], [0.095, 0.16], [0, 0.22]],
      boVL.vl(ch.mau, { nham: 0.35 }), { sx: 0.88, sy: 1.15 });
    taoKhoi(T, new T.SphereGeometry(0.085, 10, 8), boVL.vl(ch.mauPhu, { nham: 0.4 }),
      { y: -0.03, z: 0.04, sx: 0.8, sy: 0.75, sz: 1.2, cha: caTinh });
    // Vong ngoc deo co ca (phu kien hang D)
    taoKhoi(T, new T.TorusGeometry(0.092, 0.014, 6, 14), boVL.vl(NW.bac, { kimLoai: 0.7, nham: 0.25 }),
      { z: 0.11, sy: 1.15, cha: caTinh });
    taoKhoi(T, longVu(T, 0.16, 0.13, 0.03), vlVayTrong(boVL, ch.vay, ch.mau),
      { y: 0.13, z: 0.02, rx: -0.6, cha: caTinh });
    gopTheoVatLieu(caTinh);

    const mat = matCute(T, "cute", { kichThuoc: 0.085, khoangCach: 0.072, xoayY: 0.72, maHong: false });
    mat.position.set(0, 0.04, 0.145);
    ca.add(mat);
    ganChopMat(mat, dsDong);

    const duoi = taoNhom(T, ca, 0, 0, -0.21);
    const vlVay = vlVayTrong(boVL, ch.vay, ch.mau);
    for (const k of [-1, 1]) {
      taoKhoi(T, longVu(T, 0.26, 0.16, 0.045), vlVay, { rx: -Math.PI / 2 + k * 0.28, cha: duoi });
    }
    gopTheoVatLieu(duoi);
    dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.42, tocDo: 4.5, pha: idx * 1.5 });
  }

  themBongBong(T, bay, boVL, dsDong, [
    [-0.18, 0.34, 0.12, 0.045], [0.2, 0.38, -0.1, 0.04], [0.02, 0.44, 0.04, 0.052],
  ]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.62, mau: NW.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.62, yTu: 0.25, yDen: 1.0, mau: NW.ngocSang, kichThuoc: 0.032 });
}

// D-4: Cua Con - mai tron san ho, 2 cang tron vay, mat cuong cute, bong bong cao
function dungCuaCon(T, goc, boVL, dsDong) {
  const vlMai = boVL.vl(NW.sanHo, { nham: 0.55 });
  const vlBung = boVL.vl(NW.nga, { nham: 0.65 });
  const vlChan = boVL.vl(NW.lam, { nham: 0.45 });
  const vlVay = vlVayTrong(boVL, NW.nhat, NW.troi);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.028, tocDo: 2.5 });

  const thanTinh = taoNhom(T, than);
  // Mai tron bau binh + vien trang nga
  taoKhoi(T, new T.SphereGeometry(0.25, 22, 14), vlMai, { y: 0.34, sx: 1.22, sy: 0.72, sz: 0.95, cha: thanTinh });
  taoKhoi(T, new T.SphereGeometry(0.2, 16, 10), vlBung, { y: 0.28, z: 0.06, sx: 1.12, sy: 0.6, sz: 0.9, cha: thanTinh });
  taoKhoi(T, new T.TorusGeometry(0.24, 0.024, 8, 24), boVL.vl(NW.bac, { kimLoai: 0.6, nham: 0.3 }),
    { y: 0.33, rx: Math.PI / 2, sx: 1.2, sy: 0.94, cha: thanTinh });
  // 6 chan cua cong mem cham dat y = 0
  for (const ben of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = 0.09 - i * 0.1;
      const zNgoai = z + (1 - i) * 0.04;
      taoKhoi(T, hinhOng(T, [[ben * 0.21, 0.26, z], [ben * 0.34, 0.25, zNgoai], [ben * 0.39, 0.13, zNgoai], [ben * 0.34, 0.01, zNgoai]],
        (t) => 0.034 * (1 - t * 0.35), 6), vlChan, { cha: thanTinh });
    }
    // Cuong mat + dai vay nuoc hai ben
    taoKhoi(T, new T.CylinderGeometry(0.028, 0.032, 0.14, 8), vlMai, { x: ben * 0.1, y: 0.52, z: 0.14, rz: -ben * 0.2, cha: thanTinh });
    taoKhoi(T, new T.SphereGeometry(0.064, 10, 8), vlMai, { x: ben * 0.115, y: 0.59, z: 0.145, cha: thanTinh });
    taoKhoi(T, longVu(T, 0.18, 0.1, 0.03), vlVay, { x: ben * 0.18, y: 0.45, z: -0.1, rz: -ben * 0.6, rx: -0.4, cha: thanTinh });
  }
  gopTheoVatLieu(thanTinh);

  // Vien ngoc bien tren tran mai (phu kien phat sang hang D)
  const ngocMai = taoKhoi(T, new T.OctahedronGeometry(0.055, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.4, nham: 0.15 }),
    { y: 0.48, z: 0.18, sz: 0.6, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocMai, tu: 0.9, den: 2.3, tocDo: 2.5 });

  const mat = matCute(T, "cute", { kichThuoc: 0.115, khoangCach: 0.115, xoayY: 0.08, maHong: false });
  mat.position.set(0, 0.6, 0.225);
  than.add(mat);
  ganChopMat(mat, dsDong);

  // 2 cang tron mum mim mo nhe vay mung
  for (const ben of [-1, 1]) {
    const cang = taoNhom(T, than, ben * 0.26, 0.36, 0.14);
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [ben * 0.09, 0.1, 0.06], [ben * 0.07, 0.21, 0.08]], 0.036, 6), vlMai, { cha: cang });
    taoKhoi(T, new T.SphereGeometry(0.095, 12, 8), vlMai, { x: ben * 0.08, y: 0.28, z: 0.08, sx: 0.75, sy: 1.25, sz: 0.85, rz: -ben * 0.25, cha: cang });
    taoKhoi(T, new T.SphereGeometry(0.068, 10, 8), vlBung, { x: ben * 0.01, y: 0.29, z: 0.1, sx: 0.65, sy: 1.15, sz: 0.75, rz: ben * 0.3, cha: cang });
    gopTheoVatLieu(cang);
    dsDong.push({ kieu: "vayZ", doiTuong: cang, rz0: 0, bienDo: 0.26, tocDo: 3.4, pha: ben > 0 ? 0 : Math.PI });
  }

  themBongBong(T, than, boVL, dsDong, [[-0.14, 0.78, 0.05, 0.055], [0.16, 0.84, -0.02, 0.045], [0, 0.94, 0.06, 0.048]]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.62, mau: NW.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.64, yTu: 0.22, yDen: 0.98, mau: NW.troi, kichThuoc: 0.032 });
}

// Texture hoa van hang C: mai rua luc giac & giap bo cap song nuoc
function texMaiRua(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#0f766e");
  g.addColorStop(0.55, "#14b8a6");
  g.addColorStop(1, "#5eead4");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 4;
  const r = 28;
  for (let hang = 0; hang < 8; hang++) {
    for (let cot = 0; cot < 8; cot++) {
      const cx = cot * r * 1.55 + (hang % 2) * r * 0.77;
      const cy = hang * r * 1.35;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const px = cx + Math.cos(a) * (r * 0.62);
        const py = cy + Math.sin(a) * (r * 0.62);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = (hang + cot) % 2 ? "rgba(45,212,191,0.35)" : "rgba(14,165,233,0.28)";
      ctx.fill();
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function texGiapBoCap(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#1e3a8a");
  g.addColorStop(0.5, "#0284c7");
  g.addColorStop(1, "#38bdf8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(186,230,253,0.75)";
  ctx.lineWidth = 5;
  for (let y = 20; y < 256; y += 36) {
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 32) {
      const yy = y + Math.sin((x / 256) * Math.PI * 4) * 10;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// C-2: Rua Con - mai hoa van luc giac, 2 phu kien (vong co ngoc + vuong mien vo so), chan boi vay
function dungRuaCon(T, goc, boVL, dsDong) {
  const vlDa = boVL.vl(NW.troi, { nham: 0.6 });
  const vlBung = boVL.vl(NW.nga, { nham: 0.65 });
  const vlBac = boVL.vl(NW.bac, { kimLoai: 0.7, nham: 0.25 });
  const vlVay = vlVayTrong(boVL, NW.nhat, NW.ngoc);
  const vlMai = new T.MeshStandardMaterial({ map: texMaiRua(T), roughness: 0.4, metalness: 0.12 });
  boVL.ds.push(vlMai);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.028, tocDo: 2.2 });

  const thanTinh = taoNhom(T, than);
  // Mai vom tron hoa van luc giac + vien trang nga
  taoKhoi(T, new T.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), vlMai,
    { y: 0.34, sx: 0.96, sy: 1.05, sz: 1.15, cha: thanTinh });
  taoKhoi(T, new T.TorusGeometry(0.32, 0.042, 8, 24), vlBung,
    { y: 0.33, rx: Math.PI / 2, sx: 0.96, sy: 1.15, cha: thanTinh });
  taoKhoi(T, new T.SphereGeometry(0.28, 14, 10), vlBung,
    { y: 0.25, sx: 0.95, sy: 0.55, sz: 1.12, cha: thanTinh });
  // Co nghieng len + vong co bac (phu kien 1)
  taoKhoi(T, hinhOng(T, [[0, 0.34, 0.24], [0, 0.52, 0.34], [0, 0.66, 0.36]], (t) => 0.1 - t * 0.02, 8),
    vlDa, { cha: thanTinh });
  taoKhoi(T, new T.TorusGeometry(0.095, 0.02, 8, 18), vlBac, { y: 0.49, z: 0.295, rx: 1.15, cha: thanTinh });
  // Phu kien 2: vong vuong mien vo so tren dinh mai
  taoKhoi(T, new T.TorusGeometry(0.11, 0.018, 6, 18), vlBac, { y: 0.67, z: -0.02, rx: Math.PI / 2, cha: thanTinh });
  // Duoi rua nho + vay nuoc
  taoKhoi(T, new T.ConeGeometry(0.055, 0.18, 8), vlDa, { y: 0.24, z: -0.39, rx: -1.35, cha: thanTinh });
  taoKhoi(T, longVu(T, 0.22, 0.12, 0.03), vlVay, { y: 0.29, z: -0.38, rx: -1.1, cha: thanTinh });
  // 2 chan sau tru vung cham dat y = 0
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.075, 0.09, 0.22, 10), vlDa, { x: ben * 0.22, y: 0.11, z: -0.18, cha: thanTinh });
  }
  gopTheoVatLieu(thanTinh);

  // 2 chan truoc kieu mai cheo cham dat y = 0 nhung hoi vay nhe
  for (const ben of [-1, 1]) {
    const chanTruoc = taoNhom(T, than, ben * 0.24, 0.18, 0.18);
    taoKhoi(T, new T.CylinderGeometry(0.072, 0.088, 0.2, 10), vlDa, { y: -0.08, cha: chanTruoc });
    taoKhoi(T, longVu(T, 0.18, 0.12, 0.02), vlVay, { x: ben * 0.06, y: -0.06, z: 0.04, rz: -ben * 1.1, cha: chanTruoc });
    gopTheoVatLieu(chanTruoc);
    dsDong.push({ kieu: "vayZ", doiTuong: chanTruoc, bienDo: 0.14, tocDo: 2.8, pha: ben });
  }

  // Ngoc phat sang o vong co + dinh mai
  const ngocCo = taoKhoi(T, new T.OctahedronGeometry(0.045, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.4, nham: 0.15 }),
    { y: 0.44, z: 0.385, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocCo, tu: 0.9, den: 2.3, tocDo: 2.4 });
  const ngocMai = taoKhoi(T, new T.SphereGeometry(0.055, 12, 10),
    boVL.vl(NW.bot, { phatSang: NW.troi, cuongDo: 1.35, nham: 0.1 }),
    { y: 0.72, z: -0.02, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocMai, tu: 0.95, den: 2.4, tocDo: 2.1, pha: 1.0 });

  // Dau rua tron cute
  const dau = taoNhom(T, than, 0, 0.71, 0.37);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.08, tocDo: 1.8 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.18, 18, 14), vlDa, { sx: 1.04, sy: 0.94, sz: 1.1, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.11, 12, 10), vlBung, { y: -0.05, z: 0.12, sx: 1.05, sy: 0.7, sz: 0.8, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.15, 0.08, 0.03), vlVay, { x: ben * 0.16, y: 0.03, z: -0.04, rz: -ben * 0.9, rx: -0.4, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.088, xoayY: 0.34 });
  mat.position.set(0, 0.035, 0.175);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  themBongBong(T, than, boVL, dsDong, [
    [-0.28, 0.96, 0.12, 0.055], [0.26, 1.04, -0.04, 0.048], [0, 1.13, 0.08, 0.062],
  ]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.68, mau: NW.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.7, yTu: 0.25, yDen: 1.18, mau: NW.ngocSang, kichThuoc: 0.034 });
}

// C-3: Bo Cap Nuoc - giap van song nuoc, 2 cang lon + 2 vong co tay, duoi cong cao co ngoc doc phat sang
function dungBoCapNuoc(T, goc, boVL, dsDong) {
  const vlGiap = new T.MeshStandardMaterial({ map: texGiapBoCap(T), roughness: 0.35, metalness: 0.2 });
  boVL.ds.push(vlGiap);
  const vlPhu = boVL.vl(NW.troi, { nham: 0.45 });
  const vlBung = boVL.vl(NW.nga, { nham: 0.55 });
  const vlBac = boVL.vl(NW.bac, { kimLoai: 0.75, nham: 0.22 });
  const vlVay = vlVayTrong(boVL, NW.ngocSang, NW.ngoc);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.3 });

  const thanTinh = taoNhom(T, than);
  thanNgang(T, thanTinh, [[0, -0.34], [0.14, -0.28], [0.23, -0.1], [0.26, 0.08], [0.22, 0.24], [0.12, 0.32], [0, 0.35]],
    vlGiap, { y: 0.34, sx: 1.08, sy: 0.85 });
  taoKhoi(T, new T.SphereGeometry(0.18, 14, 10), vlBung, { y: 0.28, z: 0.14, sx: 1.1, sy: 0.72, sz: 0.9, cha: thanTinh });
  // Phu kien 1: dai giap bac quanh nguc
  taoKhoi(T, new T.TorusGeometry(0.24, 0.024, 8, 22), vlBac, { y: 0.36, z: 0.12, rx: 1.25, sx: 1.05, cha: thanTinh });
  // 6 chan cong mem cham dat y = 0
  for (const ben of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = 0.08 - i * 0.14;
      const zN = z + (1 - i) * 0.04;
      taoKhoi(T, hinhOng(T, [[ben * 0.2, 0.28, z], [ben * 0.36, 0.28, zN], [ben * 0.42, 0.14, zN], [ben * 0.35, 0.01, zN]],
        (t) => 0.036 * (1 - t * 0.35), 6), vlPhu, { cha: thanTinh });
    }
    taoKhoi(T, longVu(T, 0.22, 0.12, 0.03), vlVay, { x: ben * 0.22, y: 0.48, z: -0.06, rz: -ben * 0.65, rx: -0.3, cha: thanTinh });
  }
  // Dau bo cap lien than + 2 sung giot nuoc nho cute
  taoKhoi(T, new T.SphereGeometry(0.2, 16, 12), vlPhu, { y: 0.46, z: 0.26, sx: 1.12, sy: 0.82, sz: 0.95, cha: thanTinh });
  gopTheoVatLieu(thanTinh);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.052, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.4, nham: 0.15 }),
    { y: 0.36, z: 0.385, sz: 0.6, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 0.9, den: 2.3, tocDo: 2.5 });

  const mat = matCute(T, "cute", { kichThuoc: 0.125, khoangCach: 0.098, xoayY: 0.26 });
  mat.position.set(0, 0.48, 0.44);
  than.add(mat);
  ganChopMat(mat, dsDong);

  // 2 cang lon co phu kien 2 (vong bac co tay + hat ngoc)
  for (const ben of [-1, 1]) {
    const cang = taoNhom(T, than, ben * 0.24, 0.36, 0.2);
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [ben * 0.14, 0.08, 0.12], [ben * 0.14, 0.22, 0.22]],
      (t) => 0.042 * (1 + t * 0.2), 7), vlPhu, { cha: cang });
    taoKhoi(T, new T.TorusGeometry(0.058, 0.015, 6, 16), vlBac, { x: ben * 0.14, y: 0.18, z: 0.19, rx: 1.0, rz: ben * 0.4, cha: cang });
    taoKhoi(T, new T.SphereGeometry(0.11, 12, 10), vlGiap,
      { x: ben * 0.17, y: 0.3, z: 0.24, sx: 0.78, sy: 1.25, sz: 0.9, rz: -ben * 0.2, cha: cang });
    taoKhoi(T, new T.SphereGeometry(0.075, 10, 8), vlBung,
      { x: ben * 0.09, y: 0.31, z: 0.26, sx: 0.65, sy: 1.15, sz: 0.8, rz: ben * 0.3, cha: cang });
    gopTheoVatLieu(cang);
    dsDong.push({ kieu: "vayZ", doiTuong: cang, bienDo: 0.24, tocDo: 3.2, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi cong cao hinh dau hoi len dinh dau, chop la vien ngoc thuy tinh sang
  const duoi = taoNhom(T, than, 0, 0.38, -0.32);
  const duoiTinh = taoNhom(T, duoi);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.22, -0.14], [0, 0.48, -0.1], [0, 0.68, 0.06], [0, 0.72, 0.22]],
    (t) => 0.085 * (1 - t * 0.55), 8), vlGiap, { cha: duoiTinh });
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    taoKhoi(T, longVu(T, 0.16, 0.09, 0.03), vlVay, { y: 0.18 + t * 0.55, z: -0.12 + t * 0.2, rx: -0.8 + t * 0.6, cha: duoiTinh });
  }
  gopTheoVatLieu(duoiTinh);
  const ngocDuoi = taoKhoi(T, new T.SphereGeometry(0.075, 14, 10),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.5, nham: 0.1 }),
    { y: 0.71, z: 0.27, sz: 1.35, cha: duoi });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocDuoi, tu: 1.0, den: 2.5, tocDo: 2.2 });
  dsDong.push({ kieu: "vayX", doiTuong: duoi, bienDo: 0.14, tocDo: 2.4 });

  themBongBong(T, than, boVL, dsDong, [[-0.24, 0.9, 0.14, 0.05], [0.22, 1.02, 0.04, 0.055], [-0.04, 1.18, 0.2, 0.048]]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.7, mau: NW.lam });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.72, yTu: 0.25, yDen: 1.24, mau: NW.ngocSang, kichThuoc: 0.035 });
}

// B-1: Cu Giai Vuong - cua giap bien hoang gia, vuong mien sung nuoc, cang giap lon, vay lung trong
function dungCuGiaiVuong(T, goc, boVL, dsDong) {
  const vlMai = new T.MeshStandardMaterial({ map: texGiapBoCap(T), roughness: 0.32, metalness: 0.25 });
  boVL.ds.push(vlMai);
  const vlChan = boVL.vl(NW.bien, { nham: 0.42 });
  const vlBung = boVL.vl(NW.nga, { nham: 0.55 });
  const vlGiap = boVL.vl(NW.bac, { kimLoai: 0.82, nham: 0.2 });
  const vlVang = boVL.vl(NW.vang, { kimLoai: 0.85, nham: 0.22 });
  const vlVay = vlVayTrong(boVL, NW.ngocSang, NW.troi);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.024, tocDo: 2.0 });

  const thanTinh = taoNhom(T, than);
  // Mai giap lon nhieu tang + vien giap bac
  taoKhoi(T, new T.SphereGeometry(0.36, 20, 14), vlMai, { y: 0.48, sx: 1.28, sy: 0.78, sz: 0.96, cha: thanTinh });
  taoKhoi(T, new T.SphereGeometry(0.3, 16, 10), vlBung, { y: 0.38, z: 0.06, sx: 1.16, sy: 0.62, sz: 0.9, cha: thanTinh });
  taoKhoi(T, new T.TorusGeometry(0.35, 0.036, 8, 26), vlGiap, { y: 0.47, rx: Math.PI / 2, sx: 1.24, sy: 0.94, cha: thanTinh });
  // Giap vai & dai nguc + vuong mien hoang gia tren dinh mai
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap,
      { x: ben * 0.36, y: 0.56, z: 0.12, rz: -ben * 0.85, sx: 0.9, sy: 0.7, sz: 1.05, cha: thanTinh });
    // Sung nuoc lon cong tren dinh mai + cuong mat co giap
    taoKhoi(T, hinhOng(T, [[ben * 0.12, 0.72, -0.02], [ben * 0.22, 0.92, -0.04], [ben * 0.18, 1.14, 0.04]],
      (t) => 0.048 * (1 - t * 0.75), 8), vlVang, { cha: thanTinh });
    taoKhoi(T, new T.CylinderGeometry(0.038, 0.042, 0.2, 8), vlChan, { x: ben * 0.14, y: 0.75, z: 0.22, rz: -ben * 0.18, cha: thanTinh });
    taoKhoi(T, new T.SphereGeometry(0.085, 12, 10), vlMai, { x: ben * 0.16, y: 0.84, z: 0.22, cha: thanTinh });
    // 3 chan giap moi ben cham dat y = 0
    for (let i = 0; i < 3; i++) {
      const z = 0.12 - i * 0.14;
      const zN = z + (1 - i) * 0.05;
      taoKhoi(T, hinhOng(T, [[ben * 0.3, 0.38, z], [ben * 0.5, 0.36, zN], [ben * 0.56, 0.18, zN], [ben * 0.48, 0.01, zN]],
        (t) => 0.046 * (1 - t * 0.3), 6), vlChan, { cha: thanTinh });
      taoKhoi(T, new T.SphereGeometry(0.052, 8, 6), vlGiap, { x: ben * 0.5, y: 0.36, z: zN, cha: thanTinh });
    }
  }
  // Vuong mien + ao choang vay nuoc phia sau
  taoKhoi(T, new T.TorusGeometry(0.14, 0.024, 8, 18), vlVang, { y: 0.78, z: 0.04, rx: Math.PI / 2, cha: thanTinh });
  for (let k = -2; k <= 2; k++) {
    taoKhoi(T, longVu(T, 0.42 - Math.abs(k) * 0.05, 0.18, 0.05), vlVay,
      { x: k * 0.13, y: 0.62, z: -0.26, rx: -0.45, rz: -k * 0.2, cha: thanTinh });
  }
  gopTheoVatLieu(thanTinh);

  const ngocVuong = taoKhoi(T, new T.OctahedronGeometry(0.075, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.5, nham: 0.1 }),
    { y: 0.88, z: 0.05, sy: 1.3, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocVuong, tu: 1.0, den: 2.5, tocDo: 2.2 });

  const mat = matCute(T, "cute", { kichThuoc: 0.14, khoangCach: 0.16, xoayY: 0.12, maHong: false });
  mat.position.set(0, 0.85, 0.31);
  than.add(mat);
  ganChopMat(mat, dsDong);

  // 2 cang giap lon + vay nuoc
  for (const ben of [-1, 1]) {
    const cang = taoNhom(T, than, ben * 0.4, 0.52, 0.2);
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [ben * 0.14, 0.16, 0.12], [ben * 0.12, 0.34, 0.16]],
      (t) => 0.055 * (1 + t * 0.25), 7), vlChan, { cha: cang });
    taoKhoi(T, new T.TorusGeometry(0.072, 0.018, 6, 16), vlVang, { x: ben * 0.13, y: 0.28, z: 0.15, rx: 1.2, cha: cang });
    taoKhoi(T, new T.SphereGeometry(0.15, 14, 10), vlMai,
      { x: ben * 0.15, y: 0.46, z: 0.17, sx: 0.78, sy: 1.3, sz: 0.9, rz: -ben * 0.22, cha: cang });
    taoKhoi(T, new T.SphereGeometry(0.105, 12, 8), vlBung,
      { x: ben * 0.04, y: 0.48, z: 0.19, sx: 0.65, sy: 1.2, sz: 0.8, rz: ben * 0.32, cha: cang });
    taoKhoi(T, longVu(T, 0.26, 0.13, 0.04), vlVay, { x: ben * 0.22, y: 0.34, z: 0.1, rz: -ben * 0.75, cha: cang });
    gopTheoVatLieu(cang);
    dsDong.push({ kieu: "vayZ", doiTuong: cang, bienDo: 0.24, tocDo: 3.0, pha: ben > 0 ? 0 : Math.PI });
  }

  themBongBong(T, than, boVL, dsDong, [
    [-0.36, 1.15, 0.1, 0.06], [0.34, 1.25, -0.05, 0.055], [0, 1.38, 0.06, 0.065],
  ]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.78, mau: NW.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 10, rVong: 0.84, yTu: 0.25, yDen: 1.48, mau: NW.ngocSang, kichThuoc: 0.036 });
}

// B-2: Ngua Nuoc Kelpie - ngua bien giap bac, sung xoan ngoc, bom rong bien va duoi song nuoc
function dungKelpie(T, goc, boVL, dsDong) {
  const vlThan = vlDoc(T, boVL, ["#0f766e", "#0ea5e9", "#67e8f9"], { nham: 0.45 });
  const vlBung = boVL.vl(NW.nga, { nham: 0.55 });
  const vlGiap = boVL.vl(NW.bac, { kimLoai: 0.8, nham: 0.22 });
  const vlRong = boVL.vl(0x0d9488, { nham: 0.45, haiMat: true, phatSang: NW.ngoc, cuongDo: 0.45 });
  const vlVay = vlVayTrong(boVL, NW.ngocSang, NW.troi);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.0 });

  const thanTinh = taoNhom(T, than);
  thanNgang(T, thanTinh, [[0, -0.44], [0.18, -0.4], [0.26, -0.25], [0.27, -0.02], [0.28, 0.18], [0.22, 0.34], [0, 0.42]],
    vlThan, { y: 0.62, sx: 0.9, sy: 0.98 });
  taoKhoi(T, new T.SphereGeometry(0.2, 14, 10), vlBung, { y: 0.52, z: 0.16, sx: 1.05, sy: 0.9, sz: 1.15, cha: thanTinh });
  // Giap nguc & giap vai bac
  taoKhoi(T, new T.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap,
    { y: 0.66, z: 0.3, rx: 1.15, sx: 0.95, sy: 0.6, sz: 0.9, cha: thanTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap,
      { x: ben * 0.24, y: 0.72, z: 0.22, rz: -ben * 1.1, sx: 0.8, sy: 0.55, sz: 1.0, cha: thanTinh });
    taoKhoi(T, longVu(T, 0.28, 0.14, 0.04), vlVay, { x: ben * 0.26, y: 0.68, z: 0.12, rz: -ben * 0.9, rx: -0.4, cha: thanTinh });
  }
  // 4 chan thon + bo giap co chan cham dat y = 0
  for (const [x, z] of [[-0.14, 0.26], [0.14, 0.26], [-0.14, -0.28], [0.14, -0.28]]) {
    taoKhoi(T, new T.CylinderGeometry(0.068, 0.052, 0.44, 10), vlThan, { x, y: 0.26, z, cha: thanTinh });
    taoKhoi(T, new T.CylinderGeometry(0.058, 0.072, 0.09, 10), vlGiap, { x, y: 0.045, z, cha: thanTinh });
  }
  // Co cong kieu ngua + dai bom rong bien
  taoKhoi(T, hinhOng(T, [[0, 0.74, 0.24], [0, 0.94, 0.34], [0, 1.1, 0.38]], (t) => 0.14 - t * 0.04, 10),
    vlThan, { cha: thanTinh });
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    taoKhoi(T, longVu(T, 0.34, 0.16, 0.08), vlRong,
      { x: (i % 2 ? 1 : -1) * 0.055, y: 0.78 + t * 0.36, z: 0.14 + t * 0.12, rx: -0.95, rz: (i % 2 ? -1 : 1) * 0.42, cha: thanTinh });
  }
  gopTheoVatLieu(thanTinh);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.06, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.5, nham: 0.1 }),
    { y: 0.64, z: 0.46, sz: 0.65, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 0.95, den: 2.4, tocDo: 2.3 });

  // Dau ngua + sung xoan bac ngoc + bom rong bien dinh dau
  const dau = taoNhom(T, than, 0, 1.15, 0.4);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.07, tocDo: 1.6 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.18, 18, 14), vlThan, { sx: 0.92, sy: 0.96, sz: 1.18, cha: dauTinh });
  taoKhoi(T, new T.CylinderGeometry(0.08, 0.11, 0.2, 12), vlBung, { y: -0.05, z: 0.2, rx: Math.PI / 2 + 0.2, cha: dauTinh });
  // Sung lon cong ve sau
  taoKhoi(T, hinhOng(T, [[0, 0.14, 0.08], [0, 0.26, 0.04], [0, 0.38, -0.04]], (t) => 0.042 * (1 - t * 0.85), 8),
    boVL.vl(NW.vang, { kimLoai: 0.8, nham: 0.2 }), { cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.18, 0.075, 0.03), vlThan, { x: ben * 0.11, y: 0.14, z: -0.04, rz: -ben * 0.35, rx: -0.2, cha: dauTinh });
    taoKhoi(T, longVu(T, 0.24, 0.11, 0.05), vlVay, { x: ben * 0.13, y: 0.04, z: -0.06, rz: -ben * 0.85, rx: -0.5, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const ngocSung = taoKhoi(T, new T.SphereGeometry(0.036, 10, 8),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.6, nham: 0.1 }),
    { y: 0.39, z: -0.04, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocSung, tu: 1.1, den: 2.6, tocDo: 2.5, pha: 0.8 });

  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.095, xoayY: 0.48 });
  mat.position.set(0, 0.045, 0.195);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  // Duoi rong bien va vay nuoc dai uon luon
  const duoi = taoNhom(T, than, 0, 0.72, -0.4);
  const duoiTinh = taoNhom(T, duoi);
  for (let k = -1; k <= 1; k++) {
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [k * 0.08, -0.08, -0.18], [k * 0.14, -0.28, -0.32], [k * 0.1, -0.48, -0.38]],
      (t) => 0.042 * (1 - t * 0.7), 6), k === 0 ? vlRong : vlVay, { cha: duoiTinh });
  }
  taoKhoi(T, longVu(T, 0.44, 0.22, 0.08), vlVay, { y: -0.1, z: -0.18, rx: -1.7, cha: duoiTinh });
  gopTheoVatLieu(duoiTinh);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.35, tocDo: 2.8 });

  themBongBong(T, than, boVL, dsDong, [
    [-0.3, 1.12, 0.14, 0.055], [0.28, 1.32, 0.04, 0.05], [-0.04, 1.46, 0.18, 0.06],
  ]);
  vongNuoc(T, goc, boVL, dsDong, { r: 0.78, mau: NW.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 10, rVong: 0.84, yTu: 0.25, yDen: 1.52, mau: NW.ngocSang, kichThuoc: 0.036 });
}

// Texture hoa van hang A: vay chep hoa long & vay hai xa
function texVayLong(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#0284c7");
  g.addColorStop(0.5, "#14b8a6");
  g.addColorStop(1, "#38bdf8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "rgba(253,224,71,0.35)";
  ctx.strokeStyle = "rgba(224,242,254,0.65)";
  ctx.lineWidth = 2;
  for (let hang = 0; hang < 12; hang++) {
    for (let cot = 0; cot < 12; cot++) {
      const x = cot * 24 + (hang % 2) * 12;
      const y = 24 + hang * 20;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI);
      if ((hang + cot) % 3 === 0) ctx.fill();
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function texVayRan(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#0f766e");
  g.addColorStop(0.5, "#0284c7");
  g.addColorStop(1, "#22d3ee");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(186,230,253,0.55)";
  ctx.lineWidth = 2.5;
  for (let hang = 0; hang < 10; hang++) {
    for (let cot = 0; cot < 10; cot++) {
      const x = cot * 28 + (hang % 2) * 14;
      const y = hang * 28;
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 12, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// A-1: Chep Hoa Long - bay luon chu S vuon cao, canh vay rong lon, vien sang, hao quang 1 lop, bong bong
function dungChepHoaLong(T, goc, boVL, dsDong) {
  const vlThan = new T.MeshStandardMaterial({
    map: texVayLong(T), roughness: 0.32, metalness: 0.22, emissive: 0x0369a1, emissiveIntensity: 0.22,
  });
  boVL.ds.push(vlThan);
  const vlVang = boVL.vl(NW.vang, { kimLoai: 0.82, nham: 0.22 });
  const vlVay = vlVayTrong(boVL, NW.ngocSang, NW.troi);
  const vlVayVang = vlVayTrong(boVL, 0xfef08a, NW.vang);

  const bay = taoNhom(T, goc, 0, 0.08, 0);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.08, bienDo: 0.07, tocDo: 1.7 });

  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.1 });

  // Than chu S vuon len hoa rong + vien sang he Nuoc
  const diemThan = [
    [0, 0.38, -0.34], [0, 0.56, -0.2], [0, 0.82, -0.02], [0, 1.1, 0.14], [0, 1.36, 0.04], [0, 1.56, 0.16],
  ];
  const rThan = (t) => 0.07 + 0.19 * Math.sin(Math.pow(t, 0.75) * Math.PI * 0.88);
  const luoiThan = taoKhoi(T, hinhOng(T, diemThan, rThan, 14), vlThan, { cha: than });
  than.add(vienSang(T, luoiThan, NW.ngocSang, 0.036));

  const thanTinh = taoNhom(T, than);
  // Vay lung + vong co ngoc rong
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    taoKhoi(T, longVu(T, 0.28 - t * 0.04, 0.15, 0.05), i % 2 ? vlVayVang : vlVay,
      { y: 0.62 + t * 0.75, z: -0.18 + t * 0.22, rx: -0.95, cha: thanTinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.16, 0.024, 8, 20), vlVang, { y: 1.44, z: 0.12, rx: 1.15, cha: thanTinh });
  gopTheoVatLieu(thanTinh);

  // Canh vay rong lon hai ben vai
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, than, ben * 0.18, 1.12, 0.08);
    for (let k = 0; k < 4; k++) {
      taoKhoi(T, longVu(T, 0.62 - k * 0.08, 0.24, 0.07), k === 0 ? vlVayVang : vlVay,
        { x: ben * 0.08, y: 0.06 - k * 0.05, z: -k * 0.05, rz: -ben * (1.25 + k * 0.22), ry: ben * 0.25, cha: canh });
    }
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [ben * 0.26, 0.16, -0.02], [ben * 0.54, 0.24, -0.08]],
      (t) => 0.028 * (1 - t * 0.65), 6), vlVang, { cha: canh });
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, bienDo: 0.2, tocDo: 2.6, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi quat rong 5 nhanh
  const duoi = taoNhom(T, than, 0, 0.36, -0.35);
  for (let k = -2; k <= 2; k++) {
    taoKhoi(T, longVu(T, 0.46 - Math.abs(k) * 0.04, 0.22, 0.06), k % 2 ? vlVayVang : vlVay,
      { rx: -Math.PI * 0.65 + k * 0.12, rz: k * 0.28, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.34, tocDo: 3.4 });

  // Dau chep hoa long: bom rong lon, sung vang, rau dai, mat cute
  const dau = taoNhom(T, than, 0, 1.6, 0.2);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.18, 18, 14), vlThan, { sx: 0.96, sy: 0.92, sz: 1.15, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.11, 12, 10), boVL.vl(NW.nga, { nham: 0.45 }),
    { y: -0.05, z: 0.16, sx: 1.15, sy: 0.68, sz: 0.85, cha: dauTinh });
  for (const ben of [-1, 1]) {
    // Sung rong vang + rau chep dai + bom rong quanh co
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.12, 0.02], [ben * 0.15, 0.24, -0.04], [ben * 0.18, 0.34, -0.1]],
      (t) => 0.028 * (1 - t * 0.75), 6), vlVang, { cha: dauTinh });
    taoKhoi(T, hinhOng(T, [[ben * 0.06, -0.04, 0.22], [ben * 0.16, -0.02, 0.25], [ben * 0.26, -0.08, 0.14]],
      (t) => 0.012 * (1 - t * 0.6), 5), vlVang, { cha: dauTinh });
    taoKhoi(T, longVu(T, 0.3, 0.15, 0.05), vlVay,
      { x: ben * 0.15, y: 0.04, z: -0.06, rz: -ben * 0.9, rx: -0.5, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.105, xoayY: 0.5, maHong: false });
  mat.position.set(0, 0.04, 0.185);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  // Vien ngoc rong phat sang bay tren dau
  const ngocRong = taoKhoi(T, new T.SphereGeometry(0.075, 14, 10),
    boVL.vl(NW.ngocSang, { phatSang: NW.vang, cuongDo: 1.5, nham: 0.1 }),
    { y: 1.88, z: 0.24, cha: bay });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocRong, tu: 1.0, den: 2.5, tocDo: 2.2, bienDo: 0.14 });

  themBongBong(T, bay, boVL, dsDong, [
    [-0.38, 0.9, 0.14, 0.055], [0.36, 1.3, 0.12, 0.06], [-0.26, 1.64, 0.16, 0.05], [0.24, 1.74, -0.04, 0.048],
  ]);
  haoQuangNuoc(T, bay, boVL, dsDong, { y: 1.15, z: -0.32, r: 0.62, mau: NW.ngocSang, mauPhu: NW.vang });
  vongNuoc(T, goc, boVL, dsDong, { r: 0.85, mau: NW.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 0.92, yTu: 0.28, yDen: 1.94, mau: NW.ngocSang, kichThuoc: 0.038 });
}

// A-2: Hai Xa - than ran bien cuon xoan oc gon khung, bom vay san ho lon, vien sang, hao quang 1 lop
function dungHaiXa(T, goc, boVL, dsDong) {
  const vlThan = new T.MeshStandardMaterial({
    map: texVayRan(T), roughness: 0.35, metalness: 0.2, emissive: 0x0f766e, emissiveIntensity: 0.2,
  });
  boVL.ds.push(vlThan);
  const vlBac = boVL.vl(NW.bac, { kimLoai: 0.78, nham: 0.22 });
  const vlSanHo = boVL.vl(NW.sanHo, { nham: 0.4, haiMat: true, phatSang: NW.hong, cuongDo: 0.35 });
  const vlVay = vlVayTrong(boVL, NW.ngocSang, NW.ngoc);

  const bay = taoNhom(T, goc, 0, 0.08, 0);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.08, bienDo: 0.065, tocDo: 1.6 });

  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.024, tocDo: 2.0 });

  // Cuon than xoan oc gon khung tu duoi y=0.38 len co y=1.38
  const diemXoan = [];
  const soDiem = 24;
  for (let i = 0; i <= soDiem; i++) {
    const t = i / soDiem;
    const a = t * Math.PI * 3.1 - 0.6;
    const r = 0.44 * (1 - t * 0.58);
    const y = 0.4 + t * 0.98;
    diemXoan.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  diemXoan.push([0, 1.46, 0.16]);
  const rRan = (t) => 0.045 + 0.14 * Math.sin(Math.pow(t, 0.6) * Math.PI * 0.9);
  const luoiThan = taoKhoi(T, hinhOng(T, diemXoan, rRan, 12), vlThan, { cha: than });
  than.add(vienSang(T, luoiThan, NW.ngoc, 0.036));

  const thanTinh = taoNhom(T, than);
  // Vay lung doc theo xoan oc
  for (let i = 3; i < diemXoan.length - 2; i += 3) {
    const [x, y, z] = diemXoan[i];
    taoKhoi(T, longVu(T, 0.22, 0.12, 0.04), vlVay,
      { x, y: y + 0.08, z, ry: Math.atan2(x, z), rx: -0.7, cha: thanTinh });
  }
  gopTheoVatLieu(thanTinh);

  // Canh vay nuoc hai ben co
  for (const ben of [-1, 1]) {
    const vay = taoNhom(T, than, ben * 0.14, 1.24, 0.1);
    taoKhoi(T, longVu(T, 0.44, 0.2, 0.06), vlVay, { rz: -ben * 1.15, rx: -0.3, cha: vay });
    taoKhoi(T, longVu(T, 0.32, 0.15, 0.05), vlSanHo, { y: -0.06, rz: -ben * 1.45, rx: -0.4, cha: vay });
    gopTheoVatLieu(vay);
    dsDong.push({ kieu: "vayZ", doiTuong: vay, bienDo: 0.22, tocDo: 2.8, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi vay quat tai goc xoan
  const [tx, ty, tz] = diemXoan[0];
  const duoi = taoNhom(T, than, tx, ty, tz);
  for (const k of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.28, 0.14, 0.04), vlVay, { rx: Math.PI / 2, rz: k * 0.32, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.36, tocDo: 3.5 });

  // Dau hai xa + bom quat san ho lon + sung bac
  const dau = taoNhom(T, than, 0, 1.5, 0.22);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.175, 18, 14), vlThan, { sx: 1.05, sy: 0.88, sz: 1.2, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.11, 12, 8), boVL.vl(NW.nga, { nham: 0.45 }),
    { y: -0.05, z: 0.15, sx: 1.15, sy: 0.65, sz: 0.9, cha: dauTinh });
  // Bom quat san ho lon xoe sau dau
  for (let k = -3; k <= 3; k++) {
    taoKhoi(T, longVu(T, 0.34 - Math.abs(k) * 0.03, 0.13, 0.04), k % 2 ? vlSanHo : vlVay,
      { x: k * 0.05, y: 0.08, z: -0.06, rz: -k * 0.28, rx: -0.35, cha: dauTinh });
  }
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.1, 0.04], [ben * 0.14, 0.22, -0.02], [ben * 0.12, 0.3, -0.08]],
      (t) => 0.024 * (1 - t * 0.75), 6), vlBac, { cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const ngocTran = taoKhoi(T, new T.OctahedronGeometry(0.05, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.6, nham: 0.1 }),
    { y: 0.12, z: 0.16, sz: 0.6, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTran, tu: 1.0, den: 2.6, tocDo: 2.4 });

  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.098, xoayY: 0.42 });
  mat.position.set(0, 0.04, 0.185);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  themBongBong(T, bay, boVL, dsDong, [
    [-0.42, 0.76, 0.22, 0.055], [0.4, 1.12, 0.16, 0.058], [-0.28, 1.48, 0.12, 0.052], [0.28, 1.72, 0.02, 0.06],
  ]);
  haoQuangNuoc(T, bay, boVL, dsDong, { y: 1.14, z: -0.35, r: 0.6, mau: NW.ngoc, mauPhu: NW.troi });
  vongNuoc(T, goc, boVL, dsDong, { r: 0.85, mau: NW.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 0.92, yTu: 0.28, yDen: 1.88, mau: NW.ngocSang, kichThuoc: 0.038 });
}

// Texture mai rua than Huyen Quy (S) & vay than Jormungandr (TRUM)
function texHuyenQuy(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#1e3a8a");
  g.addColorStop(0.55, "#0f766e");
  g.addColorStop(1, "#22d3ee");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3.5;
  const r = 30;
  for (let hang = 0; hang < 8; hang++) {
    for (let cot = 0; cot < 8; cot++) {
      const cx = cot * r * 1.55 + (hang % 2) * r * 0.77;
      const cy = hang * r * 1.35;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const px = cx + Math.cos(a) * (r * 0.6);
        const py = cy + Math.sin(a) * (r * 0.6);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = (hang + cot) % 2 ? "rgba(34,211,238,0.28)" : "rgba(250,204,21,0.18)";
      ctx.fill();
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function texJormungandr(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#0f172a");
  g.addColorStop(0.45, "#1d4ed8");
  g.addColorStop(1, "#06b6d4");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(103,232,249,0.75)";
  ctx.lineWidth = 2.5;
  ctx.fillStyle = "rgba(251,191,36,0.28)";
  for (let hang = 0; hang < 10; hang++) {
    for (let cot = 0; cot < 10; cot++) {
      const x = cot * 28 + (hang % 2) * 14;
      const y = hang * 28;
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 12, y);
      ctx.closePath();
      if ((hang + cot) % 4 === 0) ctx.fill();
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// S-1: Huyen Quy (Quy) - rua than Tu Linh, mai giap vang ngoc, duoi xa than cuon cao, hao quang 2 lop, matThanThanh
function dungHuyenQuy(T, goc, boVL, dsDong) {
  const vlMai = new T.MeshStandardMaterial({
    map: texHuyenQuy(T), roughness: 0.3, metalness: 0.25, emissive: 0x0e7490, emissiveIntensity: 0.25,
  });
  boVL.ds.push(vlMai);
  const vlDa = vlDoc(T, boVL, ["#1e3a8a", "#0284c7", "#38bdf8"], { nham: 0.45 });
  const vlBung = boVL.vl(NW.nga, { nham: 0.55 });
  const vlVang = boVL.vl(NW.vang, { kimLoai: 0.85, nham: 0.22, phatSang: NW.vang, cuongDo: 0.2 });
  const vlBac = boVL.vl(NW.bac, { kimLoai: 0.8, nham: 0.2 });
  const vlVay = vlVayTrong(boVL, NW.ngocSang, NW.ngoc);

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.022, tocDo: 1.7 });

  // Mai rua than uy nghi + vien sang he Nuoc
  const maiLuoi = taoKhoi(T, new T.SphereGeometry(0.66, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), vlMai,
    { y: 0.68, sx: 1.0, sy: 0.92, sz: 1.18, cha: than });
  than.add(vienSang(T, maiLuoi, NW.ngocSang, 0.042));

  const thanTinh = taoNhom(T, than);
  taoKhoi(T, new T.TorusGeometry(0.66, 0.075, 8, 28), vlVang,
    { y: 0.67, rx: Math.PI / 2, sx: 1.0, sy: 1.18, cha: thanTinh });
  taoKhoi(T, new T.SphereGeometry(0.58, 16, 10), vlBung, { y: 0.56, sx: 0.96, sy: 0.5, sz: 1.14, cha: thanTinh });
  // Vong ky tu/hoa tiet vang tren dinh mai + 4 tru chan giap uy nghi cham dat y = 0
  taoKhoi(T, new T.TorusGeometry(0.26, 0.028, 8, 22), vlVang, { y: 1.24, rx: Math.PI / 2, cha: thanTinh });
  for (const [x, z] of [[-0.44, 0.44], [0.44, 0.44], [-0.44, -0.44], [0.44, -0.44]]) {
    taoKhoi(T, new T.CylinderGeometry(0.14, 0.17, 0.48, 10), vlDa, { x, y: 0.24, z, cha: thanTinh });
    taoKhoi(T, new T.CylinderGeometry(0.15, 0.18, 0.14, 10), vlVang, { x, y: 0.07, z, cha: thanTinh });
    taoKhoi(T, new T.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), vlBac,
      { x: x * 1.08, y: 0.52, z, rz: x > 0 ? -0.9 : 0.9, sx: 0.85, sy: 0.65, sz: 1.0, cha: thanTinh });
  }
  // Co rong rua vuon cao + canh vay nuoc hai ben vai
  taoKhoi(T, hinhOng(T, [[0, 0.68, 0.55], [0, 1.02, 0.72], [0, 1.38, 0.66], [0, 1.62, 0.78]],
    (t) => 0.18 - t * 0.04, 10), vlDa, { cha: thanTinh });
  taoKhoi(T, new T.TorusGeometry(0.19, 0.032, 8, 20), vlVang, { y: 1.22, z: 0.68, rx: 1.15, cha: thanTinh });
  for (const ben of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      taoKhoi(T, longVu(T, 0.68 - k * 0.12, 0.24, 0.07), k === 0 ? vlVay : boVL.vl(NW.troi, { nham: 0.35, haiMat: true }),
        { x: ben * 0.56, y: 0.92 - k * 0.08, z: 0.06 - k * 0.12, rz: -ben * (1.15 + k * 0.2), rx: -0.35, cha: thanTinh });
    }
  }
  gopTheoVatLieu(thanTinh);

  // Ngoc nguc va ngoc dinh mai
  const ngocDinh = taoKhoi(T, new T.OctahedronGeometry(0.11, 1),
    boVL.vl(NW.ngocSang, { phatSang: NW.ngoc, cuongDo: 1.6, nham: 0.1 }),
    { y: 1.34, sy: 1.35, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocDinh, tu: 1.1, den: 2.8, tocDo: 2.0 });

  // Duoi xa than (Huyen Vu) cuon mem mai phia sau mai + dau ran nho + vien chau nuoc tren cao
  const duoiXa = taoNhom(T, than, 0, 0.74, -0.58);
  const diemXa = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    diemXa.push([Math.sin(t * Math.PI * 2.2) * 0.24 * (1 - t * 0.3), t * 1.56, -Math.sin(t * Math.PI) * 0.34 + t * 0.08]);
  }
  const xaLuoi = taoKhoi(T, hinhOng(T, diemXa, (t) => 0.12 - t * 0.055, 10), vlDa, { cha: duoiXa });
  duoiXa.add(vienSang(T, xaLuoi, NW.ngoc, 0.03));
  const xaTinh = taoNhom(T, duoiXa);
  for (let i = 3; i <= 9; i += 3) {
    const [x, y, z] = diemXa[i];
    taoKhoi(T, longVu(T, 0.32, 0.15, 0.05), vlVay, { x, y, z: z - 0.05, rx: -0.9, cha: xaTinh });
  }
  const [hx, hy, hz] = diemXa[diemXa.length - 1];
  taoKhoi(T, new T.SphereGeometry(0.115, 12, 10), vlMai, { x: hx, y: hy + 0.03, z: hz + 0.04, sx: 1.0, sy: 0.85, sz: 1.25, cha: xaTinh });
  taoKhoi(T, longVu(T, 0.2, 0.1, 0.03), vlVay, { x: hx, y: hy + 0.06, z: hz - 0.04, rx: -0.6, cha: xaTinh });
  gopTheoVatLieu(xaTinh);
  const ngocXa = taoKhoi(T, new T.SphereGeometry(0.08, 12, 10),
    boVL.vl(0xfffbeb, { phatSang: NW.ngocSang, cuongDo: 1.8, nham: 0.1 }),
    { x: hx, y: hy + 0.2, z: hz + 0.08, cha: duoiXa });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocXa, tu: 1.2, den: 3.0, tocDo: 2.3, pha: 1.0 });
  dsDong.push({ kieu: "vayY", doiTuong: duoiXa, bienDo: 0.16, tocDo: 1.5 });

  // Dau rong rua uy nghi: matThanThanh, sung vang, rau dai, an tran
  const dau = taoNhom(T, than, 0, 1.72, 0.82);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.3 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.28, 18, 14), vlDa, { sx: 1.02, sy: 0.94, sz: 1.18, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.18, 12, 10), vlBung, { y: -0.07, z: 0.22, sx: 1.18, sy: 0.65, sz: 0.9, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.12, 0.18, -0.02], [ben * 0.24, 0.36, -0.14], [ben * 0.22, 0.52, -0.26]],
      (t) => 0.044 * (1 - t * 0.78), 7), vlVang, { cha: dauTinh });
    taoKhoi(T, hinhOng(T, [[ben * 0.08, -0.06, 0.3], [ben * 0.24, -0.04, 0.34], [ben * 0.38, -0.16, 0.2]],
      (t) => 0.016 * (1 - t * 0.6), 5), vlVang, { cha: dauTinh });
    taoKhoi(T, longVu(T, 0.36, 0.16, 0.05), vlVay,
      { x: ben * 0.24, y: 0.04, z: -0.06, rz: -ben * 0.95, rx: -0.45, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const an = taoKhoi(T, new T.OctahedronGeometry(0.055, 0),
    boVL.vl(0xfffbeb, { phatSang: NW.vang, cuongDo: 2.0, nham: 0.1 }),
    { y: 0.18, z: 0.23, sy: 1.5, rx: -0.35, cha: dau });
  an.castShadow = false;
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.3, den: 3.0, tocDo: 2.0 });

  const mat = matThanThanh(T, boVL, { kichThuoc: 0.18, khoangCach: 0.12, xoayY: 0.52 });
  mat.position.set(0, 0.06, 0.27);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  themBongBong(T, than, boVL, dsDong, [
    [-0.68, 1.5, 0.2, 0.075], [0.68, 1.85, 0.1, 0.07], [-0.45, 2.35, -0.1, 0.065], [0.42, 2.58, -0.15, 0.065],
  ]);
  haoQuangNuoc(T, than, boVL, dsDong, { y: 1.52, z: -0.58, r: 0.84, mau: NW.ngocSang, mauPhu: NW.vang, nhieuLop: true });
  vongNuoc(T, goc, boVL, dsDong, { r: 1.05, mau: NW.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 20, rVong: 1.15, yTu: 0.35, yDen: 2.68, mau: NW.ngocSang, kichThuoc: 0.042 });
}

// TRUM: Ran Bien Jormungandr - xoan oc hung vi, vuong mien vang, hao quang 2 lop, vong dat 2 tang, matThanThanh
function dungJormungandr(T, goc, boVL, dsDong) {
  const vlThan = new T.MeshStandardMaterial({
    map: texJormungandr(T), roughness: 0.3, metalness: 0.28, emissive: 0x1e3a8a, emissiveIntensity: 0.28,
  });
  boVL.ds.push(vlThan);
  const vlVang = boVL.vl(NW.vang, { kimLoai: 0.88, nham: 0.2, phatSang: NW.vang, cuongDo: 0.25 });
  const vlBac = boVL.vl(NW.bac, { kimLoai: 0.82, nham: 0.2 });
  const vlNga = boVL.vl(NW.nga, { nham: 0.5 });
  const vlVay = vlVayTrong(boVL, NW.ngocSang, NW.troi);

  const bay = taoNhom(T, goc, 0, 0.1, 0);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.1, bienDo: 0.075, tocDo: 1.4 });

  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.022, tocDo: 1.6 });

  // Cuon than xoan oc 2.2 vong hung vi tu y=0.55 len co y=2.25
  const diemXoan = [];
  const soDiem = 32;
  for (let i = 0; i <= soDiem; i++) {
    const t = i / soDiem;
    const a = t * Math.PI * 4.2 - 0.5;
    const r = 0.72 * (1 - t * 0.62);
    const y = 0.55 + t * 1.65;
    diemXoan.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  diemXoan.push([0, 2.38, 0.24]);
  const rJorm = (t) => 0.06 + 0.22 * Math.sin(Math.pow(t, 0.55) * Math.PI * 0.92);
  const luoiThan = taoKhoi(T, hinhOng(T, diemXoan, rJorm, 14), vlThan, { cha: than });
  than.add(vienSang(T, luoiThan, NW.ngocSang, 0.044));

  const thanTinh = taoNhom(T, than);
  // Giap vay vang bac doc lung xoan oc + vong giap co vang
  for (let i = 3; i < diemXoan.length - 3; i += 3) {
    const [x, y, z] = diemXoan[i];
    const ry = Math.atan2(x, z);
    taoKhoi(T, longVu(T, 0.34, 0.18, 0.06), i % 2 ? vlVay : vlVang,
      { x, y: y + 0.14, z, ry, rx: -0.8, cha: thanTinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.24, 0.04, 8, 22), vlVang, { y: 2.26, z: 0.18, rx: 1.15, cha: thanTinh });
  gopTheoVatLieu(thanTinh);

  // Doi canh vay nuoc khong lo hai ben co
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, than, ben * 0.22, 2.02, 0.12);
    for (let k = 0; k < 4; k++) {
      taoKhoi(T, longVu(T, 0.78 - k * 0.11, 0.28, 0.08), k === 0 ? vlVang : vlVay,
        { x: ben * 0.1, y: 0.08 - k * 0.08, z: -k * 0.06, rz: -ben * (1.15 + k * 0.2), ry: ben * 0.25, cha: canh });
    }
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, bienDo: 0.18, tocDo: 2.1, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi vay bien lon tai goc duoi xoan oc
  const [tx, ty, tz] = diemXoan[0];
  const duoi = taoNhom(T, than, tx, ty, tz);
  for (let k = -1; k <= 1; k++) {
    taoKhoi(T, longVu(T, 0.45, 0.22, 0.06), k === 0 ? vlVang : vlVay, { rx: Math.PI / 2, rz: k * 0.35, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.3, tocDo: 2.8 });

  // Dau Jormungandr + vuong mien vang co ngoc sang + bom quat + matThanThanh
  const dau = taoNhom(T, than, 0, 2.46, 0.32);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.3 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.28, 18, 14), vlThan, { sx: 1.04, sy: 0.9, sz: 1.24, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.18, 12, 8), vlNga, { y: -0.07, z: 0.24, sx: 1.16, sy: 0.65, sz: 0.92, cha: dauTinh });
  // Vuong mien vang lon tren dinh dau (dac trung Trum)
  taoKhoi(T, new T.TorusGeometry(0.17, 0.032, 8, 22), vlVang, { y: 0.23, z: 0.04, rx: Math.PI / 2, cha: dauTinh });
  for (let k = -2; k <= 2; k++) {
    const a = k * 0.55;
    taoKhoi(T, new T.ConeGeometry(0.04, 0.24 - Math.abs(k) * 0.035, 6), vlVang,
      { x: Math.sin(a) * 0.16, y: 0.34 - Math.abs(k) * 0.015, z: 0.04 + Math.cos(a) * 0.14, rz: -Math.sin(a) * 0.25, cha: dauTinh });
  }
  // Bom vay hai ben dau + sung bac lon
  for (let k = -3; k <= 3; k++) {
    taoKhoi(T, longVu(T, 0.52 - Math.abs(k) * 0.05, 0.18, 0.06), k % 2 ? vlBac : vlVay,
      { x: k * 0.08, y: 0.12, z: -0.08, rz: -k * 0.26, rx: -0.35, cha: dauTinh });
  }
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.13, 0.14, 0.02], [ben * 0.26, 0.32, -0.08], [ben * 0.24, 0.48, -0.22]],
      (t) => 0.042 * (1 - t * 0.78), 7), vlBac, { cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const ngocVuongMien = taoKhoi(T, new T.OctahedronGeometry(0.075, 1),
    boVL.vl(0xfffbeb, { phatSang: NW.ngocSang, cuongDo: 2.2, nham: 0.1 }),
    { y: 0.32, z: 0.2, sy: 1.35, cha: dau });
  ngocVuongMien.castShadow = false;
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocVuongMien, tu: 1.3, den: 3.1, tocDo: 2.0 });

  const mat = matThanThanh(T, boVL, { kichThuoc: 0.19, khoangCach: 0.135, xoayY: 0.48 });
  mat.position.set(0, 0.06, 0.28);
  dau.add(mat);
  ganChopMat(mat, dsDong);

  themBongBong(T, bay, boVL, dsDong, [
    [-0.78, 1.35, 0.28, 0.08], [0.76, 1.85, 0.18, 0.075], [-0.52, 2.45, 0.14, 0.07], [0.48, 2.78, 0.02, 0.065],
  ]);
  haoQuangNuoc(T, bay, boVL, dsDong, { y: 1.78, z: -0.62, r: 0.9, mau: NW.ngocSang, mauPhu: NW.vang, nhieuLop: true });
  // Vong dat 2 tang cho Trum
  vongNuoc(T, goc, boVL, dsDong, { r: 1.15, mau: NW.troi, y: 0.02 });
  vongNuoc(T, goc, boVL, dsDong, { r: 0.88, mau: NW.vang, y: 0.15 });
  themHatSang(T, goc, boVL, dsDong, { soHat: 24, rVong: 1.25, yTu: 0.35, yDen: 3.05, mau: NW.ngocSang, kichThuoc: 0.044 });
}

export const THU_NUOC = [
  { ma: "nuoc-D-1", ten: "Chuột Tý", hang: "D", nt: "nuoc", dung: dungChuotTy },
  { ma: "nuoc-D-2", ten: "Heo Hợi", hang: "D", nt: "nuoc", dung: dungHeoHoi },
  { ma: "nuoc-D-3", ten: "Song Ngư", hang: "D", nt: "nuoc", dung: dungSongNgu },
  { ma: "nuoc-D-4", ten: "Cua Con", hang: "D", nt: "nuoc", dung: dungCuaCon },
  { ma: "nuoc-C-2", ten: "Rùa Con", hang: "C", nt: "nuoc", dung: dungRuaCon },
  { ma: "nuoc-C-3", ten: "Bọ Cạp Nước", hang: "C", nt: "nuoc", dung: dungBoCapNuoc },
  { ma: "nuoc-B-1", ten: "Cự Giải Vương", hang: "B", nt: "nuoc", dung: dungCuGiaiVuong },
  { ma: "nuoc-B-2", ten: "Ngựa Nước Kelpie", hang: "B", nt: "nuoc", dung: dungKelpie },
  { ma: "nuoc-A-1", ten: "Chép Hoá Long", hang: "A", nt: "nuoc", dung: dungChepHoaLong },
  { ma: "nuoc-A-2", ten: "Hải Xà", hang: "A", nt: "nuoc", dung: dungHaiXa },
  { ma: "nuoc-S-1", ten: "Huyền Quy (Quy)", hang: "S", nt: "nuoc", dung: dungHuyenQuy },
  { ma: "trum-ACC", ten: "Rắn Biển Jörmungandr", hang: "TRUM", nt: "nuoc", dung: dungJormungandr },
];
