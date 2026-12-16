// Than thu he lua. Moi phan tu: { ma, ten, hang, nt, dung(T, goc, boVL, dsDong) }
import {
  taoKhoi, taoNhom, themHatSang, themHaoQuang,
  hinhXoay, hinhOng, longVu, matCute, vienSang, gopTheoVatLieu,
} from "../mau-chung.js";
import { texDoc, thanNgang, vongDat } from "./mau-thu.js";

function themChopMat(dsDong, matNhom, chuKy = 3.5) {
  for (const m of matNhom.userData.doiMat || []) {
    dsDong.push({ kieu: "chopMat", doiTuong: m, chuKy });
  }
}

function vongDatGop(T, cha, boVL, dsDong, tuyChon) {
  const vd = vongDat(T, cha, boVL, dsDong, tuyChon);
  gopTheoVatLieu(vd);
  return vd;
}

function haoQuangGop(T, cha, boVL, dsDong, tuyChon) {
  const boc = taoNhom(T, cha);
  themHaoQuang(T, boc, boVL, dsDong, tuyChon);
  if (boc.children[0]) gopTheoVatLieu(boc.children[0]);
  return boc;
}

function texHoaVan(T, veFn, w = 256, h = 256) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) veFn(ctx, w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// Giot lua tron dau mem mai (khong phai chop non nhon), nhieu lop do-cam-vang, nhap nhay bang nhipSang
function giotLuaHinh(T, r, cao, soCanh = 10) {
  return hinhXoay(T, [
    [0, 0],
    [r * 0.72, cao * 0.12],
    [r, cao * 0.34],
    [r * 0.84, cao * 0.58],
    [r * 0.46, cao * 0.8],
    [r * 0.18, cao * 0.94],
    [0, cao],
  ], soCanh);
}

function cumLua(T, cha, boVL, dsDong, tuyChon = {}) {
  const {
    r = 0.08,
    cao = 0.2,
    x = 0, y = 0, z = 0,
    rx = 0, ry = 0, rz = 0,
    mauNgoai = 0xf97316,
    mauGiua = 0xfb923c,
    mauLoi = 0xfef08a,
    phu = true,
    tocDo = 2.8,
  } = tuyChon;

  const nhom = taoNhom(T, cha, x, y, z);
  if (rx || ry || rz) nhom.rotation.set(rx, ry, rz);

  const vlNgoai = boVL.vl(mauNgoai, { nham: 0.3, phatSang: 0xea580c, cuongDo: 0.9 });
  const vlGiua = boVL.vl(mauGiua, { nham: 0.25, phatSang: mauGiua, cuongDo: 1.15 });
  const vlLoi = boVL.vlSang(mauLoi, 1.55);

  const lopNgoai = taoNhom(T, nhom);
  taoKhoi(T, giotLuaHinh(T, r, cao, 10), vlNgoai, { cha: lopNgoai }).castShadow = false;
  if (phu) {
    for (const ben of [-1, 1]) {
      taoKhoi(T, giotLuaHinh(T, r * 0.56, cao * 0.7, 8), vlGiua,
        { x: ben * r * 0.55, y: cao * 0.04, z: r * 0.12, rz: -ben * 0.42, cha: lopNgoai }).castShadow = false;
    }
  } else {
    taoKhoi(T, giotLuaHinh(T, r * 0.74, cao * 0.84, 8), vlGiua,
      { y: cao * 0.06, z: r * 0.22, cha: lopNgoai }).castShadow = false;
  }
  gopTheoVatLieu(lopNgoai);

  const loi = taoKhoi(T, giotLuaHinh(T, r * 0.54, cao * 0.68, 8), vlLoi, { y: cao * 0.08, z: r * 0.36, cha: nhom });
  loi.castShadow = false;
  dsDong.push({ kieu: "nhipSang", doiTuong: loi, tu: 1.0, den: 2.3, tocDo, bienDo: 0.14 });
  return nhom;
}

// D-1: Ga Con Lua — tron map de thuong, mao lua mem 3 giot, vong co chuong ngoc, duoi lua mem
function dungGaConLua(T, goc, boVL, dsDong) {
  const M = { chinh: 0xfb923c, bung: 0xfef3c7, do: 0xef4444, vang: 0xfbbf24, sang: 0xfef08a };
  const vlChinh = boVL.vl(M.chinh, { nham: 0.72 });
  const vlBung = boVL.vl(M.bung, { nham: 0.75 });
  const vlVang = boVL.vl(M.vang, { nham: 0.35, kimLoai: 0.35 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.028, tocDo: 2.6 });

  const tinh = taoNhom(T, toan);
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.032, 0.028, 0.16, 8), vlVang, { x: ben * 0.1, y: 0.09, z: 0.02, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.055, 10, 8), vlVang, { x: ben * 0.1, y: 0.025, z: 0.06, sx: 1.1, sy: 0.45, sz: 1.4, cha: tinh });
  }
  taoKhoi(T, new T.SphereGeometry(0.24, 16, 12), vlChinh, { y: 0.36, sx: 1.02, sy: 0.96, sz: 1.08, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.16, 12, 10), vlBung, { y: 0.34, z: 0.13, sx: 1.0, sy: 0.92, sz: 0.72, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.145, 0.02, 6, 18), boVL.vl(M.do, { nham: 0.45 }), { y: 0.5, z: 0.06, rx: 1.35, cha: tinh });
  gopTheoVatLieu(tinh);

  const chuong = taoKhoi(T, new T.OctahedronGeometry(0.045, 1), boVL.vlSang(M.sang, 1.35), { y: 0.45, z: 0.22, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: chuong, tu: 0.9, den: 2.2, tocDo: 2.5 });

  const dau = taoNhom(T, toan, 0, 0.67, 0.08);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 1.8 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.21, 16, 12), vlChinh, { sx: 1.06, sy: 0.96, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.052, 10, 8), vlVang, { y: -0.03, z: 0.2, sx: 1.15, sy: 0.65, sz: 1.1, cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.125, khoangCach: 0.088, xoayY: 0.36 });
  mat.position.set(0, 0.03, 0.185);
  dau.add(mat);
  themChopMat(dsDong, mat);

  cumLua(T, dau, boVL, dsDong, { r: 0.065, cao: 0.22, y: 0.17, z: 0.01, rx: -0.18, tocDo: 3.1 });

  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, toan, ben * 0.22, 0.4, 0);
    taoKhoi(T, longVu(T, 0.22, 0.15, 0.04), vlChinh, { rz: -ben * 2.1, ry: ben * 0.35, cha: canh });
    taoKhoi(T, giotLuaHinh(T, 0.042, 0.12, 8), boVL.vlSang(M.vang, 1.0), { x: ben * 0.12, y: -0.05, rz: -ben * 1.1, cha: canh });
    dsDong.push({ kieu: "vayZ", doiTuong: canh, bienDo: 0.24, tocDo: 3.4, pha: ben });
  }

  const duoi = taoNhom(T, toan, 0, 0.36, -0.22);
  cumLua(T, duoi, boVL, dsDong, { r: 0.075, cao: 0.25, rx: -0.65, tocDo: 3.3 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.32, tocDo: 4.5 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.54, mau: M.chinh });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.56, yTu: 0.2, yDen: 1.0, mau: M.sang, kichThuoc: 0.028 });
}

