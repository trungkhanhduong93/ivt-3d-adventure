// Than thu he Dat (11 con: D-1, D-3, D-4, C-1, C-2, C-3, B-2, A-1, A-2, S-1, trum-IVT)
import {
  taoKhoi, taoNhom, themHaoQuang, themHatSang,
  hinhXoay, hinhOng, longVu, matCute, vienSang, gopTheoVatLieu,
} from "../mau-chung.js";
import { matThanThanh, thanNgang, vongDat } from "./mau-thu.js";

// Gan hieu ung chop mat cho matCute hoac matThanThanh (pha tranh luc chup anh t~0..3)
function ganChopMat(dsDong, mat, pha = 1.1) {
  const ds = mat.userData?.doiMat?.length ? mat.userData.doiMat : mat.children;
  ds.forEach((m) => dsDong.push({ kieu: "chopMat", doiTuong: m, sy0: 1, chuKy: 5.0, pha }));
}

// Vong dat da gop theo vat lieu de giam luot ve (tu 8 xuong 3)
function taoVongDat(T, goc, boVL, dsDong, tuyChon) {
  const n = vongDat(T, goc, boVL, dsDong, tuyChon);
  gopTheoVatLieu(n);
  return n;
}

// Hao quang da gop vong xoay de khong ton 20-40 luot ve
function taoHaoQuang(T, cha, boVL, dsDong, tuyChon) {
  const truoc = cha.children.length;
  themHaoQuang(T, cha, boVL, dsDong, tuyChon);
  for (let i = truoc; i < cha.children.length; i++) {
    const c = cha.children[i];
    if (c.isGroup) gopTheoVatLieu(c);
  }
}

// 4 chan tru co mong/de o y = 0
function taoBonChan(T, cha, vlThan, vlDe, dsChan, rTren, rDuoi, cao, caoDe) {
  const gOng = new T.CylinderGeometry(rTren, rDuoi, cao, 10);
  const gDe = new T.CylinderGeometry(rDuoi * 1.04, rDuoi * 1.12, caoDe, 10);
  for (const [x, z] of dsChan) {
    taoKhoi(T, gOng, vlThan, { x, y: caoDe + cao * 0.45, z, cha });
    taoKhoi(T, gDe, vlDe, { x, y: caoDe * 0.5, z, cha });
  }
}

// Mam 2 la non co cuong
function taoMamLa(T, cha, vlLa, vlCuong, dsDong, { x = 0, y = 0, z = 0, tiLe = 1 } = {}) {
  const mam = taoNhom(T, cha, x, y, z);
  mam.scale.setScalar(tiLe);
  taoKhoi(T, new T.CylinderGeometry(0.008, 0.012, 0.07, 6), vlCuong, { y: 0.03, cha: mam });
  const gLa = longVu(T, 0.15, 0.085, 0.025);
  for (const ben of [-1, 1]) {
    taoKhoi(T, gLa, vlLa, { y: 0.055, rz: ben * 0.72, rx: 0.2, cha: mam });
  }
  gopTheoVatLieu(mam);
  if (dsDong) dsDong.push({ kieu: "vayZ", doiTuong: mam, bienDo: 0.18, tocDo: 2.5 });
  return mam;
}

// Texture hoa van than thu bang canvas (gradient + hoa van net ve)
function taoTexHoaVan(T, boVL, mauNen1, mauNen2, veThem, { nham = 0.72, kimLoai = 0.08 } = {}) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, mauNen1);
  g.addColorStop(1, mauNen2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  veThem(ctx);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const vl = new T.MeshStandardMaterial({ map: tex, roughness: nham, metalness: kimLoai });
  boVL.ds.push(vl);
  return vl;
}

// D-1: De Mui con - long kem am, sung cong ngan co chop ngoc phat sang, chuong vang, mam la
function dungDeMuiCon(T, goc, boVL, dsDong) {
  const M = { long: 0xfff3d6, kem: 0xfef9ec, nau: 0x9a5b2c, sung: 0xf5d08a, la: 0x65a30d, ngoc: 0x34d399, vang: 0xfbbf24 };
  const vlLong = boVL.vl(M.long, { nham: 0.86 });
  const vlKem = boVL.vl(M.kem, { nham: 0.85 });
  const vlNau = boVL.vl(M.nau, { nham: 0.72 });
  const vlLa = boVL.vl(M.la, { nham: 0.55, haiMat: true });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.72, nham: 0.25 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.028, tocDo: 2.5 });

  const tinh = taoNhom(T, than);
  thanNgang(T, tinh, [[0, -0.25], [0.12, -0.22], [0.175, -0.1], [0.185, 0.04], [0.165, 0.17], [0.1, 0.23], [0, 0.26]],
    vlLong, { y: 0.37, sy: 0.95 });
  taoKhoi(T, new T.SphereGeometry(0.13, 14, 10), vlKem, { y: 0.34, z: 0.16, sx: 1.05, sy: 1.1, sz: 0.75, cha: tinh });
  taoBonChan(T, tinh, vlLong, vlNau, [[-0.095, 0.14], [0.095, 0.14], [-0.095, -0.14], [0.095, -0.14]], 0.052, 0.045, 0.22, 0.06);
  taoKhoi(T, new T.TorusGeometry(0.125, 0.022, 8, 22), vlLa, { y: 0.52, z: 0.17, rx: 1.2, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.045, 12, 8), vlVang, { y: 0.42, z: 0.285, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngocCo = taoKhoi(T, new T.OctahedronGeometry(0.032, 0), boVL.vlSang(M.ngoc, 1.4), { y: 0.46, z: 0.315, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocCo, tu: 0.9, den: 2.2, tocDo: 2.4 });

  const duoi = taoNhom(T, than, 0, 0.44, -0.23);
  taoKhoi(T, new T.SphereGeometry(0.055, 10, 8), vlKem, { y: 0.04, z: -0.04, sx: 0.85, sy: 1.3, sz: 0.85, rx: -0.5, cha: duoi });
  taoKhoi(T, longVu(T, 0.12, 0.065, 0.02), vlLa, { y: 0.08, z: -0.06, rx: -0.9, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.45, tocDo: 5.5 });

  const dau = taoNhom(T, than, 0, 0.67, 0.2);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 1.6 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.21, 20, 14), vlLong, { sx: 1.02, sy: 0.96, sz: 1.04, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.11, 14, 10), vlKem, { y: -0.06, z: 0.17, sx: 1.05, sy: 0.78, sz: 0.85, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), boVL.vl(0xf472b6), { y: -0.03, z: 0.255, sx: 1.2, sy: 0.7, cha: dauTinh });
  taoKhoi(T, new T.ConeGeometry(0.036, 0.085, 8), vlKem, { y: -0.15, z: 0.195, rx: Math.PI - 0.25, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.16, 0.02], [ben * 0.13, 0.26, -0.02], [ben * 0.16, 0.31, -0.11]],
      (t) => 0.042 * (1 - t * 0.72), 8), boVL.vl(M.sung, { nham: 0.42 }), { cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  // Gop 2 chop sung sang thanh 1 nhom de giam luot ve ma van nhipSang dong bo
  const chopNhom = taoNhom(T, dau);
  const vlChop = boVL.vlSang(M.ngoc, 1.3);
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.OctahedronGeometry(0.025, 0), vlChop, { x: ben * 0.16, y: 0.31, z: -0.11, cha: chopNhom });
    const tai = taoNhom(T, dau, ben * 0.18, 0.05, -0.01);
    taoKhoi(T, new T.SphereGeometry(0.09, 10, 8), vlNau, { x: ben * 0.05, y: -0.03, sx: 1.0, sy: 0.38, sz: 0.45, rz: -ben * 0.35, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.16, tocDo: 3.0, pha: ben });
  }
  gopTheoVatLieu(chopNhom);
  dsDong.push({ kieu: "nhipSang", doiTuong: chopNhom.children[0], tu: 0.8, den: 2.0, tocDo: 2.2 });

  taoMamLa(T, dau, vlLa, vlLa, dsDong, { y: 0.19, z: 0.03, tiLe: 1.05 });

  const mat = matCute(T, "cute", { kichThuoc: 0.13, khoangCach: 0.092, xoayY: 0.32 });
  mat.position.set(0, 0.04, 0.21);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoVongDat(T, goc, boVL, dsDong, { r: 0.46, mau: M.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.52, yTu: 0.16, yDen: 0.92, mau: 0x84cc16, kichThuoc: 0.028 });
}

// D-3: Soc Ratatoskr - soc Bac Au ngoi dung om hat soi ngoc phat sang, duoi xu lon cong chu S, tai chum long
function dungSocRatatoskr(T, goc, boVL, dsDong) {
  const M = { long: 0xd97736, dam: 0x9a3412, kem: 0xfef3c7, la: 0x65a30d, non: 0x84cc16, ngoc: 0x34d399, vang: 0xfbbf24 };
  const vlLong = boVL.vl(M.long, { nham: 0.8 });
  const vlKem = boVL.vl(M.kem, { nham: 0.82 });
  const vlDam = boVL.vl(M.dam, { nham: 0.78 });
  const vlLa = boVL.vl(M.la, { nham: 0.5, haiMat: true });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03, tocDo: 2.8 });

  const tinh = taoNhom(T, than);
  taoKhoi(T, hinhXoay(T, [[0, 0.05], [0.16, 0.07], [0.21, 0.18], [0.19, 0.32], [0.14, 0.44], [0, 0.52]], 20),
    vlLong, { sz: 0.92, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.14, 14, 10), vlKem, { y: 0.25, z: 0.11, sx: 0.9, sy: 1.25, sz: 0.65, cha: tinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.075, 10, 8), vlLong, { x: ben * 0.11, y: 0.045, z: 0.13, sx: 0.85, sy: 0.55, sz: 1.5, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.052, 10, 8), vlKem, { x: ben * 0.09, y: 0.36, z: 0.17, sx: 0.8, sy: 0.8, sz: 1.2, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.13, 0.02, 8, 20), vlLa, { y: 0.49, z: 0.01, rx: Math.PI / 2, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.068, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), vlDam, { y: 0.37, z: 0.24, rx: -0.2, cha: tinh });
  gopTheoVatLieu(tinh);

  const hatSoi = taoKhoi(T, new T.SphereGeometry(0.062, 14, 10), boVL.vlSang(M.ngoc, 1.35),
    { y: 0.34, z: 0.24, sy: 1.15, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: hatSoi, tu: 0.9, den: 2.3, tocDo: 2.4 });

  const duoi = taoNhom(T, than, 0, 0.14, -0.14);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.18, -0.22], [0, 0.48, -0.28], [0, 0.72, -0.17], [0, 0.79, -0.05]],
    (t) => 0.075 + Math.sin(t * Math.PI) * 0.105, 12), vlLong, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.11, 14, 10), vlKem, { y: 0.78, z: -0.02, sx: 0.85, sy: 1.15, sz: 0.95, rx: 0.55, cha: duoi });
  taoKhoi(T, longVu(T, 0.16, 0.09, 0.03), vlLa, { x: 0.12, y: 0.65, z: -0.2, rz: -0.75, rx: -0.3, cha: duoi });
  taoKhoi(T, longVu(T, 0.14, 0.08, 0.025), boVL.vl(M.non, { nham: 0.5, haiMat: true }), { x: -0.12, y: 0.52, z: -0.25, rz: 0.75, rx: -0.4, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayX", doiTuong: duoi, bienDo: 0.14, tocDo: 3.0 });

  const dau = taoNhom(T, than, 0, 0.63, 0.05);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.07, tocDo: 1.8 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.19, 20, 14), vlLong, { sx: 1.06, sy: 0.94, sz: 0.98, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.085, 10, 8), vlKem, { x: ben * 0.12, y: -0.04, z: 0.11, sx: 1.05, sy: 0.85, sz: 0.7, cha: dauTinh });
    taoKhoi(T, new T.ConeGeometry(0.052, 0.15, 8), vlLong, { x: ben * 0.11, y: 0.21, z: -0.01, rz: -ben * 0.18, cha: dauTinh });
    taoKhoi(T, new T.SphereGeometry(0.034, 8, 6), vlKem, { x: ben * 0.122, y: 0.265, z: -0.01, sy: 1.25, cha: dauTinh });
  }
  taoKhoi(T, new T.SphereGeometry(0.026, 8, 6), boVL.vl(0x451a03), { y: -0.01, z: 0.19, sx: 1.2, cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  const ngocTran = taoKhoi(T, new T.OctahedronGeometry(0.024, 0), boVL.vlSang(M.vang, 1.4), { y: 0.12, z: 0.17, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTran, tu: 0.9, den: 2.2, tocDo: 2.6 });

  const mat = matCute(T, "cute", { kichThuoc: 0.125, khoangCach: 0.092, xoayY: 0.26 });
  mat.position.set(0, 0.035, 0.185);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoVongDat(T, goc, boVL, dsDong, { r: 0.46, mau: M.non });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.54, yTu: 0.18, yDen: 0.96, mau: M.ngoc, kichThuoc: 0.028 });
}

