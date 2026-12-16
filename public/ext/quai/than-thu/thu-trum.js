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

// Dat long vu (mui +Y) theo huong dir
const TRUC_Y = [0, 1, 0];
function huongTheo(T, mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new T.Vector3(...TRUC_Y), dir.clone().normalize());
  return mesh;
}

// Van vay rong: vang kim, vay cung xep lop
function texVayRong(T) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 0, 128, 128);
  for (let hang = 0; hang < 5; hang++) {
    for (let cot = 0; cot < 5; cot++) {
      const x = cot * 32 + (hang % 2) * 16;
      const y = hang * 32;
      const g = ctx.createRadialGradient(x, y + 6, 2, x, y + 6, 20);
      g.addColorStop(0, "#fde68a");
      g.addColorStop(0.7, "#f59e0b");
      g.addColorStop(1, "#b45309");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = "rgba(120,53,15,0.7)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

// Trum PMKT (Gio): dai bang huy hieu, canh giuong cao chu V, dau ngon long xoe, dau trang may ram, mo quap vang, mong lon
function dungHraesvelgr(T, goc, boVL, dsDong) {
  const M = { than: 0x134e4a, thanSang: 0x1f6f6a, canh: 0x1e5f73, canhGiua: 0x2b8aa3, mut: 0x99f6e4, trang: 0xf8fafc, vang: 0xfbbf24, sang: 0xccfbf1 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.6, nham: 0.3, phatSang: 0xf59e0b, cuongDo: 0.2 });
  const bay = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: bay, bienDo: 0.015, tocDo: 1.4 });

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
  gopTheoVatLieu(than);

  // Dui long + chan vang + mong quap lon
  const chan = taoNhom(T, bay);
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.17, 16, 12), vlThan, { x: ben * 0.2, y: 0.72, z: 0.05, sy: 1.3, cha: chan });
    taoKhoi(T, new T.CylinderGeometry(0.06, 0.07, 0.5, 10), vlVang, { x: ben * 0.22, y: 0.36, z: 0.08, cha: chan });
    for (const [goc2, dai] of [[-0.5, 1], [0, 1.1], [0.5, 1], [Math.PI, 0.8]]) {
      const dx = Math.sin(goc2) * 0.17 * dai;
      const dz = Math.cos(goc2) * 0.17 * dai;
      taoKhoi(T, hinhOng(T, [[ben * 0.22, 0.1, 0.08], [ben * 0.22 + dx * 0.7, 0.07, 0.08 + dz * 0.7], [ben * 0.22 + dx, 0.03, 0.08 + dz]], (t) => 0.035 * (1 - t * 0.5), 6), vlVang, { cha: chan });
      taoKhoi(T, new T.ConeGeometry(0.025, 0.08, 6), boVL.vl(0x1f2937, { nham: 0.3, kimLoai: 0.4 }),
        { x: ben * 0.22 + dx * 1.15, y: 0.01, z: 0.08 + dz * 1.15, rx: Math.cos(goc2) * 1.9, rz: -Math.sin(goc2) * 1.9, cha: chan });
    }
  }
  gopTheoVatLieu(chan);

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
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.22, khoangCach: 0.12, xoayY: 0.68 });
  mat.position.set(0, 0.035, 0.255);
  dau.add(mat);
  // Mo quap vang: goc mo + moc cong xuong
  taoKhoi(T, new T.SphereGeometry(0.085, 14, 10), vlVang, { y: -0.01, z: 0.3, sx: 1.05, sy: 0.85, sz: 0.9, cha: dau });
  taoKhoi(T, hinhOng(T, [[0, 0.0, 0.32], [0, 0.0, 0.42], [0, -0.05, 0.5], [0, -0.14, 0.52]], (t) => 0.075 * (1 - t * 0.85), 12), vlVang, { cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.05, 10, 8), vlVang, { y: -0.08, z: 0.38, sx: 1.1, sy: 0.6, cha: dau });
  vuongMien(T, dau, boVL, dsDong, { y: 0.24, z: -0.04, r: 0.12, mauNgoc: M.mut });

  // Canh huy hieu: xuong canh giuong cao, long phu, long thu cap, 7 long so cap xoe ngon o dinh
  const vlXuong = boVL.vl(M.canh, { nham: 0.5 });
  const vlPhu = boVL.vl(M.canh, { nham: 0.5, haiMat: true });
  const vlThuCap = boVL.vl(M.canhGiua, { nham: 0.45, haiMat: true, phatSang: 0x0e7490, cuongDo: 0.12 });
  const vlSoCap = boVL.vl(0x1d7a73, { nham: 0.45, haiMat: true, phatSang: 0x0f766e, cuongDo: 0.15 });
  const vlMut = boVL.vl(M.mut, { haiMat: true, phatSang: M.mut, cuongDo: 0.9, nham: 0.3 });
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, bay, ben * 0.3, 1.78, -0.08);
    canh.rotation.y = ben * 0.22;
    const vai = new T.Vector3(0, 0, 0);
    const khuyu = new T.Vector3(ben * 0.7, 0.42, 0);
    const coTay = new T.Vector3(ben * 1.25, 1.05, 0);
    const xuong = (u) => (u < 0.5 ? vai.clone().lerp(khuyu, u * 2) : khuyu.clone().lerp(coTay, (u - 0.5) * 2));
    taoKhoi(T, hinhOng(T, [vai, khuyu, coTay], (t) => 0.09 * (1 - t * 0.55), 10), vlXuong, { cha: canh });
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
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: 0, bienDo: 0.09, tocDo: 1.3, pha: ben > 0 ? 0 : Math.PI });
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
  themHatSang(T, goc, boVL, dsDong, { soHat: 24, rVong: 1.35, yTu: 0.3, yDen: 3.2, mau: M.mut, kichThuoc: 0.04 });
  vongDat(T, goc, boVL, dsDong, { r: 1.15, mau: M.mut });
  vongDat(T, goc, boVL, dsDong, { r: 0.8, mau: 0x7dd3fc, y: 0.12 });
}