// D-2: Ran Ty — cuon khoanh tron gon gang, van khoang cam-kem tren da, dau tron cute, vong co ngoc, duoi lua
function dungRanTy(T, goc, boVL, dsDong) {
  const M = { do: 0xef4444, cam: 0xf97316, kem: 0xfef3c7, vang: 0xfbbf24, sang: 0xfef08a, tim: 0x581c87 };
  const vlKem = boVL.vl(M.kem, { nham: 0.65 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.6, nham: 0.28 });
  const vlThanRan = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fb923c";
      ctx.fillRect(0, 0, w * 0.35, h);
      ctx.fillStyle = "#fef3c7";
      for (let y = 16; y < h; y += 36) ctx.fillRect(0, y, w, 9);
    }),
    roughness: 0.48,
    metalness: 0.08,
  });
  boVL.ds.push(vlThanRan);
  const vlDo = boVL.vl(M.do, { nham: 0.52 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.022, tocDo: 2.2 });

  const tinh = taoNhom(T, toan);
  // Khoanh cuon tron gon 1.55 vong khong cat chong cheo, nang co len phia truoc
  const diemThan = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const gocXoan = -2.2 + u * Math.PI * 2.15;
    const rV = 0.25 - u * 0.16;
    const y = u < 0.55 ? 0.085 + u * 0.12 : 0.15 + Math.pow((u - 0.55) / 0.45, 1.15) * 0.48;
    diemThan.push([Math.sin(gocXoan) * rV, y, Math.cos(gocXoan) * rV * 0.88]);
  }
  taoKhoi(T, hinhOng(T, diemThan, (t) => 0.092 - t * 0.022, 10), vlThanRan, { cha: tinh });
  // Vong co vang
  taoKhoi(T, new T.TorusGeometry(0.088, 0.017, 6, 16), vlVang, { x: 0.01, y: 0.55, z: 0.09, rx: 1.25, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.038, 1), boVL.vlSang(M.sang, 1.4), { x: 0.01, y: 0.52, z: 0.185, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.3, tocDo: 2.4 });

  // Duoi cong len phia sau co ngon lua
  const duoi = taoNhom(T, toan, -0.18, 0.085, -0.11);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [-0.08, 0.08, -0.12], [-0.1, 0.26, -0.22], [-0.06, 0.44, -0.25]],
    (t) => 0.078 * (1 - t * 0.72), 8), vlThanRan, { cha: duoi });
  cumLua(T, duoi, boVL, dsDong, { r: 0.068, cao: 0.21, x: -0.06, y: 0.43, z: -0.25, rx: -0.1, tocDo: 3.0 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.22, tocDo: 3.2 });

  const dau = taoNhom(T, toan, 0, 0.72, 0.11);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.07, tocDo: 1.8 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.18, 16, 12), vlDo, { sx: 1.08, sy: 0.92, sz: 1.12, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.115, 12, 8), vlKem, { y: -0.06, z: 0.1, sx: 1.15, sy: 0.7, sz: 0.85, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.014, 6, 6), boVL.vl(M.tim), { x: ben * 0.032, y: -0.02, z: 0.195, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.085, xoayY: 0.34 });
  mat.position.set(0, 0.03, 0.168);
  dau.add(mat);
  themChopMat(dsDong, mat);

  cumLua(T, dau, boVL, dsDong, { r: 0.055, cao: 0.19, y: 0.145, z: -0.02, rx: -0.22, phu: false, tocDo: 2.9 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.54, mau: M.cam });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.56, yTu: 0.2, yDen: 0.98, mau: M.vang, kichThuoc: 0.028 });
}

// D-3: Cuu Bach Duong — long bong benh nhu may kem, sung xoan vang muot ma, ngoc co, duoi lua
function dungCuuBachDuong(T, goc, boVL, dsDong) {
  const M = { long: 0xfff5eb, da: 0xfdba74, do: 0xe11d48, vang: 0xfbbf24, sang: 0xfef08a, nau: 0x451a03 };
  const vlLong = boVL.vl(M.long, { nham: 0.88 });
  const vlDa = boVL.vl(M.da, { nham: 0.72 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.8, nham: 0.22 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.024, tocDo: 2.4 });

  const tinh = taoNhom(T, toan);
  for (const [x, z] of [[-0.11, 0.14], [0.11, 0.14], [-0.11, -0.14], [0.11, -0.14]]) {
    taoKhoi(T, new T.CylinderGeometry(0.048, 0.042, 0.18, 8), vlDa, { x, y: 0.12, z, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.046, 0.05, 0.05, 8), vlVang, { x, y: 0.025, z, cha: tinh });
  }
  taoKhoi(T, new T.SphereGeometry(0.22, 12, 10), vlLong, { y: 0.36, sx: 1.05, sy: 0.92, sz: 1.2, cha: tinh });
  for (const [x, y, z, r] of [
    [0, 0.45, 0.08, 0.16], [0, 0.44, -0.12, 0.15],
    [-0.15, 0.38, 0.02, 0.13], [0.15, 0.38, 0.02, 0.13],
    [-0.12, 0.35, -0.14, 0.12], [0.12, 0.35, -0.14, 0.12],
  ]) {
    taoKhoi(T, new T.SphereGeometry(r, 10, 8), vlLong, { x, y, z, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.14, 0.022, 6, 18), boVL.vl(M.do, { nham: 0.45 }), { y: 0.48, z: 0.14, rx: 1.25, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.042, 1), boVL.vlSang(M.sang, 1.45), { y: 0.42, z: 0.28, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.3, tocDo: 2.6 });

  const dau = taoNhom(T, toan, 0, 0.64, 0.22);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 1.6 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.18, 14, 10), vlDa, { sx: 1.0, sy: 0.95, sz: 1.08, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.14, 10, 8), vlLong, { y: 0.13, z: -0.02, sx: 1.15, sy: 0.72, sz: 1.05, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.026, 6, 6), boVL.vl(M.nau), { y: -0.05, z: 0.18, sx: 1.25, sy: 0.75, cha: dauTinh });
  // Sung xoan vang 12 diem tron muot
  for (const ben of [-1, 1]) {
    const diemSung = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const a = u * Math.PI * 1.45;
      const rV = 0.06 + 0.04 * (1 - u * 0.3);
      diemSung.push([
        ben * (0.11 + u * 0.14 + Math.sin(a) * 0.03),
        0.11 + Math.sin(a) * rV,
        -0.02 - Math.cos(a) * rV + rV,
      ]);
    }
    taoKhoi(T, hinhOng(T, diemSung, (t) => 0.045 * (1 - t * 0.68), 8), vlVang, { cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.16, 0.04, -0.02);
    taoKhoi(T, new T.SphereGeometry(0.075, 8, 6), vlDa, { x: ben * 0.05, y: -0.03, sx: 1.2, sy: 0.55, sz: 0.45, rz: ben * 0.35, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.16, tocDo: 3.0, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.115, khoangCach: 0.082, xoayY: 0.34 });
  mat.position.set(0, 0.015, 0.162);
  dau.add(mat);
  themChopMat(dsDong, mat);

  cumLua(T, dau, boVL, dsDong, { r: 0.045, cao: 0.17, y: 0.21, z: -0.02, phu: false, tocDo: 3.0 });

  const duoi = taoNhom(T, toan, 0, 0.38, -0.26);
  cumLua(T, duoi, boVL, dsDong, { r: 0.07, cao: 0.22, rx: -0.7, tocDo: 3.2 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.35, tocDo: 4.5 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.56, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.58, yTu: 0.2, yDen: 1.0, mau: M.sang, kichThuoc: 0.028 });
}

// D-4: Ky Nhong Lua (Salamander) — dang ngoi nang dong, mang lua 2 ben dau, duoi dai ngon lua ruc
function dungKyNhongLua(T, goc, boVL, dsDong) {
  const M = { do: 0xea580c, vang: 0xfde68a, cam: 0xf97316, ngoc: 0xfef08a };
  const vlDo = boVL.vl(M.do, { nham: 0.5 });
  const vlBung = boVL.vl(M.vang, { nham: 0.65 });
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.6, nham: 0.25 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.025, tocDo: 2.5 });

  const tinh = taoNhom(T, toan);
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.085, 10, 8), vlDo, { x: ben * 0.14, y: 0.13, z: -0.04, sx: 0.9, sy: 1.15, sz: 1.1, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.068, 8, 6), vlBung, { x: ben * 0.14, y: 0.032, z: 0.04, sx: 1.05, sy: 0.5, sz: 1.35, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.036, 0.042, 0.14, 8), vlDo, { x: ben * 0.15, y: 0.36, z: 0.16, rx: 0.65, rz: -ben * 0.3, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.042, 8, 6), vlBung, { x: ben * 0.17, y: 0.31, z: 0.22, cha: tinh });
  }
  taoKhoi(T, hinhXoay(T, [[0, 0], [0.16, 0.08], [0.21, 0.2], [0.19, 0.34], [0.14, 0.46], [0, 0.52]], 14),
    vlDo, { y: 0.08, rx: 0.28, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.155, 12, 10), vlBung, { y: 0.28, z: 0.12, sx: 0.95, sy: 1.25, sz: 0.72, rx: 0.25, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.135, 0.018, 6, 18), vlVang, { y: 0.53, z: 0.12, rx: 1.32, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.04, 1), boVL.vlSang(M.ngoc, 1.45), { y: 0.48, z: 0.26, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.3, tocDo: 2.6 });

  const dau = taoNhom(T, toan, 0, 0.68, 0.16);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.9 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.185, 14, 12), vlDo, { sx: 1.14, sy: 0.88, sz: 1.08, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.12, 10, 8), vlBung, { y: -0.055, z: 0.1, sx: 1.2, sy: 0.65, sz: 0.85, cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.118, khoangCach: 0.09, xoayY: 0.34 });
  mat.position.set(0, 0.03, 0.165);
  dau.add(mat);
  themChopMat(dsDong, mat);

  for (const ben of [-1, 1]) {
    const mang = taoNhom(T, dau, ben * 0.18, 0.02, -0.02);
    for (let k = -1; k <= 1; k++) {
      taoKhoi(T, giotLuaHinh(T, 0.032, 0.13 - Math.abs(k) * 0.02, 6),
        boVL.vl(M.cam, { phatSang: M.cam, cuongDo: 0.85, nham: 0.3 }),
        { rz: -ben * (1.2 + k * 0.35), cha: mang }).castShadow = false;
    }
    gopTheoVatLieu(mang);
    dsDong.push({ kieu: "vayZ", doiTuong: mang, bienDo: 0.18, tocDo: 3.2, pha: ben });
  }
  cumLua(T, dau, boVL, dsDong, { r: 0.05, cao: 0.18, y: 0.14, z: -0.02, rx: -0.2, phu: false, tocDo: 3.0 });

  const duoi = taoNhom(T, toan, 0, 0.18, -0.14);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.02, -0.18], [0, 0.1, -0.34], [0, 0.32, -0.38]],
    (t) => 0.095 * (1 - t * 0.7), 8), vlDo, { cha: duoi });
  cumLua(T, duoi, boVL, dsDong, { r: 0.085, cao: 0.26, y: 0.3, z: -0.38, rx: -0.1, tocDo: 3.2 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.28, tocDo: 3.6 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.56, mau: M.cam });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.58, yTu: 0.2, yDen: 1.0, mau: M.ngoc, kichThuoc: 0.028 });
}

