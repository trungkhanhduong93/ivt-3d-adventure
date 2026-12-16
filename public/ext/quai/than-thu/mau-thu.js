// Ban thu than thu dung bang code (4 con mau: D, C, B, S)
import {
  taoBoVatLieu, taoKhoi, taoNhom, themHatSang, themHaoQuang, dongGoiThu,
  hinhXoay, hinhOng, longVu, matCute, gopTheoVatLieu,
} from "../mau-chung.js";

// Mau doc than theo v (0 duoi -> 1 tren)
function texDoc(T, dsMau) {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 128, 0, 0);
  dsMau.forEach((m, i) => g.addColorStop(i / (dsMau.length - 1), m));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 8, 128);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// Mat than thanh: hinh hanh nhan hien tu, mi tren khep nhe, trong vang kim sang o tam, duoi mi vut len
function matThanThanh(T, boVL, { kichThuoc = 0.12, khoangCach = 0.08, xoayY = 0.5 } = {}) {
  const nhom = new T.Group();
  const g = new T.PlaneGeometry(kichThuoc * 1.5, kichThuoc, 2, 2);
  const pA = g.attributes.position;
  for (let i = 0; i < pA.count; i++) {
    const d2 = (pA.getX(i) ** 2 + pA.getY(i) ** 2) / (kichThuoc * kichThuoc);
    pA.setZ(i, (0.3 - d2) * kichThuoc * 0.35);
  }
  for (const ben of [-1, 1]) {
    const c = document.createElement("canvas");
    c.width = 192;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.translate(96, 64);
    ctx.scale(ben, 1);
    // quang mo quanh mat
    const qg = ctx.createRadialGradient(0, 4, 10, 0, 4, 62);
    qg.addColorStop(0, "rgba(254,240,138,0.55)");
    qg.addColorStop(1, "rgba(254,240,138,0)");
    ctx.fillStyle = qg;
    ctx.fillRect(-96, -64, 192, 128);
    // hinh hanh nhan, khoe mat ngoai hoi vut len (hien, khong gat)
    const vien = () => {
      ctx.beginPath();
      ctx.moveTo(-50, 8);
      ctx.bezierCurveTo(-30, -26, 30, -30, 54, -10);
      ctx.bezierCurveTo(34, 26, -26, 30, -50, 8);
      ctx.closePath();
    };
    vien();
    ctx.fillStyle = "#fffbeb";
    ctx.fill();
    ctx.save();
    vien();
    ctx.clip();
    // trong mat phat sang: tam trang vang, vien ho phach, khong con nguoi den
    const ig = ctx.createRadialGradient(2, 0, 1, 2, 0, 30);
    ig.addColorStop(0, "#ffffff");
    ig.addColorStop(0.3, "#fef9c3");
    ig.addColorStop(0.62, "#fbbf24");
    ig.addColorStop(0.88, "#d97706");
    ig.addColorStop(1, "#9a3412");
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(2, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(2, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
    // tia sang 4 canh lap lanh
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    const sx = -8, sy = -9;
    ctx.moveTo(sx, sy - 13);
    ctx.quadraticCurveTo(sx + 2, sy - 2, sx + 13, sy);
    ctx.quadraticCurveTo(sx + 2, sy + 2, sx, sy + 13);
    ctx.quadraticCurveTo(sx - 2, sy + 2, sx - 13, sy);
    ctx.quadraticCurveTo(sx - 2, sy - 2, sx, sy - 13);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(13, 11, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // duong mi vang do, duoi vut dai len phia sau nhu net ve phuong
    ctx.strokeStyle = "#9f1239";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-50, 6);
    ctx.bezierCurveTo(-24, -24, 28, -28, 54, -10);
    ctx.quadraticCurveTo(78, -14, 94, -40);
    ctx.stroke();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(56, -6);
    ctx.quadraticCurveTo(80, -6, 94, -24);
    ctx.stroke();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-34, 22);
    ctx.quadraticCurveTo(10, 32, 46, 12);
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(30, 30, 3, 0, Math.PI * 2);
    ctx.fill();
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const vl = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
    boVL.ds.push(vl);
    const m = new T.Mesh(g, vl);
    m.position.set(ben * khoangCach, 0, 0);
    m.rotation.y = ben * xoayY;
    nhom.add(m);
  }
  return nhom;
}

// S: Phuong Hoang (Lua) - bay luon, canh 3 tang dang chu V, mao 5 lông, duoi 7 dai co mat ngoc
function dungPhuongHoang(T, goc, boVL, dsDong) {
  const M = { do: 0xdc2626, doSam: 0x9f1239, cam: 0xf97316, vang: 0xfbbf24, sang: 0xfde68a, ngoc: 0x2dd4bf };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.75, nham: 0.25, phatSang: M.cam, cuongDo: 0.25 });
  const bay = taoNhom(T, goc);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0, bienDo: 0.07, tocDo: 1.6 });

  // Than giot nuoc nghieng ve truoc, mau do sam -> cam
  const vlThan = new T.MeshStandardMaterial({
    map: texDoc(T, ["#881337", "#dc2626", "#f97316"]), roughness: 0.5, metalness: 0.1,
    emissive: 0x7f1d1d, emissiveIntensity: 0.25,
  });
  boVL.ds.push(vlThan);
  const than = taoNhom(T, bay, 0, 1.15, 0);
  than.rotation.x = 0.35;
  taoKhoi(T, hinhXoay(T, [[0, -0.36], [0.12, -0.3], [0.2, -0.15], [0.23, 0.02], [0.21, 0.17], [0.14, 0.3], [0, 0.37]], 24), vlThan, { cha: than });
  // Lop long nguc vang
  const banKinh = (y) => (y > 0.17 ? 0.21 - (y - 0.17) * 0.54 : 0.23 - Math.abs(y - 0.02) * 0.13);
  for (let hang = 0; hang < 4; hang++) {
    const y = 0.26 - hang * 0.09;
    for (let k = -2; k <= 2; k++) {
      const x = k * 0.055;
      const z = Math.sqrt(Math.max(0, banKinh(y) ** 2 - x * x)) - 0.01;
      taoKhoi(T, longVu(T, 0.13, 0.08, 0.025), hang % 2 ? boVL.vl(M.sang, { nham: 0.35 }) : vlVang,
        { x, y, z, rz: Math.PI, ry: x * 2, cha: than });
    }
  }
  const tim = taoKhoi(T, new T.OctahedronGeometry(0.05, 1), boVL.vl(M.sang, { phatSang: M.vang, cuongDo: 1.6, nham: 0.2 }),
    { y: 0.3, z: 0.17, sz: 0.6, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: tim, tu: 1, den: 2.6, tocDo: 2.4 });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.022, 0.018, 0.2, 6), vlVang, { x: ben * 0.07, y: -0.36, z: 0.04, rx: 0.4, cha: than });
  }

  // Co cong chu S
  taoKhoi(T, hinhOng(T, [[0, 1.42, 0.1], [0, 1.6, 0.17], [0, 1.78, 0.12], [0, 1.92, 0.18]], (t) => 0.095 - t * 0.03, 12),
    boVL.vl(M.cam, { nham: 0.5, phatSang: M.do, cuongDo: 0.2 }), { cha: bay });

  // Dau: mat ngau ho phach, mo vang, mao 5 long
  const dau = taoNhom(T, bay, 0, 2.0, 0.24);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.3 });
  taoKhoi(T, new T.SphereGeometry(0.15, 24, 18), boVL.vl(M.cam, { nham: 0.45, phatSang: M.do, cuongDo: 0.2 }), { sx: 0.95, sz: 1.12, cha: dau });
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.15, khoangCach: 0.085, xoayY: 0.6 });
  mat.position.set(0, 0.045, 0.15);
  dau.add(mat);
  // An than tren tran: hat kim cuong vang sang
  const an = taoKhoi(T, new T.OctahedronGeometry(0.022, 0), boVL.vl(0xfffbeb, { phatSang: M.vang, cuongDo: 2.2, nham: 0.1 }),
    { y: 0.1, z: 0.125, sy: 1.6, rx: -0.4, cha: dau });
  an.castShadow = false;
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.4, den: 3.2, tocDo: 1.8 });
  taoKhoi(T, new T.ConeGeometry(0.045, 0.15, 10), vlVang, { y: -0.03, z: 0.21, rx: Math.PI / 2 + 0.3, cha: dau });
  const mao = taoNhom(T, dau, 0, 0.1, -0.02);
  const vlMao = boVL.vl(M.vang, { phatSang: M.cam, cuongDo: 0.9, nham: 0.3 });
  for (let k = -2; k <= 2; k++) {
    const dx = k * 0.045;
    const cao = 0.42 - Math.abs(k) * 0.07;
    taoKhoi(T, hinhOng(T, [[dx * 0.3, 0, 0], [dx, cao * 0.55, -0.08], [dx * 1.4, cao * 0.85, -0.22], [dx * 1.7, cao, -0.4]],
      (t) => 0.022 * (1 - t * 0.75), 6), vlMao, { cha: mao });
    taoKhoi(T, longVu(T, 0.12, 0.07, 0.02), boVL.vlSang(M.sang, 1.4), { x: dx * 1.7, y: cao, z: -0.4, rx: -1.9, cha: mao });
  }
  dsDong.push({ kieu: "vayX", doiTuong: mao, bienDo: 0.12, tocDo: 2.2 });
  gopTheoVatLieu(mao);

  // Canh: 3 lop hinh canh vien long tron (do - cam - vang), dang chu V
  function hinhCanh(ben, tiLe, soLong, dsChop) {
    const L = (u) => [ben * 1.15 * u * tiLe, 0.85 * Math.sin(u * 1.45) * tiLe];
    const S = (u) => [ben * 1.15 * Math.pow(u, 0.85) * tiLe, (-0.42 + 1.26 * Math.pow(u, 1.8)) * tiLe];
    const sh = new T.Shape();
    sh.moveTo(0, 0);
    for (let i = 1; i <= 10; i++) sh.lineTo(...L(i / 10));
    for (let i = soLong; i > 0; i--) {
      const [x1, y1] = S(i / soLong);
      const [x0, y0] = S((i - 1) / soLong);
      const dx = x0 - x1, dy = y0 - y1;
      const d = Math.hypot(dx, dy) || 1;
      const sau = 0.6 * d;
      const cx = (x0 + x1) / 2 - (dy / d) * sau * ben;
      const cy = (y0 + y1) / 2 + (dx / d) * sau * ben;
      sh.quadraticCurveTo(cx, cy, x0, y0);
      if (dsChop && i > soLong - 6) dsChop.push([cx, cy]);
    }
    sh.lineTo(0, 0);
    return new T.ShapeGeometry(sh, 6);
  }
  const lop = [
    { tiLe: 1.0, mau: M.do, z: -0.03, so: 9 },
    { tiLe: 0.78, mau: M.cam, z: 0, so: 8 },
    { tiLe: 0.5, mau: M.vang, z: 0.03, so: 6 },
  ];
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, bay, ben * 0.17, 1.45, -0.02);
    canh.rotation.y = ben * 0.25;
    for (const l of lop) {
      const dsChop = l.tiLe === 1 ? [] : null;
      taoKhoi(T, hinhCanh(ben, l.tiLe, l.so, dsChop),
        boVL.vl(l.mau, { nham: 0.4, haiMat: true, phatSang: l.mau, cuongDo: 0.35, kimLoai: l.mau === M.vang ? 0.5 : 0.1 }),
        { z: l.z, cha: canh });
      for (const [x, y] of dsChop || []) {
        const h = taoKhoi(T, new T.OctahedronGeometry(0.028, 0), boVL.vlSang(M.sang, 1.6), { x, y, z: -0.04, cha: canh });
        h.castShadow = false;
      }
    }
    const mep = (u) => [ben * 1.15 * u, 0.85 * Math.sin(u * 1.45), 0.01];
    taoKhoi(T, hinhOng(T, [0, 0.25, 0.5, 0.75, 1].map(mep), (t) => 0.04 * (1 - t * 0.6), 8), vlVang, { cha: canh });
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: 0, bienDo: 0.16, tocDo: 2.0, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi 7 dai cong ra sau, chop co mat ngoc
  const duoi = taoNhom(T, bay, 0, 0.92, -0.18);
  const vlMatNgoc = boVL.vl(M.ngoc, { phatSang: M.ngoc, cuongDo: 1.2, nham: 0.2 });
  const vlVienMat = boVL.vl(M.vang, { phatSang: M.vang, cuongDo: 1.1, kimLoai: 0.6, nham: 0.25 });
  for (let k = -3; k <= 3; k++) {
    const dx = k * 0.13;
    const dai = 1 - Math.abs(k) * 0.1;
    const diem = [[0, 0, 0], [dx * 0.3, -0.25, -0.35 * dai], [dx * 0.8, -0.45, -0.8 * dai], [dx * 1.3, -0.45, -1.2 * dai], [dx * 1.6, -0.3, -1.45 * dai]];
    taoKhoi(T, hinhOng(T, diem, (t) => 0.035 * (1 - t * 0.7), 6), k % 2 ? vlVang : boVL.vl(M.do, { phatSang: M.do, cuongDo: 0.35, nham: 0.4 }), { cha: duoi });
    const [x, y, z] = diem[diem.length - 1];
    taoKhoi(T, longVu(T, 0.28, 0.2, 0.04), boVL.vl(M.cam, { haiMat: true, phatSang: M.cam, cuongDo: 0.6, nham: 0.4 }),
      { x, y, z, rx: -1.2, cha: duoi });
    taoKhoi(T, new T.CylinderGeometry(0.075, 0.075, 0.012, 16), vlVienMat, { x, y: y + 0.08, z: z - 0.1, rx: 1.1, cha: duoi });
    taoKhoi(T, new T.CylinderGeometry(0.038, 0.038, 0.016, 12), vlMatNgoc, { x, y: y + 0.083, z: z - 0.095, rx: 1.1, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.12, tocDo: 1.4 });
  gopTheoVatLieu(than);

  themHaoQuang(T, bay, boVL, dsDong, { y: 1.55, z: -0.4, r: 0.78, mau: 0xfdba74, mauPhu: M.cam, nhieuLop: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 12, rVong: 0.95, yTu: 0.3, yDen: 2.4, mau: 0xfb923c, kichThuoc: 0.035 });
  vongDat(T, goc, boVL, dsDong, { r: 0.8, mau: M.cam });
}

