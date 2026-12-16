// 2 trum Claude dung: Dai Bang Gio Hraesvelgr (PMKT), Hoang Long Tu Sac (TONG)
import {
  taoKhoi, taoNhom, themHatSang, themHaoQuang, hinhXoay, hinhOng, longVu, gopTheoVatLieu,
} from "../mau-chung.js";
import { texDoc, matThanThanh, vongDat } from "./mau-thu.js";

// Canh vien long tron (cach cua Phuong Hoang), mat phang XY, goc o (0,0)
function hinhCanh(T, ben, tiLe, soLong, dsChop) {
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
    if (dsChop && i > soLong - 7) dsChop.push([cx, cy]);
  }
  sh.lineTo(0, 0);
  return new T.ShapeGeometry(sh, 6);
}

// Vuong mien vang: vanh + 5 chop co ngoc sang
function vuongMien(T, cha, boVL, dsDong, { y = 0, z = 0, r = 0.13, mauNgoc = 0x67e8f9, nghieng = -0.25 } = {}) {
  const n = taoNhom(T, cha, 0, y, z);
  n.rotation.x = nghieng;
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.85, nham: 0.2, phatSang: 0xf59e0b, cuongDo: 0.35 });
  taoKhoi(T, new T.CylinderGeometry(r, r * 1.05, r * 0.45, 20, 1, true), vlVang, { cha: n });
  taoKhoi(T, new T.TorusGeometry(r * 1.03, r * 0.08, 6, 24), vlVang, { rx: Math.PI / 2, y: -r * 0.22, cha: n });
  const gChop = new T.ConeGeometry(r * 0.22, r * 0.75, 8);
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