// D-4: Be Dong - be con dong nau am ap, sung nu nho vang dong, mom kem rong, vong co co 4 la & ngoc sang
function dungBeDong(T, goc, boVL, dsDong) {
  const M = { long: 0xb85d2b, dam: 0x6b2f15, kem: 0xfaebd7, dong: 0xf59e0b, la: 0x65a30d, ngoc: 0x34d399 };
  const vlLong = boVL.vl(M.long, { nham: 0.82 });
  const vlDam = boVL.vl(M.dam, { nham: 0.72 });
  const vlKem = boVL.vl(M.kem, { nham: 0.8 });
  const vlDong = boVL.vl(M.dong, { kimLoai: 0.75, nham: 0.26 });
  const vlLa = boVL.vl(M.la, { nham: 0.5, haiMat: true });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.026, tocDo: 2.2 });

  const tinh = taoNhom(T, than);
  thanNgang(T, tinh, [[0, -0.28], [0.14, -0.25], [0.2, -0.12], [0.21, 0.04], [0.19, 0.18], [0.12, 0.26], [0, 0.29]],
    vlLong, { y: 0.37, sx: 0.96 });
  taoKhoi(T, new T.SphereGeometry(0.15, 14, 10), vlKem, { y: 0.31, z: 0.12, sx: 1.05, sy: 0.85, sz: 0.9, cha: tinh });
  taoBonChan(T, tinh, vlLong, vlDam, [[-0.11, 0.16], [0.11, 0.16], [-0.11, -0.17], [0.11, -0.17]], 0.062, 0.055, 0.22, 0.065);
  taoKhoi(T, new T.TorusGeometry(0.15, 0.024, 8, 20), vlLa, { y: 0.51, z: 0.19, rx: 1.22, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.036, 1), boVL.vlSang(M.ngoc, 1.3), { y: 0.43, z: 0.33, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.8, den: 2.1, tocDo: 2.3 });

  const duoi = taoNhom(T, than, 0, 0.45, -0.26);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.1, -0.06], [0, -0.22, -0.05]], 0.018, 6), vlLong, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.042, 10, 8), vlDam, { y: -0.24, z: -0.05, sy: 1.3, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayZ", doiTuong: duoi, bienDo: 0.35, tocDo: 3.4 });

  const dau = taoNhom(T, than, 0, 0.67, 0.27);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.6 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.22, 20, 14), vlLong, { sx: 1.08, sy: 0.95, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.135, 14, 10), vlKem, { y: -0.075, z: 0.18, sx: 1.18, sy: 0.78, sz: 0.75, cha: dauTinh });
  taoKhoi(T, new T.TorusGeometry(0.032, 0.009, 6, 16), vlDong, { y: -0.115, z: 0.27, rx: 0.25, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.018, 8, 6), vlDam, { x: ben * 0.05, y: -0.06, z: 0.275, cha: dauTinh });
    taoKhoi(T, hinhOng(T, [[ben * 0.12, 0.14, 0.02], [ben * 0.19, 0.21, 0.04], [ben * 0.21, 0.28, 0.06]],
      (t) => 0.042 * (1 - t * 0.78), 8), vlDong, { cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.2, 0.05, -0.03);
    taoKhoi(T, new T.SphereGeometry(0.085, 10, 8), vlLong, { x: ben * 0.04, sx: 1.0, sy: 0.42, sz: 0.55, rz: -ben * 0.25, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.16, tocDo: 2.8, pha: ben });
  }

  taoMamLa(T, dau, vlLa, vlLa, dsDong, { y: 0.2, z: 0.02, tiLe: 1.0 });

  const mat = matCute(T, "cute", { kichThuoc: 0.125, khoangCach: 0.095, xoayY: 0.28 });
  mat.position.set(0, 0.05, 0.215);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoVongDat(T, goc, boVL, dsDong, { r: 0.48, mau: M.dong });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.54, yTu: 0.16, yDen: 0.92, mau: M.dong, kichThuoc: 0.028 });
}

// C-1: Trau Suu - trau dat hoa van trong dong tren lung, sung vang khuc rong, yem gam & vong co chuong ngoc
function dungTrauSuu(T, goc, boVL, dsDong) {
  const M = { long: 0x5c4a3e, dam: 0x382c24, kem: 0xead7ba, vang: 0xfbbf24, la: 0x65a30d, ngoc: 0x34d399 };
  const vlDam = boVL.vl(M.dam, { nham: 0.75 });
  const vlKem = boVL.vl(M.kem, { nham: 0.8 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.75, nham: 0.25 });
  const vlLa = boVL.vl(M.la, { nham: 0.55, haiMat: true });
  // Hoa van trong dong / may dat tren lung trau
  const vlHoaVan = taoTexHoaVan(T, boVL, "#4a3b31", "#786252", (ctx) => {
    ctx.strokeStyle = "rgba(251,191,36,0.55)";
    ctx.lineWidth = 4;
    for (let y = 40; y <= 216; y += 58) {
      for (let x = 32; x <= 224; x += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 1.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "rgba(101,163,13,0.45)";
    ctx.fillRect(0, 0, 256, 26);
  }, { nham: 0.76 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.022, tocDo: 1.9 });

  const tinh = taoNhom(T, than);
  thanNgang(T, tinh, [[0, -0.35], [0.18, -0.32], [0.26, -0.18], [0.28, 0.02], [0.29, 0.2], [0.2, 0.32], [0, 0.36]],
    vlHoaVan, { y: 0.49, sx: 0.98 });
  taoKhoi(T, new T.SphereGeometry(0.19, 14, 10), vlKem, { y: 0.42, z: 0.16, sx: 1.05, sy: 0.85, sz: 0.9, cha: tinh });
  taoBonChan(T, tinh, boVL.vl(M.long, { nham: 0.8 }), vlDam, [[-0.14, 0.21], [0.14, 0.21], [-0.14, -0.22], [0.14, -0.22]], 0.075, 0.068, 0.27, 0.07);
  // Phu kien 1: Vong co gam xanh + chuong vang
  taoKhoi(T, new T.TorusGeometry(0.185, 0.028, 8, 22), vlLa, { y: 0.65, z: 0.24, rx: 1.18, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.048, 10, 8), vlVang, { y: 0.51, z: 0.38, cha: tinh });
  // Phu kien 2: Yem lung trang tri vang & vong chan vang
  taoKhoi(T, new T.CylinderGeometry(0.278, 0.278, 0.18, 16, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    vlLa, { y: 0.52, z: -0.02, rz: Math.PI / 2, ry: Math.PI / 2, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.075, 0.015, 6, 14), vlVang, { x: -0.14, y: 0.09, z: 0.21, rx: Math.PI / 2, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.075, 0.015, 6, 14), vlVang, { x: 0.14, y: 0.09, z: 0.21, rx: Math.PI / 2, cha: tinh });
  gopTheoVatLieu(tinh);

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.044, 1), boVL.vlSang(M.ngoc, 1.35), { y: 0.58, z: 0.41, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.2, tocDo: 2.2 });

  const duoi = taoNhom(T, than, 0, 0.58, -0.33);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.14, -0.07], [0, -0.28, -0.06]], 0.02, 6), vlDam, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.048, 10, 8), vlDam, { y: -0.3, z: -0.06, sy: 1.35, cha: duoi });
  taoKhoi(T, longVu(T, 0.14, 0.075, 0.02), vlLa, { y: -0.25, z: -0.09, rx: -2.4, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayZ", doiTuong: duoi, bienDo: 0.3, tocDo: 3.0 });

  const dau = taoNhom(T, than, 0, 0.78, 0.34);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.24, 20, 14), boVL.vl(M.long, { nham: 0.8 }), { sx: 1.08, sy: 0.95, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.145, 14, 10), vlKem, { y: -0.08, z: 0.19, sx: 1.2, sy: 0.78, sz: 0.76, cha: dauTinh });
  taoKhoi(T, new T.TorusGeometry(0.04, 0.011, 6, 16), vlVang, { y: -0.125, z: 0.285, rx: 0.25, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.02, 8, 6), vlDam, { x: ben * 0.055, y: -0.065, z: 0.29, cha: dauTinh });
    // Sung trau cong rong hinh ban nguyet huong ra ngang roi uon vao
    taoKhoi(T, hinhOng(T, [[ben * 0.14, 0.12, 0.0], [ben * 0.32, 0.16, -0.04], [ben * 0.42, 0.28, -0.02], [ben * 0.32, 0.4, 0.08]],
      (t) => 0.055 * (1 - t * 0.82), 10), vlDam, { cha: dauTinh });
    taoKhoi(T, new T.TorusGeometry(0.048, 0.014, 6, 14), vlVang, { x: ben * 0.22, y: 0.14, z: -0.02, ry: Math.PI / 2, rz: ben * 0.2, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.22, 0.04, -0.04);
    taoKhoi(T, new T.SphereGeometry(0.09, 10, 8), vlDam, { x: ben * 0.04, sx: 1.0, sy: 0.4, sz: 0.5, rz: -ben * 0.2, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.14, tocDo: 2.6, pha: ben });
  }

  taoMamLa(T, dau, vlLa, vlLa, dsDong, { y: 0.22, z: 0.02, tiLe: 1.15 });

  const mat = matCute(T, "cute", { kichThuoc: 0.13, khoangCach: 0.1, xoayY: 0.28 });
  mat.position.set(0, 0.05, 0.23);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoVongDat(T, goc, boVL, dsDong, { r: 0.56, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.64, yTu: 0.18, yDen: 1.12, mau: M.vang, kichThuoc: 0.03 });
}

