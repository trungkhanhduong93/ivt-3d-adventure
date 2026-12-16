// Claude dung: Dai Bang Gio Hraesvelgr (gio-S-1); trum-TONG o bach-trach.js
import {
  taoKhoi, taoNhom, themHatSang, themHaoQuang, hinhXoay, hinhOng, longVu, gopTheoVatLieu,
} from "../mau-chung.js";
import { texDoc, matThanThanh, vongDat } from "./mau-thu.js";
import { dungBachTrach } from "./bach-trach.js";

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

// Dat long vu (mui +Y) theo huong dir
const TRUC_Y = [0, 1, 0];
function huongTheo(T, mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new T.Vector3(...TRUC_Y), dir.clone().normalize());
  return mesh;
}

// Trum PMKT (Gio): dai bang huy hieu, canh giuong cao chu V, dau ngon long xoe, dau trang may ram, mo quap vang, mong lon
function dungHraesvelgr(T, gocNgoai, boVL, dsDong) {
  // Hang S: thu nho ve 2.6-3.0 m
  const goc = taoNhom(T, gocNgoai);
  goc.scale.setScalar(0.7);
  const M = { than: 0x134e4a, thanSang: 0x1f6f6a, canh: 0x1e5f73, canhGiua: 0x2b8aa3, mut: 0x99f6e4, trang: 0xf8fafc, vang: 0xfbbf24, sang: 0xccfbf1 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.6, nham: 0.3, phatSang: 0xf59e0b, cuongDo: 0.2 });
  const bay = taoNhom(T, goc);
  bay.position.y = 0.2;
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.2, bienDo: 0.16, tocDo: 3.2, pha: Math.PI / 2 });

  // Than dung thang, nguc uon ra
  const vlThan = new T.MeshStandardMaterial({
    map: texDoc(T, ["#0b2f33", "#134e4a", "#1f6f6a"]), roughness: 0.6, metalness: 0.08,
    emissive: 0x042f2e, emissiveIntensity: 0.2,
  });
  boVL.ds.push(vlThan);
  const than = taoNhom(T, bay, 0, 1.3, 0);
  than.rotation.x = 0.1;
  taoKhoi(T, hinhXoay(T, [[0, -0.62], [0.24, -0.55], [0.38, -0.3], [0.44, 0.0], [0.42, 0.25], [0.32, 0.48], [0.18, 0.62], [0, 0.66]], 26), vlThan, { cha: than });
  // Long nguc xep vay ca, nam trong vo than
  const vlLong1 = boVL.vl(M.thanSang, { nham: 0.5 });
  const vlLong2 = boVL.vl(M.than, { nham: 0.55 });
  const banKinh = (y) => (y > 0 ? 0.44 - y * 0.32 : 0.44 + y * 0.25);
  for (let hang = 0; hang < 6; hang++) {
    const y = 0.4 - hang * 0.15;
    const so = 5;
    for (let k = 0; k < so; k++) {
      const a = (k - (so - 1) / 2) * 0.32 + (hang % 2) * 0.16;
      const r = banKinh(y) + 0.005;
      taoKhoi(T, longVu(T, 0.2, 0.17, 0.02), hang % 2 ? vlLong1 : vlLong2,
        { x: Math.sin(a) * r, y, z: Math.cos(a) * r, rz: Math.PI, ry: a, rx: -0.2, cha: than });
    }
  }
  const tim = taoKhoi(T, new T.OctahedronGeometry(0.08, 1), boVL.vl(0xffffff, { phatSang: M.mut, cuongDo: 2, nham: 0.15 }),
    { y: 0.3, z: 0.4, sz: 0.55, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: tim, tu: 1, den: 2.8, tocDo: 2 });
  // Giap nguc vang om truoc than, vien bac ha
  const vlGiap = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22, phatSang: 0xf59e0b, cuongDo: 0.3 });
  taoKhoi(T, new T.SphereGeometry(0.47, 24, 14, -0.9, 1.8, 0.75, 1.1), vlGiap, { y: 0.02, cha: than });
  taoKhoi(T, new T.TorusGeometry(0.2, 0.025, 6, 24), vlGiap, { y: 0.3, z: 0.39, rx: -0.35, cha: than });
  gopTheoVatLieu(than);

  // Co ruff trang + dau trang lon
  taoKhoi(T, hinhOng(T, [[0, 1.8, 0.04], [0, 1.98, 0.1], [0, 2.12, 0.16]], (t) => 0.26 - t * 0.06, 16), boVL.vl(M.trang, { nham: 0.5 }), { cha: bay });
  const dau = taoNhom(T, bay, 0, 2.3, 0.2);
  dsDong.push({ kieu: "vayY", doiTuong: dau, bienDo: 0.12, tocDo: 0.7 });
  const vlDau = boVL.vl(M.trang, { nham: 0.45, phatSang: 0xe0f2fe, cuongDo: 0.08 });
  taoKhoi(T, new T.SphereGeometry(0.27, 28, 22), vlDau, { sx: 0.86, sz: 1.22, cha: dau });
  // Long ga mao sau gay
  for (let k = -2; k <= 2; k++) {
    taoKhoi(T, longVu(T, 0.28, 0.14, 0.03), vlDau, { x: k * 0.07, y: 0.02, z: -0.22, rx: -1.95, rz: k * 0.25, cha: dau });
  }
  // May ram trum mat: gay mat du, khong ac
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.09, 14, 10), vlDau, { x: ben * 0.1, y: 0.15, z: 0.15, sx: 1.5, sy: 0.4, sz: 1, rz: ben * 0.22, cha: dau });
  }
  // Mu vang: vanh tran + 3 long mao vang vuot ra sau, ngoc bac ha giua tran
  taoKhoi(T, new T.TorusGeometry(0.235, 0.03, 8, 32, Math.PI * 1.2), vlVang, { y: 0.12, z: 0.02, rx: -1.3, rz: -Math.PI * 0.1, cha: dau });
  for (let k = -1; k <= 1; k++) {
    huongTheo(T, taoKhoi(T, longVu(T, 0.42 - Math.abs(k) * 0.08, 0.12, 0.03), vlVang, { x: k * 0.08, y: 0.2, z: -0.05, cha: dau }),
      new T.Vector3(k * 0.35, 0.55, -1));
  }
  const ngocTran = taoKhoi(T, new T.OctahedronGeometry(0.045, 0), boVL.vl(0xffffff, { phatSang: M.mut, cuongDo: 2.4, nham: 0.1 }), { y: 0.2, z: 0.2, sy: 1.5, rx: -0.5, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTran, tu: 1.4, den: 3, tocDo: 1.8 });
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.22, khoangCach: 0.12, xoayY: 0.68 });
  mat.position.set(0, 0.035, 0.255);
  dau.add(mat);
  // Mo quap vang: goc mo + moc cong xuong
  taoKhoi(T, new T.SphereGeometry(0.085, 14, 10), vlVang, { y: -0.01, z: 0.3, sx: 1.05, sy: 0.85, sz: 0.9, cha: dau });
  taoKhoi(T, hinhOng(T, [[0, 0.0, 0.32], [0, 0.0, 0.42], [0, -0.05, 0.5], [0, -0.14, 0.52]], (t) => 0.075 * (1 - t * 0.85), 12), vlVang, { cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.05, 10, 8), vlVang, { y: -0.08, z: 0.38, sx: 1.1, sy: 0.6, cha: dau });

  // Canh huy hieu: xuong canh giuong cao, long phu, long thu cap, 7 long so cap xoe ngon o dinh
  const vlPhu = boVL.vl(M.canh, { nham: 0.5, haiMat: true });
  const vlThuCap = boVL.vl(M.canhGiua, { nham: 0.45, haiMat: true, phatSang: 0x0e7490, cuongDo: 0.12 });
  const vlSoCap = boVL.vl(0x1d7a73, { nham: 0.45, haiMat: true, phatSang: 0x0f766e, cuongDo: 0.15 });
  const vlMut = boVL.vl(M.mut, { haiMat: true, phatSang: M.mut, cuongDo: 0.9, nham: 0.3 });
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, bay, ben * 0.3, 1.78, -0.08);
    canh.rotation.y = ben * 0.22;
    canh.scale.setScalar(1.2);
    // Giap vai vang 2 lop
    taoKhoi(T, new T.SphereGeometry(0.17, 16, 10, 0, Math.PI * 2, 0, 1.6), vlVang, { x: ben * 0.06, y: 0.06, rz: -ben * 0.5, cha: canh });
    taoKhoi(T, new T.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, 1.6), vlVang, { x: ben * 0.2, y: 0.12, rz: -ben * 0.7, cha: canh });
    const vai = new T.Vector3(0, 0, 0);
    const khuyu = new T.Vector3(ben * 0.7, 0.42, 0);
    const coTay = new T.Vector3(ben * 1.25, 1.05, 0);
    const xuong = (u) => (u < 0.5 ? vai.clone().lerp(khuyu, u * 2) : khuyu.clone().lerp(coTay, (u - 0.5) * 2));
    taoKhoi(T, hinhOng(T, [vai, khuyu, coTay], (t) => 0.09 * (1 - t * 0.55), 10), vlVang, { cha: canh });
    // Long thu cap: cup xuong-ra ngoai doc xuong canh
    for (let i = 0; i < 11; i++) {
      const u = 0.06 + i * 0.085;
      const p = xuong(u);
      const dir = new T.Vector3(ben * (0.25 + u * 0.55), -1, 0);
      huongTheo(T, taoKhoi(T, longVu(T, 0.62 + u * 0.25, 0.24, 0.03), vlThuCap, { x: p.x, y: p.y, z: -0.02, cha: canh }), dir);
    }
    // Long phu 2 hang de len goc long thu cap
    for (const [hang, dai, z] of [[0, 0.3, 0.03], [1, 0.42, 0.015]]) {
      for (let i = 0; i < 9; i++) {
        const u = 0.05 + i * 0.105 + hang * 0.05;
        const p = xuong(u);
        const dir = new T.Vector3(ben * (0.2 + u * 0.5), -1, 0);
        huongTheo(T, taoKhoi(T, longVu(T, dai, 0.2, 0.02), vlPhu, { x: p.x, y: p.y - 0.02, z, cha: canh }), dir);
      }
    }
    // 7 long so cap xoe tu co tay, chop sang mau bac ha
    for (let k = 0; k < 7; k++) {
      const goc2 = 0.15 + k * 0.2;
      const dir = new T.Vector3(ben * Math.sin(goc2), Math.cos(goc2), 0);
      const dai = 0.95 - Math.abs(k - 2) * 0.07;
      const goc3 = coTay.clone().add(new T.Vector3(ben * -0.04 * k, -0.06 * k, 0));
      const l = huongTheo(T, taoKhoi(T, longVu(T, dai, 0.2, 0.03), vlSoCap, { x: goc3.x, y: goc3.y, z: -0.03 + k * 0.004, cha: canh }), dir);
      const dau2 = goc3.clone().add(dir.clone().multiplyScalar(dai * 0.86));
      huongTheo(T, taoKhoi(T, longVu(T, dai * 0.16, 0.1, 0.01), vlMut, { x: dau2.x, y: dau2.y, z: l.position.z + 0.012, cha: canh }), dir);
    }
    // Luoi gio: 3 vet bac ha dai keo sau mut canh
    for (let k = 0; k < 3; k++) {
      const goc2 = 0.35 + k * 0.4;
      const dir = new T.Vector3(ben * Math.sin(goc2), Math.cos(goc2), -0.25);
      const p = coTay.clone().add(dir.clone().multiplyScalar(0.85));
      huongTheo(T, taoKhoi(T, longVu(T, 0.75, 0.06, 0.02), vlMut, { x: p.x, y: p.y, z: -0.08, cha: canh }), dir);
    }
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: -ben * 0.12, bienDo: 0.3, tocDo: 3.2, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi quat 9 long, chop trang
  const duoi = taoNhom(T, bay, 0, 0.78, -0.3);
  for (let k = -4; k <= 4; k++) {
    const dir = new T.Vector3(Math.sin(k * 0.13), -1, -0.55);
    huongTheo(T, taoKhoi(T, longVu(T, 0.6, 0.2, 0.03), vlSoCap, { x: k * 0.03, z: -Math.abs(k) * 0.005, cha: duoi }), dir);
    huongTheo(T, taoKhoi(T, longVu(T, 0.18, 0.17, 0.01), boVL.vl(M.trang, { haiMat: true, nham: 0.4 }),
      { x: k * 0.03 + Math.sin(k * 0.13) * 0.48, y: -0.48, z: -0.27, cha: duoi }), dir);
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.08, tocDo: 1.1 });

  // 3 dai gio xoan quanh than
  const gio = taoNhom(T, goc, 0, 0, 0);
  const vlGio = boVL.vl(M.sang, { trongSuot: 0.5, haiMat: true, phatSang: M.mut, cuongDo: 1.1 });
  for (let d = 0; d < 3; d++) {
    const diem = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const a = u * Math.PI * 2.2 + (d * Math.PI * 2) / 3;
      const r = 1.0 - u * 0.25;
      diem.push([Math.cos(a) * r, 0.2 + u * 1.6, Math.sin(a) * r]);
    }
    taoKhoi(T, hinhOng(T, diem, (t) => 0.03 * Math.sin(Math.PI * t) + 0.006, 6), vlGio, { cha: gio });
  }
  gopTheoVatLieu(gio);
  dsDong.push({ kieu: "xoayY", doiTuong: gio, tocDo: 0.9 });

  themHaoQuang(T, bay, boVL, dsDong, { y: 2.1, z: -0.6, r: 1.0, mau: 0xccfbf1, mauPhu: M.mut, nhieuLop: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 20, rVong: 1.35, yTu: 0.3, yDen: 3.2, mau: M.mut, kichThuoc: 0.04 });
  vongDat(T, goc, boVL, dsDong, { r: 1.15, mau: M.mut });
}

export const THU_TRUM = [
  { ma: "gio-S-1", ten: "Đại Bàng Gió Hræsvelgr", hang: "S", nt: "gio", dung: dungHraesvelgr },
  { ma: "trum-TONG", ten: "Bạch Trạch Kim Giáp", hang: "TRUM", nt: "tong", dung: dungBachTrach },
];