// Trum PMKT (Gio): dai bang khong lo trang bac ha, sai canh 3 lop, dai gio xoan quanh than
function dungHraesvelgr(T, goc, boVL, dsDong) {
  const M = { trang: 0xf8fafc, bacHa: 0x5eead4, ngoc: 0x14b8a6, troi: 0x7dd3fc, bac: 0xcbd5e1, vang: 0xfbbf24, sang: 0xccfbf1 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.8, nham: 0.25, phatSang: 0xf59e0b, cuongDo: 0.25 });
  const bay = taoNhom(T, goc);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0, bienDo: 0.08, tocDo: 1.2 });

  const vlThan = new T.MeshStandardMaterial({
    map: texDoc(T, ["#5eead4", "#e0f2fe", "#ffffff"]), roughness: 0.55, metalness: 0.05,
    emissive: 0x0f766e, emissiveIntensity: 0.12,
  });
  boVL.ds.push(vlThan);
  const than = taoNhom(T, bay, 0, 1.45, 0);
  than.rotation.x = 0.28;
  taoKhoi(T, hinhXoay(T, [[0, -0.55], [0.2, -0.47], [0.33, -0.25], [0.37, 0.02], [0.33, 0.27], [0.22, 0.46], [0, 0.55]], 24), vlThan, { cha: than });
  // Long nguc bac, xen hang trang
  const banKinh = (y) => 0.37 - Math.abs(y - 0.02) * 0.2;
  for (let hang = 0; hang < 4; hang++) {
    const y = 0.4 - hang * 0.1;
    for (let k = -2; k <= 2; k++) {
      const x = k * 0.085;
      const z = Math.sqrt(Math.max(0, banKinh(y) ** 2 - x * x)) - 0.015;
      taoKhoi(T, longVu(T, 0.2, 0.12, 0.035), hang % 2 ? boVL.vl(M.bac, { nham: 0.3, kimLoai: 0.3 }) : boVL.vl(M.trang, { nham: 0.45 }),
        { x, y, z, rz: Math.PI, ry: x * 1.6, cha: than });
    }
  }
  const tim = taoKhoi(T, new T.OctahedronGeometry(0.075, 1), boVL.vl(0xffffff, { phatSang: M.bacHa, cuongDo: 1.8, nham: 0.15 }),
    { y: 0.42, z: 0.3, sz: 0.6, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: tim, tu: 1, den: 2.8, tocDo: 2 });
  // Mong vang co quap mem
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.04, 0.032, 0.3, 8), vlVang, { x: ben * 0.13, y: -0.58, z: 0.06, rx: 0.35, cha: than });
    for (let k = -1; k <= 1; k++) {
      taoKhoi(T, new T.SphereGeometry(0.032, 10, 8), vlVang, { x: ben * 0.13 + k * 0.035, y: -0.74, z: 0.14, sz: 1.8, cha: than });
    }
  }
  gopTheoVatLieu(than);

  // Co + dau
  taoKhoi(T, hinhOng(T, [[0, 1.85, 0.12], [0, 2.05, 0.2], [0, 2.25, 0.26]], (t) => 0.2 - t * 0.06, 14),
    boVL.vl(M.trang, { nham: 0.5 }), { cha: bay });
  const dau = taoNhom(T, bay, 0, 2.45, 0.34);
  dau.scale.setScalar(1.25);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.1 });
  taoKhoi(T, new T.SphereGeometry(0.24, 26, 20), boVL.vl(M.trang, { nham: 0.45 }), { sx: 0.92, sz: 1.1, cha: dau });
  // May xanh ngoc tren tran
  taoKhoi(T, new T.SphereGeometry(0.1, 14, 10), boVL.vl(M.bacHa, { nham: 0.4, phatSang: M.ngoc, cuongDo: 0.2 }),
    { y: 0.13, z: 0.12, sx: 2.1, sy: 0.55, sz: 1.1, cha: dau });
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.21, khoangCach: 0.13, xoayY: 0.62 });
  mat.position.set(0, 0.05, 0.235);
  dau.add(mat);
  // Mo vang cong tron dau
  taoKhoi(T, new T.ConeGeometry(0.075, 0.24, 12), vlVang, { y: -0.04, z: 0.33, rx: Math.PI / 2 + 0.45, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.035, 10, 8), vlVang, { y: -0.13, z: 0.4, cha: dau });
  // Mao 5 long bac ha ra sau
  const mao = taoNhom(T, dau, 0, 0.12, -0.08);
  const vlMao = boVL.vl(M.bacHa, { phatSang: M.ngoc, cuongDo: 0.8, nham: 0.3, haiMat: true });
  for (let k = -2; k <= 2; k++) {
    taoKhoi(T, longVu(T, 0.42 - Math.abs(k) * 0.06, 0.12, 0.04), vlMao, { x: k * 0.06, rx: -2.1 + Math.abs(k) * 0.12, rz: k * 0.18, cha: mao });
  }
  dsDong.push({ kieu: "vayX", doiTuong: mao, bienDo: 0.1, tocDo: 2 });
  gopTheoVatLieu(mao);
  vuongMien(T, dau, boVL, dsDong, { y: 0.24, z: -0.02, r: 0.12, mauNgoc: M.bacHa });

  // Canh: trang - bac ha - xanh troi, sai rong
  const lop = [
    { tiLe: 1.75, mau: M.trang, z: -0.04, so: 10 },
    { tiLe: 1.35, mau: M.bacHa, z: 0, so: 9 },
    { tiLe: 0.85, mau: M.troi, z: 0.04, so: 7 },
  ];
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, bay, ben * 0.28, 1.75, -0.05);
    canh.rotation.y = ben * 0.3;
    for (const l of lop) {
      const dsChop = l === lop[0] ? [] : null;
      taoKhoi(T, hinhCanh(T, ben, l.tiLe, l.so, dsChop),
        boVL.vl(l.mau, { nham: 0.4, haiMat: true, phatSang: l.mau === M.trang ? M.sang : l.mau, cuongDo: 0.3, kimLoai: 0.15 }),
        { z: l.z, cha: canh });
      for (const [x, y] of dsChop || []) {
        const h = taoKhoi(T, new T.OctahedronGeometry(0.04, 0), boVL.vlSang(M.sang, 1.7), { x, y, z: -0.05, cha: canh });
        h.castShadow = false;
      }
    }
    const mep = (u) => [ben * 1.15 * 1.75 * u, 0.85 * 1.75 * Math.sin(u * 1.45), 0.01];
    taoKhoi(T, hinhOng(T, [0, 0.25, 0.5, 0.75, 1].map(mep), (t) => 0.06 * (1 - t * 0.6), 8), vlVang, { cha: canh });
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: 0, bienDo: 0.14, tocDo: 1.6, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi quat 7 long, chop sang
  const duoi = taoNhom(T, bay, 0, 1.05, -0.3);
  duoi.rotation.x = 0.5;
  for (let k = -3; k <= 3; k++) {
    taoKhoi(T, longVu(T, 0.62 - Math.abs(k) * 0.05, 0.2, 0.05), boVL.vl(k % 2 ? M.bacHa : M.trang, { haiMat: true, nham: 0.4, phatSang: M.ngoc, cuongDo: 0.15 }),
      { rx: -Math.PI / 2 - 0.4, rz: k * 0.2, y: 0, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.1, tocDo: 1.3 });

  // 3 dai gio xoan quanh than
  const gio = taoNhom(T, goc, 0, 0, 0);
  const vlGio = boVL.vl(M.sang, { trongSuot: 0.55, haiMat: true, phatSang: M.bacHa, cuongDo: 1.1 });
  for (let d = 0; d < 3; d++) {
    const diem = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const a = u * Math.PI * 2.4 + (d * Math.PI * 2) / 3;
      const r = 0.95 - u * 0.3;
      diem.push([Math.cos(a) * r, 0.25 + u * 1.9, Math.sin(a) * r]);
    }
    taoKhoi(T, hinhOng(T, diem, (t) => 0.03 * Math.sin(Math.PI * t) + 0.006, 6), vlGio, { cha: gio });
  }
  gopTheoVatLieu(gio);
  dsDong.push({ kieu: "xoayY", doiTuong: gio, tocDo: 0.9 });

  themHaoQuang(T, bay, boVL, dsDong, { y: 2.05, z: -0.55, r: 1.05, mau: 0xccfbf1, mauPhu: M.bacHa, nhieuLop: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 24, rVong: 1.3, yTu: 0.3, yDen: 3, mau: M.bacHa, kichThuoc: 0.04 });
  vongDat(T, goc, boVL, dsDong, { r: 1.15, mau: M.bacHa });
  vongDat(T, goc, boVL, dsDong, { r: 0.8, mau: M.troi, y: 0.12 });
}