// C-2: De Sam Tanngrisnir - de keo xe than Thor, hoa van sam set, sung dai uon sau, dai da Bac Au + set ngoc sang
function dungDeSam(T, goc, boVL, dsDong) {
  const M = { long: 0xf4e4c1, nau: 0x854d27, vang: 0xfde047, dong: 0xd97706, la: 0x65a30d, ngoc: 0x34d399 };
  const vlNau = boVL.vl(M.nau, { nham: 0.78 });
  const vlLong = boVL.vl(M.long, { nham: 0.84 });
  const vlDong = boVL.vl(M.dong, { kimLoai: 0.72, nham: 0.28 });
  const vlLa = boVL.vl(M.la, { nham: 0.52, haiMat: true });
  const vlHoaVan = taoTexHoaVan(T, boVL, "#d6b98c", "#fef3c7", (ctx) => {
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 5;
    for (let k = 0; k < 4; k++) {
      const x0 = 28 + k * 60;
      ctx.beginPath();
      ctx.moveTo(x0, 30);
      ctx.lineTo(x0 + 18, 95);
      ctx.lineTo(x0 - 6, 130);
      ctx.lineTo(x0 + 16, 210);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(52,211,153,0.65)";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 236, 236);
  }, { nham: 0.78 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.3 });

  const tinh = taoNhom(T, than);
  thanNgang(T, tinh, [[0, -0.32], [0.15, -0.28], [0.21, -0.14], [0.22, 0.04], [0.2, 0.2], [0.13, 0.28], [0, 0.32]],
    vlHoaVan, { y: 0.47, sy: 0.96 });
  taoKhoi(T, new T.SphereGeometry(0.18, 14, 10), vlLong, { y: 0.5, z: 0.2, sx: 1.0, sy: 1.15, sz: 0.85, cha: tinh });
  taoBonChan(T, tinh, vlLong, vlNau, [[-0.12, 0.19], [0.12, 0.19], [-0.12, -0.19], [0.12, -0.19]], 0.06, 0.052, 0.28, 0.07);
  // Phu kien 1: Dai keo xe Bac Au quanh nguc & lung
  taoKhoi(T, new T.TorusGeometry(0.18, 0.026, 8, 22), vlNau, { y: 0.61, z: 0.2, rx: 1.15, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.22, 0.02, 8, 22), vlDong, { y: 0.49, z: 0.02, rx: Math.PI / 2, ry: Math.PI / 2, cha: tinh });
  // Phu kien 2: 2 khuyen vang & la non tren vai
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.TorusGeometry(0.06, 0.014, 6, 14), vlDong, { x: ben * 0.12, y: 0.1, z: 0.19, rx: Math.PI / 2, cha: tinh });
    taoKhoi(T, longVu(T, 0.14, 0.075, 0.025), vlLa, { x: ben * 0.17, y: 0.57, z: 0.12, rz: -ben * 0.8, rx: 0.3, cha: tinh });
  }
  gopTheoVatLieu(tinh);

  // Set ngoc sang o nguc
  const setNguc = taoKhoi(T, new T.OctahedronGeometry(0.048, 0), boVL.vlSang(M.vang, 1.6),
    { y: 0.55, z: 0.36, sy: 1.5, sx: 0.8, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: setNguc, tu: 1.0, den: 2.6, tocDo: 3.2 });

  const duoi = taoNhom(T, than, 0, 0.56, -0.3);
  taoKhoi(T, new T.SphereGeometry(0.06, 10, 8), vlLong, { y: 0.05, z: -0.04, sx: 0.85, sy: 1.3, sz: 0.85, rx: -0.5, cha: duoi });
  taoKhoi(T, longVu(T, 0.14, 0.075, 0.02), vlLa, { y: 0.1, z: -0.06, rx: -0.9, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.42, tocDo: 5.0 });

  const dau = taoNhom(T, than, 0, 0.8, 0.25);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 1.6 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.21, 20, 14), vlLong, { sx: 1.02, sy: 0.96, sz: 1.05, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.115, 14, 10), vlLong, { y: -0.065, z: 0.17, sx: 1.05, sy: 0.78, sz: 0.85, cha: dauTinh });
  taoKhoi(T, new T.ConeGeometry(0.045, 0.13, 8), vlLong, { y: -0.17, z: 0.2, rx: Math.PI - 0.2, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), boVL.vl(0x9a3412), { y: -0.035, z: 0.255, sx: 1.2, sy: 0.7, cha: dauTinh });
  for (const ben of [-1, 1]) {
    // Sung dai uon cong kieu Bac Au + vong vang quanh sung
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.16, 0.02], [ben * 0.14, 0.3, -0.03], [ben * 0.2, 0.39, -0.15], [ben * 0.24, 0.36, -0.29]],
      (t) => 0.046 * (1 - t * 0.78), 10), vlDong, { cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  // Tia set ngoc sang tren 2 dau sung
  const tiaNhom = taoNhom(T, dau);
  const vlTia = boVL.vlSang(M.vang, 1.5);
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.OctahedronGeometry(0.042, 0), vlTia, { x: ben * 0.24, y: 0.37, z: -0.3, sy: 1.6, rx: -0.6, cha: tiaNhom });
    const tai = taoNhom(T, dau, ben * 0.18, 0.04, -0.01);
    taoKhoi(T, new T.SphereGeometry(0.09, 10, 8), vlNau, { x: ben * 0.05, y: -0.03, sx: 1.0, sy: 0.38, sz: 0.45, rz: -ben * 0.35, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.15, tocDo: 2.9, pha: ben });
  }
  gopTheoVatLieu(tiaNhom);
  dsDong.push({ kieu: "nhipSang", doiTuong: tiaNhom.children[0], tu: 1.0, den: 2.5, tocDo: 3.4 });

  const mat = matCute(T, "cute", { kichThuoc: 0.13, khoangCach: 0.095, xoayY: 0.32 });
  mat.position.set(0, 0.04, 0.21);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoVongDat(T, goc, boVL, dsDong, { r: 0.54, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.62, yTu: 0.18, yDen: 1.15, mau: M.vang, kichThuoc: 0.03 });
}