// C-1: Ngua Ngo — ngua con nang dong, hoa van dom lua tren than, yen lung do-vang + vong co ngoc, bom duoi lua mem
function dungNguaNgo(T, goc, boVL, dsDong) {
  const M = { kem: 0xfef3c7, do: 0xdc2626, vang: 0xfbbf24, sang: 0xfef08a, nau: 0x451a03 };
  const vlLong = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#b91c1c");
      g.addColorStop(0.55, "#ea580c");
      g.addColorStop(1, "#fb923c");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(254, 240, 138, 0.42)";
      for (const [x, y, rx, ry] of [[42, 70, 18, 12], [115, 110, 22, 14], [190, 80, 16, 12], [75, 175, 20, 13], [165, 195, 18, 11], [225, 145, 14, 10]]) {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }),
    roughness: 0.58,
    metalness: 0.08,
  });
  boVL.ds.push(vlLong);
  const vlKem = boVL.vl(M.kem, { nham: 0.72 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.75, nham: 0.22 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.024, tocDo: 2.3 });

  const tinh = taoNhom(T, toan);
  for (const [x, z] of [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.22], [0.12, -0.22]]) {
    taoKhoi(T, new T.CylinderGeometry(0.052, 0.04, 0.34, 8), vlLong, { x, y: 0.23, z, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.043, 0.046, 0.06, 8), vlVang, { x, y: 0.03, z, cha: tinh });
  }
  thanNgang(T, tinh, [[0, -0.32], [0.15, -0.28], [0.21, -0.12], [0.2, 0.08], [0.22, 0.24], [0.14, 0.35], [0, 0.38]],
    vlLong, { y: 0.5, sy: 0.94 });
  taoKhoi(T, hinhOng(T, [[0, 0.56, 0.22], [0, 0.72, 0.3], [0, 0.87, 0.32]], (t) => 0.125 - t * 0.025, 10), vlLong, { cha: tinh });
  // Phu kien 1: yen lung vai do vien vang (ve vien ngay tren canvas de om sat than)
  const vlYen = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 24, w, 24);
    }),
    roughness: 0.45,
    metalness: 0.15,
  });
  boVL.ds.push(vlYen);
  taoKhoi(T, new T.CylinderGeometry(0.212, 0.212, 0.26, 14, 1, false, -1.05, 2.1), vlYen, { y: 0.53, z: -0.02, rz: Math.PI / 2, ry: Math.PI / 2, cha: tinh });
  // Phu kien 2: vong co vang
  taoKhoi(T, new T.TorusGeometry(0.125, 0.018, 6, 18), vlVang, { y: 0.68, z: 0.26, rx: 1.05, cha: tinh });
  // Bom lua doc song co (lop ngoai gop tinh, loi sang phat sang)
  const vlBomCam = boVL.vl(0xf97316, { nham: 0.3, phatSang: 0xea580c, cuongDo: 0.9 });
  for (let i = 0; i < 3; i++) {
    taoKhoi(T, giotLuaHinh(T, 0.052 - i * 0.005, 0.16, 8), vlBomCam,
      { y: 0.84 - i * 0.1, z: 0.21 - i * 0.04, rx: -0.85, cha: tinh }).castShadow = false;
  }
  gopTheoVatLieu(tinh);

  cumLua(T, toan, boVL, dsDong, { r: 0.052, cao: 0.16, y: 0.84, z: 0.21, rx: -0.85, phu: false, tocDo: 2.9 });

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.044, 1), boVL.vlSang(M.sang, 1.4), { y: 0.57, z: 0.36, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.3, tocDo: 2.5 });

  const dau = taoNhom(T, toan, 0, 0.93, 0.36);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.7 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.165, 14, 12), vlLong, { sx: 0.96, sy: 0.98, sz: 1.15, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.115, 12, 10), vlKem, { y: -0.055, z: 0.15, sx: 0.95, sy: 0.78, sz: 1.1, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.014, 6, 6), boVL.vl(M.nau), { x: ben * 0.036, y: -0.02, z: 0.265, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.1, 0.12, -0.04);
    taoKhoi(T, longVu(T, 0.13, 0.07, 0.02), vlLong, { rz: -ben * 0.3, rx: 0.2, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.16, tocDo: 3.1, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.115, khoangCach: 0.084, xoayY: 0.45 });
  mat.position.set(0, 0.035, 0.142);
  dau.add(mat);
  themChopMat(dsDong, mat);
  cumLua(T, dau, boVL, dsDong, { r: 0.052, cao: 0.18, y: 0.13, z: 0.02, rx: -0.25, phu: false, tocDo: 3.0 });

  const duoi = taoNhom(T, toan, 0, 0.56, -0.34);
  cumLua(T, duoi, boVL, dsDong, { r: 0.09, cao: 0.32, rx: -1.05, tocDo: 3.3 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.34, tocDo: 4.0 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.62, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.64, yTu: 0.2, yDen: 1.2, mau: M.sang, kichThuoc: 0.03 });
}