// Than nam ngang: tien dien hinhXoay theo truc Y roi xoay cho truc nam doc +Z (dau o +Z)
function thanNgang(T, cha, diem, vl, tuyChon = {}) {
  const m = taoKhoi(T, hinhXoay(T, diem, 24), vl, { rx: Math.PI / 2, ...tuyChon, cha });
  return m;
}

function vongDat(T, cha, boVL, dsDong, { r = 0.7, mau = 0xfbbf24, y = 0.02 } = {}) {
  const n = taoNhom(T, cha, 0, y, 0);
  taoKhoi(T, new T.TorusGeometry(r, 0.018, 6, 48), boVL.vlSang(mau, 1.3), { rx: Math.PI / 2, cha: n });
  taoKhoi(T, new T.TorusGeometry(r * 0.82, 0.01, 6, 40), boVL.vlSang(mau, 0.9), { rx: Math.PI / 2, cha: n });
  const gNgoc = new T.OctahedronGeometry(0.035, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    taoKhoi(T, gNgoc, boVL.vlSang(mau, 1.5), { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.03, cha: n });
  }
  dsDong.push({ kieu: "xoayY", doiTuong: n, tocDo: 0.5 });
  return n;
}

// Van vay ca: vang cam, mang trang, dau do cam
function texVayCa(T) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, "#f59e0b");
  g.addColorStop(0.55, "#fb923c");
  g.addColorStop(1, "#fbbf24");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (const [x, y, rx, ry] of [[40, 120, 30, 46], [150, 80, 38, 30], [210, 170, 26, 40], [95, 200, 22, 18]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(180,83,9,0.45)";
  ctx.lineWidth = 2;
  for (let hang = 0; hang < 12; hang++) {
    for (let cot = 0; cot < 14; cot++) {
      const x = cot * 20 + (hang % 2) * 10;
      const y = 40 + hang * 18;
      ctx.beginPath();
      ctx.arc(x, y, 10, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// D: Cun Tuat (Dat) - cun con long caramel, vong co la xanh, ngoc bich, mam la tren dau
function dungCunTuat(T, goc, boVL, dsDong) {
  const M = { long: 0xe0a463, dam: 0x9a5b2c, kem: 0xfff1d6, la: 0x65a30d, ngoc: 0x34d399, mui: 0x1f1410 };
  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.4 });
  thanNgang(T, than, [[0, -0.25], [0.12, -0.22], [0.17, -0.1], [0.18, 0.03], [0.16, 0.15], [0.1, 0.22], [0, 0.25]],
    boVL.vl(M.long, { nham: 0.85 }), { y: 0.3, sy: 0.95 });
  taoKhoi(T, new T.SphereGeometry(0.12, 16, 12), boVL.vl(M.kem), { y: 0.25, z: 0.12, sx: 1.1, sy: 0.9, sz: 0.8, cha: than });

  for (const [x, z] of [[-0.1, 0.13], [0.1, 0.13], [-0.1, -0.13], [0.1, -0.13]]) {
    taoKhoi(T, new T.CylinderGeometry(0.06, 0.055, 0.18, 10), boVL.vl(M.long), { x, y: 0.12, z, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.068, 12, 8), boVL.vl(M.kem), { x, y: 0.04, z: z + 0.015, sy: 0.6, cha: than });
  }

  const duoi = taoNhom(T, than, 0, 0.36, -0.22);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, 0.1, -0.08], [0, 0.2, -0.05], [0, 0.22, 0.03]], (t) => 0.045 * (1 - t * 0.6), 8),
    boVL.vl(M.long), { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.035, 10, 8), boVL.vl(M.kem), { y: 0.22, z: 0.04, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.55, tocDo: 7 });

  const dau = taoNhom(T, than, 0, 0.62, 0.17);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.07, tocDo: 1.6 });
  taoKhoi(T, new T.SphereGeometry(0.25, 28, 20), boVL.vl(M.long, { nham: 0.85 }), { sx: 1.08, sy: 0.95, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.11, 16, 12), boVL.vl(M.kem), { y: -0.07, z: 0.21, sx: 1.15, sy: 0.72, sz: 0.8, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.036, 10, 8), boVL.vl(M.mui, { nham: 0.3 }), { y: -0.03, z: 0.3, sx: 1.3, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.04, 10, 8), boVL.vl(0xf472b6), { y: -0.13, z: 0.25, sx: 0.9, sy: 0.5, sz: 0.6, cha: dau });
  const mat = matCute(T, "cute", { kichThuoc: 0.15, khoangCach: 0.105, xoayY: 0.3 });
  mat.position.set(0, 0.04, 0.235);
  dau.add(mat);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.2, 0.08, -0.02);
    taoKhoi(T, new T.SphereGeometry(0.11, 14, 10), boVL.vl(M.dam), { y: -0.08, sx: 0.5, sy: 1, sz: 0.3, rz: ben * 0.45, cha: tai });
    dsDong.push({ kieu: "vayZ", doiTuong: tai, rz0: 0, bienDo: 0.18, tocDo: 3.2, pha: ben });
  }

  const mam = taoNhom(T, dau, 0, 0.23, 0.02);
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.16, 0.09, 0.03), boVL.vl(M.la, { nham: 0.5, haiMat: true }), { rz: ben * 0.6, cha: mam });
  }
  taoKhoi(T, new T.CylinderGeometry(0.008, 0.01, 0.05, 6), boVL.vl(M.la), { y: 0.0, cha: mam });
  dsDong.push({ kieu: "vayZ", doiTuong: mam, bienDo: 0.22, tocDo: 2.6 });

  taoKhoi(T, new T.TorusGeometry(0.13, 0.024, 8, 24), boVL.vl(M.la, { nham: 0.55 }), { y: 0.45, z: 0.17, rx: 1.25, cha: than });
  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.04, 1), boVL.vl(M.ngoc, { phatSang: M.ngoc, cuongDo: 1.2, nham: 0.2 }),
    { y: 0.38, z: 0.29, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.8, den: 2.0, tocDo: 2.5 });
}