// C-3: Ty Huu Chieu Tai - mum mim 4 chan, dau su tu con, 1 sung vang cong ra sau, bom xoan, 2 canh nho, ngam dong xu vang sang
function dungTyHuu(T, goc, boVL, dsDong) {
  const M = {
    dong: 0xd99b26,
    dongDam: 0xa16207,
    vang: 0xfbbf24,
    kem: 0xfef3c7,
    ngoc: 0x10b981,
    ngocSang: 0x34d399,
    xu: 0xfde047,
    la: 0x65a30d,
  };
  const vlDau = boVL.vl(0xdca02a, { nham: 0.62, kimLoai: 0.22 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.55, nham: 0.32, phatSang: M.dongDam, cuongDo: 0.15 });
  const vlBom = boVL.vl(M.vang, { nham: 0.65, phatSang: M.dong, cuongDo: 0.1 });
  const vlKem = boVL.vl(M.kem, { nham: 0.78 });
  const vlNgoc = boVL.vlSang(M.ngocSang, 1.35);
  const vlLa = boVL.vl(M.la, { nham: 0.5, haiMat: true });
  // Than vang dong diem hoa van may & dong tien ngoc luc bao
  const vlThan = taoTexHoaVan(T, boVL, "#925c0b", "#e3a72f", (ctx) => {
    ctx.strokeStyle = "rgba(16,185,129,0.75)";
    ctx.fillStyle = "rgba(52,211,153,0.38)";
    ctx.lineWidth = 4;
    for (const [cx, cy] of [[56, 72], [184, 72], [120, 148], [62, 210], [194, 210]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeRect(cx - 8, cy - 8, 16, 16);
    }
    ctx.strokeStyle = "rgba(254,243,199,0.55)";
    ctx.lineWidth = 3;
    for (let x = 24; x < 240; x += 54) {
      ctx.beginPath();
      ctx.arc(x, 128, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }, { nham: 0.55, kimLoai: 0.28 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.2 });

  const tinh = taoNhom(T, than);
  // Than mum mim ngang
  thanNgang(T, tinh, [[0, -0.3], [0.16, -0.26], [0.25, -0.12], [0.265, 0.04], [0.25, 0.19], [0.15, 0.27], [0, 0.3]],
    vlThan, { y: 0.42, sx: 1.05, sy: 0.94 });
  taoKhoi(T, new T.SphereGeometry(0.18, 10, 8), vlKem, { y: 0.36, z: 0.14, sx: 1.0, sy: 0.88, sz: 1.08, cha: tinh });

  // 4 chan mum mim + ban chan tron mem cham y = 0
  const dsChan = [[-0.14, 0.16], [0.14, 0.16], [-0.14, -0.16], [0.14, -0.16]];
  taoBonChan(T, tinh, vlThan, vlKem, dsChan, 0.085, 0.075, 0.22, 0.065);
  for (const [cx, cz] of dsChan) {
    taoKhoi(T, new T.SphereGeometry(0.08, 8, 6), vlKem, { x: cx, y: 0.045, z: cz + 0.03, sx: 1.0, sy: 0.65, sz: 1.15, cha: tinh });
  }

  // Phu kien 1: Vong co vang + la ngoc + chuong ngoc luc bao o nguc
  taoKhoi(T, new T.TorusGeometry(0.19, 0.026, 6, 16), vlVang, { y: 0.56, z: 0.19, rx: 1.18, cha: tinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.13, 0.075, 0.02), vlLa, { x: ben * 0.14, y: 0.55, z: 0.3, rz: -ben * 0.75, rx: -0.25, cha: tinh });
  }
  gopTheoVatLieu(tinh);

  // Vien ngoc luc bao tren vong co (chi tiet he Dat phat sang)
  const ngocCo = taoKhoi(T, new T.OctahedronGeometry(0.046, 1), vlNgoc, { y: 0.49, z: 0.36, sz: 0.65, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocCo, tu: 0.9, den: 2.3, tocDo: 2.3 });

  // 2 canh nho tren vai vay nhe, huong cheo len cho ro dang
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, than, ben * 0.24, 0.66, -0.02);
    taoKhoi(T, longVu(T, 0.28, 0.14, 0.035), vlVang, { x: ben * 0.1, y: 0.11, z: -0.03, rz: -ben * 0.78, ry: ben * 0.18, cha: canh });
    taoKhoi(T, longVu(T, 0.2, 0.11, 0.03), vlKem, { x: ben * 0.08, y: 0.04, z: -0.05, rz: -ben * 1.08, ry: ben * 0.15, cha: canh });
    taoKhoi(T, new T.SphereGeometry(0.03, 6, 6), vlNgoc, { x: ben * 0.04, y: 0.02, z: 0.02, cha: canh });
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: 0, bienDo: 0.24, tocDo: 3.4, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi xoan bong ngoan ngoey
  const duoi = taoNhom(T, than, 0, 0.48, -0.27);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.14, -0.12], [0, 0.27, -0.05], [0, 0.25, -0.19], [0, 0.15, -0.17]],
    (t) => 0.052 * (1 - t * 0.35), 8), vlThan, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.095, 10, 8), vlKem, { y: 0.19, z: -0.16, sx: 1.05, sy: 1.05, sz: 1.05, cha: duoi });
  taoKhoi(T, longVu(T, 0.11, 0.06, 0.02), vlLa, { x: 0.05, y: 0.1, z: -0.11, rz: -0.6, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.36, tocDo: 4.0 });

  // Dau to tron kieu su tu con + bom xoan vang + 1 sung vang cong ra sau + ngam dong xu vang
  const dau = taoNhom(T, than, 0, 0.78, 0.25);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.05, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.235, 16, 12), vlDau, { sx: 1.06, sy: 0.96, sz: 0.98, cha: dauTinh });
  // Bom xoan vang mem bao quanh ma va gay su tu con
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rV = 0.235;
    taoKhoi(T, new T.SphereGeometry(0.082, 8, 6), i % 2 ? vlBom : vlKem,
      { x: Math.sin(a) * rV, y: Math.cos(a) * rV * 0.94 + 0.01, z: -0.02, cha: dauTinh });
  }
  // Mom tron mum mim + ma + mui hong
  taoKhoi(T, new T.SphereGeometry(0.115, 10, 8), vlKem, { y: -0.07, z: 0.19, sx: 1.18, sy: 0.76, sz: 0.85, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), boVL.vl(0xf472b6, { nham: 0.4 }), { y: -0.02, z: 0.28, sx: 1.25, sy: 0.75, cha: dauTinh });
  // 2 tai tron de thuong
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.072, 8, 6), vlBom, { x: ben * 0.19, y: 0.18, z: -0.01, sx: 0.9, sy: 1.0, sz: 0.55, rz: -ben * 0.35, cha: dauTinh });
    taoKhoi(T, new T.SphereGeometry(0.042, 6, 6), vlKem, { x: ben * 0.19, y: 0.18, z: 0.02, sx: 0.85, sy: 0.9, sz: 0.4, rz: -ben * 0.35, cha: dauTinh });
  }
  // MOT sung vang cong ra sau (cao ~1.22m)
  taoKhoi(T, hinhOng(T, [[0, 0.15, 0.14], [0, 0.31, 0.06], [0, 0.41, -0.07], [0, 0.44, -0.2]],
    (t) => 0.056 * (1 - t * 0.78), 8), vlVang, { cha: dauTinh });
  taoKhoi(T, new T.TorusGeometry(0.055, 0.014, 6, 12), vlVang, { y: 0.16, z: 0.13, rx: 1.25, cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  // Phu kien 2: Dong xu vang co ngam trong mieng, phat sang nhipSang
  const dongXu = taoNhom(T, dau, 0, -0.11, 0.3);
  dongXu.rotation.set(0.35, 0, 0.1);
  const vlXu = boVL.vl(M.xu, { kimLoai: 0.75, nham: 0.22, phatSang: M.vang, cuongDo: 1.15 });
  const vlLoVuong = boVL.vl(M.dongDam, { nham: 0.6 });
  taoKhoi(T, new T.CylinderGeometry(0.076, 0.076, 0.02, 14), vlXu, { rx: Math.PI / 2, cha: dongXu });
  taoKhoi(T, new T.TorusGeometry(0.074, 0.013, 6, 14), vlXu, { cha: dongXu });
  taoKhoi(T, new T.BoxGeometry(0.04, 0.04, 0.024), vlLoVuong, { cha: dongXu });
  gopTheoVatLieu(dongXu);
  dsDong.push({ kieu: "nhipSang", doiTuong: dongXu.children[0], tu: 0.8, den: 2.0, tocDo: 2.1 });

  const mat = matCute(T, "cute", { kichThuoc: 0.13, khoangCach: 0.105, xoayY: 0.3 });
  mat.position.set(0, 0.035, 0.22);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoVongDat(T, goc, boVL, dsDong, { r: 0.56, mau: M.ngocSang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.64, yTu: 0.18, yDen: 1.18, mau: M.xu, kichThuoc: 0.032 });
}

// B-2: Gau Da - gau to be ve hien lanh, giap da xam phu reu xanh, tinh the ngoc bich moc tren vai & lung
function dungGauDa(T, goc, boVL, dsDong) {
  const M = { long: 0x9c6644, dam: 0x6f452c, kem: 0xf5e1c0, da: 0x78716c, daSang: 0xa8a29e, reu: 0x65a30d, ngoc: 0x34d399, vang: 0xfbbf24 };
  const vlLong = boVL.vl(M.long, { nham: 0.85 });
  const vlKem = boVL.vl(M.kem, { nham: 0.8 });
  const vlDa = boVL.vl(M.da, { nham: 0.9 });
  const vlDaSang = boVL.vl(M.daSang, { nham: 0.86 });
  const vlReu = boVL.vl(M.reu, { nham: 0.72, haiMat: true });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.72, nham: 0.28 });
  const vlNgoc = boVL.vlSang(M.ngoc, 1.4);
  const vlHoaVan = taoTexHoaVan(T, boVL, "#7f5539", "#b08968", (ctx) => {
    ctx.fillStyle = "rgba(101,163,13,0.42)";
    for (const [x, y, r] of [[50, 70, 28], [180, 110, 34], [95, 195, 30], [210, 45, 22]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(52,211,153,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(40, 220);
    ctx.lineTo(128, 140);
    ctx.lineTo(216, 220);
    ctx.stroke();
  }, { nham: 0.82 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.02, tocDo: 1.7 });

  const tinh = taoNhom(T, than);
  thanNgang(T, tinh, [[0, -0.42], [0.22, -0.38], [0.32, -0.22], [0.35, 0.0], [0.36, 0.2], [0.28, 0.36], [0, 0.42]],
    vlHoaVan, { y: 0.62, sx: 1.05, sy: 1.02 });
  taoKhoi(T, new T.SphereGeometry(0.32, 18, 12), vlKem, { y: 0.6, z: 0.2, sx: 0.92, sy: 0.95, sz: 0.78, cha: tinh });
  taoBonChan(T, tinh, vlLong, vlDa, [[-0.21, 0.25], [0.21, 0.25], [-0.21, -0.26], [0.21, -0.26]], 0.115, 0.105, 0.32, 0.08);
  taoKhoi(T, new T.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), vlDa,
    { y: 0.74, z: 0.33, rx: 1.2, sx: 1.1, sy: 0.58, sz: 0.88, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.23, 0.025, 8, 22), vlVang, { y: 0.78, z: 0.28, rx: 1.15, cha: tinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.DodecahedronGeometry(0.195, 0), vlDa, { x: ben * 0.34, y: 0.86, z: 0.23, sx: 0.92, sy: 0.8, sz: 1.12, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.14, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), vlReu,
      { x: ben * 0.35, y: 0.93, z: 0.23, rz: -ben * 0.35, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.125, 0.12, 0.12, 8), vlDaSang, { x: ben * 0.21, y: 0.18, z: 0.25, cha: tinh });
    taoKhoi(T, new T.OctahedronGeometry(0.06, 0), vlNgoc, { x: ben * 0.36, y: 1.09, z: 0.21, sy: 1.6, rz: -ben * 0.28, cha: tinh });
  }
  for (let i = 0; i < 3; i++) {
    taoKhoi(T, new T.DodecahedronGeometry(0.13 - i * 0.015, 0), i % 2 ? vlDaSang : vlDa,
      { y: 0.95 - i * 0.05, z: 0.04 - i * 0.18, sy: 0.8, cha: tinh });
    taoKhoi(T, longVu(T, 0.18, 0.09, 0.03), vlReu, { x: (i % 2 ? 1 : -1) * 0.1, y: 0.94 - i * 0.04, z: -i * 0.16, rz: (i % 2 ? -0.5 : 0.5), rx: -0.4, cha: tinh });
  }
  gopTheoVatLieu(tinh);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.068, 1), vlNgoc, { y: 0.68, z: 0.45, sz: 0.65, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 0.9, den: 2.3, tocDo: 2.1 });

  const duoi = taoNhom(T, than, 0, 0.72, -0.4);
  taoKhoi(T, new T.SphereGeometry(0.095, 10, 8), vlLong, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.075, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), vlReu, { y: 0.03, rx: -0.4, cha: duoi });
  taoKhoi(T, new T.OctahedronGeometry(0.045, 0), vlNgoc, { y: 0.06, z: -0.06, sy: 1.4, rx: -0.8, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.25, tocDo: 3.2 });

  const dau = taoNhom(T, than, 0, 1.06, 0.43);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.4 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.27, 22, 16), vlLong, { sx: 1.08, sy: 0.96, sz: 0.98, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.145, 14, 10), vlKem, { y: -0.065, z: 0.2, sx: 1.15, sy: 0.85, sz: 0.78, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.046, 10, 8), boVL.vl(M.dam, { nham: 0.35 }), { y: -0.02, z: 0.31, sx: 1.25, sy: 0.85, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), vlReu, { y: 0.16, z: -0.02, cha: dauTinh });
  taoKhoi(T, new T.DodecahedronGeometry(0.07, 0), vlDaSang, { y: 0.31, z: -0.02, sy: 1.25, cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  const ngocTran = taoKhoi(T, new T.OctahedronGeometry(0.042, 0), vlNgoc, { y: 0.38, z: 0.02, sy: 1.4, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTran, tu: 0.9, den: 2.3, tocDo: 2.3 });

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.21, 0.21, -0.02);
    taoKhoi(T, new T.SphereGeometry(0.085, 10, 8), vlLong, { sz: 0.55, cha: tai });
    taoKhoi(T, new T.SphereGeometry(0.052, 8, 6), vlKem, { z: 0.02, sz: 0.4, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.12, tocDo: 2.5, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.135, khoangCach: 0.105, xoayY: 0.25 });
  mat.position.set(0, 0.055, 0.245);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoVongDat(T, goc, boVL, dsDong, { r: 0.72, mau: M.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 10, rVong: 0.75, yTu: 0.2, yDen: 1.38, mau: M.ngoc, kichThuoc: 0.032 });
}