// C-2: Su Tu Con — beo tron cute, bom lua canh hoa quanh mat, hoa van dom vang tren than, vong co + vong chan
function dungSuTuCon(T, goc, boVL, dsDong) {
  const M = { long: 0xf59e0b, kem: 0xfef3c7, do: 0xdc2626, vang: 0xfbbf24, sang: 0xfef08a, nau: 0x451a03 };
  const vlLong = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#d97706");
      g.addColorStop(0.6, "#f59e0b");
      g.addColorStop(1, "#fbbf24");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(180, 83, 9, 0.35)";
      for (const [x, y, r] of [[48, 72, 14], [118, 95, 16], [190, 68, 12], [75, 168, 15], [160, 185, 14], [220, 140, 12]]) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }),
    roughness: 0.68,
    metalness: 0.05,
  });
  boVL.ds.push(vlLong);
  const vlKem = boVL.vl(M.kem, { nham: 0.72 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.78, nham: 0.22 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.025, tocDo: 2.3 });

  const tinh = taoNhom(T, toan);
  for (const [x, z] of [[-0.14, 0.18], [0.14, 0.18], [-0.14, -0.18], [0.14, -0.18]]) {
    taoKhoi(T, new T.CylinderGeometry(0.068, 0.06, 0.22, 8), vlLong, { x, y: 0.14, z, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.072, 10, 8), vlKem, { x, y: 0.04, z: z + 0.02, sy: 0.58, sz: 1.2, cha: tinh });
    if (z > 0) taoKhoi(T, new T.TorusGeometry(0.064, 0.014, 6, 14), vlVang, { x, y: 0.09, z, rx: Math.PI / 2, cha: tinh });
  }
  thanNgang(T, tinh, [[0, -0.3], [0.16, -0.26], [0.22, -0.1], [0.23, 0.08], [0.21, 0.24], [0.12, 0.33], [0, 0.36]],
    vlLong, { y: 0.38, sy: 0.96 });
  taoKhoi(T, new T.SphereGeometry(0.16, 12, 10), vlKem, { y: 0.35, z: 0.17, sx: 0.95, sy: 0.95, sz: 0.75, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.16, 0.022, 6, 18), boVL.vl(M.do, { nham: 0.45 }), { y: 0.56, z: 0.17, rx: 1.25, cha: tinh });
  gopTheoVatLieu(tinh);

  const chuong = taoKhoi(T, new T.OctahedronGeometry(0.046, 1), boVL.vlSang(M.sang, 1.4), { y: 0.5, z: 0.33, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: chuong, tu: 0.9, den: 2.3, tocDo: 2.5 });

  const dau = taoNhom(T, toan, 0, 0.78, 0.24);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 1.7 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.22, 16, 12), vlLong, { sx: 1.06, sy: 0.96, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.115, 12, 8), vlKem, { y: -0.06, z: 0.18, sx: 1.15, sy: 0.7, sz: 0.75, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.032, 8, 6), boVL.vl(M.nau), { y: -0.025, z: 0.265, sx: 1.3, sy: 0.85, cha: dauTinh });
  const vlBomCam = boVL.vl(0xf97316, { nham: 0.3, phatSang: 0xea580c, cuongDo: 0.85 });
  const vlBomVang = boVL.vl(0xfbbf24, { nham: 0.25, phatSang: 0xf59e0b, cuongDo: 1.0 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const vlB = i % 2 === 0 ? vlBomCam : vlBomVang;
    taoKhoi(T, giotLuaHinh(T, 0.065, 0.19, 8), vlB, {
      x: Math.sin(a) * 0.19, y: Math.cos(a) * 0.19, z: -0.03,
      rz: -a, rx: -0.15, cha: dauTinh,
    }).castShadow = false;
  }
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.16, 0.16, 0.02);
    taoKhoi(T, new T.SphereGeometry(0.062, 10, 8), vlLong, { sz: 0.5, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.15, tocDo: 2.8, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.135, khoangCach: 0.095, xoayY: 0.3 });
  mat.position.set(0, 0.03, 0.205);
  dau.add(mat);
  themChopMat(dsDong, mat);

  const an = taoKhoi(T, new T.OctahedronGeometry(0.032, 0), boVL.vlSang(M.sang, 1.5), { y: 0.13, z: 0.2, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.0, den: 2.5, tocDo: 2.8 });

  const duoi = taoNhom(T, toan, 0, 0.42, -0.3);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.1, -0.12], [0, 0.28, -0.14], [0, 0.4, -0.06]],
    (t) => 0.034 * (1 - t * 0.35), 6), vlLong, { cha: duoi });
  cumLua(T, duoi, boVL, dsDong, { r: 0.068, cao: 0.21, y: 0.39, z: -0.06, tocDo: 3.1 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.38, tocDo: 4.2 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.62, mau: M.long });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.64, yTu: 0.2, yDen: 1.2, mau: M.sang, kichThuoc: 0.03 });
}

// C-3: Ga Trong Lua — dang oai ve hon Ga Con, van long vay do-vang, mao 4 thuy lua, duoi quat 5 dai lua cong cao
function dungGaTrongLua(T, goc, boVL, dsDong) {
  const M = { do: 0xdc2626, cam: 0xf97316, vang: 0xfbbf24, sang: 0xfef08a };
  const vlThan = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#9f1239");
      g.addColorStop(0.5, "#dc2626");
      g.addColorStop(1, "#f97316");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
      ctx.lineWidth = 3;
      for (let hang = 0; hang < 8; hang++) {
        for (let cot = 0; cot < 8; cot++) {
          ctx.beginPath();
          ctx.arc(cot * 34 + (hang % 2) * 17, 24 + hang * 30, 15, Math.PI * 0.1, Math.PI * 0.9);
          ctx.stroke();
        }
      }
    }),
    roughness: 0.48,
    metalness: 0.12,
  });
  boVL.ds.push(vlThan);
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.7, nham: 0.25 });
  const vlCam = boVL.vl(M.cam, { nham: 0.35, phatSang: M.cam, cuongDo: 0.45 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.025, tocDo: 2.3 });

  const tinh = taoNhom(T, toan);
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.03, 0.024, 0.28, 8), vlVang, { x: ben * 0.1, y: 0.16, z: 0.02, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.06, 8, 6), vlVang, { x: ben * 0.1, y: 0.025, z: 0.06, sx: 1.15, sy: 0.4, sz: 1.5, cha: tinh });
    taoKhoi(T, new T.TorusGeometry(0.036, 0.011, 6, 12), vlVang, { x: ben * 0.1, y: 0.15, z: 0.02, rx: Math.PI / 2, cha: tinh });
  }
  taoKhoi(T, hinhXoay(T, [[0, 0], [0.16, 0.08], [0.23, 0.22], [0.21, 0.38], [0.13, 0.5], [0, 0.56]], 16),
    vlThan, { y: 0.24, z: -0.02, rx: 0.25, cha: tinh });
  for (let k = -2; k <= 2; k++) {
    taoKhoi(T, longVu(T, 0.16, 0.09, 0.03), vlVang, { x: k * 0.048, y: 0.56, z: 0.21 - Math.abs(k) * 0.02, rz: Math.PI, ry: k * 0.35, cha: tinh });
  }
  taoKhoi(T, hinhOng(T, [[0, 0.66, 0.08], [0, 0.78, 0.13], [0, 0.9, 0.15]], (t) => 0.1 - t * 0.025, 10), vlThan, { cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.115, 0.018, 6, 16), vlVang, { y: 0.71, z: 0.11, rx: 1.25, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.042, 1), boVL.vlSang(M.sang, 1.45), { y: 0.66, z: 0.235, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.3, tocDo: 2.6 });

  const dau = taoNhom(T, toan, 0, 0.94, 0.16);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.8 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.155, 14, 12), vlThan, { sx: 0.95, sy: 0.98, sz: 1.1, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.048, 8, 6), vlVang, { y: -0.02, z: 0.17, sx: 0.9, sy: 0.65, sz: 1.35, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.028, 8, 6), boVL.vl(M.do), { x: ben * 0.025, y: -0.08, z: 0.13, sy: 1.3, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.115, khoangCach: 0.088, xoayY: 0.42 });
  mat.position.set(0, 0.03, 0.135);
  dau.add(mat);
  themChopMat(dsDong, mat);

  // Mao ga 3 thuy lua mem cong ra sau (gop phan ngoai de giam luot ve)
  const mao = taoNhom(T, dau, 0, 0.12, 0.01);
  const maoTinh = taoNhom(T, mao);
  const vlMaoCam = boVL.vl(0xf97316, { nham: 0.3, phatSang: 0xea580c, cuongDo: 0.9 });
  for (let i = 0; i < 3; i++) {
    taoKhoi(T, giotLuaHinh(T, 0.048 - i * 0.005, 0.17 - i * 0.015, 8), vlMaoCam,
      { y: 0.02 - i * 0.01, z: 0.035 - i * 0.065, rx: -0.25 - i * 0.25, cha: maoTinh }).castShadow = false;
  }
  gopTheoVatLieu(maoTinh);
  const loiMao = taoKhoi(T, giotLuaHinh(T, 0.03, 0.13, 8), boVL.vlSang(M.sang, 1.5), { y: 0.035, z: 0.045, rx: -0.25, cha: mao });
  loiMao.castShadow = false;
  dsDong.push({ kieu: "nhipSang", doiTuong: loiMao, tu: 1.0, den: 2.3, tocDo: 3.0, bienDo: 0.14 });

  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, toan, ben * 0.2, 0.56, 0.02);
    taoKhoi(T, longVu(T, 0.28, 0.18, 0.05), vlCam, { rz: -ben * 1.9, ry: ben * 0.3, cha: canh });
    taoKhoi(T, longVu(T, 0.2, 0.13, 0.04), vlVang, { x: ben * 0.03, y: 0.02, z: 0.02, rz: -ben * 1.65, ry: ben * 0.3, cha: canh });
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, bienDo: 0.22, tocDo: 3.0, pha: ben });
  }

  const duoi = taoNhom(T, toan, 0, 0.44, -0.2);
  const duoiTinh = taoNhom(T, duoi);
  for (let k = -2; k <= 2; k++) {
    const dai = 1 - Math.abs(k) * 0.12;
    const dx = k * 0.085;
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [dx * 0.4, 0.2 * dai, -0.18 * dai], [dx * 0.9, 0.42 * dai, -0.28 * dai], [dx * 1.1, 0.52 * dai, -0.14 * dai]],
      (t) => 0.035 * (1 - t * 0.65), 6), k % 2 === 0 ? vlCam : vlVang, { cha: duoiTinh });
    taoKhoi(T, giotLuaHinh(T, 0.038, 0.12, 8), vlCam, { x: dx * 1.1, y: 0.51 * dai, z: -0.14 * dai, rx: -0.2, cha: duoiTinh }).castShadow = false;
  }
  gopTheoVatLieu(duoiTinh);
  cumLua(T, duoi, boVL, dsDong, { r: 0.08, cao: 0.24, y: 0.46, z: -0.18, rx: -0.2, tocDo: 3.2 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.25, tocDo: 3.2 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.6, mau: M.cam });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.62, yTu: 0.2, yDen: 1.24, mau: M.sang, kichThuoc: 0.03 });
}