// C: Ca Chep Vang (Nuoc) - ca chep van vay, vay to mem, rau vang, ngoc nuoc bay tren dau
function dungCaChep(T, goc, boVL, dsDong) {
  const M = { vay: 0xfed7aa, vang: 0xfbbf24, nuoc: 0x38bdf8, ngoc: 0x7dd3fc };
  const bay = taoNhom(T, goc, 0, 0.6, 0);
  bay.rotation.y = -1.1;
  bay.scale.setScalar(1.45);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.55, bienDo: 0.06, tocDo: 1.8 });
  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "vayY", doiTuong: than, bienDo: 0.12, tocDo: 2.2 });

  const vlThan = new T.MeshStandardMaterial({ map: texVayCa(T), roughness: 0.35, metalness: 0.25 });
  boVL.ds.push(vlThan);
  thanNgang(T, than, [[0, -0.34], [0.05, -0.3], [0.09, -0.2], [0.15, -0.05], [0.18, 0.08], [0.16, 0.2], [0.11, 0.29], [0, 0.35]],
    vlThan, { sx: 0.82, sy: 1.18 });

  const mat = matCute(T, "cute", { kichThuoc: 0.11, khoangCach: 0.095, xoayY: 0.75, maHong: false });
  mat.position.set(0, 0.06, 0.25);
  than.add(mat);
  taoKhoi(T, new T.TorusGeometry(0.028, 0.01, 6, 14), boVL.vl(0xe11d48), { z: 0.345, y: -0.02, cha: than });
  // Dom do tancho tren dinh dau
  taoKhoi(T, new T.SphereGeometry(0.07, 14, 8), boVL.vl(0xdc2626, { nham: 0.4 }), { y: 0.15, z: 0.19, sx: 1.1, sy: 0.35, sz: 1, cha: than });

  const vlVay = boVL.vl(0xffedd5, { nham: 0.3, trongSuot: 0.72, haiMat: true, phatSang: 0xfdba74, cuongDo: 0.55 });
  for (const ben of [-1, 1]) {
    const rau = taoNhom(T, than, ben * 0.04, -0.03, 0.33);
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [ben * 0.06, -0.02, 0.03], [ben * 0.13, -0.05, 0], [ben * 0.18, -0.03, -0.06]],
      (t) => 0.009 * (1 - t * 0.7), 5), boVL.vl(M.vang, { kimLoai: 0.6, nham: 0.3 }), { cha: rau });
    dsDong.push({ kieu: "vayY", doiTuong: rau, bienDo: 0.25, tocDo: 2.4, pha: ben });

    const vayNguc = taoNhom(T, than, ben * 0.13, -0.08, 0.1);
    taoKhoi(T, longVu(T, 0.26, 0.26, 0.05), vlVay, { rz: ben * 2.2, rx: -0.5, cha: vayNguc });
    dsDong.push({ kieu: "vayZ", doiTuong: vayNguc, bienDo: 0.3, tocDo: 3.5, pha: ben });
  }
  for (let i = 0; i < 5; i++) {
    taoKhoi(T, longVu(T, 0.17 - i * 0.015, 0.2, 0.03), vlVay, { y: 0.19, z: 0.12 - i * 0.07, rx: -0.5, cha: than });
  }

  const duoi = taoNhom(T, than, 0, 0, -0.32);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.4, tocDo: 3.6 });
  for (let k = -3; k <= 3; k++) {
    taoKhoi(T, longVu(T, 0.44 - Math.abs(k) * 0.03, 0.28, 0.06), vlVay, { rx: -Math.PI / 2 + k * 0.2, cha: duoi });
  }

  const ngoc = taoKhoi(T, new T.SphereGeometry(0.06, 16, 12), boVL.vl(M.ngoc, { phatSang: M.nuoc, cuongDo: 1.4, nham: 0.1, trongSuot: 0.85 }),
    { y: 0.42, z: 0.05, cha: bay });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.2, tocDo: 2, bienDo: 0.2 });
  themHatSang(T, goc, boVL, dsDong, { soHat: 7, rVong: 0.5, yTu: 0.2, yDen: 1.1, mau: M.ngoc, kichThuoc: 0.03 });
}