// A-1: Voi Than Trang - voi trang nga vang, yen gam ngoc bich, tai lon, vien sang & hao quang
function dungVoiThanTrang(T, goc, boVL, dsDong) {
  const M = { trang: 0xfaf5ee, kem: 0xfffdf9, hong: 0xfbcfe8, vang: 0xfbbf24, ngoc: 0x10b981, sang: 0x34d399, la: 0x65a30d };
  const vlTrang = boVL.vl(M.trang, { nham: 0.72 });
  const vlKem = boVL.vl(M.kem, { nham: 0.65 });
  const vlHong = boVL.vl(M.hong, { nham: 0.75 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.8, nham: 0.22 });
  const vlNgoc = boVL.vlSang(M.sang, 1.45);
  const vlLa = boVL.vl(M.la, { nham: 0.5, haiMat: true });
  const vlHoaVan = taoTexHoaVan(T, boVL, "#ede5d8", "#fffdf9", (ctx) => {
    ctx.strokeStyle = "rgba(245,158,11,0.48)";
    ctx.lineWidth = 3.5;
    for (let x = 44; x <= 212; x += 84) {
      ctx.beginPath();
      ctx.arc(x, 128, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, 128, 13, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, { nham: 0.7 });
  const vlYen = taoTexHoaVan(T, boVL, "#065f46", "#10b981", (ctx) => {
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 240);
    ctx.fillStyle = "rgba(251,191,36,0.4)";
    for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192], [128, 128]]) {
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { nham: 0.55, kimLoai: 0.15 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.018, tocDo: 1.6 });

  const tinh = taoNhom(T, than);
  const thanChinh = thanNgang(T, tinh, [[0, -0.58], [0.28, -0.53], [0.43, -0.32], [0.48, -0.04], [0.48, 0.24], [0.36, 0.46], [0, 0.56]],
    vlHoaVan, { y: 0.86, sx: 0.96, sy: 1.05 });
  than.add(vienSang(T, thanChinh, M.vang, 0.04));

  taoBonChan(T, tinh, vlTrang, vlKem, [[-0.26, 0.34], [0.26, 0.34], [-0.26, -0.35], [0.26, -0.35]], 0.145, 0.135, 0.44, 0.09);
  for (const [x, z] of [[-0.26, 0.34], [0.26, 0.34], [-0.26, -0.35], [0.26, -0.35]]) {
    taoKhoi(T, new T.TorusGeometry(0.145, 0.022, 6, 18), vlVang, { x, y: 0.12, z, rx: Math.PI / 2, cha: tinh });
  }
  taoKhoi(T, new T.CylinderGeometry(0.495, 0.495, 0.56, 20, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    vlYen, { y: 0.88, z: -0.03, rz: Math.PI / 2, ry: Math.PI / 2, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.41, 0.03, 8, 24), vlVang, { y: 0.92, z: 0.24, rx: 1.15, cha: tinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.26, 0.13, 0.04), vlLa, { x: ben * 0.45, y: 1.02, z: -0.02, rz: -ben * 0.85, rx: 0.2, cha: tinh });
  }
  gopTheoVatLieu(tinh);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.085, 1), vlNgoc, { y: 0.78, z: 0.62, sz: 0.65, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 0.9, den: 2.4, tocDo: 2.0 });

  const duoi = taoNhom(T, than, 0, 0.92, -0.56);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.18, -0.1], [0, -0.4, -0.12]], 0.026, 6), vlTrang, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.055, 10, 8), vlVang, { y: -0.42, z: -0.12, sy: 1.35, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayZ", doiTuong: duoi, bienDo: 0.25, tocDo: 2.8 });

  const dau = taoNhom(T, than, 0, 1.32, 0.56);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.045, tocDo: 1.4 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.36, 22, 16), vlTrang, { sx: 1.02, sy: 1.02, sz: 1.0, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.14, -0.14, 0.24], [ben * 0.2, -0.16, 0.48], [ben * 0.22, -0.02, 0.68], [ben * 0.18, 0.18, 0.75]],
      (t) => 0.055 * (1 - t * 0.8), 10), vlVang, { cha: dauTinh });
  }
  taoKhoi(T, new T.ConeGeometry(0.18, 0.24, 10), vlVang, { y: 0.36, z: 0.02, cha: dauTinh });
  taoKhoi(T, new T.TorusGeometry(0.22, 0.028, 8, 22), vlVang, { y: 0.25, z: 0.02, rx: Math.PI / 2, cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  const ngocTran = taoKhoi(T, new T.OctahedronGeometry(0.065, 1), vlNgoc, { y: 0.49, z: 0.04, sy: 1.35, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTran, tu: 1.0, den: 2.5, tocDo: 2.2 });

  const voi = taoNhom(T, dau, 0, -0.06, 0.32);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.18, 0.18], [0, -0.22, 0.4], [0, -0.05, 0.54], [0, 0.16, 0.5]],
    (t) => 0.1 * (1 - t * 0.58), 10), vlTrang, { cha: voi });
  taoKhoi(T, new T.TorusGeometry(0.055, 0.015, 6, 14), vlVang, { y: 0.1, z: 0.52, rx: 0.7, cha: voi });
  gopTheoVatLieu(voi);
  dsDong.push({ kieu: "vayX", doiTuong: voi, bienDo: 0.14, tocDo: 2.2 });

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.3, 0.05, -0.05);
    taoKhoi(T, new T.SphereGeometry(0.32, 16, 12), vlTrang, { x: ben * 0.18, sx: 1.05, sy: 1.15, sz: 0.16, ry: -ben * 0.35, cha: tai });
    taoKhoi(T, new T.SphereGeometry(0.23, 12, 10), vlHong, { x: ben * 0.18, z: 0.02, sx: 1.0, sy: 1.08, sz: 0.12, ry: -ben * 0.35, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayY", doiTuong: tai, bienDo: 0.18, tocDo: 2.0, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.16, khoangCach: 0.175, xoayY: 0.35 });
  mat.position.set(0, 0.08, 0.32);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoHaoQuang(T, goc, boVL, dsDong, { y: 1.15, z: -0.58, r: 0.68, mau: 0xfde047, mauPhu: M.sang, nhieuLop: false });
  taoVongDat(T, goc, boVL, dsDong, { r: 0.92, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 0.98, yTu: 0.2, yDen: 1.85, mau: M.vang, kichThuoc: 0.036 });
}

// A-2: Te Giac Giap Nui - giap da tang xep lop nhu nui, sung doi ngoc phat sang, rong song lung tinh the & reu
function dungTeGiacGiapNui(T, goc, boVL, dsDong) {
  const M = { da: 0x85786b, daDam: 0x574c41, daSang: 0xb5a899, kem: 0xe7dcc8, reu: 0x65a30d, ngoc: 0x34d399, vang: 0xfbbf24 };
  const vlDaDam = boVL.vl(M.daDam, { nham: 0.85 });
  const vlDaSang = boVL.vl(M.daSang, { nham: 0.82 });
  const vlKem = boVL.vl(M.kem, { nham: 0.78 });
  const vlReu = boVL.vl(M.reu, { nham: 0.65, haiMat: true });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.75, nham: 0.25 });
  const vlNgoc = boVL.vlSang(M.ngoc, 1.5);
  const vlHoaVan = taoTexHoaVan(T, boVL, "#5c5046", "#9a8c7d", (ctx) => {
    ctx.strokeStyle = "rgba(52,211,153,0.52)";
    ctx.lineWidth = 4;
    for (let x = 25; x <= 230; x += 52) {
      ctx.beginPath();
      ctx.moveTo(x, 220);
      ctx.lineTo(x + 26, 95);
      ctx.lineTo(x + 52, 220);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(101,163,13,0.4)";
    ctx.fillRect(0, 195, 256, 61);
  }, { nham: 0.85 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.018, tocDo: 1.65 });

  const tinh = taoNhom(T, than);
  const thanChinh = thanNgang(T, tinh, [[0, -0.6], [0.28, -0.55], [0.44, -0.32], [0.48, 0.0], [0.47, 0.28], [0.34, 0.48], [0, 0.56]],
    vlHoaVan, { y: 0.82, sx: 0.96, sy: 1.02 });
  than.add(vienSang(T, thanChinh, M.ngoc, 0.042));

  taoBonChan(T, tinh, boVL.vl(M.da, { nham: 0.86 }), vlDaDam,
    [[-0.25, 0.34], [0.25, 0.34], [-0.25, -0.36], [0.25, -0.36]], 0.14, 0.13, 0.4, 0.09);
  for (const [x, z] of [[-0.25, 0.34], [0.25, 0.34], [-0.25, -0.36], [0.25, -0.36]]) {
    taoKhoi(T, new T.TorusGeometry(0.145, 0.02, 6, 16), vlVang, { x, y: 0.12, z, rx: Math.PI / 2, cha: tinh });
  }
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.DodecahedronGeometry(0.28, 0), vlDaSang, { x: ben * 0.38, y: 0.98, z: 0.24, sx: 0.68, sy: 0.95, sz: 1.15, cha: tinh });
    taoKhoi(T, new T.DodecahedronGeometry(0.24, 0), vlDaDam, { x: ben * 0.37, y: 0.88, z: -0.22, sx: 0.65, sy: 0.85, sz: 1.1, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), vlReu,
      { x: ben * 0.39, y: 1.12, z: 0.22, rz: -ben * 0.4, cha: tinh });
    taoKhoi(T, longVu(T, 0.24, 0.12, 0.03), vlReu, { x: ben * 0.44, y: 0.96, z: -0.02, rz: -ben * 0.9, rx: 0.2, cha: tinh });
  }
  for (let i = 0; i < 4; i++) {
    taoKhoi(T, new T.ConeGeometry(0.15 - i * 0.015, 0.32 - i * 0.03, 6), i % 2 ? vlDaSang : vlDaDam,
      { y: 1.38 - i * 0.07, z: 0.25 - i * 0.22, rx: -0.15, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.39, 0.032, 8, 22), vlVang, { y: 0.9, z: 0.32, rx: 1.15, cha: tinh });
  gopTheoVatLieu(tinh);

  const cumNgoc = taoNhom(T, than);
  taoKhoi(T, new T.OctahedronGeometry(0.085, 1), vlNgoc, { y: 0.78, z: 0.62, sz: 0.65, cha: cumNgoc });
  taoKhoi(T, new T.OctahedronGeometry(0.065, 0), vlNgoc, { y: 1.54, z: 0.22, sy: 1.7, cha: cumNgoc });
  taoKhoi(T, new T.OctahedronGeometry(0.055, 0), vlNgoc, { y: 1.44, z: -0.02, sy: 1.6, cha: cumNgoc });
  gopTheoVatLieu(cumNgoc);
  dsDong.push({ kieu: "nhipSang", doiTuong: cumNgoc.children[0], tu: 0.9, den: 2.5, tocDo: 2.2 });

  const duoi = taoNhom(T, than, 0, 0.85, -0.58);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.16, -0.08], [0, -0.32, -0.1]], 0.028, 6), vlDaDam, { cha: duoi });
  taoKhoi(T, new T.OctahedronGeometry(0.06, 0), vlNgoc, { y: -0.34, z: -0.1, sy: 1.4, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayZ", doiTuong: duoi, bienDo: 0.25, tocDo: 2.8 });

  const dau = taoNhom(T, than, 0, 1.14, 0.6);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.045, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.32, 22, 16), boVL.vl(M.da, { nham: 0.84 }), { sx: 1.0, sy: 0.92, sz: 1.15, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.22, 16, 12), vlKem, { y: -0.08, z: 0.28, sx: 1.0, sy: 0.78, sz: 0.95, cha: dauTinh });
  taoKhoi(T, new T.DodecahedronGeometry(0.24, 0), vlDaSang, { y: 0.16, z: -0.02, sx: 1.15, sy: 0.65, sz: 1.1, cha: dauTinh });
  taoKhoi(T, hinhOng(T, [[0, -0.02, 0.42], [0, 0.15, 0.56], [0, 0.38, 0.6], [0, 0.58, 0.52]],
    (t) => 0.1 * (1 - t * 0.82), 10), vlKem, { cha: dauTinh });
  taoKhoi(T, new T.TorusGeometry(0.085, 0.022, 6, 16), vlVang, { y: 0.06, z: 0.49, rx: 1.1, cha: dauTinh });
  taoKhoi(T, hinhOng(T, [[0, 0.12, 0.26], [0, 0.26, 0.3], [0, 0.38, 0.26]],
    (t) => 0.06 * (1 - t * 0.8), 8), vlDaSang, { cha: dauTinh });
  gopTheoVatLieu(dauTinh);

  const chopSung = taoKhoi(T, new T.OctahedronGeometry(0.045, 0), vlNgoc, { y: 0.6, z: 0.52, sy: 1.5, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: chopSung, tu: 1.0, den: 2.5, tocDo: 2.4 });

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.24, 0.18, -0.06);
    taoKhoi(T, new T.ConeGeometry(0.065, 0.16, 8), vlDaDam, { x: ben * 0.03, y: 0.06, rz: -ben * 0.45, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.12, tocDo: 2.6, pha: ben });
  }

  const mat = matCute(T, "cute", { kichThuoc: 0.15, khoangCach: 0.175, xoayY: 0.45 });
  mat.position.set(0, 0.08, 0.27);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoHaoQuang(T, goc, boVL, dsDong, { y: 1.15, z: -0.62, r: 0.68, mau: M.ngoc, mauPhu: M.vang, nhieuLop: false });
  taoVongDat(T, goc, boVL, dsDong, { r: 0.94, mau: M.ngoc });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 1.0, yTu: 0.2, yDen: 1.85, mau: M.ngoc, kichThuoc: 0.036 });
}