// B-1: Su Tu Lua — oai ve, giap vai & giap nguc vang kim, bom lua 2 tang ruc ro, duoi lua lon, vongDat 2 vong
function dungSuTuLua(T, goc, boVL, dsDong) {
  const M = { long: 0xea580c, kem: 0xfef3c7, do: 0xdc2626, vang: 0xfbbf24, sang: 0xfef08a, nau: 0x451a03 };
  const vlLong = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#9a3412");
      g.addColorStop(0.5, "#ea580c");
      g.addColorStop(1, "#f59e0b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(254, 240, 138, 0.45)";
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(20 + i * 40, 40);
        ctx.quadraticCurveTo(38 + i * 40, 128, 20 + i * 40, 216);
        ctx.stroke();
      }
    }),
    roughness: 0.56,
    metalness: 0.08,
  });
  boVL.ds.push(vlLong);
  const vlKem = boVL.vl(M.kem, { nham: 0.68 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.2 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.022, tocDo: 2.0 });

  const tinh = taoNhom(T, toan);
  // 4 chan vung chai + giap co chan vang + ban chan kem
  for (const [x, z] of [[-0.18, 0.25], [0.18, 0.25], [-0.18, -0.26], [0.18, -0.26]]) {
    taoKhoi(T, new T.CylinderGeometry(0.085, 0.072, 0.34, 10), vlLong, { x, y: 0.21, z, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.088, 10, 8), vlKem, { x, y: 0.045, z: z + 0.025, sy: 0.55, sz: 1.25, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.082, 0.088, 0.075, 10), vlVang, { x, y: 0.11, z, cha: tinh });
  }
  // Than su tu vung manh + nguc no
  thanNgang(T, tinh, [[0, -0.4], [0.2, -0.35], [0.27, -0.14], [0.29, 0.1], [0.28, 0.28], [0.18, 0.4], [0, 0.44]],
    vlLong, { y: 0.54, sy: 0.96 });
  taoKhoi(T, new T.SphereGeometry(0.24, 14, 10), vlKem, { y: 0.54, z: 0.24, sx: 0.95, sy: 1.05, sz: 0.72, cha: tinh });
  // Giap vai vang kim + giap nguc vang (dac trung hang B)
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), vlVang,
      { x: ben * 0.25, y: 0.68, z: 0.22, rz: -ben * 1.05, sx: 0.8, sy: 0.65, sz: 0.95, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.21, 0.026, 6, 18), vlVang, { y: 0.71, z: 0.2, rx: 1.15, cha: tinh });
  gopTheoVatLieu(tinh);

  // Ngoc lua lon truoc giap nguc
  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.062, 1), boVL.vlSang(M.sang, 1.5), { y: 0.6, z: 0.43, sz: 0.65, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 1.0, den: 2.5, tocDo: 2.4 });

  // Dau oai ve + dai bom lua 2 tang quanh mat
  const dau = taoNhom(T, toan, 0, 0.98, 0.36);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.23, 14, 12), vlLong, { sx: 1.04, sy: 0.96, sz: 1.06, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.135, 10, 8), vlKem, { y: -0.075, z: 0.19, sx: 1.15, sy: 0.72, sz: 0.78, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.036, 8, 6), boVL.vl(M.nau), { y: -0.035, z: 0.29, sx: 1.35, sy: 0.8, cha: dauTinh });
  // Vuong mien vang nho tren tran + bom lua 2 tang
  taoKhoi(T, new T.TorusGeometry(0.11, 0.016, 6, 14), vlVang, { y: 0.18, z: 0.06, rx: 1.25, cha: dauTinh });
  const vlBomDo = boVL.vl(M.do, { nham: 0.35, phatSang: M.do, cuongDo: 0.6 });
  const vlBomCam = boVL.vl(0xf97316, { nham: 0.28, phatSang: 0xea580c, cuongDo: 0.95 });
  const vlBomVang = boVL.vl(M.vang, { nham: 0.25, phatSang: 0xf59e0b, cuongDo: 1.1 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    taoKhoi(T, giotLuaHinh(T, 0.085, 0.32, 6), vlBomDo, {
      x: Math.sin(a) * 0.23, y: Math.cos(a) * 0.23, z: -0.06, rz: -a, rx: -0.22, cha: dauTinh,
    }).castShadow = false;
    taoKhoi(T, giotLuaHinh(T, 0.065, 0.23, 6), i % 2 === 0 ? vlBomCam : vlBomVang, {
      x: Math.sin(a + 0.26) * 0.21, y: Math.cos(a + 0.26) * 0.21, z: 0.01, rz: -(a + 0.26), rx: -0.12, cha: dauTinh,
    }).castShadow = false;
  }
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.16, 0.18, 0.04);
    taoKhoi(T, new T.SphereGeometry(0.06, 8, 6), vlLong, { sz: 0.55, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.14, tocDo: 2.6, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.135, khoangCach: 0.1, xoayY: 0.3 });
  mat.position.set(0, 0.035, 0.215);
  dau.add(mat);
  themChopMat(dsDong, mat);

  // Ngon lua vuong mien tren dinh bom (dat chieu cao ~1.48m)
  cumLua(T, dau, boVL, dsDong, { r: 0.07, cao: 0.24, y: 0.27, z: 0.0, tocDo: 3.0 });

  // Duoi dai co ngon lua lon ruc sang
  const duoi = taoNhom(T, toan, 0, 0.56, -0.38);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.12, -0.15], [0, 0.34, -0.18], [0, 0.5, -0.08]],
    (t) => 0.038 * (1 - t * 0.35), 6), vlLong, { cha: duoi });
  cumLua(T, duoi, boVL, dsDong, { r: 0.09, cao: 0.28, y: 0.48, z: -0.08, tocDo: 3.2 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.32, tocDo: 3.6 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.72, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 10, rVong: 0.74, yTu: 0.2, yDen: 1.5, mau: M.sang, kichThuoc: 0.032 });
}