// Trum TONG: rong vang A Dong 4 chan mong vuot, vay kim, bom lua doc lung, cuon quanh ngoc than; 4 ngoc nguyen to bay quanh
function dungHoangLong(T, goc, boVL, dsDong) {
  const M = { vang: 0xfbbf24, vangDam: 0xd97706, kem: 0xfef3c7, do: 0xdc2626, cam: 0xf97316, sang: 0xfff7d6 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22, phatSang: M.vangDam, cuongDo: 0.3 });
  const texVay = texVayRong(T);
  texVay.repeat.set(5, 22);
  const vlThan = new T.MeshStandardMaterial({ map: texVay, roughness: 0.32, metalness: 0.6, emissive: 0x92400e, emissiveIntensity: 0.28 });
  boVL.ds.push(vlThan);
  const vlBung = boVL.vl(M.kem, { nham: 0.4, kimLoai: 0.2, phatSang: 0xfde68a, cuongDo: 0.15 });
  const vlBom = boVL.vl(M.do, { phatSang: M.do, cuongDo: 0.55, nham: 0.35, haiMat: true });
  const vlBom2 = boVL.vl(M.cam, { phatSang: M.cam, cuongDo: 0.7, nham: 0.35, haiMat: true });
  const rong = taoNhom(T, goc);
  dsDong.push({ kieu: "bay", doiTuong: rong, y0: 0, bienDo: 0.06, tocDo: 1.1 });

  // Than xoan 2 vong, dau phia +Z
  const diem = [];
  const N = 44;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = Math.PI / 2 - Math.PI * 4 * (1 - u);
    const r = 0.66 - u * 0.12;
    diem.push(new T.Vector3(Math.cos(a) * r, 0.3 + u * 1.7, Math.sin(a) * r));
  }
  const dHead = diem[N];
  diem.push(new T.Vector3(dHead.x * 0.5, dHead.y + 0.22, dHead.z + 0.2));
  const banKinhThan = (t) => 0.04 + 0.15 * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.5);
  const than = taoNhom(T, rong);
  taoKhoi(T, hinhOng(T, diem, banKinhThan, 16), vlThan, { cha: than });
  const len = diem.length;
  const tiepTuyen = (i) => diem[Math.min(len - 1, i + 1)].clone().sub(diem[Math.max(0, i - 1)]).normalize();
  const LEN = new T.Vector3(0, 1, 0);
  for (let i = 2; i < N; i++) {
    if (i % 2 && i % 4 !== 1) continue;
    const t = i / (len - 1);
    const r = banKinhThan(t);
    const p = diem[i];
    const tt = tiepTuyen(i);
    // Bung kem: dai tam bung duoi than
    taoKhoi(T, new T.SphereGeometry(r * 0.78, 8, 5), vlBung, { x: p.x, y: p.y - r * 0.5, z: p.z, sy: 0.5, cha: than });
    // Bom lua doc lung: long vu nghieng ra sau
    if (i % 2 === 0) {
      const dir = LEN.clone().multiplyScalar(1).addScaledVector(tt, -0.9);
      huongTheo(T, taoKhoi(T, longVu(T, 0.16 + t * 0.16, 0.12 + t * 0.06, 0.04), i % 4 ? vlBom2 : vlBom,
        { x: p.x, y: p.y + r * 0.82, z: p.z, cha: than }), dir);
    }
  }
  // 4 chan: dui, khuyu co tum long lua, ban chan 4 mong vang
  const vlMong = boVL.vl(0xfffbeb, { kimLoai: 0.5, nham: 0.2, phatSang: 0xfde68a, cuongDo: 0.3 });
  for (const i of [36, 22]) {
    const t = i / (len - 1);
    const r = banKinhThan(t);
    const p = diem[i];
    const tt = tiepTuyen(i);
    const ngang = new T.Vector3().crossVectors(tt, LEN).normalize();
    for (const ben of [-1, 1]) {
      const vai = p.clone().addScaledVector(ngang, ben * r * 0.75);
      const khuyu = vai.clone().addScaledVector(ngang, ben * 0.2).addScaledVector(tt, 0.06).add(new T.Vector3(0, 0.02, 0));
      const coChan = khuyu.clone().addScaledVector(tt, 0.1).add(new T.Vector3(0, -0.2, 0)).addScaledVector(ngang, ben * 0.03);
      taoKhoi(T, hinhOng(T, [vai, khuyu, coChan], (u) => 0.075 - u * 0.03, 10), vlThan, { cha: than });
      huongTheo(T, taoKhoi(T, longVu(T, 0.2, 0.14, 0.04), vlBom2, { x: khuyu.x, y: khuyu.y, z: khuyu.z, cha: than }),
        tt.clone().multiplyScalar(-1).add(new T.Vector3(0, 0.6, 0)));
      taoKhoi(T, new T.SphereGeometry(0.065, 12, 10), vlThan, { x: coChan.x, y: coChan.y, z: coChan.z, sy: 0.75, cha: than });
      for (let k = 0; k < 4; k++) {
        const lech = (k - 1.5) * 0.035;
        const goc2 = coChan.clone().addScaledVector(ngang, lech).addScaledVector(tt, 0.03);
        const giua = goc2.clone().addScaledVector(tt, 0.07).add(new T.Vector3(0, -0.01, 0));
        const mui = giua.clone().addScaledVector(tt, 0.04).add(new T.Vector3(0, -0.06, 0));
        taoKhoi(T, hinhOng(T, [goc2, giua, mui], (u) => 0.018 * (1 - u * 0.8), 5), vlMong, { cha: than });
      }
    }
  }
  // Chop duoi: quat lua 5 long
  const tt0 = tiepTuyen(0).multiplyScalar(-1);
  for (let k = -2; k <= 2; k++) {
    const dir = tt0.clone().add(new T.Vector3(0, 0.4 + Math.abs(k) * 0.1, 0)).applyAxisAngle(LEN, k * 0.35);
    huongTheo(T, taoKhoi(T, longVu(T, 0.36 - Math.abs(k) * 0.05, 0.18, 0.04), k % 2 ? vlBom : vlBom2,
      { x: diem[0].x, y: diem[0].y, z: diem[0].z, cha: than }), dir);
  }
  gopTheoVatLieu(than);

  // Dau rong: mom dai, may, sung nai, rau, bom quanh gay, vay ma
  const dau = taoNhom(T, rong, dHead.x * 0.5, dHead.y + 0.34, dHead.z + 0.36);
  dau.scale.setScalar(1.35);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.2 });
  taoKhoi(T, new T.SphereGeometry(0.21, 24, 18), vlThan, { sx: 1.05, sy: 0.95, sz: 1.05, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.15, 20, 14), boVL.vl(M.vang, { nham: 0.3, kimLoai: 0.5 }), { y: -0.04, z: 0.22, sx: 1.05, sy: 0.72, sz: 1.3, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.11, 16, 10), vlBung, { y: -0.12, z: 0.2, sx: 1.05, sy: 0.45, sz: 1.2, cha: dau });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), boVL.vl(0x7c2d12, { nham: 0.6 }), { x: ben * 0.06, y: 0.02, z: 0.4, cha: dau });
    // May vang day
    taoKhoi(T, new T.SphereGeometry(0.07, 12, 8), vlVang, { x: ben * 0.09, y: 0.13, z: 0.17, sx: 1.7, sy: 0.5, sz: 1, rz: ben * 0.3, cha: dau });
    // Vay ma: quat 4 long do hai ben ma
    for (let k = 0; k < 4; k++) {
      huongTheo(T, taoKhoi(T, longVu(T, 0.2, 0.11, 0.03), k % 2 ? vlBom : vlBom2, { x: ben * 0.17, y: -0.03, z: 0.02, cha: dau }),
        new T.Vector3(ben, -0.4 + k * 0.35, -0.6));
    }
  }
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.19, khoangCach: 0.11, xoayY: 0.62 });
  mat.position.set(0, 0.07, 0.2);
  dau.add(mat);
  const an = taoKhoi(T, new T.OctahedronGeometry(0.03, 0), boVL.vl(0xffffff, { phatSang: 0xfde047, cuongDo: 2.4, nham: 0.1 }),
    { y: 0.16, z: 0.19, sy: 1.6, rx: -0.4, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.4, den: 3.2, tocDo: 1.7 });
  // Sung nai vang 3 nhanh
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.14, -0.04], [ben * 0.16, 0.32, -0.15], [ben * 0.22, 0.5, -0.32]], (t) => 0.032 * (1 - t * 0.6), 6), vlVang, { cha: dau });
    taoKhoi(T, hinhOng(T, [[ben * 0.15, 0.29, -0.13], [ben * 0.26, 0.36, -0.1], [ben * 0.34, 0.45, -0.13]], (t) => 0.02 * (1 - t * 0.6), 6), vlVang, { cha: dau });
    taoKhoi(T, hinhOng(T, [[ben * 0.19, 0.41, -0.23], [ben * 0.14, 0.5, -0.18], [ben * 0.12, 0.58, -0.2]], (t) => 0.018 * (1 - t * 0.6), 6), vlVang, { cha: dau });
  }
  // Rau dai uon song
  const rau = taoNhom(T, dau);
  const vlRau = boVL.vl(M.sang, { phatSang: M.vang, cuongDo: 1, nham: 0.3 });
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.09, -0.02, 0.38], [ben * 0.3, 0.03, 0.4], [ben * 0.5, -0.1, 0.25], [ben * 0.64, -0.02, 0.04], [ben * 0.72, -0.16, -0.14]],
      (t) => 0.016 * (1 - t * 0.7), 5), vlRau, { cha: rau });
  }
  dsDong.push({ kieu: "vayY", doiTuong: rau, bienDo: 0.08, tocDo: 1.6 });
  // Bom lua quanh gay
  const bom = taoNhom(T, dau, 0, 0.04, -0.14);
  for (let k = 0; k < 11; k++) {
    const a = -1.5 + k * 0.3;
    huongTheo(T, taoKhoi(T, longVu(T, 0.34 - Math.abs(a) * 0.05, 0.14, 0.04), k % 2 ? vlBom : vlBom2,
      { x: Math.sin(a) * 0.17, y: Math.cos(a) * 0.12, cha: bom }), new T.Vector3(Math.sin(a) * 0.8, Math.cos(a) * 0.6 + 0.2, -1));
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