// S-1: Ky Lan (Lan A Dong, tu linh) - than vay vang ngoc, bom xoan may cuon, sung huou nho phan nhanh, rau rong, mat than thanh
function dungKyLan(T, goc, boVL, dsDong) {
  const M = { vang: 0xfbbf24, sang: 0xfde68a, kem: 0xfef3c7, ngoc: 0x10b981, ngocSang: 0x34d399, la: 0x65a30d, nau: 0xb45309 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.78, nham: 0.24 });
  const vlKem = boVL.vl(M.kem, { nham: 0.72 });
  const vlLa = boVL.vl(M.la, { nham: 0.5, haiMat: true });
  const vlNgoc = boVL.vlSang(M.ngocSang, 1.5);
  const vlBom = boVL.vl(M.ngoc, { nham: 0.45, phatSang: M.ngoc, cuongDo: 0.35 });
  // Texture vay Ky Lan vang kim xen ngoc bich
  const vlVayLan = taoTexHoaVan(T, boVL, "#b45309", "#fbbf24", (ctx) => {
    ctx.strokeStyle = "rgba(52,211,153,0.65)";
    ctx.lineWidth = 3;
    for (let r = 0; r < 12; r++) {
      for (let c = 0; c < 14; c++) {
        const x = c * 20 + (r % 2) * 10;
        const y = 18 + r * 20;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "rgba(254,243,199,0.35)";
    ctx.fillRect(0, 0, 256, 36);
  }, { nham: 0.38, kimLoai: 0.35 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.018, tocDo: 1.6 });

  const tinh = taoNhom(T, than);
  // Than lan thanh thoat nhung uy nghi, nguc nang cao
  const thanChinh = thanNgang(T, tinh, [[0, -0.7], [0.24, -0.64], [0.36, -0.38], [0.38, -0.05], [0.42, 0.26], [0.32, 0.54], [0, 0.66]],
    vlVayLan, { y: 1.12, sx: 0.9, sy: 1.05, rx: Math.PI / 2 - 0.14 });
  than.add(vienSang(T, thanChinh, M.vang, 0.045));

  // 4 chan huou/lan thanh manh co chum may xoan o khuyu chan & mong vang che doi
  for (const [x, z, caoChan] of [[-0.25, 0.46, 0.8], [0.25, 0.46, 0.8], [-0.25, -0.48, 0.7], [0.25, -0.48, 0.7]]) {
    taoKhoi(T, new T.CylinderGeometry(0.105, 0.072, caoChan, 8), vlKem, { x, y: 0.1 + caoChan * 0.48, z, cha: tinh });
    taoKhoi(T, new T.CylinderGeometry(0.082, 0.105, 0.12, 8), vlVang, { x, y: 0.06, z, cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.095, 8, 6), vlBom, { x: x * 1.15, y: 0.24, z: z - 0.06, sx: 0.85, sy: 1.25, cha: tinh });
    taoKhoi(T, new T.TorusGeometry(0.088, 0.018, 6, 14), vlVang, { x, y: 0.2, z, rx: Math.PI / 2, cha: tinh });
  }

  // Co cong thanh cao hinh chu S + bom xoan doc co
  taoKhoi(T, hinhOng(T, [[0, 1.24, 0.42], [0, 1.54, 0.56], [0, 1.84, 0.5], [0, 2.04, 0.58]],
    (t) => 0.24 * (1 - t * 0.28), 10), vlVayLan, { cha: tinh });
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    taoKhoi(T, new T.SphereGeometry(0.14 - t * 0.02, 8, 6), i % 2 ? vlBom : vlVang,
      { y: 1.38 + t * 0.65, z: 0.24 + Math.sin(t * 2) * 0.08, sx: 1.15, sy: 0.9, cha: tinh });
  }
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.TorusGeometry(0.18, 0.048, 6, 14, Math.PI * 1.5), vlBom,
      { x: ben * 0.36, y: 1.26, z: 0.32, ry: ben * 0.6, rz: ben * 0.3, cha: tinh });
    taoKhoi(T, longVu(T, 0.32, 0.14, 0.04), vlLa,
      { x: ben * 0.4, y: 1.32, z: 0.16, rz: -ben * 0.9, rx: -0.3, cha: tinh });
  }
  taoKhoi(T, new T.TorusGeometry(0.28, 0.032, 6, 18), vlVang, { y: 1.38, z: 0.46, rx: 1.1, cha: tinh });
  gopTheoVatLieu(tinh);

  const cumNgoc = taoNhom(T, than);
  taoKhoi(T, new T.OctahedronGeometry(0.095, 1), vlNgoc, { y: 1.24, z: 0.69, sz: 0.65, cha: cumNgoc });
  for (const [x, y, z] of [[-0.65, 1.55, 0.15], [0.65, 1.55, 0.15], [0, 1.75, -0.55]]) {
    taoKhoi(T, new T.OctahedronGeometry(0.055, 1), vlNgoc, { x, y, z, cha: cumNgoc });
  }
  gopTheoVatLieu(cumNgoc);
  dsDong.push({ kieu: "nhipSang", doiTuong: cumNgoc.children[0], tu: 1.0, den: 2.8, tocDo: 2.2 });

  const duoi = taoNhom(T, than, 0, 1.18, -0.66);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.18, -0.26], [0, 0.5, -0.38], [0, 0.8, -0.28]],
    (t) => 0.065 * (1 - t * 0.35), 8), vlVang, { cha: duoi });
  for (let k = -2; k <= 2; k++) {
    taoKhoi(T, new T.SphereGeometry(0.11 - Math.abs(k) * 0.015, 8, 6), k % 2 ? vlVang : vlBom,
      { x: k * 0.07, y: 0.8 + Math.abs(k) * 0.04, z: -0.28 - k * 0.02, cha: duoi });
    taoKhoi(T, longVu(T, 0.26, 0.12, 0.04), vlLa, { x: k * 0.09, y: 0.88, z: -0.32, rz: -k * 0.35, rx: -0.5, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.18, tocDo: 2.0 });

  const dau = taoNhom(T, than, 0, 2.08, 0.62);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.5 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.3, 18, 12), vlVayLan, { sx: 1.0, sy: 0.96, sz: 1.18, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.185, 14, 10), vlKem, { y: -0.08, z: 0.28, sx: 1.12, sy: 0.78, sz: 0.88, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.05, 8, 6), vlVang, { y: -0.02, z: 0.42, sx: 1.3, sy: 0.85, cha: dauTinh });
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * 0.72 + (i / 7) * Math.PI * 1.44;
    taoKhoi(T, new T.SphereGeometry(0.115, 8, 6), i % 2 ? vlBom : vlVang,
      { x: Math.sin(a) * 0.28, y: Math.cos(a) * 0.28 + 0.04, z: -0.06, cha: dauTinh });
  }
  // Cap sung huou nho dac trung cua Ky Lan (khong phai mot sung) + rau rong xoan
  for (const ben of [-1, 1]) {
    // Sung huou co nhanh nho mem
    taoKhoi(T, hinhOng(T, [[ben * 0.1, 0.22, 0.02], [ben * 0.16, 0.42, -0.04], [ben * 0.2, 0.56, -0.02]],
      (t) => 0.045 * (1 - t * 0.72), 8), vlVang, { cha: dauTinh });
    taoKhoi(T, hinhOng(T, [[ben * 0.15, 0.38, -0.03], [ben * 0.26, 0.48, 0.04]],
      (t) => 0.028 * (1 - t * 0.7), 6), vlVang, { cha: dauTinh });
    // Rau rong xoan hai ben mep
    taoKhoi(T, hinhOng(T, [[ben * 0.14, -0.08, 0.34], [ben * 0.28, -0.04, 0.32], [ben * 0.36, 0.06, 0.22], [ben * 0.32, 0.14, 0.16]],
      (t) => 0.026 * (1 - t * 0.7), 8), vlVang, { cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  // An ngoc tran phat sang + 2 chop sung ngoc
  const tranNgoc = taoKhoi(T, new T.OctahedronGeometry(0.048, 1), vlNgoc, { y: 0.2, z: 0.28, sy: 1.4, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: tranNgoc, tu: 1.1, den: 2.8, tocDo: 2.4 });

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.24, 0.15, -0.05);
    taoKhoi(T, longVu(T, 0.22, 0.1, 0.03), vlKem, { rz: -ben * 1.15, rx: -0.2, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.12, tocDo: 2.4, pha: ben });
  }

  const mat = matThanThanh(T, boVL, { kichThuoc: 0.16, khoangCach: 0.155, xoayY: 0.48 });
  mat.position.set(0, 0.05, 0.27);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  taoHaoQuang(T, goc, boVL, dsDong, { y: 1.62, z: -0.78, r: 0.74, mau: 0xfde047, mauPhu: M.ngocSang, nhieuLop: true });
  taoVongDat(T, goc, boVL, dsDong, { r: 1.18, mau: M.ngocSang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 20, rVong: 1.3, yTu: 0.25, yDen: 2.55, mau: 0xfde047, kichThuoc: 0.04 });
}