// B-2: Ngua Lua Bom Chay — ngua chien cao lon, giap vang + sung lua, bom lua chay doc co, lua o 4 co chan, duoi lua lon
function dungNguaLuaBomChay(T, goc, boVL, dsDong) {
  const M = { do: 0xdc2626, cam: 0xf97316, vang: 0xfbbf24, sang: 0xfef08a, kem: 0xffedd5, nau: 0x451a03 };
  const vlThan = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#7f1d1d");
      g.addColorStop(0.5, "#dc2626");
      g.addColorStop(1, "#f97316");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(253, 224, 71, 0.5)";
      ctx.lineWidth = 4;
      for (const y of [60, 125, 190]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(80, y - 28, 175, y + 28, 256, y);
        ctx.stroke();
      }
    }),
    roughness: 0.48,
    metalness: 0.12,
  });
  boVL.ds.push(vlThan);
  const vlKem = boVL.vl(M.kem, { nham: 0.65 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.2 });
  const vlLuaCam = boVL.vl(M.cam, { nham: 0.28, phatSang: 0xea580c, cuongDo: 0.95 });
  const vlLuaVang = boVL.vl(M.vang, { nham: 0.22, phatSang: M.vang, cuongDo: 1.15 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.02, tocDo: 2.0 });

  const tinh = taoNhom(T, toan);
  // 4 chan cao manh + lua co chan + mong vang
  for (const [x, z] of [[-0.15, 0.26], [0.15, 0.26], [-0.15, -0.28], [0.15, -0.28]]) {
    taoKhoi(T, new T.CylinderGeometry(0.06, 0.044, 0.46, 8), vlThan, { x, y: 0.3, z, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.048, 0.054, 0.075, 8), vlVang, { x, y: 0.038, z, cha: tinh });
    // Lua chay quanh co chan
    for (let k = -1; k <= 1; k += 2) {
      taoKhoi(T, giotLuaHinh(T, 0.042, 0.16, 6), vlLuaCam, { x: x + k * 0.035, y: 0.06, z: z - 0.035, rx: -0.4, rz: -k * 0.35, cha: tinh }).castShadow = false;
    }
  }
  // Than chien ma + co cao vung
  thanNgang(T, tinh, [[0, -0.4], [0.18, -0.35], [0.25, -0.15], [0.24, 0.1], [0.26, 0.28], [0.17, 0.41], [0, 0.45]],
    vlThan, { y: 0.64, sy: 0.95 });
  taoKhoi(T, hinhOng(T, [[0, 0.72, 0.28], [0, 0.92, 0.38], [0, 1.1, 0.4]], (t) => 0.145 - t * 0.035, 10), vlThan, { cha: tinh });
  // Giap vai + giap nguc vang kim + yen chien
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), vlVang,
      { x: ben * 0.2, y: 0.7, z: 0.22, rz: -ben * 1.12, sx: 0.72, sy: 0.55, sz: 0.9, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.155, 0.022, 6, 18), vlVang, { y: 0.84, z: 0.32, rx: 1.05, cha: tinh });
  const vlYenNgua = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 24, w, 24);
    }),
    roughness: 0.4,
    metalness: 0.2,
  });
  boVL.ds.push(vlYenNgua);
  taoKhoi(T, new T.CylinderGeometry(0.252, 0.252, 0.28, 14, 1, false, -1.05, 2.1), vlYenNgua,
    { y: 0.67, z: -0.02, rz: Math.PI / 2, ry: Math.PI / 2, cha: tinh });
  // Bom lua chay ruc doc va xoe 2 ben co cho thay ro o goc nhin cheo
  for (let i = 0; i < 5; i++) {
    const yB = 1.1 - i * 0.095;
    const zB = 0.27 - i * 0.035;
    taoKhoi(T, giotLuaHinh(T, 0.076 - i * 0.004, 0.28 - i * 0.015, 6), i % 2 === 0 ? vlLuaCam : vlLuaVang,
      { y: yB, z: zB, rx: -0.95, cha: tinh }).castShadow = false;
    if (i < 4) {
      for (const ben of [-1, 1]) {
        taoKhoi(T, giotLuaHinh(T, 0.056, 0.22, 6), vlLuaCam,
          { x: ben * 0.08, y: yB - 0.02, z: zB, rx: -0.75, rz: -ben * 0.55, cha: tinh }).castShadow = false;
      }
    }
  }
  gopTheoVatLieu(tinh);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.055, 1), boVL.vlSang(M.sang, 1.5), { y: 0.72, z: 0.44, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 1.0, den: 2.5, tocDo: 2.4 });

  // Dau chien ma + giap dau vang + sung lua
  const dau = taoNhom(T, toan, 0, 1.16, 0.44);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.18, 14, 12), vlThan, { sx: 0.94, sy: 0.98, sz: 1.18, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.125, 12, 8), vlKem, { y: -0.06, z: 0.17, sx: 0.92, sy: 0.76, sz: 1.12, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.015, 6, 6), boVL.vl(M.nau), { x: ben * 0.038, y: -0.02, z: 0.295, cha: dauTinh });
  }
  // Giap mat vang tren song mui + sung lua vang cong nhe
  taoKhoi(T, new T.CylinderGeometry(0.032, 0.045, 0.2, 8), vlVang, { y: 0.05, z: 0.16, rx: 1.2, cha: dauTinh });
  taoKhoi(T, hinhOng(T, [[0, 0.12, 0.12], [0, 0.22, 0.16], [0, 0.34, 0.12]], (t) => 0.034 * (1 - t * 0.8), 8), vlVang, { cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.11, 0.13, -0.04);
    taoKhoi(T, longVu(T, 0.15, 0.075, 0.025), vlThan, { rz: -ben * 0.25, rx: 0.18, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.15, tocDo: 3.0, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.09, xoayY: 0.45 });
  mat.position.set(0, 0.035, 0.155);
  dau.add(mat);
  themChopMat(dsDong, mat);

  cumLua(T, dau, boVL, dsDong, { r: 0.062, cao: 0.22, y: 0.16, z: 0.0, rx: -0.35, tocDo: 3.1 });

  // Duoi lua lon tung bay
  const duoi = taoNhom(T, toan, 0, 0.72, -0.42);
  cumLua(T, duoi, boVL, dsDong, { r: 0.115, cao: 0.42, rx: -1.1, tocDo: 3.3 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.32, tocDo: 3.6 });

  vongDatGop(T, goc, boVL, dsDong, { r: 0.74, mau: M.cam });
  themHatSang(T, goc, boVL, dsDong, { soHat: 10, rVong: 0.76, yTu: 0.2, yDen: 1.52, mau: M.sang, kichThuoc: 0.032 });
}

// A-1: Chimera — su tu lua oai phong bom lon, dau de nho xinh tren lung, duoi ran mat cute, vien sang + hao quang 1 lop
function dungChimera(T, goc, boVL, dsDong) {
  const M = { long: 0xdc2626, cam: 0xf97316, vang: 0xfbbf24, kem: 0xfef3c7, sang: 0xfef08a, nau: 0x451a03, de: 0xfff5eb, ran: 0xbe123c };
  const vlThan = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#881337");
      g.addColorStop(0.5, "#dc2626");
      g.addColorStop(1, "#f97316");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(253, 224, 71, 0.45)";
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(28 + i * 48, 35);
        ctx.bezierCurveTo(50 + i * 48, 95, 10 + i * 48, 160, 28 + i * 48, 225);
        ctx.stroke();
      }
    }),
    roughness: 0.48,
    metalness: 0.12,
  });
  boVL.ds.push(vlThan);
  const vlKem = boVL.vl(M.kem, { nham: 0.68 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.2 });
  const vlDe = boVL.vl(M.de, { nham: 0.72 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.02, tocDo: 1.9 });

  // Than chinh giu rieng de gan vienSang theo he lua
  const thanChinh = thanNgang(T, toan, [[0, -0.48], [0.23, -0.42], [0.32, -0.16], [0.34, 0.12], [0.32, 0.34], [0.2, 0.47], [0, 0.52]],
    vlThan, { y: 0.7, sy: 0.96 });
  toan.add(vienSang(T, thanChinh, M.cam, 0.045));

  const tinh = taoNhom(T, toan);
  for (const [x, z] of [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.32], [0.2, -0.32]]) {
    taoKhoi(T, new T.CylinderGeometry(0.1, 0.082, 0.44, 10), vlThan, { x, y: 0.26, z, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.1, 10, 8), vlKem, { x, y: 0.05, z: z + 0.03, sy: 0.55, sz: 1.25, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.095, 0.102, 0.09, 10), vlVang, { x, y: 0.14, z, cha: tinh });
  }
  taoKhoi(T, new T.SphereGeometry(0.28, 12, 10), vlKem, { y: 0.68, z: 0.28, sx: 0.94, sy: 1.05, sz: 0.7, cha: tinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), vlVang,
      { x: ben * 0.29, y: 0.85, z: 0.28, rz: -ben * 1.05, sx: 0.8, sy: 0.62, sz: 0.95, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.25, 0.03, 6, 18), vlVang, { y: 0.92, z: 0.28, rx: 1.15, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.072, 1), boVL.vlSang(M.sang, 1.5), { y: 0.76, z: 0.52, sz: 0.65, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 1.0, den: 2.5, tocDo: 2.3 });

  // Dau su tu chinh + bom lua 2 tang lon + mat cute
  const dauSuTu = taoNhom(T, toan, 0, 1.22, 0.44);
  dsDong.push({ kieu: "vayX", doiTuong: dauSuTu, bienDo: 0.045, tocDo: 1.4 });
  const dauTinh = taoNhom(T, dauSuTu);
  taoKhoi(T, new T.SphereGeometry(0.26, 14, 10), vlThan, { sx: 1.04, sy: 0.96, sz: 1.06, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.15, 10, 8), vlKem, { y: -0.08, z: 0.21, sx: 1.15, sy: 0.72, sz: 0.78, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.04, 8, 6), boVL.vl(M.nau), { y: -0.04, z: 0.325, sx: 1.35, sy: 0.8, cha: dauTinh });
  taoKhoi(T, new T.TorusGeometry(0.13, 0.018, 6, 14), vlVang, { y: 0.2, z: 0.06, rx: 1.25, cha: dauTinh });
  const vlBomDo = boVL.vl(M.long, { nham: 0.35, phatSang: M.long, cuongDo: 0.6 });
  const vlBomCam = boVL.vl(M.cam, { nham: 0.28, phatSang: 0xea580c, cuongDo: 0.95 });
  const vlBomVang = boVL.vl(M.vang, { nham: 0.24, phatSang: M.vang, cuongDo: 1.15 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    taoKhoi(T, giotLuaHinh(T, 0.1, 0.38, 6), vlBomDo, {
      x: Math.sin(a) * 0.26, y: Math.cos(a) * 0.26, z: -0.07, rz: -a, rx: -0.22, cha: dauTinh,
    }).castShadow = false;
    taoKhoi(T, giotLuaHinh(T, 0.075, 0.28, 6), i % 2 === 0 ? vlBomCam : vlBomVang, {
      x: Math.sin(a + 0.26) * 0.23, y: Math.cos(a + 0.26) * 0.23, z: 0.01, rz: -(a + 0.26), rx: -0.12, cha: dauTinh,
    }).castShadow = false;
  }
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dauSuTu, ben * 0.18, 0.2, 0.04);
    taoKhoi(T, new T.SphereGeometry(0.065, 8, 6), vlThan, { sz: 0.55, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.14, tocDo: 2.5, pha: ben });
  }
  const matSuTu = matCute(T, "cute", { kichThuoc: 0.15, khoangCach: 0.11, xoayY: 0.3 });
  matSuTu.position.set(0, 0.04, 0.24);
  dauSuTu.add(matSuTu);
  themChopMat(dsDong, matSuTu);
  cumLua(T, dauSuTu, boVL, dsDong, { r: 0.085, cao: 0.3, y: 0.31, z: 0.0, tocDo: 2.9 });

  // Dau de nho xinh moc tren lung (+X, lui sau de tach khoi bom su tu)
  const dauDe = taoNhom(T, toan, 0.25, 0.9, -0.18);
  dauDe.rotation.y = 0.62;
  dsDong.push({ kieu: "vayZ", doiTuong: dauDe, bienDo: 0.08, tocDo: 2.2, pha: 1.1 });
  const deTinh = taoNhom(T, dauDe);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0.02, 0.14, 0.02], [0.03, 0.28, 0.05]], (t) => 0.082 - t * 0.025, 8), vlDe, { cha: deTinh });
  taoKhoi(T, new T.SphereGeometry(0.115, 10, 8), vlDe, { x: 0.03, y: 0.32, z: 0.07, sx: 0.9, sy: 0.95, sz: 1.18, cha: deTinh });
  taoKhoi(T, new T.SphereGeometry(0.032, 6, 6), vlDe, { x: 0.03, y: 0.21, z: 0.15, sx: 0.5, sy: 1.3, sz: 0.6, cha: deTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[0.03 + ben * 0.05, 0.39, 0.04], [0.03 + ben * 0.09, 0.49, -0.01], [0.03 + ben * 0.11, 0.54, -0.08]],
      (t) => 0.024 * (1 - t * 0.65), 6), vlVang, { cha: deTinh });
  }
  gopTheoVatLieu(deTinh);
  const matDe = matCute(T, "cute", { kichThuoc: 0.072, khoangCach: 0.056, xoayY: 0.38, maHong: false });
  matDe.position.set(0.03, 0.34, 0.18);
  dauDe.add(matDe);
  themChopMat(dsDong, matDe, 3.8);

  // Duoi ran mat cute uon cao ve phia +X/-Z de tach han khoi dau de va bom su tu
  const duoiRan = taoNhom(T, toan, -0.02, 0.72, -0.46);
  const dauRanTinh = taoNhom(T, duoiRan);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0.04, 0.14, -0.22], [0.06, 0.42, -0.34], [0.02, 0.72, -0.28]],
    (t) => 0.062 * (1 - t * 0.35), 8), boVL.vl(M.ran, { nham: 0.48 }), { cha: dauRanTinh });
  const dauRan = taoNhom(T, dauRanTinh, 0.02, 0.75, -0.26);
  dauRan.rotation.y = 0.72;
  taoKhoi(T, new T.SphereGeometry(0.11, 10, 8), boVL.vl(M.ran, { nham: 0.48 }), { sx: 1.05, sy: 0.9, sz: 1.15, cha: dauRan });
  gopTheoVatLieu(dauRanTinh);
  const matRan = matCute(T, "cute", { kichThuoc: 0.075, khoangCach: 0.056, xoayY: 0.34, maHong: false });
  matRan.position.set(0, 0.02, 0.11);
  dauRan.add(matRan);
  themChopMat(dsDong, matRan, 3.2);
  cumLua(T, dauRan, boVL, dsDong, { r: 0.036, cao: 0.12, y: 0.09, z: -0.02, phu: false, tocDo: 3.3 });
  dsDong.push({ kieu: "vayY", doiTuong: duoiRan, bienDo: 0.24, tocDo: 2.8 });

  haoQuangGop(T, toan, boVL, dsDong, { y: 1.15, z: -0.32, r: 0.74, mau: 0xfdba74, mauPhu: M.cam, nhieuLop: false });
  vongDatGop(T, goc, boVL, dsDong, { r: 0.86, mau: M.cam });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 0.88, yTu: 0.25, yDen: 1.85, mau: M.sang, kichThuoc: 0.034 });
}