// B: Kim Nguu Giap Vang (Dat) - bo thien nguu sung vang, giap vai, chom sao Kim Nguu sang tren hong
function dungKimNguu(T, goc, boVL, dsDong) {
  const M = { long: 0x8c3b1c, dam: 0x5b2412, kem: 0xf5e1c0, vang: 0xfbbf24, ngoc: 0x34d399, sao: 0xfff7d6 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22 });
  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.02, tocDo: 1.8 });

  thanNgang(T, than, [[0, -0.45], [0.2, -0.42], [0.3, -0.3], [0.33, -0.1], [0.34, 0.1], [0.32, 0.25], [0.22, 0.4], [0, 0.45]],
    boVL.vl(M.long, { nham: 0.8 }), { y: 0.6, sx: 0.95 });
  taoKhoi(T, new T.SphereGeometry(0.3, 24, 16), boVL.vl(M.long, { nham: 0.8 }), { y: 0.8, z: 0.2, sx: 1.1, sy: 0.9, cha: than });

  for (const [x, z] of [[-0.18, 0.26], [0.18, 0.26], [-0.18, -0.28], [0.18, -0.28]]) {
    taoKhoi(T, new T.CylinderGeometry(0.1, 0.085, 0.38, 12), boVL.vl(M.long), { x, y: 0.24, z, cha: than });
    taoKhoi(T, new T.CylinderGeometry(0.1, 0.105, 0.08, 12), vlVang, { x, y: 0.04, z, cha: than });
  }

  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlVang,
      { x: ben * 0.3, y: 0.86, z: 0.3, rz: -ben * 1.1, sx: 0.75, sy: 0.6, sz: 0.9, cha: than });
    // Chom sao Kim Nguu tren hong
    const sao = [[0.05, 0.72, -0.25], [0.0, 0.62, -0.12], [0.06, 0.55, 0.0], [-0.04, 0.68, 0.02], [0.12, 0.66, 0.08], [0.02, 0.5, 0.14]];
    const nSao = taoNhom(T, than);
    const vlSao = boVL.vl(M.sao, { phatSang: M.vang, cuongDo: 1.6, nham: 0.2 });
    for (const [dy, y, z] of sao) {
      const s = taoKhoi(T, new T.OctahedronGeometry(0.026, 0), vlSao, { x: ben * 0.325, y: y + dy * 0, z, cha: nSao });
      s.castShadow = false;
    }
    const duong = sao.map(([, y, z]) => [ben * 0.33, y, z]);
    taoKhoi(T, hinhOng(T, duong, 0.004, 4), boVL.vlSang(M.vang, 0.9), { cha: nSao });
    dsDong.push({ kieu: "nhipSang", doiTuong: nSao.children[0], tu: 1.0, den: 2.4, tocDo: 2.2 });
  }
  const ngucGiap = taoKhoi(T, new T.OctahedronGeometry(0.06, 1), boVL.vl(M.ngoc, { phatSang: M.ngoc, cuongDo: 1.3, nham: 0.2 }),
    { y: 0.62, z: 0.46, sz: 0.6, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngucGiap, tu: 0.8, den: 2.2, tocDo: 2 });

  const dau = taoNhom(T, than, 0, 0.92, 0.52);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.4 });
  taoKhoi(T, new T.SphereGeometry(0.24, 28, 20), boVL.vl(M.long, { nham: 0.8 }), { sx: 1.1, sy: 0.95, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.15, 18, 12), boVL.vl(M.kem), { y: -0.09, z: 0.2, sx: 1.2, sy: 0.8, sz: 0.8, cha: dau });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.022, 8, 6), boVL.vl(M.dam), { x: ben * 0.06, y: -0.07, z: 0.31, cha: dau });
    taoKhoi(T, new T.SphereGeometry(0.09, 12, 8), boVL.vl(M.long), { x: ben * 0.25, y: 0.05, z: -0.06, sx: 1, sy: 0.4, sz: 0.55, rz: ben * 0.3, cha: dau });
    taoKhoi(T, new T.SphereGeometry(0.035, 10, 6), boVL.vl(M.dam), { x: ben * 0.1, y: 0.13, z: 0.2, sx: 1.6, sy: 0.4, sz: 0.6, rz: ben * 0.35, cha: dau });
    taoKhoi(T, hinhOng(T, [[ben * 0.16, 0.12, 0], [ben * 0.3, 0.17, 0.02], [ben * 0.38, 0.29, 0.07], [ben * 0.35, 0.43, 0.14]],
      (t) => 0.055 * (1 - t * 0.92), 10), vlVang, { cha: dau });
    taoKhoi(T, new T.TorusGeometry(0.05, 0.016, 6, 16), boVL.vl(M.ngoc, { phatSang: M.ngoc, cuongDo: 0.8 }),
      { x: ben * 0.2, y: 0.13, z: 0.0, ry: Math.PI / 2, rz: ben * 0.3, cha: dau });
  }
  taoKhoi(T, new T.TorusGeometry(0.05, 0.012, 6, 18), vlVang, { y: -0.17, z: 0.3, cha: dau });
  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.1, xoayY: 0.3, maHong: false });
  mat.position.set(0, 0.06, 0.215);
  dau.add(mat);

  const duoi = taoNhom(T, than, 0, 0.76, -0.43);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.12, -0.08], [0, -0.3, -0.1]], 0.02, 6), boVL.vl(M.long), { cha: duoi });
  taoKhoi(T, new T.ConeGeometry(0.06, 0.14, 8), boVL.vlSang(M.vang, 1.1), { y: -0.36, z: -0.1, rx: Math.PI, cha: duoi });
  dsDong.push({ kieu: "vayZ", doiTuong: duoi, bienDo: 0.3, tocDo: 2.8 });

  vongDat(T, goc, boVL, dsDong, { r: 0.72, mau: M.vang });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.7, yTu: 0.2, yDen: 1.3, mau: M.vang, kichThuoc: 0.03 });
}

export const MAU_XEM = [
  { ma: "dat-D-cun", ten: "Cún Tuất", hang: "D", nt: "dat", dung: dungCunTuat },
  { ma: "nuoc-C-chep", ten: "Cá Chép Vàng", hang: "C", nt: "nuoc", dung: dungCaChep },
  { ma: "dat-B-nguu", ten: "Kim Ngưu Giáp Vàng", hang: "B", nt: "dat", dung: dungKimNguu },
  { ma: "lua-S-phung", ten: "Phượng Hoàng", hang: "S", nt: "lua", dung: dungPhuongHoang },
];

export function dungThanThu(T, ma) {
  const mau = MAU_XEM.find((m) => m.ma === ma) || MAU_XEM[0];
  const goc = new T.Group();
  goc.name = `than_thu_${mau.ma}`;
  const boVL = taoBoVatLieu(T);
  const dsDong = [];
  mau.dung(T, goc, boVL, dsDong);
  return dongGoiThu(T, goc, dsDong, boVL);
}