// Vuong mien vang: vanh + 5 chop co ngoc sang (chep tu thu-trum.js)
function vuongMien(T, cha, boVL, dsDong, { y = 0, z = 0, r = 0.13, mauNgoc = 0x34d399, nghieng = -0.2 } = {}) {
  const n = taoNhom(T, cha, 0, y, z);
  n.rotation.x = nghieng;
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.85, nham: 0.2, phatSang: 0xf59e0b, cuongDo: 0.35 });
  taoKhoi(T, new T.CylinderGeometry(r, r * 1.05, r * 0.45, 14, 1, true), vlVang, { cha: n });
  taoKhoi(T, new T.TorusGeometry(r * 1.03, r * 0.08, 5, 16), vlVang, { rx: Math.PI / 2, y: -r * 0.22, cha: n });
  const gChop = new T.ConeGeometry(r * 0.22, r * 0.75, 6);
  const gNgoc = new T.OctahedronGeometry(r * 0.16, 0);
  const vlNgoc = boVL.vl(0xffffff, { phatSang: mauNgoc, cuongDo: 2, nham: 0.1 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const cao = i === 0 ? 1.35 : 1;
    taoKhoi(T, gChop, vlVang, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: r * 0.5 * cao, sy: cao, cha: n });
    taoKhoi(T, gNgoc, vlNgoc, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: r * (0.55 + 0.55 * cao), cha: n });
  }
  const ngocGiua = taoKhoi(T, new T.OctahedronGeometry(r * 0.26, 0), vlNgoc, { y: 0, z: r * 1.05, sy: 1.4, cha: n });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocGiua, tu: 1.4, den: 3, tocDo: 1.6 });
  return n;
}

// Dat long vu/tum long (mui +Y) theo huong dir
function huongTheo(T, mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}