// Trum TONG: rong vang A Dong cuon xoan quanh ngoc than, 4 ngoc nguyen to bay quanh
function dungHoangLong(T, goc, boVL, dsDong) {
  const M = { vang: 0xfbbf24, vangDam: 0xd97706, kem: 0xfef3c7, do: 0xdc2626, sang: 0xfff7d6 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22, phatSang: M.vangDam, cuongDo: 0.3 });
  const vlThan = new T.MeshStandardMaterial({
    map: texDoc(T, ["#b45309", "#f59e0b", "#fde68a", "#f59e0b"]), roughness: 0.35, metalness: 0.55,
    emissive: 0x92400e, emissiveIntensity: 0.25,
  });
  boVL.ds.push(vlThan);
  const rong = taoNhom(T, goc);
  dsDong.push({ kieu: "bay", doiTuong: rong, y0: 0, bienDo: 0.06, tocDo: 1.1 });

  // Than xoan 2.5 vong, dau o phia +Z
  const diem = [];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = Math.PI / 2 - Math.PI * 4 * (1 - u);
    const r = 0.62 - u * 0.12;
    diem.push([Math.cos(a) * r, 0.3 + u * 1.7, Math.sin(a) * r]);
  }
  const [hx, hy, hz] = diem[N];
  diem.push([hx * 0.5, hy + 0.2, hz + 0.18]);
  const banKinhThan = (t) => 0.035 + 0.13 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5);
  const than = taoNhom(T, rong);
  taoKhoi(T, hinhOng(T, diem, banKinhThan, 14), vlThan, { cha: than });
  // Vay lung do + bung kem doc than
  const vlVay = boVL.vl(M.do, { phatSang: M.do, cuongDo: 0.5, nham: 0.35, haiMat: true });
  const gVay = longVu(T, 0.15, 0.13, 0.03);
  const vlVayLung = boVL.vl(0xfdba74, { phatSang: 0xf97316, cuongDo: 0.6, nham: 0.35, haiMat: true });
  for (let i = 3; i < N - 1; i += 3) {
    const [x, y, z] = diem[i];
    const t = i / N;
    const r = banKinhThan(t);
    const len = Math.hypot(x, z) || 1;
    taoKhoi(T, gVay, vlVayLung, { x: (x / len) * (len + r * 0.6), y: y + r * 0.7, z: (z / len) * (len + r * 0.6), ry: Math.atan2(x, z), rx: -0.3, sx: 0.5 + t, sy: 0.5 + t, cha: than });
  }
  // Mong vang 4 chan
  for (const i of [12, 18, 28, 34]) {
    const [x, y, z] = diem[i];
    const len = Math.hypot(x, z) || 1;
    taoKhoi(T, hinhOng(T, [[x, y, z], [x * 1.25, y - 0.12, z * 1.25], [x * 1.35, y - 0.2, z * 1.35]], 0.035, 6), vlVang, { cha: than });
    taoKhoi(T, new T.SphereGeometry(0.05, 10, 8), vlVang, { x: (x / len) * len * 1.38, y: y - 0.22, z: (z / len) * len * 1.38, cha: than });
  }
  // Chop duoi: bong lua vang sang
  const chopDuoi = taoKhoi(T, longVu(T, 0.34, 0.2, 0.05), boVL.vl(M.sang, { phatSang: M.vang, cuongDo: 1.4, haiMat: true }),
    { x: diem[0][0], y: diem[0][1] - 0.05, z: diem[0][2], rx: Math.PI, cha: rong });
  dsDong.push({ kieu: "nhipSang", doiTuong: chopDuoi, tu: 1, den: 2.4, tocDo: 2 });
  gopTheoVatLieu(than);

  // Dau rong
  const dau = taoNhom(T, rong, hx * 0.5, hy + 0.32, hz + 0.34);
  dau.scale.setScalar(1.3);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.2 });
  taoKhoi(T, new T.SphereGeometry(0.21, 24, 18), vlThan, { sx: 1.05, sy: 0.92, sz: 1.05, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.15, 20, 14), boVL.vl(M.vang, { nham: 0.3, kimLoai: 0.5 }), { y: -0.05, z: 0.2, sx: 1.05, sy: 0.75, sz: 1.2, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), boVL.vl(0x7c2d12, { nham: 0.6 }), { x: 0.055, y: 0.0, z: 0.36, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), boVL.vl(0x7c2d12, { nham: 0.6 }), { x: -0.055, y: 0.0, z: 0.36, cha: dau });
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.19, khoangCach: 0.11, xoayY: 0.62 });
  mat.position.set(0, 0.06, 0.2);
  dau.add(mat);
  // Long may tren tran + an than
  const an = taoKhoi(T, new T.OctahedronGeometry(0.03, 0), boVL.vl(0xffffff, { phatSang: 0xfde047, cuongDo: 2.4, nham: 0.1 }),
    { y: 0.15, z: 0.17, sy: 1.6, rx: -0.4, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.4, den: 3.2, tocDo: 1.7 });
  // Sung nai vang 2 nhanh
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.14, -0.04], [ben * 0.15, 0.3, -0.14], [ben * 0.2, 0.46, -0.3]], (t) => 0.03 * (1 - t * 0.6), 6), vlVang, { cha: dau });
    taoKhoi(T, hinhOng(T, [[ben * 0.15, 0.3, -0.14], [ben * 0.25, 0.36, -0.1], [ben * 0.32, 0.44, -0.12]], (t) => 0.02 * (1 - t * 0.6), 6), vlVang, { cha: dau });
  }
  // Rau dai uon song
  const rau = taoNhom(T, dau);
  const vlRau = boVL.vl(M.sang, { phatSang: M.vang, cuongDo: 1, nham: 0.3 });
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.09, -0.02, 0.34], [ben * 0.3, 0.02, 0.36], [ben * 0.48, -0.1, 0.22], [ben * 0.62, -0.02, 0.02], [ben * 0.7, -0.14, -0.14]],
      (t) => 0.014 * (1 - t * 0.7), 5), vlRau, { cha: rau });
  }
  dsDong.push({ kieu: "vayY", doiTuong: rau, bienDo: 0.08, tocDo: 1.6 });
  // Bom do sau gay
  const bom = taoNhom(T, dau, 0, 0.05, -0.15);
  for (let k = 0; k < 7; k++) {
    const a = -1 + k * 0.33;
    taoKhoi(T, longVu(T, 0.3, 0.13, 0.04), vlVay, { x: Math.sin(a) * 0.17, y: Math.cos(a) * 0.08, rx: -2.4, rz: a * 0.8, cha: bom });
  }
  dsDong.push({ kieu: "vayX", doiTuong: bom, bienDo: 0.1, tocDo: 2 });
  gopTheoVatLieu(bom);
  vuongMien(T, dau, boVL, dsDong, { y: 0.22, z: -0.04, r: 0.12, mauNgoc: 0xfde047 });

  // Ngoc than giua vong xoan + 4 ngoc nguyen to bay quanh
  const ngoc = taoKhoi(T, new T.SphereGeometry(0.24, 24, 18), boVL.vl(0xfffbeb, { phatSang: M.vang, cuongDo: 1.6, nham: 0.1, trongSuot: 0.85 }),
    { y: 1.15, cha: goc });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 1.2, den: 2.4, tocDo: 1.3 });
  const quy = taoNhom(T, goc, 0, 1.15, 0);
  const NT4 = [0x4ade80, 0x38bdf8, 0xf97316, 0x2dd4bf];
  NT4.forEach((m, i) => {
    const a = (i / 4) * Math.PI * 2;
    const h = taoKhoi(T, new T.IcosahedronGeometry(0.085, 1), boVL.vl(m, { phatSang: m, cuongDo: 0.9, nham: 0.2 }),
      { x: Math.cos(a) * 1.05, y: Math.sin(a * 2) * 0.25, z: Math.sin(a) * 1.05, cha: quy });
    h.castShadow = false;
    dsDong.push({ kieu: "nhipSang", doiTuong: h, tu: 1.2, den: 2.8, tocDo: 1.5 + i * 0.3 });
  });
  dsDong.push({ kieu: "xoayY", doiTuong: quy, tocDo: 0.7 });

  themHaoQuang(T, goc, boVL, dsDong, { y: 1.95, z: -0.75, r: 1.1, mau: 0xfef08a, mauPhu: M.vang, nhieuLop: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 24, rVong: 1.25, yTu: 0.3, yDen: 2.7, mau: 0xfde047, kichThuoc: 0.04 });
  vongDat(T, goc, boVL, dsDong, { r: 1.1, mau: M.vang });
  vongDat(T, goc, boVL, dsDong, { r: 0.78, mau: 0xfb923c, y: 0.12 });
}

export const THU_TRUM = [
  { ma: "trum-PMKT", ten: "Đại Bàng Gió Hræsvelgr", hang: "TRUM", nt: "gio", dung: dungHraesvelgr },
  { ma: "trum-TONG", ten: "Hoàng Long Tứ Sắc", hang: "TRUM", nt: "tong", dung: dungHoangLong },
];