// A-2: Hoa Long — rong lua phuong Tay 4 chan oai ve co canh doi lua 2 tang, co chu S, bung kem co vach
function dungHoaLong(T, goc, boVL, dsDong) {
  const M = { do: 0xdc2626, sam: 0x9f1239, cam: 0xf97316, vang: 0xfbbf24, kem: 0xfef3c7, sang: 0xfef08a, nau: 0x451a03 };
  const vlVay = new T.MeshStandardMaterial({
    map: texHoaVan(T, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#881337");
      g.addColorStop(0.5, "#dc2626");
      g.addColorStop(1, "#f97316");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
      ctx.lineWidth = 2.5;
      for (let hang = 0; hang < 10; hang++) {
        for (let cot = 0; cot < 10; cot++) {
          ctx.beginPath();
          ctx.arc(cot * 28 + (hang % 2) * 14, 18 + hang * 24, 12, Math.PI * 0.1, Math.PI * 0.9);
          ctx.stroke();
        }
      }
    }),
    roughness: 0.45,
    metalness: 0.16,
  });
  boVL.ds.push(vlVay);
  const vlKem = boVL.vl(M.kem, { nham: 0.62 });
  const vlBung = new T.MeshStandardMaterial({
    map: texHoaVan(
      T,
      (ctx, w, h) => {
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#d97706";
        for (let y = 16; y < h; y += 26) {
          ctx.fillRect(0, y, w, 5);
        }
      },
      128,
      128,
    ),
    roughness: 0.58,
  });
  boVL.ds.push(vlBung);
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.82, nham: 0.22 });

  const toan = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: toan, bienDo: 0.02, tocDo: 1.8 });

  // Than nam ngang, nguc cao hon hong mot chut (rx = pi/2 - 0.15)
  const thanChinh = taoKhoi(
    T,
    hinhXoay(T, [[0, 0], [0.22, 0.08], [0.28, 0.24], [0.25, 0.48], [0.3, 0.7], [0.26, 0.86], [0.16, 0.96], [0, 1.0]], 14),
    vlVay,
    { y: 0.48, z: -0.46, rx: Math.PI / 2 - 0.15, cha: toan },
  );
  toan.add(vienSang(T, thanChinh, M.cam, 0.045));

  const tinh = taoNhom(T, toan);
  // 4 chan: vai/dui -> khuyu/goi -> co chan -> ban chan kem 3 mong vang cham dat y=0
  for (const ben of [-1, 1]) {
    // Chan truoc: vai -> khuyu -> co tay -> ban chan
    taoKhoi(T, new T.SphereGeometry(0.115, 8, 6), vlVay, { x: ben * 0.25, y: 0.56, z: 0.26, cha: tinh });
    taoKhoi(
      T,
      hinhOng(T, [[ben * 0.25, 0.56, 0.26], [ben * 0.3, 0.34, 0.17], [ben * 0.27, 0.06, 0.3]], (t) => 0.092 - t * 0.028, 8),
      vlVay,
      { cha: tinh },
    );
    taoKhoi(T, new T.SphereGeometry(0.075, 8, 6), vlVay, { x: ben * 0.27, y: 0.06, z: 0.3, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.095, 8, 6), vlKem, { x: ben * 0.27, y: 0.043, z: 0.34, sx: 1.05, sy: 0.45, sz: 1.3, cha: tinh });
    for (let k = -1; k <= 1; k++) {
      taoKhoi(T, new T.ConeGeometry(0.018, 0.072, 5), vlVang, {
        x: ben * 0.27 + k * 0.038,
        y: 0.028,
        z: 0.455 - Math.abs(k) * 0.012,
        rx: Math.PI / 2 + 0.12,
        ry: k * 0.18,
        cha: tinh,
      });
    }

    // Chan sau: dui -> goi -> khuyu sau -> co chan -> ban chan
    taoKhoi(T, new T.SphereGeometry(0.135, 8, 6), vlVay, { x: ben * 0.24, y: 0.5, z: -0.24, sx: 0.9, sy: 1.15, sz: 1.2, cha: tinh });
    taoKhoi(
      T,
      hinhOng(
        T,
        [[ben * 0.24, 0.5, -0.24], [ben * 0.29, 0.32, -0.11], [ben * 0.27, 0.18, -0.29], [ben * 0.26, 0.06, -0.23]],
        (t) => 0.105 - t * 0.042,
        8,
      ),
      vlVay,
      { cha: tinh },
    );
    taoKhoi(T, new T.SphereGeometry(0.072, 8, 6), vlVay, { x: ben * 0.26, y: 0.06, z: -0.23, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.095, 8, 6), vlKem, { x: ben * 0.26, y: 0.043, z: -0.19, sx: 1.05, sy: 0.45, sz: 1.3, cha: tinh });
    for (let k = -1; k <= 1; k++) {
      taoKhoi(T, new T.ConeGeometry(0.018, 0.072, 5), vlVang, {
        x: ben * 0.26 + k * 0.038,
        y: 0.028,
        z: -0.075 - Math.abs(k) * 0.012,
        rx: Math.PI / 2 + 0.12,
        ry: k * 0.18,
        cha: tinh,
      });
    }
  }

  // Bung kem co vach doc theo bung ngang va len co
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const r = 0.155 + Math.sin(t * Math.PI) * 0.035;
    taoKhoi(T, new T.SphereGeometry(r, 8, 6), vlBung, {
      y: 0.29 + t * 0.06,
      z: -0.21 + t * 0.56,
      sx: 1.05,
      sy: 0.42,
      sz: 0.85,
      cha: tinh,
    });
  }
  // Co cong chu S nang dau len cao + vay kem co vach truoc co
  taoKhoi(
    T,
    hinhOng(T, [[0, 0.58, 0.36], [0, 0.76, 0.53], [0, 1.01, 0.47], [0, 1.24, 0.54], [0, 1.36, 0.6]], (t) => 0.165 - t * 0.058, 10),
    vlVay,
    { cha: tinh },
  );
  const vayCo = [
    [0.73, 0.62, 0.115, -0.45],
    [0.9, 0.61, 0.105, 0.15],
    [1.07, 0.59, 0.096, -0.15],
    [1.22, 0.63, 0.088, -0.35],
  ];
  for (const [yc, zc, rc, rxc] of vayCo) {
    taoKhoi(T, new T.SphereGeometry(rc, 8, 6), vlBung, { y: yc, z: zc, rx: rxc, sx: 0.92, sy: 0.52, sz: 0.58, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.148, 0.022, 6, 16), vlVang, { y: 0.76, z: 0.51, rx: 1.2, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.068, 1), boVL.vlSang(M.sang, 1.5), { y: 0.62, z: 0.6, sz: 0.65, cha: toan });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 1.0, den: 2.5, tocDo: 2.3 });

  const dau = taoNhom(T, toan, 0, 1.38, 0.62);
  dau.scale.setScalar(1.06);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.4 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.21, 12, 9), vlVay, { sx: 1.0, sy: 0.95, sz: 1.14, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.145, 10, 8), vlVay, { y: -0.04, z: 0.2, sx: 0.92, sy: 0.72, sz: 1.05, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.125, 10, 8), vlKem, { y: -0.08, z: 0.2, sx: 0.95, sy: 0.45, sz: 1.0, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.018, 6, 6), boVL.vl(M.nau), { x: ben * 0.045, y: -0.01, z: 0.33, cha: dauTinh });
    taoKhoi(
      T,
      hinhOng(T, [[ben * 0.1, 0.13, -0.02], [ben * 0.18, 0.26, -0.1], [ben * 0.2, 0.4, -0.22]], (t) => 0.042 * (1 - t * 0.78), 8),
      vlVang,
      { cha: dauTinh },
    );
  }
  gopTheoVatLieu(dauTinh);

  const mat = matCute(T, "cute", { kichThuoc: 0.135, khoangCach: 0.105, xoayY: 0.42 });
  mat.position.set(0, 0.04, 0.195);
  dau.add(mat);
  themChopMat(dsDong, mat);
  cumLua(T, dau, boVL, dsDong, { r: 0.068, cao: 0.22, y: 0.18, z: -0.02, rx: -0.25, tocDo: 3.0 });

  function hinhCanhRong(ben, tiLe) {
    const sh = new T.Shape();
    sh.moveTo(0, 0);
    sh.quadraticCurveTo(ben * 0.52 * tiLe, 0.82 * tiLe, ben * 1.06 * tiLe, 0.76 * tiLe);
    sh.quadraticCurveTo(ben * 0.84 * tiLe, 0.3 * tiLe, ben * 0.78 * tiLe, -0.04 * tiLe);
    sh.quadraticCurveTo(ben * 0.55 * tiLe, 0.18 * tiLe, ben * 0.44 * tiLe, -0.12 * tiLe);
    sh.quadraticCurveTo(ben * 0.22 * tiLe, 0.12 * tiLe, 0, -0.12 * tiLe);
    sh.closePath();
    return new T.ShapeGeometry(sh, 6);
  }
  const vlMangCam = boVL.vl(M.cam, { haiMat: true, nham: 0.35, phatSang: M.cam, cuongDo: 0.55 });
  const vlMangDo = boVL.vl(M.do, { haiMat: true, nham: 0.4, phatSang: M.sam, cuongDo: 0.3 });
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, toan, ben * 0.14, 0.84, 0.14);
    canh.rotation.y = ben * 0.35;
    taoKhoi(T, hinhCanhRong(ben, 1.2), vlMangDo, { z: -0.02, cha: canh });
    taoKhoi(T, hinhCanhRong(ben, 0.86), vlMangCam, { z: 0.01, cha: canh });
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [ben * 0.56, 0.68, 0], [ben * 1.24, 0.89, 0]], (t) => 0.036 * (1 - t * 0.6), 6), vlVang, { cha: canh });
    taoKhoi(T, hinhOng(T, [[ben * 0.56, 0.68, 0], [ben * 0.76, 0.34, 0], [ben * 0.92, -0.03, 0]], (t) => 0.02 * (1 - t * 0.6), 5), vlVang, { cha: canh });
    taoKhoi(T, hinhOng(T, [[ben * 0.56, 0.68, 0], [ben * 0.55, 0.26, 0], [ben * 0.52, -0.12, 0]], (t) => 0.018 * (1 - t * 0.6), 5), vlVang, { cha: canh });
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, bienDo: 0.18, tocDo: 2.1, pha: ben > 0 ? 0 : Math.PI });
  }

  const duoi = taoNhom(T, toan, 0, 0.48, -0.36);
  taoKhoi(
    T,
    hinhOng(T, [[0, 0, 0], [-0.08, -0.06, -0.3], [-0.24, 0.06, -0.58], [-0.34, 0.34, -0.76]], (t) => 0.13 * (1 - t * 0.68), 8),
    vlVay,
    { cha: duoi },
  );
  cumLua(T, duoi, boVL, dsDong, { r: 0.11, cao: 0.36, x: -0.34, y: 0.34, z: -0.76, rx: -0.15, rz: 0.2, tocDo: 3.1 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.22, tocDo: 2.6 });

  haoQuangGop(T, toan, boVL, dsDong, { y: 1.08, z: -0.32, r: 0.8, mau: M.sang, mauPhu: M.cam, nhieuLop: false });
  vongDatGop(T, goc, boVL, dsDong, { r: 0.92, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 0.95, yTu: 0.25, yDen: 1.85, mau: M.sang, kichThuoc: 0.034 });
}