// TRUM: Soi Fenrir xich vang - soi khong lo dung oai, nguc uon, bom day nhieu lop, giap vang rune sang, xich Gleipnir dut lung lang, vuong mien
function dungSoiFenrir(T, goc, boVL, dsDong) {
  const M = {
    long: 0x524c6b,
    dam: 0x2f2b45,
    bac: 0x9c96b8,
    kem: 0xebe8f5,
    vang: 0xfbbf24,
    vangDam: 0xd97706,
    rune: 0xfde047,
    ngoc: 0x34d399,
    la: 0x65a30d,
  };
  const vlLong = boVL.vl(M.long, { nham: 0.72 });
  const vlDam = boVL.vl(M.dam, { nham: 0.78 });
  const vlBac = boVL.vl(M.bac, { nham: 0.65, phatSang: 0x4c1d95, cuongDo: 0.1 });
  const vlKem = boVL.vl(M.kem, { nham: 0.72 });
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22, phatSang: M.vangDam, cuongDo: 0.28 });
  const vlRune = boVL.vl(0xfffbeb, { phatSang: M.rune, cuongDo: 1.85, nham: 0.15 });
  const vlNgoc = boVL.vlSang(M.ngoc, 1.6);
  const vlLa = boVL.vl(M.la, { nham: 0.5, haiMat: true });
  // Hoa van rune Bac Au vang anh tim dem tren bo long soi
  const vlHoaVan = taoTexHoaVan(T, boVL, "#2f2b45", "#655e82", (ctx) => {
    ctx.strokeStyle = "rgba(253,224,71,0.52)";
    ctx.lineWidth = 4;
    for (let x = 36; x <= 220; x += 62) {
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x, 212);
      ctx.moveTo(x, 86);
      ctx.lineTo(x + 22, 54);
      ctx.moveTo(x, 146);
      ctx.lineTo(x - 20, 114);
      ctx.stroke();
    }
  }, { nham: 0.7 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.014, tocDo: 1.4 });

  const tinh = taoNhom(T, than);

  // Than soi khong lo dung oai phong: hong vung -> nguc uon day -> co vuon ve phia truoc
  const xuongSong = [
    new T.Vector3(0, 1.18, -1.0),
    new T.Vector3(0, 1.24, -0.52),
    new T.Vector3(0, 1.38, 0.05),
    new T.Vector3(0, 1.62, 0.58),
    new T.Vector3(0, 2.04, 0.88),
    new T.Vector3(0, 2.38, 1.02),
  ];
  const rThan = (t) => {
    if (t < 0.15) return 0.24 + (t / 0.15) * 0.24;
    if (t < 0.45) return 0.48 - (t - 0.15) * 0.08;
    if (t < 0.68) return 0.45 + ((t - 0.45) / 0.23) * 0.23;
    return 0.68 - ((t - 0.68) / 0.32) * 0.32;
  };
  const thanChinh = taoKhoi(T, hinhOng(T, xuongSong, rThan, 12), vlHoaVan, { cha: tinh });
  than.add(vienSang(T, thanChinh, M.bac, 0.038));

  // Nguc uon rong + tum long nguc xep lop bac kem mem mai (khong bi tron nhan nhu qua trung)
  taoKhoi(T, new T.SphereGeometry(0.46, 10, 8), vlLong, { y: 1.54, z: 0.72, sx: 1.05, sy: 1.12, sz: 0.92, cha: tinh });
  for (let tang = 0; tang < 3; tang++) {
    const so = 5 - tang;
    for (let k = 0; k < so; k++) {
      const lech = (k - (so - 1) / 2) * 0.2;
      const vl = tang === 0 ? vlLong : tang === 1 ? vlBac : vlKem;
      huongTheo(T, taoKhoi(T, longVu(T, 0.56 - tang * 0.08, 0.26, 0.065), vl,
        { x: lech, y: 1.88 - tang * 0.22, z: 1.05 - Math.abs(lech) * 0.25 + tang * 0.04, cha: tinh }),
      new T.Vector3(lech * 0.45, -1, 0.48));
    }
  }

  // Bom day xu nhieu lop long nhon mem om sat co va vai (3 tang xep lop ru ra sau)
  const lopBom = [
    { y: 1.72, z: 0.68, r: 0.58, so: 10, dai: 0.72, rong: 0.3, vl: vlDam, lui: -1.15 },
    { y: 1.98, z: 0.82, r: 0.48, so: 10, dai: 0.6, rong: 0.26, vl: vlLong, lui: -0.95 },
    { y: 2.24, z: 0.94, r: 0.39, so: 8, dai: 0.48, rong: 0.22, vl: vlBac, lui: -0.75 },
  ];
  for (const lop of lopBom) {
    for (let i = 0; i < lop.so; i++) {
      const a = (i / lop.so) * Math.PI * 2;
      const sx = Math.sin(a), cy = Math.cos(a);
      if (cy < -0.5) continue;
      const px = sx * lop.r;
      const py = lop.y + cy * lop.r * 0.5;
      const pz = lop.z + cy * lop.r * 0.36;
      const dir = new T.Vector3(sx * 0.68, cy * 0.36 + 0.12, lop.lui);
      huongTheo(T, taoKhoi(T, longVu(T, lop.dai, lop.rong, 0.065), i % 2 ? lop.vl : vlLong, { x: px, y: py, z: pz, cha: tinh }), dir);
    }
  }
  // Song lung long bac chay doc xuong co & lung
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    huongTheo(T, taoKhoi(T, longVu(T, 0.44 - t * 0.08, 0.18, 0.05), i % 2 ? vlBac : vlDam,
      { y: 2.18 - t * 0.72, z: 0.62 - t * 1.28, cha: tinh }), new T.Vector3(0, 0.55, -1));
  }

  // 4 chan co bap co khuyu/khop goi + giap cang chan + ban chan 4 mong mem
  const chanTruoc = [];
  for (const ben of [-1, 1]) {
    // Chan truoc manh me
    const vai = new T.Vector3(ben * 0.44, 1.52, 0.64);
    const khuyu = new T.Vector3(ben * 0.5, 0.9, 0.52);
    const coTay = new T.Vector3(ben * 0.46, 0.16, 0.72);
    chanTruoc.push([ben, coTay]);
    taoKhoi(T, hinhOng(T, [vai, khuyu, coTay], (u) => 0.23 - u * 0.09, 8), vlLong, { cha: tinh });
    // Tum long khuyu tay
    huongTheo(T, taoKhoi(T, longVu(T, 0.34, 0.18, 0.05), vlBac, { x: khuyu.x, y: khuyu.y, z: khuyu.z - 0.05, cha: tinh }),
      new T.Vector3(ben * 0.3, -0.35, -1));
    // Giap cang chan vang + dai xich Gleipnir quan co chan truoc
    for (let v = 0; v < 3; v++) {
      taoKhoi(T, new T.TorusGeometry(0.18, 0.036, 5, 12), vlVang,
        { x: coTay.x, y: 0.2 + v * 0.11, z: coTay.z, rx: Math.PI / 2 + (v % 2 ? 0.18 : -0.18), cha: tinh });
    }
    taoKhoi(T, new T.CylinderGeometry(0.16, 0.17, 0.12, 10), vlVang, { x: coTay.x, y: 0.28, z: coTay.z, cha: tinh });

    // Chan sau kheo khoe khoan
    const hong = new T.Vector3(ben * 0.4, 1.2, -0.84);
    const goi = new T.Vector3(ben * 0.46, 0.76, -0.64);
    const khoeo = new T.Vector3(ben * 0.42, 0.4, -0.98);
    const coChanSau = new T.Vector3(ben * 0.42, 0.14, -0.86);
    taoKhoi(T, hinhOng(T, [hong, goi, khoeo, coChanSau], (u) => 0.24 - u * 0.11, 8), vlLong, { cha: tinh });
    taoKhoi(T, new T.TorusGeometry(0.15, 0.028, 5, 10), vlVang, { x: coChanSau.x, y: 0.2, z: coChanSau.z, rx: Math.PI / 2, cha: tinh });

    // Ban chan truoc & sau bam dat y = 0 + 3 mong kem mem
    for (const [bx, bz] of [[coTay.x, coTay.z], [coChanSau.x, coChanSau.z]]) {
      taoKhoi(T, new T.SphereGeometry(0.175, 8, 6), vlDam, { x: bx, y: 0.09, z: bz + 0.05, sx: 1.0, sy: 0.52, sz: 1.25, cha: tinh });
      for (const k of [-1, 0, 1]) {
        taoKhoi(T, new T.SphereGeometry(0.048, 6, 5), vlKem, { x: bx + k * 0.075, y: 0.04, z: bz + 0.21, sx: 0.75, sy: 0.6, sz: 1.35, cha: tinh });
      }
    }

    // Giap vai vang 2 tang cham rune phat sang ro net + la he Dat
    const vaiNhom = taoNhom(T, tinh, ben * 0.54, 1.72, 0.58);
    vaiNhom.rotation.set(0.12, ben * -0.22, ben * -0.28);
    taoKhoi(T, new T.SphereGeometry(0.32, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.55), vlVang,
      { sx: 0.95, sy: 0.85, sz: 1.22, cha: vaiNhom });
    taoKhoi(T, new T.TorusGeometry(0.28, 0.032, 5, 14), vlVang,
      { y: 0.02, rx: Math.PI / 2, sx: 0.92, sy: 1.18, cha: vaiNhom });
    taoKhoi(T, longVu(T, 0.34, 0.16, 0.04), vlLa, { x: ben * 0.1, y: 0.18, z: -0.18, rz: -ben * 0.65, rx: -0.4, cha: vaiNhom });
    // Rune vang phat sang tren mat ngoai cua giap vai
    taoKhoi(T, new T.BoxGeometry(0.036, 0.22, 0.036), vlRune, { x: ben * 0.24, y: 0.17, z: 0.04, rz: ben * 0.42, cha: vaiNhom });
    taoKhoi(T, new T.BoxGeometry(0.036, 0.15, 0.036), vlRune, { x: ben * 0.25, y: 0.18, z: 0.06, rz: -ben * 0.55, cha: vaiNhom });
  }

  // Dai giap nguc vang noi 2 vai + khuy xich
  taoKhoi(T, new T.TorusGeometry(0.45, 0.044, 5, 16), vlVang, { y: 1.72, z: 0.84, rx: 1.08, cha: tinh });
  taoKhoi(T, new T.TorusGeometry(0.11, 0.028, 5, 12), vlVang, { y: 1.5, z: 1.18, cha: tinh });
  gopTheoVatLieu(tinh);

  // Mat xich Gleipnir dut lung lang o 2 chan truoc (co vayZ)
  for (const [ben, coTay] of chanTruoc) {
    const xichRoi = taoNhom(T, than, coTay.x + ben * 0.14, 0.36, coTay.z + 0.08);
    for (let i = 0; i < 4; i++) {
      taoKhoi(T, new T.TorusGeometry(0.088, 0.026, 5, 10), i % 2 ? vlRune : vlVang,
        { x: ben * (0.04 + i * 0.028), y: -0.05 - i * 0.072, z: i * 0.04, ry: (i % 2) * (Math.PI / 2), rz: -ben * 0.35, cha: xichRoi });
    }
    gopTheoVatLieu(xichRoi);
    dsDong.push({ kieu: "vayZ", doiTuong: xichRoi, rz0: 0, bienDo: 0.2, tocDo: 2.4, pha: ben > 0 ? 0 : 1.2 });
  }
  // Doan xich dut treo tu khuy nguc rung rinh (vayZ)
  const xichNguc = taoNhom(T, than, 0, 1.46, 1.2);
  for (let i = 0; i < 4; i++) {
    taoKhoi(T, new T.TorusGeometry(0.08, 0.024, 5, 10), i % 2 ? vlRune : vlVang,
      { y: -0.06 - i * 0.08, z: 0.03, ry: (i % 2) * (Math.PI / 2), cha: xichNguc });
  }
  gopTheoVatLieu(xichNguc);
  dsDong.push({ kieu: "vayZ", doiTuong: xichNguc, rz0: 0, bienDo: 0.14, tocDo: 2.0, pha: 0.6 });

  // Cum ngoc luc bao phat sang (nguc + vai) nhipSang
  const cumNgoc = taoNhom(T, than);
  taoKhoi(T, new T.OctahedronGeometry(0.11, 1), vlNgoc, { y: 1.72, z: 1.22, sz: 0.65, cha: cumNgoc });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.OctahedronGeometry(0.075, 0), vlNgoc, { x: ben * 0.6, y: 1.94, z: 0.58, sy: 1.4, cha: cumNgoc });
  }
  gopTheoVatLieu(cumNgoc);
  dsDong.push({ kieu: "nhipSang", doiTuong: cumNgoc.children[0], tu: 1.1, den: 2.9, tocDo: 2.1 });

  // Duoi bong to dai oai phong
  const duoi = taoNhom(T, than, 0, 1.22, -1.0);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.02, -0.4], [0, 0.28, -0.82], [0, 0.72, -1.06], [0, 1.1, -1.02]],
    (t) => 0.14 + Math.sin(t * Math.PI) * 0.15, 8), vlLong, { cha: duoi });
  for (const [py, pz, r, vl] of [[0.45, -0.9, 0.24, vlDam], [0.8, -1.06, 0.25, vlBac], [1.12, -1.02, 0.21, vlKem]]) {
    taoKhoi(T, new T.SphereGeometry(r, 8, 6), vl, { y: py, z: pz, sx: 0.92, sy: 1.25, sz: 0.95, rx: 0.5, cha: duoi });
  }
  taoKhoi(T, longVu(T, 0.3, 0.14, 0.04), vlLa, { x: 0.14, y: 0.6, z: -0.94, rz: -0.65, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.2, tocDo: 2.0 });

  // Dau soi uy nghi: giap tran vang cham rune, nanh trang nho (khong du), matThanThanh, vuongMien
  const dau = taoNhom(T, than, 0, 2.52, 1.06);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.04, tocDo: 1.3 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.41, 14, 10), vlLong, { sx: 1.04, sy: 0.94, sz: 1.12, cha: dauTinh });
  // Long ma xoe hai ben mat soi
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.36, 0.18, 0.05), vlBac, { x: ben * 0.37, y: -0.05, z: 0.08, rz: -ben * 1.15, ry: ben * 0.4, cha: dauTinh });
    taoKhoi(T, longVu(T, 0.3, 0.15, 0.04), vlKem, { x: ben * 0.33, y: -0.14, z: 0.12, rz: -ben * 1.35, ry: ben * 0.3, cha: dauTinh });
  }
  // Mom soi dai vung + ham duoi + mui den
  taoKhoi(T, new T.SphereGeometry(0.21, 10, 8), vlBac, { y: -0.06, z: 0.41, sx: 0.88, sy: 0.68, sz: 1.38, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.155, 8, 6), vlKem, { y: -0.185, z: 0.37, sx: 0.78, sy: 0.44, sz: 1.2, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.066, 6, 5), vlDam, { y: 0.02, z: 0.68, sx: 1.25, sy: 0.85, cha: dauTinh });
  // Nanh trang nho (khong du)
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.ConeGeometry(0.023, 0.056, 6), vlKem,
      { x: ben * 0.105, y: -0.155, z: 0.56, rx: Math.PI - 0.12, cha: dauTinh });
  }
  // Giap tran vang om sat tran & song mui + rune vang phat sang
  taoKhoi(T, new T.SphereGeometry(0.24, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), vlVang,
    { y: 0.17, z: 0.16, rx: 0.72, sx: 0.84, sy: 0.72, sz: 1.08, cha: dauTinh });
  taoKhoi(T, new T.BoxGeometry(0.085, 0.05, 0.26), vlVang, { y: 0.1, z: 0.44, rx: 0.34, cha: dauTinh });
  taoKhoi(T, new T.BoxGeometry(0.032, 0.17, 0.032), vlRune, { y: 0.24, z: 0.35, rx: -0.62, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.BoxGeometry(0.026, 0.1, 0.028), vlRune,
      { x: ben * 0.065, y: 0.27, z: 0.31, rx: -0.55, rz: ben * 0.52, cha: dauTinh });
  }
  gopTheoVatLieu(dauTinh);

  // Tai soi dung cao uy nghi hai ben vuong mien
  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.28, 0.29, -0.04);
    taoKhoi(T, new T.ConeGeometry(0.125, 0.42, 6), vlLong, { x: ben * 0.05, y: 0.17, rz: -ben * 0.2, cha: tai });
    taoKhoi(T, new T.ConeGeometry(0.07, 0.28, 6), vlKem, { x: ben * 0.05, y: 0.14, z: 0.05, rz: -ben * 0.2, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayZ", doiTuong: tai, bienDo: 0.08, tocDo: 2.3, pha: ben });
  }

  // Mat than thanh (khong ngau, khong dong tu doc, khong mat do)
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.22, khoangCach: 0.185, xoayY: 0.42 });
  mat.position.set(0, 0.1, 0.385);
  dau.add(mat);
  ganChopMat(dsDong, mat);

  // Vuong mien vang + ngoc luc bao o dinh
  vuongMien(T, dau, boVL, dsDong, { y: 0.4, z: 0.02, r: 0.21, mauNgoc: M.ngoc, nghieng: -0.18 });

  // Hao quang 2 lop + Vong dat 2 tang + 24 hat sang
  taoHaoQuang(T, goc, boVL, dsDong, { y: 2.0, z: -0.95, r: 1.05, mau: M.rune, mauPhu: M.ngoc, nhieuLop: true });
  taoVongDat(T, goc, boVL, dsDong, { r: 1.56, mau: M.vang, y: 0.02 });
  const tang2 = taoVongDat(T, goc, boVL, dsDong, { r: 1.24, mau: M.ngoc, y: 0.16 });
  dsDong.find((d) => d.doiTuong === tang2).tocDo = -0.7;
  themHatSang(T, goc, boVL, dsDong, { soHat: 24, rVong: 1.65, yTu: 0.3, yDen: 3.15, mau: M.rune, kichThuoc: 0.048 });
}

export const THU_DAT = [
  { ma: "dat-D-1", ten: "Dê Mùi con", hang: "D", nt: "dat", dung: dungDeMuiCon },
  { ma: "dat-D-3", ten: "Sóc Ratatoskr", hang: "D", nt: "dat", dung: dungSocRatatoskr },
  { ma: "dat-D-4", ten: "Bê Đồng", hang: "D", nt: "dat", dung: dungBeDong },
  { ma: "dat-C-1", ten: "Trâu Sửu", hang: "C", nt: "dat", dung: dungTrauSuu },
  { ma: "dat-C-2", ten: "Dê Sấm Tanngrisnir", hang: "C", nt: "dat", dung: dungDeSam },
  { ma: "dat-C-3", ten: "Tỳ Hưu Chiêu Tài", hang: "C", nt: "dat", dung: dungTyHuu },
  { ma: "dat-B-2", ten: "Gấu Đá", hang: "B", nt: "dat", dung: dungGauDa },
  { ma: "dat-A-1", ten: "Voi Thần Trắng", hang: "A", nt: "dat", dung: dungVoiThanTrang },
  { ma: "dat-A-2", ten: "Tê Giác Giáp Núi", hang: "A", nt: "dat", dung: dungTeGiacGiapNui },
  { ma: "dat-S-1", ten: "Kỳ Lân (Lân)", hang: "S", nt: "dat", dung: dungKyLan },
  { ma: "trum-IVT", ten: "Sói Fenrir xích vàng", hang: "TRUM", nt: "dat", dung: dungSoiFenrir },
];