export const THU_LUA = [
  { ma: "lua-D-1", ten: "Gà Con Lửa", hang: "D", nt: "lua", dung: dungGaConLua },
  { ma: "lua-D-2", ten: "Rắn Tỵ", hang: "D", nt: "lua", dung: dungRanTy },
  { ma: "lua-D-3", ten: "Cừu Bạch Dương", hang: "D", nt: "lua", dung: dungCuuBachDuong },
  { ma: "lua-D-4", ten: "Kỳ Nhông Lửa", hang: "D", nt: "lua", dung: dungKyNhongLua },
  { ma: "lua-C-1", ten: "Ngựa Ngọ", hang: "C", nt: "lua", dung: dungNguaNgo },
  { ma: "lua-C-2", ten: "Sư Tử Con", hang: "C", nt: "lua", dung: dungSuTuCon },
  { ma: "lua-C-3", ten: "Gà Trống Lửa", hang: "C", nt: "lua", dung: dungGaTrongLua },
  { ma: "lua-B-1", ten: "Sư Tử Lửa", hang: "B", nt: "lua", dung: dungSuTuLua },
  { ma: "lua-B-2", ten: "Ngựa Lửa Bờm Cháy", hang: "B", nt: "lua", dung: dungNguaLuaBomChay },
  { ma: "lua-A-1", ten: "Chimera", hang: "A", nt: "lua", dung: dungChimera },
  { ma: "lua-A-2", ten: "Hoả Long", hang: "A", nt: "lua", dung: dungHoaLong },
];
